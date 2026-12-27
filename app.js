(() => {
 'use strict';
 const { $, $$, icon, projects,categories,featured,find,motion,fine,pad,clamp,time,art,clip,cover,film,link,title,tag,label,media,notify,show,viewer,about,dismiss,playback,lightbox,bindSwipe }=UI;
 const header=$('#mast'),home=$('#home'),detail=$('#project'),lab=$('#lab'),stage=$('#stage'),reel=$('#reel');
 const heroes=featured.map(find),total=heroes.length,index=$('#index'),grid=$('#cards');
 let active=0,category='all',layout='grid',route='',current=null,stopDetail=null,stopLab=null;
 let savedScroll=0,homePath='#home',activeBefore=null,preview=null,hoverPlaying=null;
 history.scrollRestoration='manual';
 const navState=nav=>$$('[data-nav]').forEach(a=>{
   if(a.dataset.nav===nav)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 });
 const modalOpen=()=>viewer.open||$('#opening')?.open;
 const topOfIndex=()=>Math.max(0,index.offsetTop-header.offsetHeight);
 const previewBtn=$('#preview-toggle'),entries=[];
 const wrap=n=>(n+total)%total, prefersStill=()=>motion.matches||navigator.connection?.saveData;
 // Let the first reveal flow into the ignition shot. Subsequent holds are 2.5s.
 const staticMs=2500;
 let firstFemi=Boolean(window.HongLiOpening?.auto||!location.hash);
 function warmFeature(){
   if(navigator.connection?.saveData||paused||warming||preview||home.hidden||document.hidden)return;
   warming=document.createElement('video');
   warming.preload='auto';warming.muted=true;warming.playsInline=true;warming.defaultMuted=true;
   warming.src=heroes[active].feature;
 }
 let warming=null;
 function dropWarm(){if(warming){media(warming);warming=null}}
 let paused=!!prefersStill(),waitingForTap=false,inView=false,stillTimer=0,endTimer=0,token=0,advanceTimer=0,queued=false;
 const stageLive=()=>!home.hidden&&inView&&!document.hidden&&!modalOpen()&&!paused;
 const layouts={
   fem:['Femtometer'],mist:['White Mist','District'],warning:['Warning','Ahead'],space:['For All','Mankind'],sun:['Eastern','Dawn']
 };
 const heroArt=(p,small=false)=>p.keyArt+(small?'s':'')+'.webp';
 $('#of').textContent=pad(total);
 $('#project-qty').textContent=pad(projects.length);
 $('#steps').innerHTML=heroes.map((p,i)=>`<button data-feature="${i}" title="${title(p)}" aria-label="切换到${title(p)}">
    <img src="${heroArt(p,true)}" alt="" draggable="false" style="object-position:${p.focus||'50%'} center"><span>${pad(i+1)}</span><i></i>
 </button>`).join('');
 reel.innerHTML=heroes.map((p,i)=>`<a class="frame" href="${link(p)}" draggable="false" aria-label="进入${title(p)}" data-work="${p.id}" data-pos="${i}" style="--focus:${p.focus||'50%'}">
  <img alt="" draggable="false" decoding="async" fetchpriority="${i===0?'high':'low'}" data-src="${heroArt(p)}"></a>`).join('');
 entries.push(...$$('.frame',reel));
 const buttons=$$('[data-feature]',$('#steps'));
 function updatePreview(){
   previewBtn.innerHTML=icon(paused?'play':'pause');
   previewBtn.title=paused?'播放预览并继续轮播':'暂停预览与轮播';
   previewBtn.setAttribute('aria-label',previewBtn.title);
   previewBtn.setAttribute('aria-pressed',String(!paused));
   stage.classList.toggle('frozen',paused);
 }
 function clearTimers(){
   clearTimeout(stillTimer);clearTimeout(endTimer);clearTimeout(advanceTimer);queued=false;dropWarm();
 }
 function stopPreview(retire=false){
   clearTimers();token++;
   if(preview){
     const v=preview;preview=null;
     v.onplaying=v.onended=v.onerror=v.ontimeupdate=null;
     if(retire&&v.readyState>=2&&!motion.matches){
       // Keep the outgoing image steady until the next cover has dissolved in.
       v.pause();v.dataset.retired='yes';
       setTimeout(()=>{if(v.isConnected){media(v);v.remove()}},940);
     }else{media(v);v.remove()}
   }
   stage.classList.remove('in-motion');
   buttons[active].style.removeProperty('--played');
 }
 function finishSlide(id){
   if(id!==token||!stageLive())return;
   clearTimeout(advanceTimer);
   buttons[active].style.setProperty('--played',1);
   const img=$('img',entries[wrap(active+1)]);if(!img.src)img.src=img.dataset.src;
   clearTimeout(endTimer);endTimer=setTimeout(()=>{if(id===token&&stageLive())select(active+1)},500);
 }
 function beginMotion(){
   if(!stageLive())return;
   const p=heroes[active],id=token;
   if(p.id==='fem')firstFemi=false;
   const v=preview||warming||document.createElement('video');
   if(!preview){
     preview=v;v.muted=true;v.defaultMuted=true;v.playsInline=true;v.disableRemotePlayback=true;
     v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');
     if(v!==warming)v.src=p.feature||clip(p,p.opening??p.cut??0);
     warming=null;
     entries[active].append(v);
     // In portrait the red figure and the floating object sit in different parts of the wide frame.
     if(p.id==='mist'){
       const frameShot=t=>v.classList.toggle('effect-shot',t>=4.5);
       if(v.requestVideoFrameCallback){
         const follow=(now,frame)=>{
           if(id!==token||v!==preview)return;
           frameShot(frame.mediaTime);
           if(frame.mediaTime<4.5)v.requestVideoFrameCallback(follow);
         };
         v.requestVideoFrameCallback(follow);
       }else v.addEventListener('timeupdate',()=>frameShot(v.currentTime));
     }
     v.onplaying=()=>{
       if(id!==token||v!==preview)return;
       const showFrame=()=>{if(v===preview&&id===token){v.classList.add('visible');stage.classList.add('in-motion')}};
       if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(showFrame);else requestAnimationFrame(showFrame);
     };
     v.ontimeupdate=()=>{
       if(v!==preview||!v.duration)return;
       buttons[active].style.setProperty('--played',Math.min(1,v.currentTime/v.duration));
       if(v.currentTime>v.duration-2.5){
         const next=$('img',entries[wrap(active+1)]);if(!next.src)next.src=next.dataset.src;
       }
     };
     v.onended=()=>finishSlide(id);
     v.onerror=()=>{if(id===token){v.classList.remove('visible');finishSlide(id)}};
   }
   if(v.ended){finishSlide(id);return}
   clearTimeout(advanceTimer);
   advanceTimer=setTimeout(()=>{if(id===token&&stageLive())select(active+1)},32000);
   v.play().catch(e=>{
     if(id!==token||!stageLive()||e.name==='AbortError')return;
     if(e.name==='NotAllowedError'){waitingForTap=true;paused=true;clearTimers();updatePreview()}else finishSlide(id);
   });
 }
 function schedulePreview(immediate=false){
   if(!stageLive()||queued)return;
   if(preview||immediate){beginMotion();return}
   const id=token,img=$('img',entries[active]);
   queued=true;
   const afterImage=()=>{
     if(id!==token||!stageLive()||!queued)return;
     if(!immediate)warmFeature();
     const hold=firstFemi&&heroes[active].id==='fem'?1000:staticMs;
     stillTimer=setTimeout(()=>{queued=false;if(id===token)beginMotion()},hold);
   };
   img.decode().then(afterImage,afterImage);
 }
 function suspendPreview(){clearTimers();if(preview)preview.pause()}
 function resync(){
   if(!stageLive()){suspendPreview();return}
   schedulePreview();
 }
 // Retry a blocked muted preview on a real tap. A manual pause, reduced motion
 // and data-saving mode never opt in to the automatic retry.
 function retryPreview(e){
   if(!waitingForTap||!e.isTrusted||home.hidden||!inView||document.hidden||modalOpen()||prefersStill())return;
   if(e.target.closest?.('#preview-toggle'))return;
   waitingForTap=false;paused=false;updatePreview();schedulePreview(true);
 }
 for(const type of ['pointerup','touchend','click','keydown']){
   document.addEventListener(type,retryPreview,{capture:true,passive:true});
 }
 previewBtn.onclick=()=>{
   waitingForTap=false;paused=!paused;updatePreview();
   if(paused)suspendPreview();else schedulePreview(true);
 };
 function select(n,force=false){
   n=wrap(n);
   if(n!==active)firstFemi=false;
   if(n===active&&!force)return;
   stopPreview(n!==active);active=n;
   $$('video[data-retired]',entries[active]).forEach(v=>{media(v);v.remove()});
   const p=heroes[active];
   entries[n].style.backgroundImage=`url("${heroArt(p,true)}")`;
   const coverImage=$('img',entries[n]);if(!coverImage.src)coverImage.src=coverImage.dataset.src;
   stage.dataset.feature=p.id;
   entries.forEach((a,i)=>{
     a.classList.toggle('current',i===active);a.setAttribute('aria-hidden',String(i!==active));a.tabIndex=-1;
     buttons[i].setAttribute('aria-pressed',String(i===active));
   });
   $('#ordinal').textContent=pad(active+1);
   $('#feature-heading').innerHTML=`<a href="${link(p)}" class="hero-link" aria-label="${label(p)}">
     <div class="bill-meta"><span>${p.category}</span><i></i><span>${p.type.split(' · ').at(-1)}</span><i></i><span>${time(p.video.duration)}</span></div>
     <h1>${layouts[p.id].map(k=>`<span>${k}</span>`).join(' ')}</h1>
     <div class="bill-cn">${p.zh}</div>
   </a>`;
   $('#feature-open').href=link(p);updatePreview();schedulePreview();
 }
 $('#prev').onclick=()=>select(active-1);$('#next').onclick=()=>select(active+1);
 $('#steps').onclick=e=>{const b=e.target.closest('button');if(b)select(+b.dataset.feature,true)};
 let downPos=null,ignoreClick=0;
 stage.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary||e.target.closest('button'))return;
   downPos={x:e.clientX,y:e.clientY,id:e.pointerId};
 });
 window.addEventListener('pointerup',e=>{
   if(!downPos||e.pointerId!==downPos.id)return;
   const x=e.clientX-downPos.x,y=e.clientY-downPos.y;
   downPos=null;
   if(Math.abs(x)>44&&Math.abs(x)>Math.abs(y)*1.35){
     ignoreClick=performance.now()+310;
     select(active+(x<0?1:-1));
   }
 });
 window.addEventListener('pointercancel',()=>{downPos=null});
 stage.addEventListener('click',e=>{if(ignoreClick>performance.now()){e.preventDefault();e.stopImmediatePropagation()}},true);
 stage.addEventListener('dragstart',e=>e.preventDefault());
 new IntersectionObserver(([r])=>{
   inView=r.isIntersecting&&r.intersectionRatio>.26;resync();
 },{threshold:[0,.27,.6]}).observe(stage);
 motion.addEventListener('change',()=>{waitingForTap=false;paused=!!prefersStill();updatePreview();resync()});
 let initialized=false;
 function stopHover(){
   if(!hoverPlaying)return;
   let v=hoverPlaying;hoverPlaying=null;media(v);v.remove();
 }
 function bindHover(el,p){
   if(p.id==='vr')p=WORK.vrVariants.helm;
   if(!p.video)return;
   let timer=0;
   el.onpointerenter=()=>{
     if(!fine.matches||motion.matches||modalOpen())return;
     clearTimeout(timer);
     timer=setTimeout(()=>{
       if(!el.isConnected||!el.matches(':hover')||modalOpen()||!['home','index'].includes(route))return;
       stopHover();const v=hoverPlaying=document.createElement('video');
       v.muted=true;v.playsInline=true;v.loop=true;v.src=p.parent?clip(p,p.cut):UI.surfaceVideo(p,p.cut);
       v.onplaying=()=>v.classList.add('in');$('.card-image',el).append(v);
       v.play().catch(()=>{});
     },300);
   };
   el.onpointerleave=()=>{clearTimeout(timer);if(el.contains(hoverPlaying))stopHover()};
 }
 const tabs=[['all','全部','All Works'],...categories];
 const filtered=id=>projects.filter(p=>id==='all'||p.cat===id);
 const filterBar=$('.filter-bar');
 const stillPairs={body:[15,16],watch:[7,8],zi:[10,9]};
 const shortTypes={mist:'VR 影像',sun:'幕后制作',warning:'动作设计',speech:'动态字体',space:'沉浸式投影',exhibit:'展览策划',vr:'交互叙事',cup:'器物设计',zi:'书籍设计',wax:'材料实验',rhapsody:'舞台影像',architecture:'宿舍楼改造',body:'海报设计'};
 const gridSub=p=>{
   const english=p.id==='vr'?'Star Helm & Coriolis':p.en;
   return title(p)===p.en?[p.type]:[english,category==='all'?p.category:shortTypes[p.id]].filter(Boolean);
 };
 const format=p=>{
   if(p.id==='vr')return icon('play')+'<span>2 部影片</span>';
   if(p.video)return icon('play')+'<span>'+time(p.video.duration)+'</span>';
   const A=p.groups.filter(g=>g.kind==='album').reduce((n,g)=>n+g.ids.length,0),D=p.pictures.length-A;
   const label=[A?A+' 图':'',D?D+' 页':''].filter(Boolean).join(' · ');
   return icon(D?'stack':'photo')+'<span>'+label+'</span>';
 };
 function poster(p){
   if(p.id==='vr')return `<div class="vr-pair"><img loading="lazy" src="media/clips/helm-2s.webp" alt="星舵"><img loading="lazy" src="media/clips/coriolis-2s.webp" alt="Coriolis"></div>`;
   const pair=stillPairs[p.id];
   if(pair&&layout==='grid')return `<div class="spread prints-${p.id}">${pair.map(k=>`<img loading="lazy" src="${art(k,p.id!=='vr')}" alt="" draggable="false">`).join('')}</div>`;
   const high=['rhapsody','exhibit','architecture','vr','zi','watch','body'].includes(p.id);
   let touchup=p.id==='cup'&&layout==='grid'?`<img class="alternative" src="${art(13,true)}" alt="" loading="lazy">`:'';
   const picture=String(p.cover)[0]==='@'?cover(p):high?UI.surfaceArt(p.cover):art(p.cover,true);
   return `<img loading="lazy" decoding="async" alt="${title(p)}" src="${picture}" style="object-position:${p.pos||'50%'}" draggable="false">${touchup}`;
 }
 const tabHtml=([key,name])=>`<button data-cat="${key}" class="${filtered(key).length?'':'pending'}" aria-pressed="${key===category}"><span>${name}</span><sup>${pad(filtered(key).length)}</sup></button>`;
 $('#cats').innerHTML=tabs.map(tabHtml).join('');
 function indicateCat(){
   const current=$('#cats [aria-pressed="true"]'),c=$('#cats');
   if(current&&c.scrollWidth>c.clientWidth)c.scrollLeft=current.offsetLeft-(c.clientWidth-current.offsetWidth)/2;
   const activeLink=$('.nav [aria-current]'),nav=$('.nav');
   if(activeLink&&nav.scrollWidth>nav.clientWidth)nav.scrollLeft=activeLink.offsetLeft-nav.offsetLeft-(nav.clientWidth-activeLink.offsetWidth)/2;
 }
 function renderGrid(){
   stopHover();
   const cards=filtered(category);$('#total').textContent=pad(cards.length);
   const currentCat=tabs.find(c=>c[0]===category)||tabs[0];
   $('#index-title').textContent=currentCat[2];$('#index-cn').textContent=category==='all'?'作品总览':currentCat[1];
   index.dataset.current=category;
   if(!home.hidden)document.title=category!=='all'?currentCat[1]+' — hongli':'hongli — 个人作品集';
   grid.className='cards '+layout;
   $$('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cat===category)));
   $$('[data-layout]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layout===layout)));
   grid.innerHTML=cards.map((p,i)=>`<a class="card" data-item="${p.id}" href="${link(p)}" style="--stagger:${Math.min(i,5)*30}ms;--ink:${p.color}" aria-label="${label(p)}，${p.type}">
     <span class="card-no mini">${pad(i+1)}</span>
     <div class="card-image">
       ${poster(p)}
       <span class="open-round">${icon('ne')}</span>
     </div>
     <div class="card-label">
       <h3>${title(p)}</h3>
       <div class="card-meta${title(p)===p.en&&category!=='all'?' single':''}">${gridSub(p).map(s=>`<span>${s}</span>`).join('')}</div>
     </div>
     <div class="card-kind">${category==='all'?p.category:p.type}</div>
     <span class="card-format">${format(p)}</span>
     <span class="card-jump">${icon('ne')}</span>
   </a>`).join('');
   if(!cards.length){
     const cat=categories.find(c=>c[0]===category);
     grid.innerHTML=`<div class="empty"><span class="mini">${cat[2]}</span><p>${cat[1]}项目待补充</p><button class="textlink" data-all>查看全部作品 ${icon('right')}</button></div>`;
     $('[data-all]',grid).onclick=()=>setCategory('all');
   }
   $$('.card',grid).forEach((el,i)=>bindHover(el,cards[i]));
 }
 function setCategory(key){
   if(!tabs.some(t=>t[0]===key))key='all';
   category=key;renderGrid();
   navState(category);indicateCat();
   history.replaceState(null,'','#index'+(key==='all'?'':'/'+key));route='index';lastPath=location.hash;
   scrollTo({top:topOfIndex(),behavior:motion.matches?'instant':'smooth'});
 }
 $('#cats').onclick=e=>{let b=e.target.closest('[data-cat]');if(b)setCategory(b.dataset.cat)};
 $$('[data-layout]').forEach(b=>b.onclick=()=>{layout=b.dataset.layout;renderGrid()});
 renderGrid();
 const labs=projects.filter(p=>p.lab);
 $('#experiments').innerHTML=labs.map((p,i)=>`<a class="lab-tile" href="#lab/${p.id}">
    <img src="${i===0?art(35):i===1?clip(p,2,'.webp'):cover(p)}" loading="lazy" alt="">
    <span class="lab-caption"><span class="mini">0${i+1} / ${p.zh}</span><strong>${p.lab}</strong></span>
    <span class="open-round">${icon('ne')}</span></a>`).join('');
 const movieLink=$('[data-movies]');
 if(location.protocol==='https:'&&(location.hostname==='yinhu-violet.github.io'||location.port==='8794'))movieLink.href='/movies/';
 function onScroll(){
   if(!about.hidden){header.classList.toggle('scrolled',scrollY>35);return}
   if(home.hidden)return;
   header.classList.toggle('scrolled',scrollY>30);
   filterBar.classList.toggle('pinned',filterBar.getBoundingClientRect().top<=header.offsetHeight+2);
   navState(scrollY>=topOfIndex()-Math.min(240,innerHeight*.33)?category:'home');
 }
 window.addEventListener('scroll',onScroll,{passive:true});
 const getPath=()=>location.hash||'#home';
 let lastHome=false,returning=false,backTarget='';
 function goBack(){
   let key=getPath();
   if(history.state?.origin && history.state.child===key){history.back();return}
   location.hash=backTarget||homePath;
 }
 function routeTo({restore=false}={}){
   if(/^#film-\d+$/.test(location.hash)&&(location.hostname==='yinhu-violet.github.io'||location.port==='8794')){
     location.replace('/movies/'+location.hash);return;
   }
   const [kind,id,edition]=getPath().slice(1).split('/');
   const p=kind==='project'&&id==='vr'?WORK.vrVariants[edition==='coriolis'?'coriolis':'helm']:find(id);
   const wasHome=route==='home'||route==='index';
   const wasLab=route==='lab';
   const previous=route;
   route=kind==='about'?'about':(kind==='project'&&p)||(kind==='lab'&&p?.lab)?kind:kind==='index'?'index':'home';
   const isHome=route==='home'||route==='index';
   if(wasHome&&!isHome){
     savedScroll=scrollY;activeBefore=document.activeElement;homePath=getPreviousPath();lastHome=true;
   }
   dismiss();stopPreview();stopHover();
   if(stopDetail){stopDetail();stopDetail=null}
   if(stopLab){stopLab();stopLab=null}
   home.hidden=!isHome;about.hidden=route!=='about';detail.hidden=route!=='project';lab.hidden=route!=='lab';
   header.classList.remove('scrolled','over-photo','is-lab');
   header.classList.toggle('inside',!isHome&&route!=='about');
   $('[data-about]').hidden=!isHome&&route!=='about';$('[data-back]').hidden=isHome||route==='about';
   current=isHome?null:route==='about'?about:p;
   document.body.dataset.page=route;
   document.title=p&&!isHome?title(p)+(route==='lab'?' · 交互实验':'')+' — hongli':'hongli — 个人作品集';
   if(isHome){
     if(!initialized){select(active,true);initialized=true}
     let newCat=route==='index'&&tabs.some(t=>t[0]===id)?id:'all';
     let back=(restore||returning)&&lastHome&&!wasHome&&getPath()===homePath;
     if(!back&&category!==newCat){category=newCat;renderGrid()}
     if(category!=='all')document.title=tabs.find(t=>t[0]===category)[1]+' — hongli';
     const y=back?savedScroll:route==='index'?topOfIndex():0;
     scrollTo({top:y,behavior:wasHome&&!motion.matches&&!restore?'smooth':'instant'});
     if(back&&activeBefore?.isConnected)activeBefore.focus({preventScroll:true});
     lastHome=false;onScroll();indicateCat();resync();
   } else if(route==='about'){
     document.title='About Me · 郭宏立 — hongli';
     backTarget=history.state?.origin||homePath;
     navState('about');scrollTo({top:restore&&history.state?.bioY||0,behavior:'instant'});
     const h=$('h1',about);h.tabIndex=-1;h.focus({preventScroll:true});
     onScroll();
   } else {
     backTarget=history.state?.origin||homePath;
     $('[data-back]').href=backTarget;
     $('[data-back]').innerHTML=icon('left')+(backTarget.startsWith('#project')?'返回项目':backTarget.startsWith('#lab')?'返回实验':backTarget==='#about'?'About Me':'返回<span>作品集</span>');
     scrollTo({top:0,behavior:'instant'});navState(route);
     if(route==='project'){
       header.classList.add('over-photo');
       stopDetail=window.openProject(p);
       if(wasLab&&restore&&history.state?.returnToStage)scrollTo(0,history.state.returnToStage);
     }else{
       header.classList.add('is-lab');
       stopLab=window.openExperiment(p);
     }
     const h1=$('h1',route==='lab'?lab:detail);
     if(h1){h1.tabIndex=-1;h1.focus({preventScroll:true})}
   }
   returning=false;
 }
 let lastPath=getPath();
 function getPreviousPath(){return lastPath}
 const go=(hash,opts={})=>{
   const from=getPath();
   if(hash===from&&hash.startsWith('#lab/'))return;
   let state=null,replace=false;
   if(route==='about')history.replaceState({...history.state,bioY:scrollY},'',from);
   if(hash.startsWith('#project')||hash.startsWith('#lab')||hash==='#about'){
     const cross=hash.startsWith('#lab')&&route==='project';
     replace=(hash.startsWith('#lab')&&route==='lab')||(hash.startsWith('#project')&&route==='project');
     const origin=replace?history.state?.origin||homePath:from;
     if(cross)history.replaceState({...history.state,returnToStage:scrollY},'',from);
     state={origin,child:hash};
   }
   if(hash!==from)history[replace?'replaceState':'pushState'](state,'',hash);
   lastPath=from;routeTo(opts);lastPath=getPath();
 };
 document.addEventListener('click',e=>{
   const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
   e.preventDefault();
   if(a.hasAttribute('data-back')){returning=true;goBack();return}
   const hash=a.getAttribute('href');
   if(hash===history.state?.origin&&!a.classList.contains('wordmark')&&(route==='lab'||route==='project')){returning=true;goBack();return}
   go(hash);
 });
 window.addEventListener('popstate',()=>{
   const playTitle=location.hash==='#intro';
   if(playTitle)history.replaceState(history.state,'','#home');
   routeTo({restore:true});lastPath=getPath();
   if(playTitle){select(0,true);window.HongLiOpening?.start()}
 });
 window.addEventListener('keydown',e=>{
   if(modalOpen()||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||/INPUT|TEXTAREA|SELECT|VIDEO/.test(e.target.tagName))return;
   if(e.key==='Escape'&&current){returning=true;goBack();return}
   if(!home.hidden&&scrollY<innerHeight*.64&&['ArrowLeft','ArrowRight'].includes(e.key)){
     e.preventDefault();select(active+(e.key==='ArrowRight'?1:-1));
   }
 });
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){stopHover();$('video.full-film')?.pause()}
   resync();
 });
 window.addEventListener('pageshow',()=>{if(!home.hidden)resync()});
 window.addEventListener('pagehide',suspendPreview);
 document.addEventListener('hongli:opening-started',()=>{stopHover();suspendPreview()});
 document.addEventListener('hongli:opening-reveal',warmFeature);
 document.addEventListener('hongli:opening-ended',resync);
 $('#op-replay')?.addEventListener('click',()=>{
   go('#home',{restore:true});
   select(0,true);
   window.HongLiOpening?.start();
 });
 routeTo();
 if(route==='home'&&window.HongLiOpening?.auto)window.HongLiOpening.start();
})();
