import {env} from 'cloudflare:workers';
import {getWalletSession} from './wallet-auth';
import {EARLY_ACCESS,VOTING_END} from './fireworks-config';

// Reserve a non-UUID prefix for early wishes. Likes belong to their wish.
const publicWish = (EARLY_ACCESS ? "w.id LIKE 'open%' AND " : "w.id NOT LIKE 'open%' AND ") + 'w.holder=1 AND w.wallet_address IS NOT NULL AND w.balance_atomic IS NOT NULL AND w.token_decimals IS NOT NULL';
const fields = `w.id,w.wish,w.color,w.shape,w.created_at AS createdAt,w.wallet_address AS walletAddress,
  w.balance_atomic AS balanceAtomic,w.token_decimals AS tokenDecimals,1 AS holder,
  EXISTS(SELECT 1 FROM wish_likes WHERE wish_id=w.id AND voter=?) AS liked`;
const counts = '(SELECT count(*) FROM wish_likes WHERE wish_id=w.id) AS likes';
const headers = {'Cache-Control':'private, no-store'};
const failure = (error:string,status:number)=>Response.json({error},{status,headers});

export async function readWishes(request:Request){
  const voter=(await getWalletSession(request))?.address || '';
  const db=env.DB; if(!db)throw Error('Missing DB binding');
  const id=new URL(request.url).searchParams.get('id');
  const select=`SELECT ${fields},${counts} FROM launches w WHERE ${publicWish}`;
  if(id){
    const row=await db.prepare(select+' AND w.id=?').bind(voter,id).first();
    return row?Response.json({...row,holder:true,liked:!!row.liked},{headers}):failure('Wish not found.',404);
  }
  // The 25 most-liked wishes share creator fees. Rank all liked public wishes,
  // independent of feed pagination. Earlier wishes win ties, then stable ID.
  const [recent,top,total]=await db.batch<Record<string,unknown>>([
    db.prepare(select+' ORDER BY w.created_at DESC LIMIT 40').bind(voter),
    db.prepare(`SELECT ${fields},count(*) AS likes FROM wish_likes l JOIN launches w ON w.id=l.wish_id
      WHERE ${publicWish} AND w.created_at < ? GROUP BY w.id
      ORDER BY likes DESC,w.created_at ASC,w.id ASC LIMIT 25`).bind(voter,VOTING_END),
    db.prepare('SELECT count(*) AS n FROM launches w WHERE '+publicWish)
  ]);
  const normalize=(row:Record<string,unknown>)=>({...row,holder:true,liked:!!row.liked});
  return Response.json({recent:recent.results.map(normalize),top:top.results.map(normalize),total:total.results[0].n,now:Date.now()},{headers});
}

// Called only after same-origin validation. Explicit desired state makes retries safe.
export async function setWishLike(request:Request,body:Record<string,unknown>){
  const session=await getWalletSession(request);
  if(!session)return failure('Connect the wallet you used to send a wish.',401);
  const {id,liked}=body;
  if(typeof id!=='string'||id.length!==36||typeof liked!=='boolean')return failure('Invalid wish.',400);
  const closed=()=>failure('Voting has ended.',409);
  if(Date.now()>=VOTING_END)return closed();
  const voter=session.address,db=env.DB; if(!db)throw Error('Missing DB binding');
  const eligible=await db.prepare(`SELECT 1 FROM launches w WHERE ${publicWish} AND w.wallet_address=? AND w.created_at<? LIMIT 1`).bind(voter,VOTING_END).first();
  if(!eligible)return failure('Post your own wish before liking another.',403);
  const target=await db.prepare(`SELECT w.wallet_address FROM launches w WHERE ${publicWish} AND w.id=? AND w.created_at<?`).bind(id,VOTING_END).first();
  if(!target)return failure('Wish not found.',404);
  if(target.wallet_address===voter)return failure('You can only like other people’s wishes.',403);
  // Guard both mutations at execution time, even if a request crosses midnight.
  const open="CAST(strftime('%s','now') AS INTEGER) < ?";
  const statement=liked
    ? 'INSERT OR IGNORE INTO wish_likes(wish_id,voter) SELECT ?,? WHERE '+open
    : 'DELETE FROM wish_likes WHERE wish_id=? AND voter=? AND '+open;
  const [,result]=await db.batch<Record<string,unknown>>([
    db.prepare(statement).bind(id,voter,VOTING_END/1000),
    db.prepare('SELECT count(*) AS likes,coalesce(max(voter=?),0) AS liked FROM wish_likes WHERE wish_id=?').bind(voter,id)
  ]);
  const row=result.results[0];
  if(!!row.liked!==liked)return closed();
  return Response.json({likes:row.likes,liked:!!row.liked},{headers});
}
