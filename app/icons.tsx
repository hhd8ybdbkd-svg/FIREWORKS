import { useId, type ReactNode } from 'react';
export type IconName='burst'|'sound'|'mute'|'info'|'tune'|'launch'|'pause'|'play'|'copy'|'check'|'close'|'globe'|'message'|'clock'|'share'|'spark'|'ring'|'cascade'|'tap'|'arrow'|'x'|'replay'|'wishes'|'style'|'solana'|'wallet'|'shield'|'lock'|'logout'|'history'|'github'|'gitbook'|'heart'|'liked'|'menu'|'external';

export function Icon({name,size=24,className}: {name:IconName,size?:number,className?:string}){
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,'');
 const ink='url(#g'+id+')';
 const accentInk='url(#a'+id+')';
 const highlight='url(#h'+id+')';
 const line={stroke:ink,strokeWidth:1.65,strokeLinecap:'round' as const,strokeLinejoin:'round' as const,fill:'none'};
 const fine={stroke:accentInk,strokeWidth:1.5,strokeLinecap:'round' as const,strokeLinejoin:'round' as const,fill:'none'};
 const spark=(cx:number,cy:number,r:number)=>`M${cx} ${cy-r}Q${cx+.4} ${cy-.4} ${cx+r} ${cy}Q${cx+.4} ${cy+.4} ${cx} ${cy+r}Q${cx-.4} ${cy+.4} ${cx-r} ${cy}Q${cx-.4} ${cy-.4} ${cx} ${cy-r}Z`;
 let art:ReactNode;
 switch(name){
 case 'wallet':
  art=<><path d="M4.6 6.4 15.8 3.2a2.1 2.1 0 0 1 2.6 1.5l.5 2" {...fine}/><rect x="2.7" y="6.8" width="18.2" height="13.8" rx="3.1" fill={ink} fillOpacity=".10" stroke={ink} strokeWidth="1.65"/><path d="M16 11.1h5.3v5.3H16a2.65 2.65 0 0 1 0-5.3Z" fill={ink} fillOpacity=".22" stroke={accentInk} strokeWidth="1.35"/><circle cx="16.2" cy="13.75" r="1.05" fill={accentInk}/></>;break;
 case 'shield':
  art=<><path d="M12 2.8 20 6v6.2c0 4.8-3.5 7.7-8 9.1-4.5-1.4-8-4.3-8-9.1V6Z" fill={ink} fillOpacity=".16" stroke={ink} strokeWidth="1.65" strokeLinejoin="round"/><path d="m8 12.1 2.8 2.9 5.2-5.5" {...fine} strokeWidth="1.8"/></>;break;
 case 'lock':
  art=<><rect x="5" y="10" width="14" height="11" rx="2.8" fill={ink} fillOpacity=".1" stroke={ink} strokeWidth="1.65"/><path d="M8 10V7a4 4 0 0 1 8 0v3" {...line}/><path d="M12 14.3v3.2" {...fine} strokeWidth="2"/></>;break;
 case 'logout':
  art=<><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M10 12h10m-4-4 4 4-4 4" {...line}/></>;break;
 case 'history':
  art=<><path d="M4 10a8.4 8.4 0 1 1 1.8 7.4M4 5v5h5" {...line}/><path d="M12 7.1v5.5l3.4 2" {...fine}/></>;break;
 case 'solana':
  art=<><path d="M5.2 4.2h16.3l-3.1 3.2H2.1l3.1-3.2ZM2.1 10.4h16.3l3.1 3.2H5.2l-3.1-3.2ZM5.2 16.6h16.3l-3.1 3.2H2.1l3.1-3.2Z" fill={ink}/><path d="M5.5 4.7h15.1M3 10.9h15M5.5 17.1h15.1" stroke={accentInk} strokeWidth=".45" strokeLinecap="round" opacity=".8"/></>;break;
 case 'burst':
  art=<><g>{Array.from({length:8},(_,i)=>{
    const a=i*Math.PI/4-Math.PI/2,outer=i%2===0?10.2:9.65,inner=2.65,half=i%2===0?1.64:1.38;
    const px=(r:number,t:number)=>12+Math.cos(a)*r-Math.sin(a)*t;
    const py=(r:number,t:number)=>12+Math.sin(a)*r+Math.cos(a)*t;
    const pt=(r:number,t:number)=>px(r,t).toFixed(2)+','+py(r,t).toFixed(2);
    const colors=[
      ['#b655ff','#6515cc','#e8c6ff'],['#8d49f4','#1fbf99','#93ffdb'],
      ['#26b987','#0aa76a','#b8ffe0'],['#087c52','#24e5a2','#97ffd2'],
      ['#04784b','#16c27e','#aeffdb'],['#773be1','#23bc9d','#b1ffe4'],
      ['#5b13be','#a647f2','#e1b4ff'],['#6113c4','#ab4fff','#f0c6ff']
    ][i],rid='ray'+id+i;
    return <g key={i}><defs><linearGradient id={rid} x1={px(inner,0)} y1={py(inner,0)} x2={px(outer,0)} y2={py(outer,0)} gradientUnits="userSpaceOnUse"><stop stopColor={colors[2]}/><stop offset=".28" stopColor={colors[0]}/><stop offset=".69" stopColor={colors[1]}/><stop offset="1" stopColor={colors[0]}/></linearGradient></defs>
     <path d={'M '+pt(inner,0)+' L '+pt(outer,-half)+' Q '+pt(outer+.4,0)+' '+pt(outer,half)+' Z'} fill={'url(#'+rid+')'} stroke={colors[2]} strokeOpacity=".47" strokeWidth=".35"/>
     <path d={'M '+pt(inner,0)+' L '+pt(outer,0)+' L '+pt(outer,half)+' Z'} fill={colors[2]} opacity=".25"/>
     <path d={'M '+pt(inner+.75,0)+' L '+pt(outer-.2,half*.8)} stroke={colors[2]} strokeWidth=".42" opacity=".8" strokeLinecap="round"/></g>
  })}</g><path d={spark(12,12,4.2)} fill={accentInk}/><path d={spark(12,12,2.1)} fill="#f3fff9" opacity=".9"/></>;break;
 case 'launch':
  art=<><path d="M10 15.1 8.9 14l-2.7-2.7c2.4-5.8 6.7-9 13.9-8.9.4 6.5-2.7 11.1-8.5 13.8l-1.6-1.1Z" {...line}/><path d="m8 10.1-3.1 1L2.8 15l4.3-.9m8.9-2.2-1 4.7-3.8 3.1.5-3.3" {...line}/><circle cx="15.3" cy="7.5" r="2" {...fine}/><path d="M6.5 17.5 3 21m5.7-2.8-1.6 2.4m-2.5-4.1-2.1 1.8" {...fine}/><path d={spark(21,14.4,1.5)} fill={accentInk}/></>;break;
 case 'sound':case 'mute':
  art=<><path d="M3.3 8.6h3.8l4.8-4.1c.75-.64 1.6-.15 1.6.78v13.44c0 .93-.85 1.42-1.6.78l-4.8-4.1H3.3a1.4 1.4 0 0 1-1.4-1.4V10a1.4 1.4 0 0 1 1.4-1.4Z" fill={ink} fillOpacity=".24" stroke={ink} strokeWidth="1.5" strokeLinejoin="round"/><path d="M7.1 8.6v6.8M8.2 7.7l3.75-3.1v14.8" stroke={highlight} strokeWidth=".8" fill="none" strokeLinecap="round"/>{name==='sound'?<><path d="M16.5 8.3a5.2 5.2 0 0 1 0 7.4" {...fine} strokeWidth="1.7"/><path d="M19.2 5.3a9.5 9.5 0 0 1 0 13.4" {...line}/></>:<path d="m16.7 9.3 4.7 5.4m0-5.4-4.7 5.4" {...fine} strokeWidth="1.7"/>}</>;break;
 case 'info':
  art=<><circle cx="12" cy="12" r="8.7" fill={ink} fillOpacity=".08" stroke={ink} strokeWidth="1.6"/><path d="M9.9 16.8h4.2m-2.1-.2v-6.1h-1.35" {...line}/><path d="m12 6.4 1.15 1.15L12 8.7l-1.15-1.15Z" fill={accentInk}/><path d="M5.5 6.45a8.6 8.6 0 0 1 5.1-3.1" stroke={highlight} strokeWidth=".65" fill="none" strokeLinecap="round"/></>;break;
 case 'style':case 'tune':
  art=<><path d="M3.1 6h17.8M3.1 12h17.8M3.1 18h17.8" {...line} opacity=".68"/><path d="m8 3.3 2.7 2.7L8 8.7 5.3 6Zm8.2 6 2.7 2.7-2.7 2.7-2.7-2.7Zm-5.9 6L13 18l-2.7 2.7L7.6 18Z" fill={ink} stroke={accentInk} strokeWidth=".55"/><path d="m8 3.3 2.7 2.7H8Zm8.2 6 2.7 2.7h-2.7Zm-5.9 6L13 18h-2.7Z" fill={highlight}/></>;break;
 case 'pause':
  art=<><path d="M6.7 5.7 9.7 4.6v14.1l-3 1.1Zm7.6 0 3-1.1v14.1l-3 1.1Z" fill={ink} stroke={accentInk} strokeWidth=".5" strokeLinejoin="round"/><path d="M8.9 5.6v12.7m7.6-12.7v12.7" stroke={highlight} strokeWidth=".65" strokeLinecap="round"/></>;break;
 case 'play':
  art=<><path d="M7.3 4.5 20 12 7.3 19.5Z" fill={ink} stroke={accentInk} strokeWidth=".65" strokeLinejoin="round"/><path d="M7.3 4.5 20 12H8.5Z" fill={highlight} opacity=".75"/></>;break;
 case 'replay':
  art=<><path d="M4.6 10a7.65 7.65 0 1 1 1.8 7.5" {...line}/><path d="M4.6 4.7V10h5.3" {...line}/><path d="m12 8.7 3.4 3.3-3.4 3.3" {...fine}/></>;break;
 case 'copy':
  art=<><path d="M15.5 3.6H6.7L3.8 6.5v9.2" {...fine}/><path d="M10.2 7.4h9.4v10.1l-2.9 2.9H7.3V10.3Z" fill={ink} fillOpacity=".12" stroke={ink} strokeWidth="1.5" strokeLinejoin="round"/><path d="M7.3 10.3h2.9V7.4m6.5 13v-2.9h2.9M11.1 13h5.3m-5.3 3.2h4" {...fine}/></>;break;
 case 'check':
  art=<><path d="m5.5 12.2 4 4.1 9-9.2" {...line} strokeWidth="1.9"/><path d="m15.9 9.7 2.6-2.6" {...fine} strokeWidth="1.9"/></>;break;
 case 'close':
  art=<><path d="m6.6 6.6 10.8 10.8m0-10.8L6.6 17.4" {...line} strokeWidth="1.7"/></>;break;
 case 'globe':
  art=<><circle cx="12" cy="12" r="9" {...line}/><ellipse cx="12" cy="12" rx="4" ry="9" {...fine}/><path d="M3.6 8.9h16.8M3.6 15.1h16.8" {...line}/></>;break;
 case 'message':
  art=<><path d="M6.4 4.8h11.2a3.9 3.9 0 0 1 3.9 3.9v5.4a3.9 3.9 0 0 1-3.9 3.9h-5.3l-4.6 3.05V18H6.4a3.9 3.9 0 0 1-3.9-3.9V8.7a3.9 3.9 0 0 1 3.9-3.9Z" {...line}/><path d="M7.3 10.1h9.4m-9.4 3.8h6" {...fine}/></>;break;
 case 'wishes':
  art=<><path d="M18.7 15.4a4.5 4.5 0 0 1-4.3 3.2H9.8l-4.7 2.9v-2.9h-.8A3.8 3.8 0 0 1 .8 14.8V8.6a3.8 3.8 0 0 1 3.8-3.8h7.8" {...line} transform="translate(1 0)"/><path d={spark(18.9,7.4,4)} stroke={accentInk} strokeWidth="1.25" fill={accentInk} fillOpacity=".15"/><path d="M7.1 10.4h6.3m-6.3 4h8.3" {...fine}/></>;break;
 case 'clock':
  art=<><circle cx="12" cy="12" r="9" {...line}/><path d="M12 6.5v5.8l3.7 2.2" {...line}/><path d="M12 3.1v1.5m0 14.8v1.5M3.1 12h1.5m14.8 0h1.5" {...fine}/></>;break;
 case 'share':
  art=<><path d="M12 14.7V3.3m-4 4 4-4 4 4M6.5 10H5a2 2 0 0 0-2 2v6a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-6a2 2 0 0 0-2-2h-1.5" {...line}/><path d="M12 3.3v4" {...fine}/></>;break;
 case 'spark':
  art=<><path d={spark(10.3,12.5,6.8)} fill={ink} stroke={accentInk} strokeWidth=".45"/><path d="M10.3 5.7v6.8l6.8 0Q11 11.6 10.3 5.7ZM10.3 19.3v-6.8H3.5Q9.7 13.6 10.3 19.3Z" fill={highlight} opacity=".76"/><path d={spark(19.2,5.1,2.75)+spark(19.3,19.1,1.8)} fill={accentInk}/><path d={spark(10.3,12.5,1.4)} fill="#f0fff9" opacity=".9"/></>;break;
 case 'ring':
  art=<><circle cx="12" cy="12" r="8.5" {...line} strokeDasharray=".7 3.4"/><circle cx="12" cy="12" r="5.3" {...fine} opacity=".45"/><path d={spark(12,12,2.4)} fill={accentInk}/></>;break;
 case 'cascade':
  art=<><path d="M12 4.5C7 3.4 3 8.6 3 15.8m9-11.3C8.6 5 7 11 7 19m5-14.5V20m0-15.5C15.4 5 17 11 17 19m-5-14.5c5-1.1 9 4.1 9 11.3" {...line}/><path d={spark(12,4.5,2)+spark(3,19,1)+spark(21,19,1)} fill={accentInk}/></>;break;
 case 'tap':
  art=<><path d="M9 12.5V6.3a1.8 1.8 0 0 1 3.6 0v5.2l.8-.9c.7-.6 1.6-.6 2.3 0l.6.5c.8-.65 2-.4 2.6.3l.6.6c1.2-.35 2.1.5 2.1 1.7v3.2c0 3-1.9 5-5.5 5h-2.7c-2.2 0-3.8-1.4-5-3.4L6 14.2c-.7-1.1.4-2.5 1.6-1.85L9 13" {...line}/><path d="M5.2 6.2H2.9m3.3-3-1.5-1.5m10.9 1.7 1.4-1.7" {...fine}/></>;break;
 case 'arrow':
  art=<path d="m9 6 6 6-6 6" {...line}/>;break;
 case 'heart':
 case 'liked':
  art=<path {...line} fill={name==='liked'?ink:'none'} d="M12 21C9 18.5 2 14 2 8.5a5.5 5.5 0 0 1 10-3.1 5.5 5.5 0 0 1 10 3.1C22 14 15 18.5 12 21Z"/>;break;
 case 'menu':
  art=<path {...line} strokeWidth={2} d="M3.5 5.5h17M3.5 12h17M3.5 18.5h17"/>;break;
 case 'external':
  art=<path {...line} strokeWidth={2} d="M5 19 18.5 5.5M7 5.5h11.5V17"/>;break;
 case 'github':
  art=<path fill={ink} d="M12 1.5a10.5 10.5 0 0 0-3.32 20.46c.52.1.72-.23.72-.51v-1.96c-2.93.64-3.55-1.24-3.55-1.24-.48-1.21-1.17-1.54-1.17-1.54-.95-.65.07-.64.07-.64 1.05.08 1.61 1.09 1.61 1.09.94 1.61 2.46 1.14 3.06.87.1-.68.37-1.14.67-1.4-2.34-.26-4.79-1.17-4.79-5.19 0-1.15.41-2.09 1.08-2.82-.11-.27-.47-1.34.11-2.79 0 0 .88-.28 2.89 1.08a10 10 0 0 1 5.26 0c2-1.36 2.88-1.08 2.88-1.08.58 1.45.22 2.52.11 2.79.68.73 1.08 1.67 1.08 2.82 0 4.03-2.46 4.92-4.8 5.18.38.33.71.96.71 1.95v2.88c0 .28.19.61.72.51A10.5 10.5 0 0 0 12 1.5Z"/>;break;
 case 'gitbook':
  art=<g><path fill={ink} d="M2.1 7.6 12 2.3a2 2 0 0 1 1.9 0l8 4.35a.95.95 0 0 1 0 1.68L12 13.7a2 2 0 0 1-1.9 0l-8-4.4a.96.96 0 0 1 0-1.7Z"/><path {...line} d="M21.7 11.6 12 16.8a2 2 0 0 1-1.9 0L4 13.5a1.65 1.65 0 0 0-1.6 2.9l7.7 4.2a2 2 0 0 0 1.9 0l9.7-5.2"/><path {...fine} d="m8 8.5 4.6-2.45"/></g>;break;
 case 'x':
  art=<path d="M3 3h5.2l5.1 6.6L19 3h2l-6.8 8L21.5 21h-5.2l-5.6-7.4L4.4 21H2.3l7.5-8.8L3 3Zm4.3 1.6H6l11.2 14.8h1.3L7.3 4.6Z" fill={ink} stroke={accentInk} strokeWidth=".28" strokeLinejoin="round"/>;break;
 }
 return <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true"><defs><linearGradient id={'g'+id} x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse"><stop stopColor="#b369ff"/><stop offset=".2" stopColor="#e0b5ff"/><stop offset=".43" stopColor="#af82fa"/><stop offset=".62" stopColor="#6ad9c9"/><stop offset=".82" stopColor="#4effbc"/><stop offset="1" stopColor="#17cb88"/></linearGradient><linearGradient id={'a'+id} x1="2" y1="0" x2="24" y2="22" gradientUnits="userSpaceOnUse"><stop stopColor="#c081ff"/><stop offset=".32" stopColor="#e7c7ff"/><stop offset=".62" stopColor="#a2ffe1"/><stop offset="1" stopColor="#21e59d"/></linearGradient><linearGradient id={'h'+id} x1="2" y1="0" x2="22" y2="22" gradientUnits="userSpaceOnUse"><stop stopColor="#f4dcff" stopOpacity=".95"/><stop offset=".47" stopColor="#d6b8ff" stopOpacity=".3"/><stop offset="1" stopColor="#b7ffe7" stopOpacity=".85"/></linearGradient></defs>{art}</svg>;
}

export function BrandMark({size=38}:{size?:number}){
 return <picture className="brand-picture"><source media="(prefers-reduced-motion: reduce)" srcSet="/fireworks-logo.webp"/><img className="brand-mark" width={size} height={size} src="/fireworks-logo-animated.gif" alt="" aria-hidden="true" loading="eager" decoding="async"/></picture>;
}
