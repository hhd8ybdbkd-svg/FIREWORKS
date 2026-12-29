import {env} from 'cloudflare:workers';
import {EARLY_ACCESS,TOKEN_LABEL,VOTING_END} from '../../../lib/fireworks-config';
import { getDb } from '../../../db';
import { launches } from '../../../db/schema';
import { eq, and, gt } from 'drizzle-orm';
import { validFirework } from '../../firework-presets';
import { getWalletSession, walletIdentity, sameSiteMutation } from '../../../lib/wallet-auth';
import {readWishes,setWishLike} from '../../../lib/wish-likes';
export async function GET(request:Request) {
  try {return await readWishes(request);}
  catch {
    return Response.json({error:'The shared sky is temporarily unavailable.'},{status:503});
  }
}
export async function POST(request:Request) {
  try {
    if(!sameSiteMutation(request))return Response.json({error:'Please send your wish from the FIREWORKS website.'},{status:403});
    const body = await request.json() as Record<string,unknown>;
    if(body.action==='like')return await setWishLike(request,body);
    const clean = (v:unknown,max:number) => typeof v==='string' ? v.trim().replace(/[\x00-\x1F\x7F]/g,'').slice(0,max) : '';
    const wish=clean(body.wish,72),color=clean(body.color,16),shape=clean(body.shape,16),client=clean(body.client,64);
    if(!wish || !validFirework(color,shape) || !/^[a-zA-Z0-9-]{12,64}$/.test(client)) return Response.json({error:'Please enter a wish and select a firework.'},{status:400});
    const db=getDb(), now=Date.now(),session=await getWalletSession(request);
    if(!session) return Response.json({error:'Connect your Solana wallet to launch a wish.'},{status:401});
    const sql=env.DB!;
    const round=EARLY_ACCESS?"id LIKE 'open%'":"id NOT LIKE 'open%'";
    const scope="wallet_address=? AND holder=1 AND balance_atomic IS NOT NULL AND token_decimals IS NOT NULL AND "+round;
    const latest='SELECT id FROM launches WHERE '+scope+' ORDER BY created_at DESC,id DESC LIMIT 1';
    const conflict=async()=>{
      const prior=await sql.prepare(latest.replace('SELECT id','SELECT id,wish')).bind(session.address).first();
      return Response.json({prior,error:'Your wish changed. Please review it again.'},{status:409});
    };
    const previous=typeof body.replaceId==='string'?body.replaceId:'';
    const active=await sql.prepare(latest).bind(session.address).first<{id:string}>();
    if(active&&now>=VOTING_END)return Response.json({error:'Voting has closed. Your wish is locked.'},{status:409});
    if((active?.id||'')!==previous)return conflict();
    if(!previous){
      const recent=await db.select({id:launches.id}).from(launches).where(and(eq(launches.client,client),gt(launches.createdAt,now-5000))).limit(1);
      if(recent.length)return Response.json({error:'Give the sky a moment before your next launch.'},{status:429});
    }
    // The client can never grant itself a holder badge or unlock exclusive launches.
    const identity=await walletIdentity(session,true);
    const holder=identity.status==='holder'&&identity.balanceAtomic!==null&&identity.tokenDecimals!==null;
    if(!holder){
      if(identity?.status==='unavailable')return Response.json({error:'Holder verification is temporarily unavailable. Please try again.'},{status:503});
      return Response.json({error:identity?.status==='pending'?'Wishes unlock once the official $FIREWORKS token is announced.':'Only verified '+TOKEN_LABEL+' holders can launch wishes.'},{status:403});
    }
    const item={id:EARLY_ACCESS?'open'+crypto.randomUUID().slice(4):crypto.randomUUID(),walletAddress:session.address,balanceAtomic:identity.balanceAtomic,tokenDecimals:identity.tokenDecimals,wish,color,shape,createdAt:now,holder};
    // Compare the confirmed ID inside the write transaction. A concurrent change
    // makes the insert and both dependent deletes no-ops.
    const add=sql.prepare(`INSERT INTO launches(id,name,wish,color,shape,client,wallet_address,balance_atomic,token_decimals,holder,created_at)
      SELECT ?,?,?,?,?,?,?,?,?,1,? WHERE COALESCE((${latest}),'')=? AND (?='' OR unixepoch()<?)`)
      .bind(item.id,session.address,wish,color,shape,client,session.address,item.balanceAtomic,item.tokenDecimals,now,session.address,previous,previous,VOTING_END/1000);
    const old='SELECT id FROM launches WHERE '+scope+' AND id<>? AND EXISTS(SELECT 1 FROM launches WHERE id=?)';
    const edits=[add];
    if(previous)for(const prefix of ['DELETE FROM wish_likes WHERE wish_id','DELETE FROM launches WHERE id'])
      edits.push(sql.prepare(prefix+' IN ('+old+')').bind(session.address,item.id,item.id));
    const [result]=await sql.batch(edits);
    if(!result.meta.changes)return Date.now()>=VOTING_END?Response.json({error:'Voting has closed.'},{status:409}):conflict();
    return Response.json(item,{status:201});
  } catch {
    return Response.json({error:'Could not share your firework. Please try again.'},{status:503});
  }
}
