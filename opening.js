(() => {
'use strict';
const layer=document.getElementById('opening'),canvas=layer.querySelector('canvas');
const sound=layer.querySelector('.op-audio'),next=layer.querySelector('.op-next');
const replay=document.getElementById('op-replay'),controls=layer.querySelector('.op-controls');
const motion=matchMedia('(prefers-reduced-motion: reduce)'),Context=window.AudioContext||window.webkitAudioContext;
const key='hongli.opening.3',end=11;
function visited(){try{return !!sessionStorage.getItem(key)}catch{return false}}
function remember(){try{sessionStorage.setItem(key,'1')}catch{}}
let run=null;
const requested=location.hash==='#intro';
const auto=requested||(!location.hash&&!motion.matches&&!navigator.connection?.saveData&&!visited()
  &&performance.getEntriesByType('navigation')[0]?.type!=='back_forward');
if(requested)history.replaceState(history.state,'','#home');
if(auto){
 const art=new Image();
 art.fetchPriority='high';
 art.src='media/reels/fem.webp';
}
function setSound(r){
 sound.hidden=r.unavailable;
 sound.setAttribute('aria-pressed',String(!r.muted&&!r.blocked));
}
function close(focus=true){
 const r=run;
 if(!r)return;
 run=null;
 cancelAnimationFrame(r.frame);
 clearTimeout(r.watch);clearTimeout(r.checkAudio);
 r.cue?.volume(false);
 if(r.ctx)setTimeout(()=>{
   r.cue?.dispose();
   if(!window.HongLiMusic&&r.ctx.state!=='closed')r.ctx.close().catch(()=>{});
 },70);
 layer.close();document.body.style.removeProperty('--op-gutter');r.art.free();
 if(focus)document.getElementById('stage').focus({preventScroll:true});
 document.dispatchEvent(new Event('hongli:opening-ended'));
}
// The picture never waits for audio. A browser may grant sound later, so start
// the original alert and the stereo transition at the playhead, never from zero.
function enable(r){
 if(!r||r!==run||r.unavailable||r.muted||document.hidden)return;
 try{
   const ac=r.ctx||(r.ctx=window.HongLiMusic?.context()||new Context({latencyHint:'interactive'}));
   function join(){
     if(run!==r||document.hidden||r.muted||ac.state!=='running')return;
     clearTimeout(r.checkAudio);
     if(!r.cue){
       const remaining=(r.zero-performance.now())/1000;
       const delay=Math.max(.01,remaining);
       const elapsed=Math.max(0,delay-remaining);
       if(elapsed>=end)return;
       r.cue=HongLiSFX.play(ac,ac.currentTime+delay,elapsed);
     }
     r.blocked=false;setSound(r);
   }
   function blocked(){
     if(run!==r||r.muted||ac.state==='running')return;
     r.blocked=true;setSound(r);
   }
   if(ac.state==='running')join();
   else{
     clearTimeout(r.checkAudio);
     r.checkAudio=setTimeout(blocked,180);
     ac.resume().then(join).catch(blocked);
   }
 }catch{r.unavailable=true;setSound(r)}
}
function update(r,now){
 if(r!==run||document.hidden)return;
 try{
   r.time=Math.max(r.time,(now-r.zero)/1000,0);
   if(r.time>=end){close();return}
   if(r.time>=7.35&&!r.warm){
     r.warm=true;document.dispatchEvent(new Event('hongli:opening-reveal'));
   }
   if(r.time>=9.6&&!controls.inert){sound.blur();next.blur();controls.inert=true}
   if(r.time-r.last>1/66||r.last<0){
     r.art.render(r.time);r.last=r.time;
     layer.style.setProperty('--op-ui',Math.max(0,Math.min(1,(9.62-r.time)/.35)));
   }
   r.frame=requestAnimationFrame(t=>update(r,t));
 }catch(err){console.error('Opening',err);close()}
}
function play(r){
 clearTimeout(r.watch);
 r.zero=performance.now()-r.time*1000+(r.time===0?45:0);
 r.watch=setTimeout(()=>{if(run===r&&!document.hidden)close()},18000);
 update(r,performance.now());
 enable(r);
}
function start(){
 if(run||!window.createHongLiTitle||!layer.showModal)return;
 try{
   const art=createHongLiTitle(canvas,WORK,document.querySelector('.frame.current img'));
   const r=run={art,frame:0,last:-1,time:0,blocked:false,muted:window.HongLiMusic?.enabled===false,unavailable:!Context||!window.HongLiSFX};
   controls.inert=false;
   layer.style.setProperty('--op-ui','1');
   document.body.style.setProperty('--op-gutter',Math.max(0,innerWidth-document.documentElement.clientWidth)+'px');
   setSound(r);layer.showModal();
   if(document.activeElement?.tagName==='BUTTON')document.activeElement.blur();
   remember();
   document.dispatchEvent(new Event('hongli:opening-started'));
   if(!r.unavailable)HongLiSFX.preload();
   if(document.hidden)r.hidden=true;
   else play(r);
 }catch(err){console.error('Opening',err);close(false)}
}
next.onclick=()=>close();
canvas.addEventListener('click',()=>{
 const r=run;if(!r)return;
 if(r.time>=9.55)close();
 else if(!r.muted)enable(r);
});
layer.addEventListener('cancel',e=>{e.preventDefault();close()});
sound.onclick=()=>{
 const r=run;
 if(!r||r.unavailable)return;
 if(!r.cue||r.blocked){
   r.muted=false;window.HongLiMusic?.setEnabled(true);enable(r);return;
 }
 r.muted=!r.muted;window.HongLiMusic?.setEnabled(!r.muted);r.cue.volume(!r.muted);
 if(!r.muted)enable(r);
 setSound(r);
};
window.addEventListener('keydown',e=>{
 if(!run||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
 if(e.key==='Escape'){e.preventDefault();close()}
 else if(e.key==='m'||e.key==='M'){e.preventDefault();sound.click()}
 else if((e.key===' '||e.key==='Enter')&&e.target!==sound&&e.target!==next){
   e.preventDefault();enable(run);
 }
},true);
document.addEventListener('visibilitychange',()=>{
 const r=run;if(!r)return;
 if(document.hidden){
   r.hidden=true;cancelAnimationFrame(r.frame);clearTimeout(r.watch);
   if(r.cue)r.ctx.suspend().catch(()=>{});
 }else if(r.hidden){
   r.hidden=false;
   if(r.cue&&r.muted)r.ctx.resume().catch(()=>{});
   play(r);
 }
});
motion.addEventListener?.('change',()=>{if(motion.matches)close()});
window.addEventListener('pagehide',()=>close(false));
window.addEventListener('popstate',()=>close(false));
window.HongLiOpening={auto,start,close};
replay.hidden=!layer.showModal||!window.createHongLiTitle;
})();
