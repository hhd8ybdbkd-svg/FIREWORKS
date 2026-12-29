import {env} from 'cloudflare:workers';
import {and,eq,gt} from 'drizzle-orm';
import {getDb} from '../db';
import {walletSessions} from '../db/schema';
import {CONTRACT_ADDRESS,FIREWORKS_ORIGIN,FIREWORKS_PLATFORM_ORIGIN} from './fireworks-config';
import {decodeWalletAddress,hashString,parseHoldingResponse,noHolding,type Holding,type HolderStatus,type WalletIdentity} from './wallet-crypto';

export const SESSION_COOKIE='fw_wallet_session';
export const CHALLENGE_COOKIE='fw_wallet_challenge';
export const SESSION_AGE=7*24*60*60;
export const CHALLENGE_AGE=5*60;
const mintConfigured=!!decodeWalletAddress(CONTRACT_ADDRESS);
export function cookieValue(req:Request,name:string){
  const match=req.headers.get('cookie')?.split(';').map(v=>v.trim()).find(v=>v.startsWith(name+'='));
  const value=match?.slice(name.length+1)||'';
  return /^[a-f0-9]{64}$/.test(value)?value:'';
}
export function cookieHeader(req:Request,name:string,value:string,maxAge:number){
 const secure=new URL(req.url).protocol==='https:'||req.headers.get('origin')?.startsWith('https:');
 return `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure?'; Secure':''}`;
}
export function sameSiteMutation(req:Request){
  const origin=req.headers.get('origin');const urlOrigin=new URL(req.url).origin;
  // Browser requests from the two owned hosts are supported; localhost for preview.
  return origin===urlOrigin || (!!origin&&[FIREWORKS_ORIGIN,FIREWORKS_PLATFORM_ORIGIN].includes(origin)&&[FIREWORKS_ORIGIN,FIREWORKS_PLATFORM_ORIGIN].includes(urlOrigin));
}
export function privateJson(data:unknown,status=200,cookies:string[]=[]){
  const headers=new Headers({'Cache-Control':'private, no-store','Vary':'Cookie','Content-Type':'application/json; charset=utf-8'});
  for(const cookie of cookies)headers.append('Set-Cookie',cookie);
  return new Response(JSON.stringify(data),{status,headers});
}
export async function getWalletSession(req:Request){
  const token=cookieValue(req,SESSION_COOKIE);if(!token)return null;
  const hash=await hashString(token);
  const rows=await getDb().select().from(walletSessions).where(and(eq(walletSessions.tokenHash,hash),gt(walletSessions.expiresAt,Date.now()))).limit(1);
  return rows[0]||null;
}
type Session=typeof walletSessions.$inferSelect;
const endpoints=()=>env.SOLANA_RPC_URL?[env.SOLANA_RPC_URL]:["https://api.mainnet.solana.com","https://solana-rpc.publicnode.com"];
async function readBalance(address:string,rpc:string):Promise<Holding>{
 const provider=endpoints().indexOf(rpc);
 try{
   const response=await fetch(rpc,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'getTokenAccountsByOwner',params:[address,{mint:CONTRACT_ADDRESS},{encoding:'jsonParsed',commitment:'confirmed'}]}),signal:AbortSignal.timeout(6000)});
   if(!response.ok){console.warn('Balance HTTP',provider,response.status);return noHolding('unavailable')}
   const payload=await response.json() as {error?:{code?:number}};
   const holding=parseHoldingResponse(payload,address,CONTRACT_ADDRESS);
   if(holding.status==='unavailable')console.warn('Balance RPC',provider,Number(payload?.error?.code)||'invalid');
   return holding;
 }catch(e){console.warn('Balance transport',provider,e instanceof Error?e.name:'failure');return noHolding('unavailable')}
}
export async function checkHolder(address:string):Promise<Holding>{
 if(!mintConfigured)return noHolding('pending');
 for(const rpc of endpoints()){
   const holding=await readBalance(address,rpc);
   if(holding.status!=='unavailable')return holding;
 }
 return noHolding('unavailable');
}
export async function walletIdentity(session:Session,force=false):Promise<WalletIdentity>{
  if(!mintConfigured)return {address:session.address,...noHolding('pending'),mintConfigured:false};
  const validStatus=['holder','nonholder','unavailable'].includes(session.holderStatus);
  const fresh=!force&&validStatus&&(session.holderStatus==='unavailable'||(session.balanceAtomic!==null&&session.tokenDecimals!==null))&&session.checkedMint===CONTRACT_ADDRESS&&Date.now()-session.checkedAt<(session.holderStatus==='unavailable'?10000:30000);
  const holding:Holding=fresh?{status:session.holderStatus as HolderStatus,balanceAtomic:session.balanceAtomic,tokenDecimals:session.tokenDecimals}:await checkHolder(session.address);
  if(!fresh)await getDb().update(walletSessions).set({checkedMint:CONTRACT_ADDRESS,holderStatus:holding.status,balanceAtomic:holding.balanceAtomic,tokenDecimals:holding.tokenDecimals,checkedAt:Date.now()}).where(eq(walletSessions.tokenHash,session.tokenHash));
  return {address:session.address,...holding,mintConfigured:true};
}
export function publicIdentity(){return {wallet:null,mintConfigured}}
