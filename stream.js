/* The website requests the full movie only when the player is opened. */
(() => {
 'use strict';
 const longFilms=new Set(['fem','mist','sun','speech','space','helm','coriolis']);
 let bundle;
 const loadPlayer=()=>{
   if(!bundle)bundle=new Promise((resolve,reject)=>{
     const script=document.createElement('script');
     script.src='vendor/hls.light.min.js';
     script.onload=()=>resolve(window.Hls);
     script.onerror=()=>{bundle=null;reject(new Error('无法载入播放器'))};
     document.head.append(script);
   });
   return bundle;
 };
 window.projectStreams={
   uses:p=>longFilms.has(p.id),
   attach(p,video,start,notify){
     let dead=false,instance=null,attempts=0,repaired=0,delay=0;
     const url='media/films/'+p.id+'/stream.m3u8';
     const parent=video.parentNode;
     const status=document.createElement('div');status.className='stream-status';status.setAttribute('role','status');
     status.textContent='正在加载影片…';parent.append(status);
     const waiting=()=>{if(dead||video.ended)return;clearTimeout(delay);delay=setTimeout(()=>{if(!dead&&!video.paused&&video.readyState<3)status.hidden=false},500)};
     const ready=()=>{clearTimeout(delay);status.hidden=true};
     const showError=()=>{
       if(dead)return;
       video.dispatchEvent(new Event('hongli:stream-error'));
       clearTimeout(delay);status.hidden=false;
       status.textContent='影片加载失败，请检查连接。';
       const btn=document.createElement('button');btn.type='button';btn.textContent='重新加载';
       btn.onclick=()=>{if(!dead)window.UI.playback(p,video.currentTime||start)};
       status.append(btn);
     };
     video.onwaiting=waiting;video.onplaying=video.oncanplay=video.onpause=ready;
     const play=()=>{if(!dead)video.play().catch(err=>{if(err.name==='NotAllowedError')ready()})};
     const native=()=>{
       if(!video.canPlayType('application/vnd.apple.mpegurl')){showError();return}
       video.src=url;video.onerror=showError;
       video.onloadedmetadata=()=>{if(start>0&&Number.isFinite(start))video.currentTime=start};
       play();
     };
     const hls=Hls=>{
       if(dead)return;
       if(!Hls?.isSupported()){native();return}
       const h=instance=new Hls({
         startPosition:start,maxBufferLength:18,maxMaxBufferLength:36,
         backBufferLength:28,enableWorker:true,capLevelToPlayerSize:true,
         lowLatencyMode:false,fragLoadingTimeOut:32000
       });
       h.on(Hls.Events.ERROR,(_,d)=>{
         if(!d.fatal||dead)return;
         if(d.type===Hls.ErrorTypes.NETWORK_ERROR&&attempts++<1){h.startLoad(video.currentTime||start);return}
         if(d.type===Hls.ErrorTypes.MEDIA_ERROR&&repaired++<1){h.recoverMediaError();return}
         showError();
       });
       h.on(Hls.Events.MANIFEST_PARSED,play);
       h.on(Hls.Events.MEDIA_ATTACHED,()=>h.loadSource(url));
       h.attachMedia(video);
     };
     if(video.canPlayType('application/vnd.apple.mpegurl')&&(!window.MediaSource||/iPhone|iPad|iPod/.test(navigator.userAgent)))native();
     else loadPlayer().then(hls).catch(()=>{if(!dead)native()});
     return ()=>{
       dead=true;clearTimeout(delay);video.onerror=video.onloadedmetadata=video.onwaiting=video.onplaying=video.oncanplay=video.onpause=null;
       instance?.destroy();status.remove();
     };
   }
 };
})();
