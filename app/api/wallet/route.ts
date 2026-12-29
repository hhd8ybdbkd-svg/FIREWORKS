import {EARLY_ACCESS} from '../../../lib/fireworks-config';
import {like,notLike,and,eq,gt,lt,isNotNull} from 'drizzle-orm';
import {getDb} from '../../../db';
import {launches,walletChallenges,walletSessions} from '../../../db/schema';
import {CHALLENGE_AGE,CHALLENGE_COOKIE,SESSION_AGE,SESSION_COOKIE,cookieHeader,cookieValue,getWalletSession,privateJson,publicIdentity,sameSiteMutation,walletIdentity} from '../../../lib/wallet-auth';
import {decodeWalletAddress,hashString,randomHex,verifyWalletSignature} from '../../../lib/wallet-crypto';

const historyFields={id:launches.id,walletAddress:launches.walletAddress,balanceAtomic:launches.balanceAtomic,tokenDecimals:launches.tokenDecimals,wish:launches.wish,color:launches.color,shape:launches.shape,createdAt:launches.createdAt,holder:launches.holder};
import {desc} from 'drizzle-orm';
export async function GET(req:Request){
 try{
   const session=await getWalletSession(req);
   if(!session)return privateJson({...publicIdentity(),history:[]});
   const wallet=await walletIdentity(session);
   const history=await getDb().select(historyFields).from(launches).where(and((EARLY_ACCESS?like:notLike)(launches.id,"open%"),eq(launches.walletAddress,session.address),eq(launches.holder,true),isNotNull(launches.balanceAtomic),isNotNull(launches.tokenDecimals))).orderBy(desc(launches.createdAt)).limit(60);
   return privateJson({wallet,history,mintConfigured:wallet.mintConfigured});
 }catch{return privateJson({error:'Wallet service is temporarily unavailable.'},503)}
}
export async function POST(req:Request){
 if(!sameSiteMutation(req))return privateJson({error:'Please connect from the FIREWORKS website.'},403);
 try{
   if(Number(req.headers.get('content-length')||0)>4096)return privateJson({error:'Invalid wallet request.'},413);
   const raw=await req.text();if(raw.length>4096)return privateJson({error:'Invalid wallet request.'},413);
   const body=JSON.parse(raw) as Record<string,unknown>,db=getDb(),now=Date.now();
   if(body.action==='disconnect'){
     const token=cookieValue(req,SESSION_COOKIE);
     if(token)await db.delete(walletSessions).where(eq(walletSessions.tokenHash,await hashString(token)));
     return privateJson({...publicIdentity(),history:[]},200,[cookieHeader(req,SESSION_COOKIE,'',0),cookieHeader(req,CHALLENGE_COOKIE,'',0)]);
   }
   if(body.action==='refresh'){
     const session=await getWalletSession(req);
     if(!session)return privateJson({error:'Please reconnect your wallet.'},401);
     const wallet=await walletIdentity(session,session.holderStatus==="unavailable"||Date.now()-session.checkedAt>=5000);return privateJson({wallet,mintConfigured:wallet.mintConfigured});
   }
   if(body.action==='challenge'){
     const address=typeof body.address==='string'?body.address:'';
     if(!decodeWalletAddress(address))return privateJson({error:'Invalid Solana wallet address.'},400);
     const id=randomHex(16),browserKey=randomHex(),expiresAt=now+CHALLENGE_AGE*1000;
     const origin=req.headers.get('origin')||new URL(req.url).origin;
     const message=`${new URL(origin).host} wants you to sign in with your Solana account:\n${address}\n\nSign to verify wallet ownership for FIREWORKS and save your wishes. Sending a wish publishes your wallet address and verified token balance at launch. No transaction, token approval, or payment is requested.\n\nURI: ${origin}\nVersion: 1\nChain ID: solana:mainnet\nNonce: ${id}\nIssued At: ${new Date(now).toISOString()}\nExpiration Time: ${new Date(expiresAt).toISOString()}`;
     // Reclaim expired challenges and replace the prior challenge for this browser.
     const previous=cookieValue(req,CHALLENGE_COOKIE);
     if(previous)await db.delete(walletChallenges).where(eq(walletChallenges.browserHash,await hashString(previous)));
     await db.delete(walletChallenges).where(lt(walletChallenges.expiresAt,now));
     await db.insert(walletChallenges).values({id,address,browserHash:await hashString(browserKey),message,expiresAt});
     return privateJson({id,message},200,[cookieHeader(req,CHALLENGE_COOKIE,browserKey,CHALLENGE_AGE)]);
   }
   if(body.action==='verify'){
     const id=typeof body.id==='string'?body.id:'',sig=typeof body.signature==='string'?body.signature:'',browserKey=cookieValue(req,CHALLENGE_COOKIE);
     if(!/^[a-f0-9]{32}$/.test(id)||!browserKey)return privateJson({error:'Verification expired. Connect again.'},400);
     const browserHash=await hashString(browserKey);
     const rows=await db.select().from(walletChallenges).where(and(eq(walletChallenges.id,id),eq(walletChallenges.browserHash,browserHash),gt(walletChallenges.expiresAt,now))).limit(1);
     const challenge=rows[0];
     if(!challenge||!(await verifyWalletSignature(challenge.address,challenge.message,sig)))return privateJson({error:'Signature could not be verified. Connect again.'},401);
     // Atomic, one-time nonce consumption. Concurrent replays cannot create a session.
     const consumed=await db.delete(walletChallenges).where(and(eq(walletChallenges.id,id),eq(walletChallenges.browserHash,browserHash),gt(walletChallenges.expiresAt,Date.now()))).returning({id:walletChallenges.id});
     if(!consumed.length)return privateJson({error:'Verification expired. Connect again.'},401);
     const previous=cookieValue(req,SESSION_COOKIE);
     if(previous)await db.delete(walletSessions).where(eq(walletSessions.tokenHash,await hashString(previous)));
     await db.delete(walletSessions).where(lt(walletSessions.expiresAt,Date.now()));
     const token=randomHex(),tokenHash=await hashString(token);
     const session={tokenHash,address:challenge.address,expiresAt:Date.now()+SESSION_AGE*1000,checkedMint:'',holderStatus:'pending',checkedAt:0,balanceAtomic:null,tokenDecimals:null};
     await db.insert(walletSessions).values(session);
     const wallet=await walletIdentity(session);
     const history=await db.select(historyFields).from(launches).where(and((EARLY_ACCESS?like:notLike)(launches.id,"open%"),eq(launches.walletAddress,session.address),eq(launches.holder,true),isNotNull(launches.balanceAtomic),isNotNull(launches.tokenDecimals))).orderBy(desc(launches.createdAt)).limit(60);
     return privateJson({wallet,history,mintConfigured:wallet.mintConfigured},200,[cookieHeader(req,SESSION_COOKIE,token,SESSION_AGE),cookieHeader(req,CHALLENGE_COOKIE,'',0)]);
   }
   return privateJson({error:'Invalid wallet action.'},400);
 }catch{return privateJson({error:'Wallet service is temporarily unavailable. Please try again.'},503)}
}
