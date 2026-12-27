/* UI sound synthesis adapted from yasneg616. MIT license in vendor/opening-LICENSE.txt. */
(() => {
'use strict';
const SFX_NOISE=new WeakMap();
// One second of white noise per context, from a fixed seed so a rendered sound is the same every time.
function sfxNoise(ac){
  let buffer=SFX_NOISE.get(ac);if(buffer)return buffer;
  buffer=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const data=buffer.getChannelData(0);let s=0x2545F491;
  for(let i=0;i<data.length;i++){s^=s<<13;s^=s>>>17;s^=s<<5;data[i]=((s>>>0)/4294967296)*2-1;}
  SFX_NOISE.set(ac,buffer);return buffer;
}
function sfxEnvelope(ac,t,peak,attack,decay){
  const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+attack+decay);return g;
}
function sfxTone(ac,out,t,{type='square',f0,f1=f0,glide,dur,gain=.2,attack=.002}){
  const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);
  if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+(glide??dur));
  const g=sfxEnvelope(ac,t,gain,attack,dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+attack+dur+.05);
}
function sfxHiss(ac,out,t,{dur,gain=.2,type='bandpass',f0=2000,f1=f0,q=.8,attack=.002,offset=0}){
  const s=ac.createBufferSource();s.buffer=sfxNoise(ac);s.loop=true;
  const f=ac.createBiquadFilter();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);if(f1!==f0)f.frequency.exponentialRampToValueAtTime(f1,t+attack+dur);
  const g=sfxEnvelope(ac,t,gain,attack,dur);s.connect(f);f.connect(g);g.connect(out);s.start(t,offset%.9);s.stop(t+attack+dur+.05);
}

const SFX_VOICES=new WeakMap(),SFX_ROOMS=new WeakMap();
function sfxVoiceBuffer(ac,hz){
  let voices=SFX_VOICES.get(ac);
  if(!voices)SFX_VOICES.set(ac,voices=new Map());
  if(voices.has(hz))return voices.get(hz);
  const rate=24000,n=rate*.3,buffer=ac.createBuffer(1,n,rate);
  const noise=sfxNoise(ac).getChannelData(0),voice=buffer.getChannelData(0),dry=new Float32Array(n);
  let phase=0;
  for(let i=0;i<n;i++){
    const t=i/rate,air=noise[(i+hz*13)%noise.length];
    const attack=Math.min(1,Math.max(0,(t-.009)/.019));
    const bend=-.04*Math.exp(-t*82)-.012*Math.sin(31*t-2)+.003*air;
    phase+=hz/rate*(1+bend);
    const p=phase%1;
    const pulse=p<.45?Math.sin(Math.PI*p/.45):p<.61?-2.8*Math.sin(Math.PI*(p-.45)/.16):0;
    dry[i]=attack*pulse+air*(.54+2.6*Math.exp(-Math.abs(t-.01)*130));
    voice[i]=(.08+.92*attack)*(Math.sin(2*Math.PI*p)+.044*Math.sin(4*Math.PI*p));
  }
  // The tongue releases into a narrow vowel. Update the resonators once per millisecond.
  for(const [start,end,width,level] of [[2150,2670,210,.38],[3300,3070,185,.16],[4350,4170,290,.33],[7400,6400,1750,.36]]){
    const r=Math.exp(-Math.PI*width/rate),gain=level*(1-r);
    let a=0,b=0,c=0;
    for(let i=0;i<n;i++){
      if(i%24===0){
        const x=Math.min(1,i/(rate*.06));
        const f=start+(end-start)*x*x*(3-2*x);
        c=2*r*Math.cos(2*Math.PI*f/rate);
      }
      const y=c*a-r*r*b+gain*dry[i];voice[i]+=y-b;b=a;a=y;
    }
  }
  for(let i=0;i<n;i++)voice[i]*=.55*Math.min(1,i/100,(n-i)/960);
  voices.set(hz,buffer);return buffer;
}
// A short stereo tail per bus, so skipping the opening fades the reflections too.
function sfxRoom(ac,out){
  if(SFX_ROOMS.has(out))return SFX_ROOMS.get(out);
  const noise=sfxNoise(ac).getChannelData(0),n=Math.floor(ac.sampleRate*.5);
  const impulse=ac.createBuffer(2,n,ac.sampleRate),room=ac.createConvolver();
  for(let ch=0;ch<2;ch++){
    const data=impulse.getChannelData(ch);
    const scale=1.52/Math.sqrt(n);
    for(let i=0;i<n;i++)data[i]=noise[ch*n+i]*Math.min(1,i/(n*.06))*Math.exp(-5*i/n)*scale;
  }
  room.normalize=false;room.buffer=impulse;room.connect(out);SFX_ROOMS.set(out,room);return room;
}
function sfxDi(ac,out,t,hz,dur,gain){
  const source=ac.createBufferSource(),g=ac.createGain();
  source.buffer=sfxVoiceBuffer(ac,hz);
  g.gain.setValueAtTime(gain,t);g.gain.linearRampToValueAtTime(gain*.76,t+dur*.72);g.gain.linearRampToValueAtTime(0,t+dur);
  source.connect(g);g.connect(out);g.connect(sfxRoom(ac,out));source.start(t);source.stop(t+dur);
}

// Original standalone completion alert from the UI sound bank.
const ZONE_BEATS=[0,.6,.9];
function sfxReply(ac,o,t){
  const [a,b,c]=ZONE_BEATS.map(offset=>t+offset);
  sfxDi(ac,o,a,466,.285,.36);sfxDi(ac,o,a+.004,349,.285,.19);
  sfxDi(ac,o,b,440,.28,.3);sfxDi(ac,o,b+.004,349,.28,.13);
  sfxDi(ac,o,c,294,.225,.26);
}
const attack={
  // A burst of static snaps into focus before the first vowel.
  logo(ac,o,t,v){
    sfxHiss(ac,o,t,{type:'lowpass',f0:260,f1:3400,attack:.13,dur:.78,gain:.38,offset:v});
    for(let i=0;i<7;i++)sfxHiss(ac,o,t+i*.041,{f0:5300-i*530,f1:1200,q:2.8,attack:.006,dur:.21,gain:.33,offset:v+i*.08});
    for(const f of [1312,1778])sfxTone(ac,o,t+.07,{type:'sine',f0:f,dur:1.22,gain:.023,attack:.08});
  },

};

// Keep the stereo effect separate. The same two local scripts work on file: and HTTP.
// Only one codec is loaded, and only if the visitor opens the introduction.
const files=new Map(),loaded=new Map();
let stereo,print;
function track(type,base64){
  const bytes=Uint8Array.from(atob(base64),ch=>ch.charCodeAt(0));
  loaded.set(type,bytes.buffer);
}
function data(type){
  if(!files.has(type)){
    const request=new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      tag.src='vendor/entry-'+type+'.js';
      tag.onload=()=>{tag.remove();loaded.has(type)?resolve(loaded.get(type)):reject(new Error('Missing audio'))};
      tag.onerror=()=>{tag.remove();reject(new Error('Missing track'))};
      document.head.append(tag);
    });
    files.set(type,request);
    request.catch(()=>files.delete(type));
  }
  return files.get(type);
}
const primary=new Audio().canPlayType('audio/ogg; codecs="opus"')?'opus':'mp3';
// The opening alert is rendered by the original UI routines in a short local
// buffer. A listener enabling sound mid-animation can join at the exact offset.
function notification(){
 if(!print){
   print=(async()=>{
     const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
     const context=new Offline(2,127200,48000);
     attack.logo(context,context.destination,.12,.3);
     sfxReply(context,context.destination,.78);
     return await new Promise((resolve,reject)=>{
       context.oncomplete=e=>resolve(e.renderedBuffer);
       context.startRendering()?.then(resolve,reject);
     });
   })().catch(()=>null);
 }
 return print;
}
function preload(){notification();data(primary).catch(()=>{})}
async function decode(ac){
  if(stereo)return stereo;
  for(const type of new Set([primary,'mp3'])){
    try{
      const buf=await data(type);
      if(ac.state==='closed')return;
      stereo=await new Promise((resolve,reject)=>{
        ac.decodeAudioData(buf.slice(0),resolve,reject)?.then(resolve,reject);
      });
      return stereo;
    }catch{}
  }
}
function play(ac,start,elapsed=0) {
  const out=ac.createGain(),lim=ac.createDynamicsCompressor();
  out.gain.value=.5;
  lim.threshold.value=-12;lim.knee.value=8;lim.ratio.value=6;lim.attack.value=.002;lim.release.value=.15;
  out.connect(lim);lim.connect(ac.destination);
  let disposed=false;
  const sources=[];
  const zero=start-elapsed;
  const first=notification().then(buffer=>{
    if(disposed||ac.state==='closed')return;
    if(!buffer){
      if(zero+.12>=ac.currentTime)attack.logo(ac,out,zero+.12,.3);
      if(zero+.78>=ac.currentTime)sfxReply(ac,out,zero+.78);
      return;
    }
    const when=Math.max(ac.currentTime,start),from=Math.max(0,when-zero);
    if(from>=buffer.duration)return;
    const src=ac.createBufferSource();src.buffer=buffer;
    sources.push(src);src.connect(out);src.start(when,from);
  });
  const tail=Promise.all([decode(ac),first]).then(([buffer])=>{
    if(disposed||!buffer||ac.state==='closed')return;
    const src=ac.createBufferSource(),fade=ac.createGain(),when=Math.max(ac.currentTime,start,zero+2.65);
    const from=when-zero-2.65;
    if(from>=buffer.duration)return;
    src.buffer=buffer;
    fade.gain.setValueAtTime(0,when);
    fade.gain.linearRampToValueAtTime(.5,when+.025);
    sources.push(src);src.connect(fade);fade.connect(out);
    src.start(when,Math.max(0,from));
    return buffer.duration;
  });
  return {tail,dispose(){
    disposed=true;
    for(const src of sources){try{src.stop()}catch{}src.disconnect()}
    out.disconnect();lim.disconnect();
  },volume(on){
    out.gain.cancelScheduledValues(ac.currentTime);
    out.gain.setTargetAtTime(on ? .5 : 0,ac.currentTime,.009);
  }};
}
window.HongLiSFX={track,preload,play};
})();
