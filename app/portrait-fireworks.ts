import portraitClouds from './portrait-clouds.json';
import pointsData from './firework-points.json';
import ansemContour from './ansem-contour.json';
import {presetFor,type PresetId} from './firework-presets';
type Cloud={palette:string[];points:number[]};
type Spark={x:number;y:number;color:string;edge:boolean;phase:number;dx:number;dy:number;lag:number;travel:number;life:number;brightness:number;size:number;level:number};
const clouds={...pointsData,...portraitClouds} as Record<PresetId,Cloud>;
const cache=new Map<string,Spark[]>();
const rng=(seed:number)=>()=>((seed=(Math.imul(seed,1664525)+1013904223)|0)>>>0)/4294967296;
export const BURST_LIFE=4.25;
const luminance=(color:string)=>(parseInt(color.slice(1,3),16)*.2126+parseInt(color.slice(3,5),16)*.7152+parseInt(color.slice(5,7),16)*.0722)/255;
/** The same carefully sourced shape guides, sampled as discrete pyrotechnic stars. */
function getSparks(id:PresetId,mini:boolean){
 const key=id+(mini?'mini':'large');const cached=cache.get(key);if(cached)return cached;
 const {palette,points}=clouds[id],rand=rng(id.length*763+17),sparks:Spark[]=[];
 const count=points.length/4,photo=id==='dogwifhat';
 // Keep feature boundaries deliberately denser; interiors are open clusters of
 // sparks, not solid digital ink. Use a smaller photometric cloud for WIF.
 const target=id in portraitClouds?(mini?2020:2460):photo?(mini?2200:3250):id==='solana'?(mini?880:1100):(mini?1320:1680);
 const step=Math.min(1,target/count);
 const levels=palette.map(luminance);
 const brightPalette=palette.map((color,i)=>{
  if(!photo||levels[i]<.12)return color;
  const gain=1+.52*(1-levels[i]);
  return '#'+[1,3,5].map(k=>Math.min(255,Math.round(parseInt(color.slice(k,k+2),16)*gain)).toString(16).padStart(2,'0')).join('');
 });
 for(let i=0;i<points.length;i+=4){
  const keep=rand(),edge=points[i+3]===2,color=brightPalette[points[i+2]],level=levels[points[i+2]];
  const phase=rand()*Math.PI*2,dx=rand()-.5,dy=rand()-.5,lag=rand()*.05,brightness=rand(),size=.64+rand()*.55,travel=5.1+rand()*1.8,life=1.95+rand()*1.7;
  if(photo&&level<.105)continue; // eyes/nose are genuine negative space
  if(keep>=Math.min(1,step*(edge?1.5:.85)*(photo&&level<.24?.68:1)))continue;
  sparks.push({x:(points[i]-120)/240,y:(points[i+1]-120)/240,color,edge,phase,dx,dy,lag,travel,life,brightness,size,level});
 }
 cache.set(key,sparks);return sparks;
}
const colorComets=Array.from({length:104},(_,i)=>{
 const random=rng(917+i*809),a=i*2.39996323;
 return {x:Math.cos(a),y:Math.sin(a),distance:.28+random()*.36,
  travel:2.6+random()*3.7,life:.66+random()*1.98,width:.55+random()*1.25};
});
function glow(ctx:CanvasRenderingContext2D,cx:number,cy:number,r:number,color:string,alpha:number){
 if(alpha<=0)return;const g=ctx.createRadialGradient(cx,cy,0,cx,cy,r);
 g.addColorStop(0,color);g.addColorStop(.33,color+'3e');g.addColorStop(1,color+'00');
 ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(cx-r,cy-r,r*2,r*2);
}
// Ansem's actual photographed contours are reconstructed with sparse, independently
// travelling stars. No photographic fill, pixel blocks, or fixed portrait hold.
const ansemSparks=Array.from({length:ansemContour.length/3},(_,i)=>{
 const random=rng(7319+i*137),x=(ansemContour[i*3]-120)/240,y=(ansemContour[i*3+1]-120)/240;
 const intensity=ansemContour[i*3+2]/100;
 return {x,y,intensity,phase:random()*Math.PI*2,spreadX:(random()-.5)*.24,
  spreadY:(random()-.5)*.20,travel:4.7+random()*2.2,life:1.55+random()*1.75,
  size:.60+random()*.65,lag:random()*.065,color:i%7===0?'#ffe6b4':i%3===0?'#bb9aff':'#e0e5ff'};
});
const ansemComets=Array.from({length:112},(_,i)=>{
 const random=rng(917+i*809),a=i*2.39996323;
 return {x:Math.cos(a),y:Math.sin(a),distance:.28+random()*.37,
  travel:2.6+random()*3.7,life:.63+random()*1.92,width:.55+random()*1.25,
  tint:i%5===0?'#ffe9bd':i%3===0?'#a698ee':'#dbe2ff'};
});
function drawAnsem(ctx:CanvasRenderingContext2D,cx:number,cy:number,size:number,t:number,mini:boolean,quiet:boolean){
 const scale=Math.max(.48,Math.min(1.7,size/180));
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
 if(!quiet){
  // An intense initial flash and a slower, separate crown of radiant trails.
  if(t<.38){const f=Math.pow(1-t/.38,2);glow(ctx,cx,cy,size*.61,'#beb2ff',f*.46);glow(ctx,cx,cy,size*.23,'#fff5d8',f*.92);}
  glow(ctx,cx,cy,size*.58,'#b3b0f2',.10*Math.max(0,1-t/2.5));
  for(const p of ansemComets){
   if(t>p.life)continue;
   const a=Math.pow(1-t/p.life,1.3);
   const v=(dt:number)=>{const r=p.distance*(1-Math.exp(-dt*p.travel));return [cx+p.x*size*r,cy+p.y*size*r+size*.055*dt*dt]};
   const [x,y]=v(t),[ox,oy]=v(Math.max(0,t-(.065+.12*Math.exp(-t*1.8))));
   const g=ctx.createLinearGradient(ox,oy,x===ox?x+.01:x,y===oy?y+.01:y);
   g.addColorStop(0,p.tint+'00');g.addColorStop(.70,p.tint+'9a');g.addColorStop(1,'#fff9e6');
   ctx.globalAlpha=a*.30;ctx.strokeStyle=p.tint;ctx.lineWidth=p.width*scale*3.1;ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(x,y);ctx.stroke();
   ctx.globalAlpha=a*.94;ctx.strokeStyle=g;ctx.lineWidth=Math.max(.45,p.width*scale);ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(x,y);ctx.stroke();
   ctx.globalAlpha=a;ctx.fillStyle='#fff9e7';ctx.beginPath();ctx.arc(x,y,Math.max(.32,p.width*scale*.43),0,Math.PI*2);ctx.fill();
  }
 }
 for(let i=0;i<ansemSparks.length;i++){
  const p=ansemSparks[i];
  if(mini&&i%4===0)continue;
  // Reach a readable likeness momentarily, then each star continues its own
  // ballistic journey under gravity. Never freeze or draw a bitmap.
  const age=quiet?.80+.055*Math.sin(t*5+p.phase):Math.max(0,t-p.lag);
  if(!quiet&&age>=p.life)continue;
  const pos=(dt:number)=>{
   const expansion=(1-Math.exp(-dt*p.travel))*(1+.068*Math.max(0,dt-.55));
   const scatter=Math.pow(Math.max(0,dt-.68),1.27);
   return [cx+size*(p.x*expansion+p.spreadX*scatter+.0018*Math.sin(dt*13+p.phase)),cy+size*(p.y*expansion+p.spreadY*scatter+.075*Math.max(0,dt-.42)**2)];
  };
  const [x,y]=pos(age),[ox,oy]=pos(Math.max(0,age-.095-.065*Math.exp(-age*3)));
  const flicker=.48+.52*(.5+.5*Math.sin(t*29+p.phase));
  const dissolve=quiet?1:Math.pow(Math.max(0,1-Math.max(0,age-.78)/Math.max(.1,p.life-.78)),.9);
  const a=flicker*dissolve*(.48+.52*p.intensity)*Math.min(1,age*11);
  const r=Math.max(.28,scale*p.size*(.55+.45*p.intensity));
  if(!quiet){
   ctx.strokeStyle=p.color;ctx.globalAlpha=a*.78;ctx.lineWidth=Math.max(.38,r*.74);ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(x,y);ctx.stroke();
  }
  ctx.fillStyle=p.color;
  if(i%3===0){ctx.globalAlpha=a*.20;ctx.beginPath();ctx.arc(x,y,r*2.25,0,Math.PI*2);ctx.fill();}
  ctx.globalAlpha=a;ctx.beginPath();ctx.arc(x,y,r*.54,0,Math.PI*2);ctx.fill();
  if(p.intensity>.67&&flicker>.72){ctx.globalAlpha=a*.86;ctx.fillStyle='#fff9ea';ctx.beginPath();ctx.arc(x,y,Math.max(.18,r*.27),0,Math.PI*2);ctx.fill();}
 }
 ctx.restore();
}
/** A physical burst with a briefly coherent silhouette and independent ballistic stars. */
export function drawPortrait(ctx:CanvasRenderingContext2D,id:PresetId,cx:number,cy:number,size:number,t:number,mini=false,quiet=false){
 if(t<0||t>=BURST_LIFE)return;
 if(id==='ansem'){drawAnsem(ctx,cx,cy,size,t,mini,quiet);return;}
 const preset=presetFor(id),sparks=getSparks(id,mini),scale=Math.max(.48,Math.min(1.7,size/180));
 const photo=id==='dogwifhat';
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
 if(quiet)glow(ctx,cx,cy,size*.51,preset.color,.055);
 else{
  // Match Ansem's ignition: one brilliant flash, long individual comet trails,
  // then glittering stars. Preserve each character's original colors.
  if(t<.36){const f=Math.pow(1-t/.36,2);glow(ctx,cx,cy,size*.60,preset.color,f*.44);glow(ctx,cx,cy,size*.22,'#fff5dd',f*.88);}
  glow(ctx,cx,cy,size*.60,preset.color,.095*Math.max(0,1-t/2.5));
  for(let i=0;i<colorComets.length;i++){
   const p=colorComets[i];if(t>p.life)continue;
   const alpha=Math.pow(1-t/p.life,1.3);
   // Solana's trail crown uses the real purple/mint palette instead of generic blue.
   const tint=i%5===0?'#ffeac7':id==='solana'?(i%2===0?'#a56aff':'#22f0ab'):i%3===0?sparks[(i*23)%sparks.length].color:preset.color;
   const radial=p.distance*(1-Math.exp(-t*p.travel));
   const previous=Math.max(0,t-(.065+.12*Math.exp(-t*1.8))),old=p.distance*(1-Math.exp(-previous*p.travel));
   const x=cx+p.x*size*radial,y=cy+p.y*size*radial+size*.055*t*t;
   const ox=cx+p.x*size*old,oy=cy+p.y*size*old+size*.055*previous*previous;
   const g=ctx.createLinearGradient(ox,oy,x===ox?x+.01:x,y===oy?y+.01:y);
   g.addColorStop(0,tint+'00');g.addColorStop(.70,tint+'99');g.addColorStop(1,'#fff7dd');
   ctx.globalAlpha=alpha*.26;ctx.strokeStyle=tint;ctx.lineWidth=p.width*scale*2.8;ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(x,y);ctx.stroke();
   ctx.globalAlpha=alpha*.90;ctx.strokeStyle=g;ctx.lineWidth=Math.max(.42,p.width*scale);ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(x,y);ctx.stroke();
   ctx.globalAlpha=alpha*.92;ctx.fillStyle='#fffae8';ctx.beginPath();ctx.arc(x,y,Math.max(.26,p.width*scale*.40),0,Math.PI*2);ctx.fill();
  }
 }
 for(let i=0;i<sparks.length;i++){
  const p=sparks[i];
  const age=quiet?.80+.055*Math.sin(t*5+p.phase):Math.max(0,t-p.lag);
  if(!quiet&&age>=p.life)continue;
  // Unlike the previous flat, long-held shape, particles keep travelling.
  // Hold their relative structure just long enough for small screens to read.
  const expansion=(1-Math.exp(-age*p.travel))*(1+.045*Math.max(0,age-.55));
  const scatter=Math.pow(Math.max(0,age-.98),1.25);
  const x=cx+size*(p.x*expansion+p.dx*.20*scatter+.0017*Math.sin(age*12+p.phase));
  const y=cy+size*(p.y*expansion+p.dy*.15*scatter+.055*Math.max(0,age-.62)**2);
  const flicker=.62+.38*(.5+.5*Math.sin(t*25+p.phase));
  const dissolve=quiet?1:Math.pow(Math.max(0,1-Math.max(0,age-1.10)/Math.max(.1,p.life-1.10)),1.0);
  const alpha=flicker*dissolve*(.72+.28*p.brightness)*Math.min(1,age*10);
  // Round, separated spark heads: no hard square pixels or opaque photographic fill.
  const r=Math.max(.34,Math.min(1.75,scale*(photo?1.12:1.10)*p.size*(p.edge?1.15:1)));
  if(!quiet&&(i%2===0||age<.34)){
   const oldAge=Math.max(0,age-.078-.055*Math.exp(-age*3)),oldExpansion=(1-Math.exp(-oldAge*p.travel))*(1+.045*Math.max(0,oldAge-.55)),oldScatter=Math.pow(Math.max(0,oldAge-.98),1.25);
   const ox=cx+size*(p.x*oldExpansion+p.dx*.20*oldScatter+.0017*Math.sin(oldAge*12+p.phase));
   const oy=cy+size*(p.y*oldExpansion+p.dy*.15*oldScatter+.055*Math.max(0,oldAge-.62)**2);
   ctx.strokeStyle=p.color;ctx.globalAlpha=alpha*.75;ctx.lineWidth=Math.max(.36,r*.76);ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(x,y);ctx.stroke();
  }
  ctx.fillStyle=p.color;
  if(i%3===0){ctx.globalAlpha=alpha*.22;ctx.beginPath();ctx.arc(x,y,r*1.85,0,Math.PI*2);ctx.fill();}
  ctx.globalAlpha=alpha;ctx.beginPath();ctx.arc(x,y,r*.76,0,Math.PI*2);ctx.fill();
  if(p.level>.52&&p.brightness>.74&&flicker>.83){ctx.globalAlpha=alpha*.70;ctx.fillStyle='#fff9e6';ctx.beginPath();ctx.arc(x,y,Math.max(.19,r*.27),0,Math.PI*2);ctx.fill();}
 }
 ctx.restore();
}
/** A compact ascending rocket, with warm white head and colored exhaust. */
export function drawRocket(ctx:CanvasRenderingContext2D,id:PresetId,x:number,y:number,ox:number,oy:number,age:number,scale:number){
 const color=presetFor(id).color;ctx.save();ctx.globalCompositeOperation='lighter';
 const angle=Math.atan2(y-oy,x-ox),len=Math.min(35,21*scale+age*7);
 const ex=x-Math.cos(angle)*len,ey=y-Math.sin(angle)*len;
 const g=ctx.createLinearGradient(ex,ey,x,y);g.addColorStop(0,color+'00');g.addColorStop(.65,color+'99');g.addColorStop(1,'#fff2c2');
 ctx.globalAlpha=.75;ctx.strokeStyle=g;ctx.lineWidth=Math.max(1.3,scale*2);ctx.beginPath();ctx.moveTo(ex,ey);ctx.lineTo(x,y);ctx.stroke();
 glow(ctx,x,y,Math.max(4,scale*7),color,.52);ctx.globalAlpha=.96;ctx.fillStyle='#fff8e6';ctx.fillRect(x-1,y-1,2,2);
 for(let i=1;i<=9;i++){const f=i/10,side=Math.sin(i*7.1+age*16)*(1.2+f*3.1)*scale;ctx.globalAlpha=(1-f)*.65;ctx.fillStyle=i%3===0?'#fff5d5':color;ctx.fillRect(x-(x-ex)*f+side,y-(y-ey)*f,Math.max(.55,scale*.76),Math.max(.55,scale*.76));}
 ctx.restore();
}
