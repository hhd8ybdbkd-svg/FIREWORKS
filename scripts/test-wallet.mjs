import assert from 'node:assert/strict';
import {generateKeyPairSync,sign} from 'node:crypto';
import {decodeWalletAddress,verifyWalletSignature,parseHolderResponse,parseHoldingResponse,formatHoldingAmount,randomHex,hashString} from '../lib/wallet-crypto.ts';
function encode58(bytes){const alphabet='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';let n=BigInt('0x'+Buffer.from(bytes).toString('hex')),ret='';while(n){ret=alphabet[Number(n%58n)]+ret;n/=58n;}let lead=0;while(bytes[lead]===0)lead++;return '1'.repeat(lead)+ret;}
const {publicKey,privateKey}=generateKeyPairSync('ed25519'),pub=publicKey.export({format:'der',type:'spki'}).subarray(-32),address=encode58(pub);
const mint=encode58(new Uint8Array(32).fill(7));
assert.deepEqual(Buffer.from(decodeWalletAddress(address)),pub);
assert.equal(decodeWalletAddress('not a wallet'),null);
const message='WISH verification '+randomHex();
const signature=sign(null,Buffer.from(message),privateKey).toString('base64');
assert.equal(await verifyWalletSignature(address,message,signature),true);
assert.equal(await verifyWalletSignature(address,message+'changed',signature),false);
assert.equal(await verifyWalletSignature(address,message,Buffer.alloc(64).toString('base64')),false);
assert.equal((await hashString('session')).length,64);
const token=(amount,owner=address,tokenMint=mint,decimals=6)=>({account:{data:{parsed:{info:{owner,mint:tokenMint,tokenAmount:{amount,decimals}}}}}});
const data=(...value)=>({result:{value}});
assert.equal(parseHolderResponse(data(token('1')),address,mint),'holder');
assert.equal(parseHolderResponse(data(token('0'),token('100')),address,mint),'holder');
assert.equal(parseHolderResponse(data(token('0')),address,mint),'nonholder');
assert.equal(parseHolderResponse(data(),address,mint),'nonholder');
assert.equal(parseHolderResponse(data(token('1','wrong')),address,mint),'unavailable');
assert.equal(parseHolderResponse(data(token('1',address,'wrong')),address,mint),'unavailable');
assert.equal(parseHolderResponse(data(token('bad')),address,mint),'unavailable');
assert.equal(parseHolderResponse({error:'rate limited'},address,mint),'unavailable');
console.log('PASS: native Ed25519 signatures, invalid signatures, wallet address decoding, positive/zero/malformed/mismatched RPC holdings, session hashes.');

import {walletBrowseLink,redirectWalletFromQuery} from '../lib/wallet-redirect.ts';
assert.deepEqual(parseHoldingResponse(data(token('123456789'),token('1000001')),address,mint),{status:'holder',balanceAtomic:'124456790',tokenDecimals:6});
assert.equal(formatHoldingAmount('124456790',6),'124.45679');
assert.equal(formatHoldingAmount('12345678901234567890000',6),'12,345,678,901,234,567.89');
assert.equal(parseHoldingResponse(data(token('1'),token('1',address,mint,9)),address,mint).status,'unavailable');
for(const name of ['Phantom','Solflare']){const link=new URL(walletBrowseLink(name,'https://wish.gokudev.chatgpt.site/?wishId=example'));const dest=new URL(decodeURIComponent(link.pathname.split('/').at(-1)));assert.equal(redirectWalletFromQuery(dest.search),name);assert.equal(dest.searchParams.get('wishId'),'example');assert.equal(link.searchParams.get('ref'),'https://wish.gokudev.chatgpt.site');assert.equal(link.origin,name==='Phantom'?'https://phantom.com':'https://solflare.com');}
console.log('PASS: exact multi-account token balances and official mobile handoff links.');
