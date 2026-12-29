'use client';
import { Component,type ReactNode,useState,useEffect,useRef,useCallback } from 'react';
import { Icon, BrandMark } from './icons';
import {PRESETS,presetFor,type PresetId,type Preset} from './firework-presets';
import {drawPortrait,drawRocket,BURST_LIFE} from './portrait-fireworks';
import { FireworkPreview, WishFirework } from './firework-preview';
import {formatHoldingAmount,shortWallet} from '../lib/wallet-crypto';
import {useWallet,type WalletWish} from './wallet-client';
import {WalletDialog} from './wallet-dialog';
import {TOKEN_LABEL,CONTRACT_ADDRESS,SLOGAN,REWARDS,VOTING_END} from '../lib/fireworks-config';

const X_PROFILE_URL: string = 'https://x.com/fireworksmeme';

const X_LINK = X_PROFILE_URL || 'https://x.com/intent/tweet?text='+encodeURIComponent('$FIREWORKS | '+SLOGAN)+'&url='+encodeURIComponent('https://fireworkscoin.fun');
const INTRO_DURATION = 4000;
type Launch=WalletWish & {likes?:number;liked?:boolean};
type Rocket={id:PresetId;x:number;y:number;tx:number;ty:number;start:number;duration:number;message?:Launch};
type Formation={id:PresetId;x:number;y:number;start:number;message?:Launch};
const rand=(a:number,b:number)=>a+Math.random()*(b-a);
function FireworkSky({register,onSound,ambient,sound}:{register:(fn:(item?:Launch,x?:number,y?:number)=>void)=>void;onSound:()=>void;ambient:boolean;sound:boolean}){
 const ref=useRef<HTMLCanvasElement>(null);
 const local=useRef({ambient,sound,onSound});
 useEffect(()=>{local.current={ambient,sound,onSound}},[ambient,sound,onSound]);
 useEffect(()=>{
  const canvas=ref.current!,ctx=canvas.getContext('2d',{alpha:true})!;
  let w=0,h=0,frame=0,lastPaint=0,nextAuto=0,autoIndex=0;
  let rockets:Rocket[]=[],formations:Formation[]=[];
  const fit=()=>{const r=canvas.getBoundingClientRect();w=r.width;h=r.height;const dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)};
  const observer=new ResizeObserver(fit);observer.observe(canvas);fit();
  const diameter=()=>Math.min(w*.70,h*(w<=480?.76:.87),318);
  const launch=(item?:Launch,px?:number,py?:number)=>{
   if(!w||!h)return;
   const now=performance.now(),id=item?presetFor(item.color).id:PRESETS[autoIndex++%PRESETS.length].id;
   const size=diameter(),margin=size*.51;
   // Keep the entire shape below the countdown and above the skyline.
   const tx=Math.max(margin,Math.min(w-margin,(px??rand(.35,.65))*w));
   const ty=Math.max(size*.49,Math.min((w<=480?h*.80:h)-size*.49,(py??.47)*h));
   if(item){rockets=rockets.filter(r=>r.message&&r.message.id!=='preview');formations=formations.filter(f=>f.message&&f.message.id!=='preview');
     // A just-selected or manually launched portrait gets the sky to itself.
     if(item.id==='preview'||px!==undefined){rockets=[];formations=[];}
   }
   if(rockets.length>=2)return;
   rockets.push({id,x:tx+rand(-w*.1,w*.1),y:h*.99,tx,ty,start:now,duration:rand(630,830),message:item});
   nextAuto=Math.max(nextAuto,now+5300);
  };
  register(launch);
  const draw=(now:number)=>{
   frame=requestAnimationFrame(draw);
   if(!w||!h||document.hidden||now-lastPaint<24)return;lastPaint=now;
   if(!nextAuto)nextAuto=now+3750;
   if(local.current.ambient&&now>=nextAuto&&rockets.length===0&&formations.length===0)launch();
   ctx.clearRect(0,0,w,h);
   for(const rocket of rockets){
    const t=Math.min(1,(now-rocket.start)/rocket.duration);
    const progress=(1-Math.pow(1-t,1.7)),old=Math.max(0,t-.04),previous=1-Math.pow(1-old,1.7);
    const position=(p:number)=>[rocket.x+(rocket.tx-rocket.x)*p+Math.sin(p*Math.PI)*w*.028,rocket.y+(rocket.ty-rocket.y)*p];
    const [x,y]=position(progress),[ox,oy]=position(previous);
    drawRocket(ctx,rocket.id,x,y,ox,oy,t,Math.min(1.45,diameter()/160));
    if(t>=1){formations.push({id:rocket.id,x:rocket.tx,y:rocket.ty,start:now,message:rocket.message});if(local.current.sound)local.current.onSound();}
   }
   rockets=rockets.filter(r=>now-r.start<r.duration);
   formations=formations.filter(f=>(now-f.start)/1000<BURST_LIFE);
   for(const f of formations){
    const age=(now-f.start)/1000;
    drawPortrait(ctx,f.id,f.x,f.y,diameter(),age);
   }
   // The wish appears as the portrait fades, so it never obscures the character.
   const shown=formations.findLast(f=>f.message&&f.message.id!=='preview'&&(now-f.start)>2550);
   if(shown?.message){
    const age=(now-shown.start)/1000,alpha=Math.min(1,(age-2.55)*3,(BURST_LIFE-age)*2);
    ctx.save();ctx.globalAlpha=Math.max(0,alpha);ctx.textAlign='center';ctx.textBaseline='middle';
    const font=Math.min(15,Math.max(12,w/30)),maxW=Math.min(w-26,290);ctx.font='600 '+font+'px system-ui';const width=Math.min(maxW,Math.max(112,ctx.measureText(shown.message.wish).width+26));
    const x=Math.max(width/2+6,Math.min(w-width/2-6,shown.x)),y=h*.83;
    ctx.fillStyle='rgba(9,12,22,.86)';ctx.beginPath();ctx.roundRect(x-width/2,y-13,width,40,9);ctx.fill();
    ctx.fillStyle=presetFor(shown.id).color;ctx.font='600 10px system-ui';ctx.fillText(shortWallet(shown.message.walletAddress),x,y-1,width-14);
    ctx.fillStyle='#fff9f3';ctx.font='600 '+font+'px system-ui';ctx.fillText(shown.message.wish,x,y+14,width-15);ctx.restore();
   }
  };
  frame=requestAnimationFrame(draw);
  return()=>{cancelAnimationFrame(frame);observer.disconnect()};
 },[register]);
 return <canvas ref={ref} className="fireworks" aria-label="Animated meme firework particle portraits"/>;
}

function countdown(d:number){const s=Math.max(0,Math.ceil(d/1000));return [Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60]}
function timeAgo(t:number){const n=Math.max(0,Math.floor((Date.now()-t)/60000));return n===0?'Just now':n<60?`${n}m ago`:n<1440?`${Math.floor(n/60)}h ago`:`${Math.floor(n/1440)}d ago`;}
const INTRO_BURSTS:PresetId[]=['ponke','dogwifhat','fwog','popcat'];
function IntroLoader(){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current,ctx=canvas?.getContext('2d',{alpha:true});if(!canvas||!ctx)return;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w=0,h=0,frame=0,last=0;
    const start=performance.now(),slot=INTRO_DURATION/INTRO_BURSTS.length;
    const fit=()=>{const r=canvas.getBoundingClientRect();w=r.width;h=r.height;
      const dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);
      if(reduced)drawPortrait(ctx,INTRO_BURSTS[0],w*.5,h*.47,Math.min(w*.79,h*.76),1,true,true);
    };
    const observer=new ResizeObserver(fit);observer.observe(canvas);fit();
    const paint=(now:number)=>{
      frame=requestAnimationFrame(paint);
      if(!w||!h||now-last<16)return;last=now;
      const elapsed=Math.max(0,now-start);ctx.clearRect(0,0,w,h);
      const n=Math.min(INTRO_BURSTS.length-1,Math.floor(elapsed/slot));
      const t=Math.min(1,(elapsed-n*slot)/slot),size=Math.min(w*.87,h*.87),cy=h*.48,cx=w*.5,id=INTRO_BURSTS[n];
      // One centered firework at a time: gradual ignition, recognizable particle shape, then fade.
      const age=t<.26?.08+t/.26*.62:t<.73?.7+(t-.26)/.47*.65:1.35+(t-.73)/.27*2.9;
      drawPortrait(ctx,id,cx,cy,size,age,true,false);

    };
    if(!reduced)frame=requestAnimationFrame(paint);
    return()=>{cancelAnimationFrame(frame);observer.disconnect()};
  },[]);
  return <div className="intro-screen" role="status" aria-label="Loading FIREWORKS">
    <div className="intro-atmosphere" aria-hidden="true"/>
    <div className="intro-stars" aria-hidden="true">{Array.from({length:30},(_,i)=><i key={i} style={{'--sx':((i*37+9)%100)+'%','--sy':((i*23+11)%100)+'%','--sd':((i%7)*.19)+'s','--ss':(i%4===0?'2px':'1px')} as React.CSSProperties}/>)}</div>
    <div className="intro-content">
      <div className="intro-showcase" aria-hidden="true"><canvas ref={ref} className="intro-fireworks"/></div>
      <div className="intro-brand"><span className="intro-year">2027</span><strong>FIREWORKS</strong><p>Light up the sky with your $FIREWORKS</p></div>
      <div className="intro-progress" aria-hidden="true"><span/></div>
    </div>
  </div>
}
class FilmBoundary extends Component<{children:ReactNode;dismiss:()=>void}>{
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true}}
  componentDidCatch(){this.props.dismiss()}
  render(){return this.state.failed?null:this.props.children}
}
function IntroFilm({dismiss}:{dismiss:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null), film=useRef<HTMLVideoElement>(null);
  const [playing,setPlaying]=useState(false);
  const [silent,setSilent]=useState(false);
  const [blocked,setBlocked]=useState(false);
  const [source,setSource]=useState<'mp4'|'download'|'webm'|'failed'>('mp4');
  const [waiting,setWaiting]=useState(false);
  const appleTouch=typeof navigator!=='undefined'&&(/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1));
  const mp4=appleTouch?'https://fireworkscoin.fun/skyline-mobile.mp4':'https://fireworkscoin.fun/skyline.mp4';
  const startFilm=useCallback(()=>{
    const video=film.current;
    if(!video||!video.getAttribute('src'))return;
    video.muted=false;
    setSilent(false);
    void video.play().catch(()=>{if(video===film.current&&video.paused)setBlocked(true)});
  },[]);
  useEffect(()=>{
    const panel=dialog.current!,video=film.current!;
    if(typeof panel.showModal==='function')panel.showModal();
    else panel.setAttribute('open','');
    return ()=>{video.pause();panel.close?.()};
  },[]);
  useEffect(()=>{
    const v=film.current!;
    if(source==='failed')return;
    const controller=new AbortController();
    let url='',timer=0;
    const next=()=>setSource(source==='mp4'?'download':source==='download'?'webm':'failed');
    const load=(src:string)=>{
      v.src=src;
      v.load();
      setBlocked(false);
      setSilent(false);
      v.muted=false;
      void v.play().catch(async error=>{
        if(controller.signal.aborted||error.name==='AbortError'||v.error)return;
        // Browsers may require a gesture for audio but allow inline muted playback.
        v.muted=true;
        setSilent(true);
        try{await v.play()}
        catch{if(!controller.signal.aborted&&v.paused)setBlocked(true)}
      });
      timer=window.setTimeout(()=>{if(!v.currentTime&&v.readyState<2)next()},10000);
    };
    setPlaying(false);
    setWaiting(source==='download');
    if(source==='download'){
      // A local blob also works when a proxy ignores Safari's byte range requests.
      v.removeAttribute('src');
      timer=window.setTimeout(()=>controller.abort(),30000);
      void fetch(mp4,{signal:controller.signal}).then(response=>{
        if(!response.ok)throw Error();
        return response.blob();
      }).then(blob=>{
        if(controller.signal.aborted)return;
        window.clearTimeout(timer);
        url=URL.createObjectURL(blob.slice(0,blob.size,'video/mp4'));
        setWaiting(false);
        load(url);
      }).catch(()=>{if(film.current===v)setSource(s=>s==='download'?'webm':s)});
    }else load(source==='mp4'?mp4:'https://fireworkscoin.fun/skyline.webm');
    return ()=>{controller.abort();window.clearTimeout(timer);if(url)URL.revokeObjectURL(url)};
  },[source,mp4]);
  return <dialog ref={dialog} className="sky-film" aria-label="FIREWORKS film"
    onCancel={dismiss} onClick={e=>{if(e.target===e.currentTarget)dismiss()}}>
    <div>
      <header><BrandMark size={30}/><strong>$FIREWORKS</strong>
        <button type="button" aria-label="Close video" onClick={dismiss}><Icon name="close" size={22}/></button>
      </header>
      <div className="film-frame">
        <video ref={film} autoPlay playsInline preload="auto" disablePictureInPicture disableRemotePlayback poster="https://fireworkscoin.fun/solana-fireworks-2027.jpg"
          onPlaying={()=>{setPlaying(true);setBlocked(false)}} onTimeUpdate={e=>{const v=e.currentTarget;if(v.currentTime>0&&!v.paused)setPlaying(true)}}
          onPause={e=>{setPlaying(false);if(e.currentTarget.currentTime>0)setBlocked(true)}} onEnded={dismiss}
          onError={e=>{if(e.currentTarget.error)setSource(s=>s==='mp4'?'download':s==='download'?'webm':'failed')}}
          aria-label="Light up the sky with your FIREWORKS"/>
        {playing&&silent&&<div className="film-sound" role="button" tabIndex={0} onClick={startFilm}
          onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();startFilm()}}}>Tap for sound</div>}
        {!playing&&(source==='failed'?<a className="film-gesture" href={mp4}>Open the film ↗</a>:
          <div className="film-gesture" role="button" tabIndex={0} onClick={startFilm}
            onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();startFilm()}}}>
            {waiting?'Loading film…':blocked?'Tap to watch with sound':''}
          </div>)}
      </div>
    </div>
  </dialog>
}
export default function Home(){
  const [filmOpen,setFilmOpen]=useState(false);
  const [introActive,setIntroActive]=useState(true);
  useEffect(()=>{
    const timer=window.setTimeout(()=>{
      const params=new URLSearchParams(location.search);
      setFilmOpen(!params.has('wishId')&&!params.has('wallet'));
      setIntroActive(false);
    },INTRO_DURATION);
    return()=>window.clearTimeout(timer)
  },[]);
  const [wish,setWish]=useState(''),[color,setColor]=useState<PresetId>('solana');
  const walletControl=useWallet(),[walletOpen,setWalletOpen]=useState(false);
  const wallet=walletControl.wallet,holder=wallet?.status==='holder';
  const openWallet=()=>{walletControl.clearError();setCustomize(false);setFeedOpen(false);setInfo(false);setWalletOpen(true)};
  const [now,setNow]=useState(0),[feed,setFeed]=useState<Launch[]>([]),[total,setTotal]=useState<number|null>(null),[connected,setConnected]=useState(false),[ambient,setAmbient]=useState(true),[sound,setSound]=useState(false),[info,setInfo]=useState(false),[customize,setCustomize]=useState(false),[feedOpen,setFeedOpen]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[shared,setShared]=useState<Launch|null>(null),[sharedOwn,setSharedOwn]=useState(false),[copied,setCopied]=useState(false),[caCopied,setCaCopied]=useState(false);
  const [ranking,setRanking]=useState(false),[top,setTop]=useState<Launch[]>([]),[revision,refresh]=useState(0);
  const [voting,setVoting]=useState(''),offset=useRef(0);
  const launcher=useRef<(item?:Launch,x?:number,y?:number)=>void>(()=>{}), known=useRef(new Set<string>()), loaded=useRef(false), client=useRef(''), audio=useRef<AudioContext|null>(null), noticeTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const register=useCallback((fn:(item?:Launch,x?:number,y?:number)=>void)=>{launcher.current=fn},[]);
  const showNotice=useCallback((msg:string)=>{setNotice(msg);if(noticeTimer.current)clearTimeout(noticeTimer.current);noticeTimer.current=setTimeout(()=>setNotice(''),4500)},[]);
  const playSound=useCallback(()=>{
    const a=audio.current;if(!a||a.state!=='running')return;
    const duration=.62;const b=a.createBuffer(1,Math.floor(a.sampleRate*duration),a.sampleRate);const data=b.getChannelData(0);
    for(let i=0;i<data.length;i++){const t=i/data.length;data[i]=(Math.random()*2-1)*Math.pow(1-t,6)*(.65+.35*Math.sin(t*145))}
    const src=a.createBufferSource(),filter=a.createBiquadFilter(),gain=a.createGain();src.buffer=b;filter.type='lowpass';filter.frequency.value=1050;gain.gain.value=.24;src.connect(filter).connect(gain).connect(a.destination);src.start();
  },[]);
  const toggleSound=async()=>{if(!sound){try{audio.current ||= new AudioContext();await audio.current.resume();setSound(true)}catch{showNotice('Sound is unavailable on this device.')}}else{setSound(false)}};
  useEffect(()=>{setNow(Date.now()+offset.current);if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)setAmbient(false);const t=setInterval(()=>setNow(Date.now()+offset.current),1000);try{const id=localStorage.getItem('fireworks-id')||localStorage.getItem('boom-id')||crypto.randomUUID();localStorage.setItem('fireworks-id',id);client.current=id;}catch{client.current=crypto.randomUUID()}
    try{const saved=PRESETS.find(p=>p.id===localStorage.getItem('fireworks-preset'));if(saved)setColor(saved.id)}catch{}
    const params=new URLSearchParams(location.search);
    if(params.has('wallet'))setWalletOpen(true);
    const wishId=params.get('wishId');
    let active=true;let replayTimer:ReturnType<typeof setTimeout>|undefined;
    if(wishId){void fetch('/api/launches?id='+encodeURIComponent(wishId),{cache:'no-store'}).then(async r=>{if(!r.ok)throw Error();const message=await r.json() as Launch;if(!active)return;setShared(message);replayTimer=setTimeout(()=>launcher.current(message,.54,.52),INTRO_DURATION+450)}).catch(()=>{if(active)setTimeout(()=>{if(active)showNotice('This wish is no longer available.')},INTRO_DURATION+300)})}
    else if(params.has('wish'))setTimeout(()=>{if(active)showNotice('This older wish link is no longer available.')},INTRO_DURATION+300);

    return()=>{active=false;clearInterval(t);clearTimeout(replayTimer)}
  },[]);
  useEffect(()=>{
    let active=true; let fetching=false;
    const poll=async()=>{if(fetching)return;fetching=true;try{const resp=await fetch('/api/launches',{cache:'no-store'});if(!resp.ok)throw Error();const data=await resp.json() as {recent:Launch[];top:Launch[];total:number;now:number};if(!active)return;offset.current=data.now-Date.now();setTop(data.top);setFeed(data.recent);setTotal(data.total);setConnected(true);
      if(loaded.current){const fresh=data.recent.filter(item=>!known.current.has(item.id)&&Date.now()-item.createdAt<30000).slice(0,4).reverse();fresh.forEach((f,i)=>setTimeout(()=>{if(active)launcher.current(f)},i*650));}
      data.recent.forEach(item=>known.current.add(item.id));loaded.current=true;
    }catch{if(active)setConnected(false)}finally{fetching=false}};
    poll();const timer=setInterval(poll,5000);return()=>{active=false;clearInterval(timer)}
  },[revision,wallet?.address]);
  useEffect(()=>{
    if(!shared?.id)return;
    const controller=new AbortController();
    const id=shared.id;
    const sync=async()=>{
      try{
        const r=await fetch('/api/launches?id='+encodeURIComponent(id),{cache:'no-store',signal:controller.signal});
        if(r.status===404&&!controller.signal.aborted)setShared(old=>old?.id===id?null:old);
        if(!r.ok)return;
        const row=await r.json() as Launch;
        if(!controller.signal.aborted)setShared(old=>old?.id===id?row:old);
      }catch{/* Keep the receipt visible during connectivity changes. */}
    };
    void sync();const timer=setInterval(sync,10000);
    return ()=>{controller.abort();clearInterval(timer)};
  },[shared?.id,wallet?.address,revision]);
  const replaceDialog=useRef<HTMLDialogElement>(null);
  const [prior,setPrior]=useState<{id:string;wish:string}|null>(null);
  const askReplace=(old:{id:string;wish:string})=>{setPrior(old);replaceDialog.current?.showModal()};
  const launch=async(e:React.FormEvent)=>{e.preventDefault();if(busy)return;
    if(holder&&walletControl.history[0]){
      if(afterNewYear){showNotice('Voting has closed. Your wish is locked.');return}
      askReplace(walletControl.history[0]);return
    }
    await sendWish();
  };
  const sendWish=async(replaceId='')=>{if(busy)return;if(!holder){openWallet();if(wallet?.mintConfigured)void walletControl.refresh();return}setBusy(true);
    try{const response=await fetch('/api/launches',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({replaceId,wish:wish.trim()||'Happy New Year 2027!',color,shape:'portrait',client:client.current||crypto.randomUUID()})});const data=await response.json() as Launch & {error?:string;prior?:{id:string;wish:string}};if(!response.ok){if(response.status===409){void walletControl.sync();if(data.prior){askReplace(data.prior);return}}if(response.status===401||response.status===403||response.status===503)void walletControl.sync();throw Error(data.error||'Unable to launch.')}const item=data;
      walletControl.remember(item);
      known.current.add(item.id);setFeed(f=>[item,...f.filter(x=>x.walletAddress!==item.walletAddress)].slice(0,40));if(!replaceId)setTotal(n=>n===null?null:n+1);setTop(rows=>rows.filter(x=>x.walletAddress!==item.walletAddress));refresh(n=>n+1);setShared(item);setSharedOwn(true);setCopied(false);launcher.current(item,.50,.53);setConnected(true);showNotice('Your wish is in the shared sky!');
      setWish('');
    }catch(err){showNotice(err instanceof Error?err.message:'Unable to launch. Try again.')}finally{setBusy(false)}
  };
  const makeLink=()=>{if(!shared)return '';const url=new URL(location.origin);url.search=new URLSearchParams({wishId:shared.id}).toString();return url.toString()};
  const copy=async()=>{try{await navigator.clipboard.writeText(makeLink());setCopied(true);setTimeout(()=>setCopied(false),2000)}catch{showNotice('Copy failed. Please try sharing on X.')}};
  const copyContract=async()=>{if(!CONTRACT_ADDRESS)return;try{await navigator.clipboard.writeText(CONTRACT_ADDRESS);setCaCopied(true);setTimeout(()=>setCaCopied(false),2000)}catch{showNotice('Could not copy the contract address. Please try again.')}};
  const shareX=()=>{window.open('https://x.com/intent/tweet?text='+encodeURIComponent((sharedOwn?'I sent my wish into the 2027 sky with $FIREWORKS.':'A wish for 2027 from the $FIREWORKS shared sky.')+'\n“'+shared?.wish+'”')+'&url='+encodeURIComponent(makeLink()),'_blank','noopener,noreferrer')};
  const numbers=countdown(now?VOTING_END-now:0);
  const activePreset=presetFor(color);
  const pickPreset=(p:Preset)=>{setColor(p.id);setCustomize(false);if(window.innerWidth<=760)window.scrollTo({top:0,behavior:'smooth'});try{localStorage.setItem('fireworks-preset',p.id)}catch{};if(holder)launcher.current({id:'preview',walletAddress:'',balanceAtomic:'0',tokenDecimals:0,wish:'',color:p.id,shape:'portrait',createdAt:Date.now()},.5,.48)};
  useEffect(()=>{if(!info&&!customize&&!feedOpen&&!walletOpen)return;const close=(e:KeyboardEvent)=>{if(e.key==='Escape'){setInfo(false);setCustomize(false);setFeedOpen(false);setWalletOpen(false)}};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)},[info,customize,feedOpen,walletOpen]);
  const afterNewYear=now>0&&now>=VOTING_END;
  const replayWish=(f:Launch)=>{setFeedOpen(false);setWalletOpen(false);launcher.current(f,.52,.52);if(shared?.id!==f.id)setSharedOwn(false);setShared(f);setCopied(false);if(window.innerWidth<=760)window.scrollTo({top:0,behavior:'smooth'})};
  async function like(f:Launch){
    if(!wallet){openWallet();return}
    if(voting||afterNewYear||wallet.address===f.walletAddress)return;
    setVoting(f.id);
    try{
      const response=await fetch('/api/launches',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'like',id:f.id,liked:!f.liked})});
      const result=await response.json() as {likes:number;liked:boolean;error?:string};
      if(!response.ok){if(response.status===401)openWallet();throw Error(result.error||'Could not update your like.')}
      const patch=(item:Launch)=>item.id===f.id?{...item,likes:result.likes,liked:result.liked}:item;
      setFeed(rows=>rows.map(patch));setTop(rows=>rows.map(patch));setShared(old=>old?patch(old):old);
      refresh(n=>n+1);
    }catch(err){showNotice(err instanceof Error?err.message:'Could not update your like.')}
    finally{setVoting('')}
  }
  const heart=(f:Launch)=>{
    const own=wallet?.address===f.walletAddress;
    const label=afterNewYear?'Voting closed':own?'Your wish':f.liked?'Remove like':'Like this wish';
    return <button type="button" className="like-btn" aria-pressed={!!f.liked} aria-label={label+', '+(f.likes||0)+' likes'} title={label} disabled={afterNewYear||own||voting===f.id} onClick={()=>like(f)}><Icon name={f.liked?'liked':'heart'} size={18}/>{f.likes||0}</button>
  };
  const wishRow=(f:Launch)=>{const preset=presetFor(f.color),amount=formatHoldingAmount(f.balanceAtomic,f.tokenDecimals);return <div className="wish-entry" key={f.id}><button className="wish-row verified-wish-row" onClick={()=>replayWish(f)} aria-label={'Replay '+preset.name+' wish from '+f.walletAddress+', '+amount+' '+TOKEN_LABEL+' at launch: '+f.wish}><span className="wish-symbol" style={{'--wish-color':preset.color} as React.CSSProperties}><WishFirework id={preset.id} seed={f.createdAt%9}/></span><span className="wish-body"><span className="wish-wallet-line"><span className="wish-address" title={f.walletAddress}>{shortWallet(f.walletAddress)}</span><span className="holder-badge-mini" title="Verified holder" aria-label="Verified holder"><Icon name="shield" size={13}/></span><small>{timeAgo(f.createdAt)}</small></span><span className="wish-message">{f.wish}</span><span className="wish-balance" title={'Balance at launch: '+amount+' '+TOKEN_LABEL}><Icon name="burst" size={16}/><span>{amount} <b>{TOKEN_LABEL}</b></span></span></span><span className="wish-play" aria-hidden="true"><Icon name="replay" size={18}/></span></button>{f.likes!==undefined&&heart(f)}</div>};

  return <><main className="app" inert={introActive||filmOpen}>
    <header className="topbar">
      <a className="wordmark" href="/" aria-label="FIREWORKS home"><BrandMark size={39}/><span><b>$FIREWORKS</b><small>New Year 2027</small></span></a>
      <div className="top-actions">
        <button className={'icon-btn wallet-nav'+(wallet?' wallet-connected':'')+(holder?' wallet-verified':'')} onClick={openWallet} title={wallet?'Your wallet':'Connect Wallet'} aria-label={wallet?'Your wallet':'Connect Wallet'}><Icon name={holder?'shield':'wallet'} size={23}/><span className="wallet-nav-label">{wallet?(holder?'Holder':wallet.address.slice(0,4)+'…'+wallet.address.slice(-4)):'Connect Wallet'}</span>{wallet&&<span className="wallet-nav-dot"/>}</button>
        <button className="icon-btn menu-trigger" popoverTarget="project-menu" aria-label="Menu" title="Menu">
          <Icon name="menu" size={24}/>
        </button>
      </div>
      <nav id="project-menu" popover="auto" aria-label="FIREWORKS menu" onClick={e=>{
        if((e.target as Element).closest('a,.menu-about'))e.currentTarget.hidePopover();
      }}>
        <div className="menu-head"><strong>Menu</strong><button className="icon-btn" popoverTarget="project-menu" popoverTargetAction="hide" aria-label="Close menu"><Icon name="close" size={20}/></button></div>

      <div className={'ca-block'+(CONTRACT_ADDRESS?' ca-active':'')} aria-label="Solana contract address">
        <span className="ca-label"><Icon name="solana" size={18}/><span>{CONTRACT_ADDRESS?"CA":"Contract"}</span></span>
        <span className="ca-address" title={CONTRACT_ADDRESS||'Contract address not announced'} aria-label={CONTRACT_ADDRESS||'Contract address not announced'}>{CONTRACT_ADDRESS?<><code className="ca-full">{CONTRACT_ADDRESS}</code><code className="ca-short">{CONTRACT_ADDRESS.slice(0,5)}…{CONTRACT_ADDRESS.slice(-4)}</code></>:<span>Not announced</span>}</span>
        {CONTRACT_ADDRESS&&<button type="button" className="ca-copy" onClick={copyContract} aria-label={caCopied?'Contract address copied':'Copy contract address'} title={CONTRACT_ADDRESS?(caCopied?'Copied':'Copy contract address'):'Contract address not announced'}><Icon name={caCopied?'check':'copy'} size={18}/><span>{caCopied?'Copied':'Copy'}</span></button>}
      </div>
        <div className="menu-group">
          <button type="button" className="menu-item" role="switch" aria-label="Sound" aria-checked={sound} onClick={toggleSound}>
            <Icon name={sound?'sound':'mute'} size={22}/>Sound<span className="menu-switch"/>
          </button>
          <button type="button" className="menu-item menu-about" onClick={()=>setInfo(true)}><Icon name="info" size={22}/>About FIREWORKS<Icon name="arrow" size={16}/></button>
        </div>

        {([
          ['x','Follow on X',X_LINK],
          ['github','GitHub','https://github.com/hhd8ybdbkd-svg/FIREWORKS'],
          ['gitbook','GitBook','https://docs.fireworkscoin.fun/']
        ] as const).map(([icon,label,url])=>
          <a key={icon} className="menu-item" href={url} target="_blank" rel="noopener noreferrer">
            <Icon name={icon} size={21}/><span>{label}{icon!=="x"&&<small> ({icon==="github"?"open source":"docs"})</small>}</span><Icon name="external" size={16}/>
          </a>
        )}
      </nav>
    </header>
    <div className="app-layout">
      <section className="sky" aria-label="Interactive fireworks sky" onClick={(event)=>{if(!holder)return;if((event.target as HTMLElement).closest('button,a,input,.countdown-block,.sky-top'))return;const canvas=event.currentTarget.querySelector('canvas');if(!canvas)return;const el=canvas.getBoundingClientRect();if(event.clientY<el.top)return;launcher.current({id:'preview',walletAddress:'',balanceAtomic:'0',tokenDecimals:0,wish:'',color,shape:'portrait',createdAt:Date.now()},(event.clientX-el.left)/el.width,(event.clientY-el.top)/el.height)}}>
        <div className="sky-art"/><div className="sky-atmosphere"/>
        <FireworkSky register={register} onSound={playSound} ambient={ambient&&!introActive&&!filmOpen} sound={sound}/>
        <div className="sky-mask"/>
        <div className="sky-top"><div className="live-tag"><span className={connected?'live-dot':'offline-dot'}/>{connected?'Live sky':'Connecting…'}</div><div className="sky-actions"><span className="launch-total" aria-label={total===null?'Loading total launches':total.toLocaleString()+' total launches'}><Icon name="burst" size={19}/><b>{total===null?'…':total.toLocaleString()}</b></span></div></div>
        <div className="countdown-block"><h1>{afterNewYear?'Happy New Year!':<>2027 <span>starts in</span></>}</h1><div className="countdown">{numbers.map((n,i)=><div className="timecell" key={i}><strong>{now?String(n).padStart(2,'0'):'··'}</strong><span>{['DAYS','HRS','MIN','SEC'][i]}</span></div>)}</div><div className="local-time"><Icon name="clock" size={13}/> January 1 · 00:00 UTC</div></div>
      </section>
      <aside className="side">
        <section className="control-panel" aria-label="Launch your firework">
          <div className="control-heading"><div><h2>Send your wish</h2><p>{holder?'Light up the shared sky.':'Available to $FIREWORKS holders.'}</p></div>{holder?<span className="holder-heading"><Icon name="shield" size={19}/> Holder</span>:<div className="heading-emblem"><Icon name="spark" size={31}/></div>}</div>
          <form className="composer" onSubmit={launch}>
            <div className="composer-top"><div className="wish-input"><Icon name="message" size={21}/><input aria-label="Your wish, optional" placeholder="Wish (optional)" value={wish} onChange={e=>setWish(e.target.value)} maxLength={72}/><span className="char-count">{wish.length}/72</span></div>
            <button type="button" className="customize-button" onClick={()=>setCustomize(true)} aria-label={'Choose firework style, selected '+activePreset.name}><Icon name="style" size={22}/><span>{activePreset.name}</span><span className="style-chevron" aria-hidden="true"/></button></div>
            <button type="submit" className={'launch-button'+(!holder?' launch-locked':'')} disabled={busy||!!walletControl.busy||wallet?.status==='pending'}><span className="launch-glyph"><Icon name={holder?'burst':wallet?'lock':'wallet'} size={27}/></span><span>{busy?'Launching…':holder?'Launch your firework':!wallet?'Connect wallet to launch':wallet.status==='pending'?'Launch your firework':walletControl.busy?'Checking holdings…':'Verify holdings to launch'}</span></button>
          </form>
          <div className={'launch-note'+(!holder?' gated-note':'')}><Icon name={holder?'globe':'shield'} size={16}/> {holder?'Wallet & launch balance are public':!CONTRACT_ADDRESS||wallet?.status==='pending'?'Token not announced · Launching is locked':wallet?.status==='unavailable'?'Balance check unavailable · Try again':'Holder verification · No transaction'}</div>
          {shared&&<article className="share-card" style={{'--wish-color':presetFor(shared.color).color} as React.CSSProperties}>
            <div className="receipt-head"><div className="share-status"><span className="receipt-check"><Icon name={sharedOwn?'check':'spark'} size={15}/></span><span>{sharedOwn?'Your wish':'Shared wish'}</span></div>{heart(shared)}<span className="receipt-preset">{presetFor(shared.color).name}</span></div>
            <div className="receipt-content"><div className="receipt-art"><WishFirework id={presetFor(shared.color).id}/></div><div className="receipt-copy"><p>{shared.wish}</p><small>{timeAgo(shared.createdAt)} · Verified holder</small></div></div>
            <div className="receipt-identity"><div className="receipt-wallet"><span><Icon name="shield" size={14}/> Verified wallet</span><button className="receipt-wallet-address" onClick={async()=>{try{await navigator.clipboard.writeText(shared.walletAddress);showNotice('Wallet address copied.')}catch{showNotice('Could not copy wallet address.')}}} aria-label={'Copy wallet address '+shared.walletAddress}><code>{shared.walletAddress}</code><Icon name="copy" size={15}/></button></div><div className="receipt-holdings"><span>Balance at launch</span><strong><Icon name="burst" size={20}/>{formatHoldingAmount(shared.balanceAtomic,shared.tokenDecimals)} <small>{TOKEN_LABEL}</small></strong></div></div>
            <div className="share-actions"><button onClick={()=>{launcher.current(shared,.52,.52);if(window.innerWidth<=760)window.scrollTo({top:0,behavior:'smooth'})}} className="share-btn" aria-label="Replay firework"><Icon name="replay" size={18}/><span>Replay</span></button><button onClick={copy} className="share-btn" aria-label="Copy share link"><Icon name={copied?'check':'copy'} size={18}/><span>{copied?'Copied':'Copy link'}</span></button><button onClick={shareX} className="share-btn x-btn" aria-label="Share on X"><Icon name="x" size={17}/></button></div>
          </article>}
        </section>
        <section className="activity" aria-label="Recent wishes"><div className="activity-head"><div className="activity-title"><Icon name="wishes" size={21}/><h3>Live wishes</h3></div><div className="rank-tabs"><button className="all-wishes" onClick={()=>{setRanking(true);setFeedOpen(true)}}>Top 25</button>{feed.length>0&&<button className="all-wishes" onClick={()=>{setRanking(false);setFeedOpen(true)}}>View all</button>}</div></div><p className="vote-note">{afterNewYear?'Voting has closed. The final Top 25 share the creator fees.':REWARDS}</p><div className="activity-list">{feed.length?feed.slice(0,5).map(wishRow):<div className="empty-feed"><Icon name="spark" size={19}/> {connected?'No verified wishes yet.':'Connecting to the shared sky…'}</div>}</div></section>
      </aside>
    </div>
    {notice&&<div className="toast" role="status"><Icon name="spark" size={20}/>{notice}</div>}
    {customize&&<div className="modal-backdrop" onClick={()=>setCustomize(false)}><div className="modal preset-modal" role="dialog" aria-modal="true" aria-labelledby="customize-title" onClick={e=>e.stopPropagation()}><div className="sheet-handle"/><button className="modal-close icon-btn" onClick={()=>setCustomize(false)} aria-label="Close firework picker"><Icon name="close" size={21}/></button><div className="modal-heading"><div className="modal-icon"><Icon name="burst" size={26}/></div><div><h2 id="customize-title">Choose a firework</h2><p>Tap one to select it.</p></div></div>
      <div className="preset-grid">{PRESETS.map((p,i)=>{const isActive=p.id===activePreset.id;return <button type="button" className={'preset-card'+(isActive?' selected':'')} key={p.id} aria-pressed={isActive} aria-label={p.name} onClick={()=>pickPreset(p)} style={{'--preview-color':p.color} as React.CSSProperties}><span className="preset-art"><FireworkPreview id={p.id} seed={i+1}/></span>{isActive&&<span className="preset-check" aria-hidden="true"><Icon name="check" size={15}/></span>}<span className="preset-name">{p.name}</span></button>})}</div>
    </div></div>}
    {feedOpen&&<div className="modal-backdrop" onClick={()=>setFeedOpen(false)}><div className="modal wishes-modal" role="dialog" aria-modal="true" aria-labelledby="wishes-title" onClick={e=>e.stopPropagation()}><div className="sheet-handle"/><button className="modal-close icon-btn" onClick={()=>setFeedOpen(false)} aria-label="Close live wishes"><Icon name="close" size={21}/></button><div className="modal-heading"><div className="modal-icon"><Icon name="wishes" size={24}/></div><div><h2 id="wishes-title">{ranking?'Top 25':'Live wishes'}</h2><p>{afterNewYear?'Voting closed · January 1, 00:00 UTC':'Post a wish to like other people’s wishes.'}</p></div></div><p className="vote-note">{ranking?'The 25 most-liked wishes share the creator fees. Earlier wishes win ties.':'Tap a heart to like or unlike. Tap a wish to replay.'}</p><div className={'modal-feed'+(ranking?' ranked':'')}>{ranking?(top.length?top.map(wishRow):<p className="vote-note">No likes yet.</p>):feed.map(wishRow)}</div></div></div>}
    {info&&<div className="modal-backdrop" onClick={()=>setInfo(false)}><div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={e=>e.stopPropagation()}><div className="sheet-handle"/><button className="modal-close icon-btn" onClick={()=>setInfo(false)} aria-label="Close"><Icon name="close" size={21}/></button><div className="modal-heading"><BrandMark size={48}/><div><h2 id="modal-title">$FIREWORKS</h2><p>{SLOGAN}</p></div></div><p className="about-copy">Watch the shared sky and replay wishes from around the world. Connect a Solana wallet and verify your balance to launch your own firework.</p><div className="token-info"><Icon name="globe" size={23}/><div><strong>Everyone can watch</strong><span>Sending a wish requires a verified balance. Your wallet and balance at launch are displayed publicly. No transaction or token spending is required.</span></div></div><p className="about-copy">{REWARDS} Post a wish to vote. Each wallet can like each other wish once. Voting closes January 1, 2027 at 00:00 UTC. Earlier wishes win ties.</p><details className="art-credits"><summary>Artwork references</summary><p className="art-note">Independent particle portraits derived from the following visual references. No affiliation or endorsement implied.</p><div className="art-links">{PRESETS.map(p=><a href={p.source} target="_blank" rel="noopener noreferrer" key={p.id}>{p.name}</a>)}<a href="https://scarce.city/auctions/original-dogwifhat-meme-hat" target="_blank" rel="noopener noreferrer">Original WIF hat reference</a><a href="https://iq.wiki/wiki/peanut-the-squirrel" target="_blank" rel="noopener noreferrer">Peanut hat reference</a></div></details><button className="launch-button modal-cta" onClick={()=>setInfo(false)}><Icon name="burst" size={22}/> Back to the sky</button></div></div>}
    <dialog ref={replaceDialog} className="replace-dialog" aria-labelledby="replace-heading" aria-describedby="replace-note" onClose={()=>setPrior(null)}>
      <Icon name="burst" size={38}/>
      <h2 id="replace-heading">Replace your wish?</h2>
      <p className="prior-wish">“{prior?.wish}”</p>
      <p id="replace-note">Each wallet gets one wish. Replacing it removes the old wish and its likes. Your new wish starts at zero.</p>
      <div><button autoFocus onClick={()=>replaceDialog.current?.close()}>Cancel</button><button disabled={busy||!prior||afterNewYear} onClick={()=>{if(!prior)return;replaceDialog.current?.close();void sendWish(prior.id)}}>Replace wish</button></div>
    </dialog>
    {walletOpen&&<WalletDialog controller={walletControl} onClose={()=>setWalletOpen(false)} renderWish={wishRow}/>}
  </main>{introActive&&<IntroLoader/>}{filmOpen&&<FilmBoundary dismiss={()=>setFilmOpen(false)}><IntroFilm dismiss={()=>setFilmOpen(false)}/></FilmBoundary>}</>
}
