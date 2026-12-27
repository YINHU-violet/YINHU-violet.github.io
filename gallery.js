(() => {
 'use strict';
 const $=(s,el=document)=>el.querySelector(s), $$=(s,el=document)=>[...el.querySelectorAll(s)];
 const paths={
  ne:'<path d="M5 19 19 5M5 5h14v14"/>',left:'<path d="M21 12H3m8-8-8 8 8 8"/>',
  right:'<path d="M3 12h18m-8-8 8 8-8 8"/>',down:'<path d="M12 3v18M4 13l8 8 8-8"/>',
  up:'<path d="M12 21V3M4 11l8-8 8 8"/>',x:'<path d="M5 5l14 14M5 19 19 5"/>',
  pause:'<path d="M5 3h5v18H5zM14 3h5v18h-5z" fill="currentColor" stroke="none"/>',
  play:'<path d="M6.4 3.4 21 12 6.4 20.6z" fill="currentColor" stroke="currentColor" stroke-linejoin="round"/>',
  grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" stroke="none" fill="currentColor"/>',
  list:'<path d="M2 5H22M2 12H22M2 19H22" stroke-width="2.1"/>',
  plus:'<path d="M3 12h18M12 3v18"/>',minus:'<path d="M3 12h18"/>',
  zoom:'<circle cx="10.5" cy="10.5" r="7.4"/><path d="m16 16 5.3 5.3M7 10.5h7m-3.5-3.5v7"/>',
  fit:'<path d="M3 9V3h6M3 15v6h6M21 9V3h-6M21 15v6h-6"/>',
  stack:'<path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  cube:'<path d="m12 1 9.5 5.5v11L12 23l-9.5-5.5v-11L12 1Zm0 22V12m0 0L2.5 6.5M12 12l9.5-5.5M7.25 3.75l9.5 5.5"/>',
  photo:'<rect x="2.5" y="4" width="19" height="16" rx="1.7"/><circle cx="8" cy="9" r="1.7"/><path d="m3 19 5-5 2 2 6-6 5 5"/>',
  loop:'<path d="M20.8 10a9 9 0 1 0-1.9 8M21 3v7h-7"/>',
  expand:'<path d="M14 3h7v7M10 21H3v-7M21 3l-7.5 7.5M3 21l7.5-7.5"/>',
  mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>'
 };
 const icon=(k)=>`<svg class="icon ic-${k}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${paths[k]||''}</svg>`;
 $$('i[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
 const {projects,categories,featured}=WORK;
 const find=id=>projects.find(p=>p.id===id);
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 const pad=n=>String(n).padStart(2,'0');
 const clamp=(v,a,b)=>Math.min(Math.max(v,a),b);
 const time=(seconds)=>pad(Math.floor(Math.round(seconds)/60))+':'+pad(Math.round(seconds)%60);
 const smallKeys=new Set(["viking-6","mono-1","mono-2","mono-3","mono-4","mono-5","14","12","13","15","16","10","9","7","8","43","scene-4","scene-16","scene-8","scene-28","scene-21","painting-0","ride","density","type","signal","ppt-1","exhibit-14"]),displayKeys=new Set(["5","6","10","14","15","16","17","18","19","22","25","26","27","29","30","33","34","35","36","37","38","39","40","41","42","43","44","45","46"]);
 const art=(key,small=false)=>String(key).startsWith('shot:')?'media/clips/'+key.slice(5)+(small?'s':'')+'.webp':'media/art/'+key+(small&&smallKeys.has(String(key))?'s':'')+'.webp';
 const clip=(p,i,ext='.mp4')=>p.id==='sun'&&i===3&&ext==='s.webp'?'media/clips/sun-4.webp':p.id==='warning'&&i===0&&ext==='.webp'?'media/art/ride.webp':'media/clips/'+p.id+'-'+(i+1)+ext;
 const surfaceArt=key=>displayKeys.has(String(key))?'media/display/'+key+'.webp':art(key);
 const surfaceVideo=(p,i)=>'media/display/'+p.id+'-'+(i+1)+'.mp4';
 const cover=(p,small=false)=>String(p.cover)[0]==='@'?clip(p,+p.cover.substr(1)-1,small?'s.webp':'.webp'):art(p.cover,small);
 const film=p=>'media/films/'+p.id+'.mp4';
 const link=p=>'#project/'+(p.parent?p.parent+'/':'')+p.id;
 const title=p=>p.zh.toUpperCase()===p.en.toUpperCase()?p.en:p.zh;
 const tag=p=>p.subtitle||(p.zh.toUpperCase()===p.en.toUpperCase()?p.type:p.zh);
 const label=p=>title(p)+' · '+p.category;
 const media=(el)=>{if(!el)return; el.pause();el.removeAttribute('src');el.load();};
 const show=(node)=>{if(!node.open)node.showModal();};
 const viewer=$('#viewer'),about=$('#about');
 let noticeTimer=0;
 const notify=info=>{
   const el=$('#toast');el.textContent=info;el.classList.add('show');
   clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('show'),2400);
 };
 function dismiss(){
   if(viewer.open)viewer.close();
 }
 let off=()=>{},releaseAudio=null;
 function reset(){
   releaseAudio?.();releaseAudio=null;
   off();off=()=>{};
   $$('video',viewer).forEach(media);
   viewer.replaceChildren();
 }
 viewer.addEventListener('close',()=>{if(!viewer.open)reset()});
 const closeBtn=`<button class="circle close" data-close aria-label="关闭">${icon('x')}</button>`;
 document.addEventListener('click',e=>{
   const close=e.target.closest('[data-close]');
   if(close)close.closest('dialog')?.close();
   if(e.target.closest('dialog a[href]'))dismiss();
 });
 function playback(p,seek=0) {
   if(!p.video)return;
   reset();viewer.className='viewer cinema';
   const stream=window.projectStreams?.uses(p);
   viewer.innerHTML=`<div class="viewer-bar"><h3>${title(p)} <span class="mini">${time(p.video.duration)}${p.video.sound?'':'　无声'}</span></h3>${closeBtn}</div>
    <video class="full-film" controls playsinline preload="auto" poster="${cover(p)}" ${stream?'':`src="${film(p)}"`} controlslist="noremoteplayback" aria-label="${title(p)}完整视频"></video>`;
   const v=$('video',viewer);
   show(viewer);
   if(p.video.sound)releaseAudio=window.HongLiMusic?.watch(v);
   if(stream){off=window.projectStreams.attach(p,v,seek,notify);v.focus({preventScroll:true});return}
   if(seek>0)v.currentTime=seek;
   v.play().catch(()=>{});
   v.addEventListener('error',()=>notify('视频读取失败，请检查连接或媒体文件'));
   v.focus({preventScroll:true});
 }
 function lightbox(p,g,start=0) {
   reset();viewer.className='viewer gallery-view';
   let pos=start,src='',scale=1,dx=0,dy=0,initialX=0,initialY=0,dragX=0,dragY=0;
   let gap=0,oldScale=1,lastTap=0,wasPinch=false,reading=false;
   const contacts=new Map(),N=g.ids.length;
   viewer.innerHTML=`
    <div class="viewer-bar"><div class="viewer-name"><span>${title(p)}</span><h3>${g.label}</h3></div>${closeBtn}</div>
    <div class="zoom-area"><img draggable="false" alt=""><div class="loading"></div></div>
    <div class="view-tools">
     <div class="v-pages" ${N===1?'hidden':''}>
      <button data-act="prev" aria-label="上一张">${icon('left')}</button>
      <span><input type="text" inputmode="numeric" title="输入页码后按回车" aria-label="当前页" autocomplete="off" maxlength="3"> <span>/　${pad(N)}</span></span>
      <button data-act="next" aria-label="下一张">${icon('right')}</button>
     </div>
     <div class="v-zoom">
      <button data-act="out" aria-label="缩小">${icon('minus')}</button>
      <button data-act="reset" aria-label="重置缩放"></button>
      <button data-act="in" aria-label="放大">${icon('plus')}</button>
      <button data-act="fit" aria-label="适合窗口" title="适合窗口">${icon('fit')}</button>
      <button data-act="width" title="适宽阅读，滚轮或拖动可上下浏览" aria-pressed="false">适宽</button>
     </div>
    </div>`;
   const area=$('.zoom-area',viewer),img=$('img',area),field=$('input',viewer),zoomLabel=$('[data-act=reset]',viewer),widthButton=$('[data-act=width]',viewer);
   const fittedWidth=()=>clamp(area.clientWidth*.96/Math.max(1,img.offsetWidth),1,10);
   function fitPage(){
     if(!reading){transform();return}
     scale=fittedWidth();dx=0;dy=Math.max(0,(img.offsetHeight*scale-area.clientHeight)/2);transform();
   }
   const transform=()=>{
     let limitX=Math.max(0,(img.offsetWidth*scale-area.clientWidth)/2);
     let limitY=Math.max(0,(img.offsetHeight*scale-area.clientHeight)/2);
     dx=clamp(dx,-limitX,limitX);dy=clamp(dy,-limitY,limitY);
     img.style.transform=`translate3d(${dx}px,${dy}px,0) scale(${scale})`;
     zoomLabel.textContent=Math.round(scale*100)+'%';
     widthButton.setAttribute('aria-pressed',String(reading));
     area.classList.toggle('reading',reading);
     area.classList.toggle('magnified',scale>1);
     $('[data-act=out]',viewer).disabled=scale<=1;
     $('[data-act=in]',viewer).disabled=scale>=10;
   };
   function zoom(v,clientX,clientY){
     reading=false;
     const r=area.getBoundingClientRect();let z=clamp(v,1,10);
     const x=clientX==null?0:clientX-r.left-r.width/2,y=clientY==null?0:clientY-r.top-r.height/2;
     dx=x-(x-dx)*z/scale;dy=y-(y-dy)*z/scale;
     scale=z;transform();
   }
   function page(to){
     pos=(to+N)%N;src=g.ids[pos];
     field.value=pad(pos+1);
     dx=dy=0;scale=1;lastTap=0;
     area.classList.add('loading-photo');
     img.style.background=src==='23'?'#e7ddc5':'transparent';
     img.alt=g.descriptions?.[pos]||g.label+' · '+(pos+1);
     if(g.captions) $('.viewer-name h3',viewer).textContent=g.captions[pos];
     img.onload=()=>{area.classList.remove('loading-photo');fitPage()};
     img.onerror=()=>{area.classList.remove('loading-photo');notify('图片读取失败')};
     img.src=art(src);transform();
   }
   function width(){if(reading)zoom(1);else{reading=true;fitPage()}}
   const actions={prev:()=>page(pos-1),next:()=>page(pos+1),in:()=>zoom(scale*1.45),out:()=>zoom(scale/1.45),reset:()=>zoom(1),fit:()=>zoom(1),width};
   $('.view-tools',viewer).onclick=e=>actions[e.target.closest('[data-act]')?.dataset.act]?.();
   field.onfocus=()=>field.select();
   field.onchange=()=>page(clamp(parseInt(field.value)||pos+1,1,N)-1);
   field.onkeydown=e=>{if(e.key==='Enter')field.blur()};
   function keyboard(e){
     if(e.target===field)return;
     if(reading&&['Home','End','ArrowUp','ArrowDown','PageUp','PageDown'].includes(e.key)){
       e.preventDefault();
       const step=area.clientHeight*.83;
       dy+=({Home:1e6,End:-1e6,PageUp:step,PageDown:-step,ArrowDown:-78,ArrowUp:78})[e.key];transform();return;
     }
     const k={ArrowLeft:'prev',ArrowRight:'next',PageUp:'prev',PageDown:'next','+':'in','=':'in','-':'out','0':'fit',w:'width',W:'width'}[e.key];
     if(k&&!e.metaKey&&!e.ctrlKey){e.preventDefault();actions[k]()}
   }
   area.onwheel=e=>{
     e.preventDefault();
     if(reading&&!e.ctrlKey&&!e.metaKey){dy-=e.deltaY*(e.deltaMode===1?22:1);transform();return}
     zoom(scale*Math.exp(-clamp(e.deltaY,-120,120)*.0028),e.clientX,e.clientY)
   };
   area.ondblclick=e=>zoom(scale>1?1:2.7,e.clientX,e.clientY);
   function fingers(){
     let [a,b]=[...contacts.values()];
     return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)};
   }
   area.onpointerdown=e=>{
     if(e.button!==0)return;
     contacts.set(e.pointerId,{x:e.clientX,y:e.clientY});area.setPointerCapture(e.pointerId);
     if(contacts.size===2){gap=fingers().d;oldScale=scale;wasPinch=true;return}
     if(contacts.size!==1)return;
     initialX=e.clientX;initialY=e.clientY;dragX=dx;dragY=dy;wasPinch=false;area.classList.add('holding');
   };
   area.onpointermove=e=>{
     if(!contacts.has(e.pointerId))return;
     contacts.set(e.pointerId,{x:e.clientX,y:e.clientY});
     if(contacts.size===2){const m=fingers();if(gap)zoom(oldScale*m.d/gap,m.x,m.y);return}
     if(wasPinch)return;
     if(scale>1){dx=dragX+e.clientX-initialX;dy=dragY+e.clientY-initialY;transform()}
   };
   area.onpointerup=e=>{
     if(!contacts.has(e.pointerId))return;
     contacts.delete(e.pointerId);if(contacts.size)return;
     area.classList.remove('holding');if(wasPinch)return;
     let x=e.clientX-initialX,y=e.clientY-initialY;
     if(scale<=1&&Math.abs(x)>48&&Math.abs(x)>Math.abs(y)*1.3&&N>1){page(pos+(x<0?1:-1));return}
     if(e.pointerType==='touch'&&Math.hypot(x,y)<8){
       if(Date.now()-lastTap<330){zoom(scale>1?1:2.5,e.clientX,e.clientY);lastTap=0}
       else lastTap=Date.now();
     }
   };
   area.onpointercancel=()=>{contacts.clear();area.classList.remove('holding')};
   window.addEventListener('resize',fitPage);viewer.addEventListener('keydown',keyboard);
   off=()=>{window.removeEventListener('resize',fitPage);viewer.removeEventListener('keydown',keyboard);img.onload=img.onerror=null};
   show(viewer);page(pos);$('.close',viewer).focus({preventScroll:true});
 }
 function bindSwipe(el,done,axis=44){
   let active=null;
   el.addEventListener('pointerdown',e=>{
     if(e.button||e.target.closest('button,input,a')||e.pointerType==='mouse')return;
     active={x:e.clientX,y:e.clientY};
   });
   el.addEventListener('pointerup',e=>{
     if(!active)return;
     let x=e.clientX-active.x,y=e.clientY-active.y;active=null;
     if(Math.abs(x)>axis&&Math.abs(x)>Math.abs(y)*1.2)done(x<0?1:-1);
   });
   el.addEventListener('pointercancel',()=>active=null);
 }
 window.UI={$, $$, icon, projects,categories,featured,find,motion,fine,pad,clamp,time,art,clip,cover,film,link,title,tag,label,media,notify,show,viewer,about,dismiss,playback,lightbox,bindSwipe,surfaceArt,surfaceVideo};
})();
