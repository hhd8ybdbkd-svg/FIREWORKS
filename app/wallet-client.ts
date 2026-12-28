'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {redirectWalletFromQuery,walletBrowseLink} from '../lib/wallet-redirect';
import type {WalletIdentity} from '../lib/wallet-crypto';

export type WalletWish={id:string;walletAddress:string;balanceAtomic:string;tokenDecimals:number;wish:string;color:string;shape:string;createdAt:number;holder?:boolean};
type WalletResponse={wallet:WalletIdentity|null;history?:WalletWish[];mintConfigured:boolean;error?:string};
export type WalletChoice='Phantom'|'Solflare'|'Backpack';
type Account={address:string;chains?:readonly string[];features?:readonly string[]};
type StandardWallet={name:string;chains:readonly string[];accounts:readonly Account[];features:Record<string,unknown>};
type Injection={isPhantom?:boolean;isSolflare?:boolean;isBackpack?:boolean;publicKey?:{toString():string}|null;connect:()=>Promise<unknown>;signMessage:(message:Uint8Array,display?:string)=>Promise<unknown>;disconnect?:()=>Promise<void>;on?:(event:string,callback:(value?:unknown)=>void)=>void;off?:(event:string,callback:(value?:unknown)=>void)=>void;removeListener?:(event:string,callback:(value?:unknown)=>void)=>void};
type WalletWindow=Window & {phantom?:{solana?:Injection};solflare?:Injection;backpack?:Injection;xnft?:{solana?:Injection};solana?:Injection};
type Adapter={currentAddress:()=>string|null;connect:()=>Promise<string>;sign:(bytes:Uint8Array)=>Promise<Uint8Array>;disconnect:()=>Promise<void>;listen:(cb:(address:string|null)=>void)=>()=>void};
const standardWallets=new Set<StandardWallet>();
const registry={register:(...wallets:StandardWallet[])=>{wallets.forEach(w=>standardWallets.add(w));window.dispatchEvent(new Event('fw:wallets'));return()=>{wallets.forEach(w=>standardWallets.delete(w));window.dispatchEvent(new Event('fw:wallets'))}}};
function watchRegistry(onChange:()=>void){
 const listener=(e:Event)=>{const register=(e as CustomEvent<(api:typeof registry)=>void>).detail;if(typeof register==='function')register(registry)};
 window.addEventListener('wallet-standard:register-wallet',listener);window.addEventListener('fw:wallets',onChange);
 window.dispatchEvent(new CustomEvent('wallet-standard:app-ready',{detail:registry}));
 const timer=window.setTimeout(onChange,700);onChange();
 return()=>{clearTimeout(timer);window.removeEventListener('wallet-standard:register-wallet',listener);window.removeEventListener('fw:wallets',onChange)};
}
function injected(name:WalletChoice){
 const w=window as WalletWindow;
 return name==='Phantom'?(w.phantom?.solana||(w.solana?.isPhantom?w.solana:undefined)):name==='Solflare'?(w.solflare||(w.solana?.isSolflare?w.solana:undefined)):(w.backpack||w.xnft?.solana||(w.solana?.isBackpack?w.solana:undefined));
}
function standard(name:WalletChoice){return Array.from(standardWallets).find(w=>w.name.toLowerCase()===name.toLowerCase()&&w.chains.some(c=>c.startsWith('solana:'))&&w.features['standard:connect']&&w.features['solana:signMessage'])}
function toAddress(p:unknown):string|null{
 if(typeof p==='string')return p;
 if(p&&typeof p==='object'&&typeof (p as {toString?:unknown}).toString==='function'){const s=String(p);if(s!=='[object Object]')return s}
 return null;
}
function asBytes(result:unknown):Uint8Array{
 const signature=result instanceof Uint8Array?result:(result as {signature?:unknown}|undefined)?.signature;
 if(signature instanceof Uint8Array)return signature;
 throw Error('Wallet returned an unsupported signature. Try Phantom or Solflare.');
}
function getAdapter(name:WalletChoice):Adapter|null{
 const w=standard(name);
 if(w){
  const connect=w.features['standard:connect'] as {connect:()=>Promise<{accounts:readonly Account[]}>},sign=w.features['solana:signMessage'] as {signMessage:(...inputs:{account:Account;message:Uint8Array}[])=>Promise<readonly {signature:Uint8Array;signedMessage:Uint8Array}[]>},disconnect=w.features['standard:disconnect'] as {disconnect?:()=>Promise<void>}|undefined,events=w.features['standard:events'] as {on?:(kind:string,listener:(change:{accounts?:readonly Account[]})=>void)=>()=>void}|undefined;
  let account:Account|undefined;
  return {currentAddress:()=>w.accounts.find(a=>!a.chains?.length||a.chains.some(c=>c.startsWith('solana:')))?.address||null,connect:async()=>{const result=await connect.connect();account=result.accounts.find(a=>!a.chains?.length||a.chains.some(c=>c.startsWith('solana:')));if(!account)throw Error('No Solana account was selected.');return account.address},
   sign:async(message)=>{if(!account)throw Error('Connect a Solana account first.');const result=await sign.signMessage({account,message});if(!result[0])throw Error('No signature returned.');return asBytes(result[0])},
   disconnect:async()=>{await disconnect?.disconnect?.()},
   listen:cb=>events?.on?.('change',change=>{if(change.accounts)cb(change.accounts.find(a=>!a.chains?.length||a.chains.some(c=>c.startsWith('solana:')))?.address||null)})||(()=>{})};
 }
 const provider=injected(name);if(!provider?.connect||!provider?.signMessage)return null;
 return {currentAddress:()=>toAddress(provider.publicKey),connect:async()=>{const result=await provider.connect() as {publicKey?:unknown}|undefined;const address=toAddress(result?.publicKey||provider.publicKey);if(!address)throw Error('No Solana account was selected.');return address},
  sign:async(bytes)=>asBytes(await provider.signMessage(bytes,'utf8')),
  disconnect:async()=>{await provider.disconnect?.()},
  listen:cb=>{const onChange=(key?:unknown)=>cb(toAddress(key||null)),onDisconnect=()=>cb(null);provider.on?.('accountChanged',onChange);provider.on?.('disconnect',onDisconnect);return()=>{const off=provider.off||provider.removeListener;off?.call(provider,'accountChanged',onChange);off?.call(provider,'disconnect',onDisconnect)}}};
}
export function mobileWalletBrowser(){return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
const choiceNames:WalletChoice[]=['Phantom','Solflare','Backpack'];
export function isDetected(name:WalletChoice){return !!(standard(name)||injected(name))}
function openWallet(name:WalletChoice){
 const mobile=mobileWalletBrowser();
 if(mobile&&name!=='Backpack'){
  location.assign(walletBrowseLink(name,location.href));
 }else{
  const url=name==='Phantom'?'https://phantom.com/download':name==='Solflare'?'https://solflare.com/download':'https://backpack.app/';
  window.open(url,'_blank','noopener,noreferrer');
 }
}
async function requestWallet<T=WalletResponse>(action:string,params:Record<string,unknown>={}):Promise<T>{
 const response=await fetch('/api/wallet',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({action,...params})});
 const data=await response.json() as {error?:string};if(!response.ok)throw Error(data.error||'Wallet connection failed. Try again.');return data as T;
}
export function useWallet(){
 const [wallet,setWallet]=useState<WalletIdentity|null>(null),[history,setHistory]=useState<WalletWish[]>([]),[ready,setReady]=useState(false),[busy,setBusy]=useState<string|null>(null),[error,setError]=useState(''),[detected,setDetected]=useState<WalletChoice[]>([]),[mobile,setMobile]=useState(false);
 const walletRef=useRef<WalletIdentity|null>(null),adapterRef=useRef<Adapter|null>(null),listener=useRef<(()=>void)|null>(null),running=useRef(false),revision=useRef(0),accountChanged=useRef(false);
 const apply=useCallback((data:WalletResponse)=>{walletRef.current=data.wallet;setWallet(data.wallet);if(data.history)setHistory(data.history)},[]);
 const sync=useCallback(async()=>{const rev=revision.current;try{const r=await fetch('/api/wallet',{credentials:'same-origin',cache:'no-store'});if(!r.ok)throw Error('Wallet service is temporarily unavailable.');const data=await r.json() as WalletResponse;if(rev===revision.current)apply(data)}catch{/* Public viewing remains available if wallet lookup fails. */}finally{setReady(true)}},[apply]);
 const revoke=useCallback(async(disconnectProvider=true)=>{
  if(running.current){accountChanged.current=true;return;}
  accountChanged.current=false;
  running.current=true;revision.current++;setBusy('Disconnecting…');setError('');
  try{const data=await requestWallet('disconnect');apply(data);listener.current?.();listener.current=null;const adapter=adapterRef.current;adapterRef.current=null;if(disconnectProvider){try{await adapter?.disconnect()}catch{}};try{localStorage.removeItem('fw-wallet-provider')}catch{}}
  catch(e){setError(e instanceof Error?e.message:'Could not disconnect the wallet.')}
  finally{running.current=false;setBusy(null)}
 },[apply]);
 const attach=useCallback((adapter:Adapter)=>{
  listener.current?.();adapterRef.current=adapter;
  listener.current=adapter.listen(address=>{if(walletRef.current&&address!==walletRef.current.address){void revoke(false)}});
 },[revoke]);
 useEffect(()=>{
  setMobile(mobileWalletBrowser());
  const cleanup=watchRegistry(()=>setDetected(choiceNames.filter(isDetected)));
  void sync();
  return()=>{cleanup();listener.current?.()};
 },[sync]);
 // The signed session is bound to the selected account, even after the app is reopened.
 useEffect(()=>{
  if(!wallet||redirectWalletFromQuery(location.search))return;
  const check=()=>{
   if(!walletRef.current)return;
   try{
    const name=localStorage.getItem('fw-wallet-provider') as WalletChoice|null;
    if(!name||!choiceNames.includes(name))return;
    const adapter=adapterRef.current||getAdapter(name);if(!adapter)return;
    const current=adapter.currentAddress();
    if(current&&current!==walletRef.current.address){void revoke(false);return}
    if(!adapterRef.current)attach(adapter);
   }catch{}
  };
  check();window.addEventListener('focus',check);document.addEventListener('visibilitychange',check);
  return()=>{window.removeEventListener('focus',check);document.removeEventListener('visibilitychange',check)};
 },[wallet,detected,attach,revoke]);
 const connect=useCallback(async(name:WalletChoice,resuming=false)=>{
  if(running.current)return;
  setError('');
  const adapter=getAdapter(name);
  if(!adapter){if(resuming){setError('Open this site in '+name+' and tap Connect.');return}openWallet(name);if(!mobileWalletBrowser()||name==='Backpack')setError('Install '+name+' and return here to connect.');return}
  running.current=true;revision.current++;setBusy('Connecting…');
  try{
   const address=await adapter.connect();
   if(walletRef.current&&walletRef.current.address!==address){
    // Retire the old identity before asking the newly selected account to sign.
    const disconnected=await requestWallet('disconnect');apply(disconnected);
    listener.current?.();listener.current=null;adapterRef.current=null;
   }
   setBusy('Approve message in wallet');
   const {id,message}=await requestWallet<{id:string;message:string}>('challenge',{address});
   const signature=await adapter.sign(new TextEncoder().encode(message));
   if(signature.length!==64)throw Error('Invalid signature from wallet.');
   setBusy('Verifying wallet…');
   const data=await requestWallet('verify',{id,signature:btoa(String.fromCharCode(...signature))}) as WalletResponse;
   if(!data.wallet||data.wallet.address!==address)throw Error('Could not verify the selected wallet.');
   const current=adapter.currentAddress();
   if(current&&current!==address){apply(await requestWallet('disconnect'));throw Error('Wallet account changed. Please connect the new account.');}
   apply(data);attach(adapter);try{localStorage.setItem('fw-wallet-provider',name)}catch{}
  }catch(e){setError(e instanceof Error&&/reject|declin|cancel|4001/i.test(e.message)?'Connection cancelled. You can try again.':e instanceof Error?e.message:'Could not connect your wallet.')}
  finally{running.current=false;setBusy(null);setReady(true);if(accountChanged.current)void revoke(false)}
 },[apply,attach,revoke]);
 // Once inside the wallet's browser, resume connection without another selection.
 useEffect(()=>{
  if(!ready)return;
  const name=redirectWalletFromQuery(location.search);if(!name)return;
  const clear=()=>{const url=new URL(location.href);url.searchParams.delete('wallet');window.history.replaceState(null,'',url.toString())};
  let cancelled=false;const start=Date.now();setBusy('Opening '+name+'…');
  const attempt=()=>{
   if(cancelled)return;
   const adapter=getAdapter(name);
   if(adapter){clearInterval(timer);clear();const current=adapter.currentAddress();if(current&&current===walletRef.current?.address){attach(adapter);try{localStorage.setItem('fw-wallet-provider',name)}catch{};setBusy(null)}else void connect(name,true)}
   else if(Date.now()-start>8000){clearInterval(timer);clear();setBusy(null);setError('Open this page inside '+name+' and tap Connect to finish.')}
  };
  const timer=window.setInterval(attempt,200);attempt();
  return()=>{cancelled=true;clearInterval(timer)};
 },[ready,connect,attach]);
 const refresh=useCallback(async()=>{
  if(running.current)return;running.current=true;setBusy('Checking holdings…');setError('');
  try{const data=await requestWallet('refresh') as WalletResponse;apply(data)}
  catch(e){setError(e instanceof Error?e.message:'Unable to check holdings.');await sync()}
  finally{running.current=false;setBusy(null);if(accountChanged.current)void revoke(false)}
 },[apply,sync,revoke]);
 const remember=useCallback((item:WalletWish)=>{setHistory(old=>[item,...old.filter(w=>w.id!==item.id)].slice(0,60))},[]);
 return {wallet,history,ready,busy,error,detected,mobile,connect,disconnect:()=>revoke(true),refresh,sync,remember,clearError:()=>setError('')};
}
export type WalletController=ReturnType<typeof useWallet>;
