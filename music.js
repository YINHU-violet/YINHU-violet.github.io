(() => {
'use strict';
const btn=document.getElementById('site-music');
const Context=window.AudioContext||window.webkitAudioContext;
if(!btn||!Context)return;
const checkpoint='hongli.music.phase',collection=!!btn.dataset.collection;
const key='hongli.sound',level=.47,underFilm=.012,period=16,guard=.6;
let enabled=true,opening=false,away=false,film=false,ready=false;
let ac,bed,source,prepared,recording,retry=false,suspendTimer=0;
let position=0,startedAt=0;
// A deliberate mute follows this visit, including refresh and the movie collection.
try{enabled=sessionStorage.getItem(key)!=='off'}catch{}
// Moving between the portfolio and collection opens a different document.
// Store only a position and sound preference for the same tab, never listening history.
function rememberPosition(){
  if(source)position=(position+ac.currentTime-startedAt)%period;
  try{sessionStorage.setItem(checkpoint,JSON.stringify({position,collection,enabled,at:Date.now()}))}catch{}
}
function restorePosition(){
  try{
    const x=JSON.parse(sessionStorage.getItem(checkpoint));
    sessionStorage.removeItem(checkpoint);
    if(x&&x.collection!==collection&&Date.now()-x.at<120000&&Number.isFinite(x.position)&&x.position>=0&&x.position<period){
      position=x.position;enabled=x.enabled!==false;
    }
  }catch{}
}
restorePosition();
const active=()=>ready&&!away&&!document.hidden&&!opening&&enabled;
function paint(){
  const audible=!!source&&active()&&ac?.state==='running';
  btn.hidden=false;
  btn.setAttribute('aria-pressed',String(audible));
  btn.dataset.audioState=!enabled?'muted':retry?'error':audible?'playing':'waiting';
  btn.title=!enabled?'开启背景音乐':retry?'重新载入背景音乐':audible?'关闭背景音乐':
    ac?.state==='running'?'正在载入背景音乐':'轻触页面播放背景音乐';
}
function context(){
  if(!ac||ac.state==='closed'){
    ac=new Context({latencyHint:'interactive'});
    bed=ac.createGain();
    bed.gain.value=0;bed.connect(ac.destination);
    source=null;
    ac.addEventListener('statechange',()=>{
      if(ac.state==='running'&&active())start();
      paint();
    });
  }
  return ac;
}
// The packaged stereo recording works over HTTPS and from a double-clicked local file.
function prepare(){
  if(!prepared)prepared=new Promise((resolve,reject)=>{
    const unpack=data=>{
      try{
        if(!data)throw Error('音乐素材未就绪');
        resolve(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer);
      }catch(e){reject(e)}
    };
    const embedded=document.getElementById('local-score');
    if(embedded){unpack(embedded.textContent.trim());return}
    const script=document.createElement('script');
    script.src=(collection?'../':'')+'vendor/dreams-loop.js';script.async=true;
    if(btn.dataset.integrity)script.integrity=btn.dataset.integrity;
    script.onload=()=>{
      const data=window.HongLiDreams;
      delete window.HongLiDreams;script.remove();
      unpack(data);
    };
    script.onerror=()=>{script.remove();reject()};
    document.head.append(script);
  }).then(bytes=>new Promise((resolve,reject)=>{
    // Some embedded WebViews still expose only the callback signature.
    context().decodeAudioData(bytes,resolve,reject)?.then(resolve,reject);
  })).then(buffer=>{
    if(buffer.duration<period+guard)throw Error('音乐片段不完整');
    recording=buffer;retry=false;
    return buffer;
  }).catch(()=>{prepared=null;retry=true;paint()});
  return prepared;
}
function fade(target,tau){
  if(!bed)return;
  const g=bed.gain,t=ac.currentTime;
  if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t);
  else{const current=g.value;g.cancelScheduledValues(t);g.setValueAtTime(current,t)}
  g.setTargetAtTime(target,t,tau);
}
function mix(){
  if(!active())fade(0,.045);
  else fade(film?underFilm:level,film ? .064 : .24);
  paint();
}
function start(){
  if(source||!recording||!active()||ac?.state!=='running')return;
  const loop=ac.createBufferSource();
  loop.buffer=recording;loop.loop=true;
  // The two 600 ms margins repeat the opposite edge. The loop never reads an
  // encoded file boundary, even in decoders that retain MP3 encoder delay.
  loop.loopStart=guard;loop.loopEnd=guard+period;
  startedAt=ac.currentTime;
  loop.connect(bed);loop.start(startedAt,guard+position);
  source=loop;mix();
}
function unlock(){
  if(!active())return;
  clearTimeout(suspendTimer);
  try{
    const ctx=context();
    if(ctx.state!=='running')ctx.resume()?.then(start,paint);
    if(!recording)prepare().then(start);
    else start();
  }catch{retry=true}
  paint();
}
function refresh(){
  clearTimeout(suspendTimer);
  if(active())unlock();
  else if(ac&&!opening&&ac.state==='running'){
    suspendTimer=setTimeout(()=>{
      if(!active()&&!opening)ac.suspend().catch(()=>{});
    },document.hidden||away?0:350);
  }
  mix();
}
function setEnabled(on){
  enabled=!!on;
  try{sessionStorage.setItem(key,enabled?'on':'off')}catch{}
  refresh();
}
// Only a full film with a soundtrack takes priority. Keep the music playhead
// advancing under it, including while seeking or pausing. A muted preview never calls watch.
function watch(video){
  let live=true;
  const lower=()=>{if(live&&!film&&!video.paused&&!video.ended){film=true;mix()}};
  const lift=()=>{if(live&&film){film=false;mix()}};
  const events={play:lower,playing:lower,ended:lift,error:lift,'hongli:stream-error':lift};
  for(const [type,fn] of Object.entries(events))video.addEventListener(type,fn);
  return ()=>{
    lift();live=false;
    for(const [type,fn] of Object.entries(events))video.removeEventListener(type,fn);
  };
}
window.HongLiMusic={context,setEnabled,watch,get enabled(){return enabled}};
btn.addEventListener('click',()=>setEnabled(btn.getAttribute('aria-pressed')!=='true'));
function gesture(e){
  if(!e.isTrusted||!active()||e.target.closest?.('#site-music,#op-replay,#opening'))return;
  if(ac?.state!=='running'||!source)unlock();
}
for(const type of ['pointerdown','pointerup','touchend','keydown','click']){
  document.addEventListener(type,gesture,{capture:true,passive:true});
}
document.addEventListener('hongli:opening-started',()=>{opening=true;refresh()});
document.addEventListener('hongli:opening-reveal',()=>{if(enabled&&!recording)prepare()});
document.addEventListener('hongli:opening-ended',()=>{opening=false;refresh()});
document.addEventListener('DOMContentLoaded',()=>{ready=true;refresh()},{once:true});
document.addEventListener('visibilitychange',refresh);
// A foregrounded webview can have an interrupted context even without a reload.
// Ask via the standard Web Audio API. If blocked, the next real tap can resume it.
function recover(){
  if(active()&&ac?.state!=='running')unlock();
}
document.addEventListener('WeixinJSBridgeReady',recover,{once:true});
window.addEventListener('focus',recover);
window.addEventListener('pagehide',()=>{
  rememberPosition();away=true;
  if(source){source.stop();source.disconnect();source=null}
  refresh();
});
window.addEventListener('pageshow',()=>{
  if(away){restorePosition();away=false;refresh()}else recover()
});
paint();
})();
