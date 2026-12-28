export type RedirectWallet='Phantom'|'Solflare';
export function redirectWalletFromQuery(search:string):RedirectWallet|null{
 const name=new URLSearchParams(search).get('wallet');
 return name==='phantom'?'Phantom':name==='solflare'?'Solflare':null;
}
export function walletBrowseLink(name:RedirectWallet,siteUrl:string){
 const url=new URL(siteUrl);url.searchParams.set('wallet',name.toLowerCase());
 const base=name==='Phantom'?'https://phantom.com/ul/browse/':'https://solflare.com/ul/v1/browse/';
 return base+encodeURIComponent(url.toString())+'?ref='+encodeURIComponent(url.origin);
}
