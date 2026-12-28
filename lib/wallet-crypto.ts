// Browser challenge messages are verified on the server with native Ed25519.
const BASE58='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
export function decodeWalletAddress(address:string):Uint8Array<ArrayBuffer>|null {
  if(typeof address!=='string'||address.length<32||address.length>44)return null;
  let n=BigInt(0);
  for(const char of address){const i=BASE58.indexOf(char);if(i<0)return null;n=n*BigInt(58)+BigInt(i)}
  const out:number[]=[];
  while(n>BigInt(0)){out.push(Number(n%BigInt(256)));n/=BigInt(256)}
  out.reverse();
  let zeros=0;while(address[zeros]==='1')zeros++;
  if(zeros+out.length!==32)return null;
  const bytes=new Uint8Array(32);bytes.set(out,zeros);return bytes;
}
export function randomHex(length=32){return Array.from(crypto.getRandomValues(new Uint8Array(length)),x=>x.toString(16).padStart(2,'0')).join('')}
export async function hashString(value:string){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('')}
export async function verifyWalletSignature(address:string,message:string,signature:string){
  const keyBytes=decodeWalletAddress(address);
  if(!keyBytes||typeof signature!=='string'||signature.length!==88||!/^[A-Za-z0-9+/]{86}==$/.test(signature))return false;
  try{
    const sig=Uint8Array.from(atob(signature),c=>c.charCodeAt(0));
    if(sig.length!==64)return false;
    const key=await crypto.subtle.importKey('raw',keyBytes,{name:'Ed25519'},false,['verify']);
    return await crypto.subtle.verify({name:'Ed25519'},key,sig,new TextEncoder().encode(message));
  }catch{return false}
}
export type HolderStatus='pending'|'holder'|'nonholder'|'unavailable';
export type Holding={status:HolderStatus;balanceAtomic:string|null;tokenDecimals:number|null};
export type WalletIdentity=Holding & {address:string;mintConfigured:boolean};
export const noHolding=(status:'pending'|'unavailable'):Holding=>({status,balanceAtomic:null,tokenDecimals:null});

export function parseHoldingResponse(data:unknown,address:string,mint:string):Holding {
 try{
  const result=data as {error?:unknown;result?:{value?:Array<{account:{data:{parsed:{info:{owner:string;mint:string;tokenAmount:{amount:string;decimals:number}}}}}}>}};
  if(result.error||!Array.isArray(result.result?.value))return noHolding('unavailable');
  let total=BigInt(0),decimals:number|null=null;
  for(const entry of result.result.value){
   const info=entry.account?.data?.parsed?.info,a=info?.tokenAmount;
   if(!info||info.owner!==address||info.mint!==mint||typeof a?.amount!=='string'||!/^\d{1,20}$/.test(a.amount)||!Number.isInteger(a.decimals)||a.decimals<0||a.decimals>255||(decimals!==null&&decimals!==a.decimals))return noHolding('unavailable');
   const amount=BigInt(a.amount);
   if(amount>BigInt('18446744073709551615'))return noHolding('unavailable');
   decimals=a.decimals;total+=amount;
  }
  return {status:total>BigInt(0)?'holder':'nonholder',balanceAtomic:total.toString(),tokenDecimals:decimals??0};
 }catch{return noHolding('unavailable')}
}
export function parseHolderResponse(data:unknown,address:string,mint:string){return parseHoldingResponse(data,address,mint).status}
export function formatHoldingAmount(atomic:string|null,decimals:number|null){
 if(atomic===null||decimals===null||!/^\d+$/.test(atomic)||!Number.isInteger(decimals)||decimals<0||decimals>255)return '—';
 const digits=atomic.padStart(decimals+1,'0'),whole=decimals?digits.slice(0,-decimals):digits,fraction=decimals?digits.slice(-decimals).replace(/0+$/,''):'';
 return whole.replace(/\B(?=(\d{3})+(?!\d))/g,',')+(fraction?'.'+fraction:'');
}
export function shortWallet(address:string){return address.length>15?address.slice(0,6)+'…'+address.slice(-6):address}
