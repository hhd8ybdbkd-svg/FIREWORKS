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
 const status=holder?'Verified holder':pending?'Token not announced':wallet?.status==='unavailable'?'Verification unavailable':'No '+TOKEN_LABEL+' found';
 const choices:WalletChoice[]=['Phantom','Solflare',...(detected.includes('Backpack')?['Backpack' as const]:[])];
 const copyAddress=async()=>{if(!wallet)return;try{await navigator.clipboard.writeText(wallet.address);setCopied(true);setTimeout(()=>setCopied(false),1500)}catch{}};
 return <div className="modal-backdrop" onClick={onClose}><section className="modal wallet-modal" role="dialog" aria-modal="true" aria-labelledby="wallet-title" onClick={e=>e.stopPropagation()}>
  <div className="sheet-handle"/>{EARLY_ACCESS&&<p className="vote-note">This mint is separate from $FIREWORKS.</p>}<button className="modal-close icon-btn" onClick={onClose} aria-label="Close wallet"><Icon name="close" size={21}/></button>
  <div className="modal-heading"><div className="modal-icon"><Icon name={wallet?(holder?'shield':'wallet'):'wallet'} size={26}/></div><div><h2 id="wallet-title">{wallet?'Your wallet':'Connect wallet'}</h2><p>{wallet?'Your wishes and holder access':EARLY_ACCESS?'Verify your balance to use $FIREWORKS.':'Verify your $FIREWORKS holdings.'}</p></div></div>
  {!wallet?<><div className="wallet-options">{choices.map(name=><button key={name} type="button" className="wallet-option" disabled={!!busy} onClick={()=>connect(name)}><WalletLogo name={name}/><span className="wallet-option-text"><strong>{name}</strong><small>{detected.includes(name)?'Detected wallet':mobile?'Open wallet app':'Get wallet'}</small></span><Icon name="arrow" size={19}/></button>)}</div><div className="wallet-safe"><Icon name="shield" size={18}/><span>Sign one message to verify. Your address and balance are public when you send a wish. No transaction or token approval.</span></div></>:<>
    <div className="wallet-account"><div className="wallet-account-top"><div className="wallet-account-glyph"><Icon name="wallet" size={23}/></div><div><strong>{wallet.address.slice(0,6)}…{wallet.address.slice(-6)}</strong><small>Solana wallet</small></div><button className="wallet-copy icon-btn" onClick={copyAddress} title={copied?'Copied':'Copy address'} aria-label="Copy wallet address"><Icon name={copied?'check':'copy'} size={19}/></button></div><div className={'wallet-status'+(holder?' wallet-status-verified':'')}><Icon name={holder?'shield':'lock'} size={17}/><span>{status}</span>{wallet.mintConfigured&&<button type="button" className="wallet-refresh" disabled={!!busy} onClick={refresh} aria-label="Refresh holdings"><Icon name="replay" size={17}/><span>Check</span></button>}</div>{wallet.balanceAtomic!==null&&<div className="wallet-current-balance"><span>Verified balance</span><strong>{formatHoldingAmount(wallet.balanceAtomic,wallet.tokenDecimals)} <small>{TOKEN_LABEL}</small></strong></div>}</div>
    {!holder&&<p className="wallet-explanation">{pending?'Wishes unlock once the official $FIREWORKS contract is announced.':wallet.status==='unavailable'?'The Solana balance check is temporarily unavailable. Try checking again.':'This wallet needs a positive balance for the CA shown in Menu.'}</p>}
    <div className="wallet-history-head"><span><Icon name="history" size={21}/> My wishes</span><small>{history.length}{history.length===60?'+':''}</small></div>
    <div className="wallet-history">{history.length>0?history.map(renderWish):<div className="wallet-empty"><Icon name="wishes" size={25}/><span>Your launched wishes will appear here.</span></div>}</div>
    <button className="wallet-disconnect" onClick={disconnect} disabled={!!busy}><Icon name="logout" size={18}/> Disconnect wallet</button>
  </>}
  {busy&&<div className="wallet-feedback" role="status"><span className="wallet-spinner"/>{busy}</div>}
  {error&&<div className="wallet-error" role="alert">{error}</div>}
 </section></div>
}
