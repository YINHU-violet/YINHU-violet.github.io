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
 const on=!!r.cue&&!r.muted&&r.ctx?.state==='running';
 sound.setAttribute('aria-pressed',String(on));
 sound.dataset.audioState=r.muted?'muted':on?'playing':'waiting';
 sound.title=r.muted?'开启音效':on?'关闭音效':'轻触画面播放音效';
}
function close(focus=true){
 const r=run;
 if(!r)return;
 run=null;
 cancelAnimationFrame(r.frame);
 clearTimeout(r.watch);
 if(r.ctx)r.ctx.removeEventListener('statechange',r.changed);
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
   if(!r.ctx||r.ctx.state==='closed'){
     if(r.ctx)r.ctx.removeEventListener('statechange',r.changed);
     r.ctx=window.HongLiMusic?.context()||new Context({latencyHint:'interactive'});
     r.changed=()=>{
       if(r!==run)return;
       if(r.ctx.state==='running')join();
       else{
         // If a phone interrupts audio, discard stale scheduled cues. Resume at
         // the current visual cut, even if the interruption outlasts a shot.
         r.cue?.dispose();r.cue=null;
         setSound(r);
       }
     };
     r.ctx.addEventListener('statechange',r.changed);
   }
   const ac=r.ctx;
   function join(){
     if(run!==r||document.hidden||r.hidden||r.muted||ac!==r.ctx||ac.state!=='running')return;
     if(!r.cue){
       const remaining=(r.zero-performance.now())/1000;
       const delay=Math.max(.01,remaining);
       const elapsed=Math.max(0,delay-remaining);
       if(elapsed>=end)return;
       r.cue=HongLiSFX.play(ac,ac.currentTime+delay,elapsed);
     }
     setSound(r);
   }
   if(ac.state==='running')join();
   else ac.resume()?.then(join,()=>{if(run===r)setSound(r)});
 }catch{if(r.ctx)setSound(r);else{r.unavailable=true;setSound(r)}}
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
   const r=run={art,frame:0,last:-1,time:0,muted:window.HongLiMusic?.enabled===false,unavailable:!Context||!window.HongLiSFX};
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
// On mobile a touch may never produce a click. Resume inside the actual
// gesture while leaving the speaker and SKIP buttons to handle their own taps.
function resumeTitle(){
 const r=run;
 if(r&&!r.hidden&&!r.muted&&(!r.cue||r.ctx?.state!=='running'))enable(r);
}
for(const event of ['pointerdown','pointerup','touchend','click']){
 canvas.addEventListener(event,e=>{
   if(!run||!e.isTrusted)return;
   if(e.type==='click'&&run.time>=9.55)close();
   else resumeTitle();
 },{passive:true});
}
window.addEventListener('focus',resumeTitle);
document.addEventListener('WeixinJSBridgeReady',resumeTitle,{once:true});
layer.addEventListener('cancel',e=>{e.preventDefault();close()});
sound.onclick=()=>{
 const r=run;
 if(!r||r.unavailable)return;
 r.muted=!r.muted&&!!r.cue&&r.ctx?.state==='running';
 window.HongLiMusic?.setEnabled(!r.muted);
 r.cue?.volume(!r.muted);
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
   r.cue?.dispose();r.cue=null;
   if(r.ctx?.state==='running')r.ctx.suspend()?.catch(()=>{});
   setSound(r);
 }else if(r.hidden){
   r.hidden=false;
   play(r);
 }
});
motion.addEventListener?.('change',()=>{if(motion.matches)close()});
window.addEventListener('pagehide',()=>close(false));
window.addEventListener('popstate',()=>close(false));
window.HongLiOpening={auto,start,close};
replay.hidden=!layer.showModal||!window.createHongLiTitle;
})();
