'use client';
import {useEffect,useRef} from 'react';
import {drawPortrait,drawRocket,BURST_LIFE} from './portrait-fireworks';
import type {PresetId} from './firework-presets';
/** The gallery uses the same authored particle clouds and twinkle effects as the live sky. */
export function FireworkPreview({id,seed}:{id:PresetId;seed:number}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=ref.current,ctx=canvas?.getContext('2d');if(!canvas||!ctx)return;
  let frame=0,w=0,h=0,last=0;
  let visible=true;
  const paint=(t:number)=>{
   if(!w||!h||!visible)return;
   ctx.clearRect(0,0,w,h);
   const size=Math.min(w*.85,h*1.03);
   // Always show the developed portrait, with gentle live sparkle rather than blank tiles.
   drawPortrait(ctx,id,w*.5,h*.50,size,t,true,true);
  };
  const resize=()=>{const r=canvas.getBoundingClientRect();w=r.width;h=r.height;const dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);paint(1.1)};
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  const io=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;if(visible)paint(1.1)});io.observe(canvas);
  const mq=window.matchMedia('(prefers-reduced-motion: reduce)');
  const loop=(now:number)=>{frame=requestAnimationFrame(loop);if(now-last<92)return;last=now;paint(1.0+((now/1000+seed*.29)%1.21))};
  const restart=()=>{cancelAnimationFrame(frame);if(mq.matches)paint(1.25);else frame=requestAnimationFrame(loop)};
  mq.addEventListener('change',restart);restart();
  return()=>{cancelAnimationFrame(frame);observer.disconnect();io.disconnect();mq.removeEventListener('change',restart)};
 },[id,seed]);
 return <canvas ref={ref} className="firework-preview-canvas" aria-hidden="true"/>;
}

/** Miniature rocket, particle formation and fade. No raster portrait is used. */
export function WishFirework({id,seed=0}:{id:PresetId;seed?:number}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=ref.current,ctx=canvas?.getContext('2d');if(!canvas||!ctx)return;
  let frame=0,w=0,h=0,last=0,visible=false,start=0;
  const mq=window.matchMedia('(prefers-reduced-motion: reduce)');
  const paint=(phase:number)=>{
   if(!w||!h)return;
   ctx.clearRect(0,0,w,h);
   const cx=w*.5,cy=h*.47,size=Math.min(w*.96,h*.97);
   if(mq.matches){drawPortrait(ctx,id,cx,cy,size,1.15,true,true);return}
   if(phase<.42){const t=phase/.42,y=h*.98+(cy-h*.98)*t;drawRocket(ctx,id,cx,y,cx,y+size*.12,t,Math.max(.32,size/170))}
   else {const age=(phase-.42)*BURST_LIFE/3.2;drawPortrait(ctx,id,cx,cy,size,age,true,false)}
  };
  const loop=(now:number)=>{frame=0;if(!visible||mq.matches)return;if(now-last>=40){last=now;paint(((now-start)/1000+seed*.29)%3.62)}frame=requestAnimationFrame(loop)};
  const restart=()=>{cancelAnimationFrame(frame);frame=0;if(visible){start=performance.now()-900;paint(1.05);if(!mq.matches)frame=requestAnimationFrame(loop)}};
  const resize=()=>{const r=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);w=r.width;h=r.height;canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);paint(1.05)};
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  const io=new IntersectionObserver(entries=>{visible=!!entries[0]?.isIntersecting;restart()});io.observe(canvas);
  mq.addEventListener('change',restart);
  return()=>{cancelAnimationFrame(frame);observer.disconnect();io.disconnect();mq.removeEventListener('change',restart)};
 },[id,seed]);
 return <canvas ref={ref} className="firework-thumbnail" aria-hidden="true"/>;
}
