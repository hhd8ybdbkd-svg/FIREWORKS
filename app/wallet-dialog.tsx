'use client';
import {TOKEN_LABEL,EARLY_ACCESS} from '../lib/fireworks-config';
import {useState} from 'react';
import type {ReactNode} from 'react';
import {formatHoldingAmount} from '../lib/wallet-crypto';
import {Icon} from './icons';
import type {WalletChoice,WalletController,WalletWish} from './wallet-client';

function WalletLogo({name}:{name:WalletChoice}){
 if(name==='Phantom')return <span className="wallet-brand phantom-brand"><img src="/wallets/phantom.png" alt="" width="31" height="27"/></span>;
 if(name==='Solflare')return <span className="wallet-brand solflare-brand"><img src="/wallets/solflare.svg" alt="" width="45" height="45"/></span>;
 return <span className="wallet-brand backpack-brand"><svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M11 8V6.6a5 5 0 0 1 10 0V8M8 11H6.5v13H9M24 11h1.5v13H23" stroke="#fff3ed" strokeWidth="2.5"/><rect x="9" y="7" width="14" height="21" rx="4" fill="#ffe5e1"/><path d="M11 20h10v4h-10z" fill="#da4259"/></svg></span>;
}
export function WalletDialog({controller,onClose,renderWish}:{controller:WalletController;onClose:()=>void;renderWish:(wish:WalletWish)=>ReactNode}){
 const {wallet,history,busy,error,detected,mobile,connect,disconnect,refresh}=controller;
 const [copied,setCopied]=useState(false);
 const holder=wallet?.status==='holder',pending=wallet?.status==='pending';
 const unavailable=wallet?.status==='unavailable';
 const status=holder?'Verified':pending?'Pending':unavailable?'Balance unavailable':'No tokens found';
 const choices:WalletChoice[]=['Phantom','Solflare',...(detected.includes('Backpack')?['Backpack' as const]:[])];
 const copyAddress=async()=>{if(!wallet)return;try{await navigator.clipboard.writeText(wallet.address);setCopied(true);setTimeout(()=>setCopied(false),1500)}catch{}};
 return <div className="modal-backdrop" onClick={onClose}><section className="modal wallet-modal" role="dialog" aria-modal="true" aria-labelledby="wallet-title" onClick={e=>e.stopPropagation()}>
  <div className="sheet-handle"/><button className="modal-close icon-btn" onClick={onClose} aria-label="Close wallet"><Icon name="close" size={21}/></button>
  <div className="fw-account-heading">
    <img src="/favicon.png" width="42" height="42" alt=""/>
    <div><h2 id="wallet-title">{wallet?'My wallet':'Connect wallet'}</h2>
    {wallet?<button className="fw-address" onClick={copyAddress} aria-label="Copy wallet address">{copied?'Copied':wallet.address.slice(0,6)+'…'+wallet.address.slice(-6)}<Icon name={copied?'check':'copy'} size={15}/></button>:<small>Choose your Solana wallet</small>}</div>
  </div>
  {!wallet?<><div className="wallet-options">{choices.map(name=><button key={name} type="button" className="wallet-option" disabled={!!busy} onClick={()=>connect(name)}><WalletLogo name={name}/><span className="wallet-option-text"><strong>{name}</strong><small>{detected.includes(name)?'Detected wallet':mobile?'Open wallet app':'Get wallet'}</small></span><Icon name="arrow" size={19}/></button>)}</div><div className="wallet-safe"><Icon name="shield" size={18}/><span>Sign one message to verify. Your address and balance are public when you send a wish. No transaction or token approval.</span></div></>:<>
    <div className="fw-holding" aria-live="polite">
      <div className="fw-balance-line"><span><Icon name="solana" size={16}/> {TOKEN_LABEL}</span>
      <span className={holder?'fw-ok':''}>{busy?'Checking…':status}{holder&&<Icon name="shield" size={16}/>}</span></div>
      <div className="fw-balance-line"><strong>{wallet.balanceAtomic===null?'—':formatHoldingAmount(wallet.balanceAtomic,wallet.tokenDecimals)}</strong>
      {!pending&&<button type="button" className="fw-recheck" disabled={!!busy} onClick={refresh} aria-label="Refresh holdings"><Icon name="replay" size={17}/>{unavailable?'Retry':'Refresh'}</button>}</div>
      {!holder&&!busy&&<small>{pending?'Waiting for the token announcement.':unavailable?'Solana didn’t return a balance. You’re still connected.':'Hold this token in the connected wallet to send a wish.'}</small>}
    </div>
    {history.length>0&&<><div className="wallet-history-head"><span>My wishes</span><small>{history.length}{history.length===60?'+':''}</small></div>
    <div className="wallet-history">{history.map(renderWish)}</div></>}
    <button className="wallet-disconnect" onClick={disconnect} disabled={!!busy}><Icon name="logout" size={18}/> Disconnect</button>
  </>}
  {EARLY_ACCESS&&<small className="fw-mint-note">The current mint is separate from $FIREWORKS.</small>}
  {busy&&(!wallet||busy.includes("Disconnect"))&&<div className="wallet-feedback" role="status"><span className="wallet-spinner"/>{busy}</div>}
  {error&&<div className="wallet-error" role="alert">{error}</div>}
 </section></div>
}
