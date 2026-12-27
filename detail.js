(() => {
  'use strict';
  const { $, $$, icon, projects,find,motion,pad,clamp,time,art,clip,cover,link,title,tag,media,viewer,about,playback,lightbox,bindSwipe }=UI;
  const root=$('#project'),mast=$('#mast');
  const posterLabel=p=>p.id==='sun'?'观看完整幕后':p.id==='fem'?'播放 3D 版':'播放完整作品';
  const nums=n=>Array.from({length:n},(_,i)=>i);
  const shotList=p=>({label:'片段定格',kind:'album',ids:p.video.cuts.map((c,i)=>'shot:'+p.id+'-'+(i+1))});
  const groupsFor=p=>!p.groups.length&&p.video?[shotList(p)]:p.groups;
  const gallerySize=(id)=>ART.sizes[id]||[1920,810];
  function groupHeader(g,i){
    return `<div class="group-top"><h3><span>${pad(i+1)}</span>${g.label}</h3><span class="mini">${pad(g.ids.length)} ${g.kind==='book'?'PAGES':g.ids.length===1?'IMAGE':'IMAGES'}</span></div>`;
  }
  function album(g,gi){
    const sets=[];
    // Group pieces with similar proportions without cutting off poster text.
    g.ids.forEach((id,i)=>{
      const [w,h]=gallerySize(id),r=w/h,type=r<.93?'portrait':r<1.44?'square':'landscape';
      const last=sets.at(-1);
      const capacity=type==='landscape'?2:3;
      if(!last||last.type!==type||last.list.length===capacity||(g.featureFirst&&i===1))sets.push({type,list:[]});
      sets.at(-1).list.push({id,i,r});
    });
    const items=sets.map((set,si)=>{
      let row=set.list;
      return `<div class="art-row ${g.captions?'captioned ':''}${set.type} count-${row.length} ${g.ids.length===1?'sole':''}">${row.map(({i,id,r})=>`
        <button class="art-cell ${id==='23'?'inked':''}" data-photo="${i}" data-group="${gi}" aria-label="放大${g.captions?.[i]||g.label+'第 '+(i+1)+' 张'}" style="--ratio:${r}">
         <img loading="lazy" decoding="async" alt="${g.descriptions?.[i]||g.label+' · '+pad(i+1)}" src="${UI.surfaceArt(id)}">
         <span class="magnify">${icon('zoom')}</span>
         ${g.captions?`<span class="print-caption"><span class="mini">${pad(i+1)}</span>${g.captions[i]}</span>`:`<span class="art-sn mini">${pad(i+1)}</span>`}
        </button>`).join('')}</div>`;
    }).join('');
    return `<section id="gallery-${gi}" class="work-group">${groupHeader(g,gi)}<div class="art-rows">${items}</div></section>`;
  }
  function book(g,gi){
    return `<section class="work-group" id="gallery-${gi}">
      ${groupHeader(g,gi)}
      <div class="book-view ${gallerySize(g.ids[0])[0]>gallerySize(g.ids[0])[1]?'is-wide':'is-tall'}" data-book="${gi}">
       <div class="book-stage">
        <button class="circle turn" data-turn="-1" aria-label="上一页">${icon('left')}</button>
        <button class="book-page" data-page aria-label="放大当前页">
         <img loading="lazy" src="${art(g.ids[0])}" alt="${g.label}第 1 页">
         <span class="magnify">${icon('zoom')}</span>
        </button>
        <button class="circle turn" data-turn="1" aria-label="下一页">${icon('right')}</button>
       </div>
       <div class="book-bottom">
         <span class="mini"><b data-num>01</b> / ${pad(g.ids.length)}</span>
         <div class="page-strip">${g.ids.map((id,i)=>`<button data-pick="${i}" aria-pressed="${i===0}" aria-label="第 ${i+1} 页"><img data-thumb="${id}" alt="" loading="lazy"></button>`).join('')}</div>
         <button class="book-grid-btn" aria-pressed="false" aria-label="展开全部页面">${icon('grid')}</button>
       </div>
      </div>
    </section>`;
  }
  function setupBook(el,p,g){
    let now=0;
    const thumbs=$$('img[data-thumb]',el);
    const loadThumbs=async()=>{
      const name=g.ids[0].split('-')[0];
      let res={};
      try{
        const request=await fetch('media/pages/'+name+'.json',{credentials:'omit',referrerPolicy:'no-referrer'});
        if(request.ok)res=await request.json();
      }catch{}
      if(!el.isConnected)return;
      thumbs.forEach(img=>{
        const key=img.dataset.thumb;
        img.src=res[key]?'data:image/webp;base64,'+res[key]:art(key);
      });
    };
    loadThumbs();
    const list=$('.page-strip',el),image=$('.book-page img',el),btn=$('.book-grid-btn',el),N=g.ids.length;
    function setPage(n,byGrid=false){
      now=(n+N)%N;
      image.src=art(g.ids[now]);image.alt=g.label+'第 '+(now+1)+' 页';
      const thumb=list.children[now];
      [...list.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===now)));
      $('[data-num]',el).textContent=pad(now+1);
      if(byGrid&&el.classList.contains('overview')){
        el.classList.remove('overview');btn.setAttribute('aria-pressed','false');btn.innerHTML=icon('grid');btn.setAttribute('aria-label','展开全部页面');
        el.scrollIntoView({block:'center',behavior:'instant'});
      }
      if(!el.classList.contains('overview'))list.scrollTo({left:thumb.offsetLeft+(thumb.offsetWidth-list.clientWidth)/2,behavior:motion.matches?'instant':'smooth'});
    }
    el.onclick=e=>{
      let b=e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-turn'))setPage(now+Number(b.dataset.turn));
      if(b.hasAttribute('data-pick'))setPage(+b.dataset.pick,true);
      if(b.hasAttribute('data-page'))lightbox(p,g,now);
      if(b===btn){
        let on=el.classList.toggle('overview');btn.setAttribute('aria-pressed',String(on));
        btn.innerHTML=icon(on?'list':'grid');btn.setAttribute('aria-label',on?'收起全部页面':'展开全部页面');
        if(on)el.scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'});else setPage(now);
      }
    };
    el.onkeydown=e=>{
      if(['ArrowLeft','ArrowRight'].includes(e.key)){e.stopPropagation();e.preventDefault();setPage(now+(e.key==='ArrowRight'?1:-1))}
    };
    let sx=0,sy=0,swiped=false;
    const face=$('[data-page]',el);
    face.addEventListener('touchstart',e=>{const t=e.touches[0];sx=t.clientX;sy=t.clientY;swiped=false},{passive:true});
    face.addEventListener('touchend',e=>{const t=e.changedTouches[0],dd=t.clientX-sx;if(Math.abs(dd)>45&&Math.abs(dd)>Math.abs(t.clientY-sy)*1.3){swiped=true;setPage(now+(dd<0?1:-1))}},{passive:true});
    face.addEventListener('click',e=>{if(swiped){e.preventDefault();e.stopPropagation();swiped=false}});
  }
  function labInvite(p){
    const still=p.id==='mist'?art(35):p.id==='space'?clip(p,2,'.webp'):clip(p,1,'.webp');
    const more=p.id==='mist'?'拖动视角，让研究中心的立面落到宣传画上。':p.id==='space'?'把四面投影墙展开，同时观察四个时间切片。':'让散开的字沿轨道旋转，再回到纸面。';
    return `<a class="experiment-cta" href="#lab/${p.id}">
        <div class="sample" style="background-image:url('${still}')"></div>
        <div class="experiment-label"><div class="mini">${icon('cube')} Motion Lab　/　3D → 2D</div>
        <strong>${p.lab}</strong><span>${more}</span></div>
        <span class="open-round">${icon('ne')}</span>
      </a>`;
  }
  function mediaHeader(p){
    const variants=p.parent==='vr'?`<nav class="vr-switch" aria-label="选择交互项目">
       <a href="#project/vr/helm" data-edition="helm" aria-current="${p.id==='helm'?'page':'false'}">星舵 <span>AR</span></a>
       <a href="#project/vr/coriolis" data-edition="coriolis" aria-current="${p.id==='coriolis'?'page':'false'}">Coriolis <span>VR</span></a>
    </nav>`:'';
    return `<div class="work-heading">
      ${variants||`<div class="small-title"><span class="dot"></span><span>${p.category}</span><span class="slash">/</span><span class="mini">PROJECT　${p.num}</span></div>`}
      <h1>${p.en}</h1>
      <div class="work-name"><b>${tag(p)}</b>${p.video?`<span class="separator"></span><span class="mini">${time(p.video.duration)}</span>`:''}</div>
      <p class="intro">${p.intro}</p>
      <div class="work-acts">
       ${p.video?`<button class="play-full primary" data-play>${icon('play')}${posterLabel(p)}</button>`:`<button class="primary" data-read>${icon('stack')}浏览作品</button>`}
       ${p.lab?`<a class="exp-link" href="#lab/${p.id}">${icon('cube')}3D → 2D</a>`:''}
      </div>
    </div>`;
  }
  function scene(p){
    let N=p.video.cuts.length;
    const openingArt=p.id==='space'?clip(p,2,'.webp'):p.id==='sun'?art('scene-24'):cover(p);
    return `<section class="work-hero moving">
      <div class="sky"><img class="sky-image" src="${openingArt}" alt="${title(p)}"><video class="sky-film" muted playsinline preload="metadata" aria-hidden="true"></video></div>
      <div class="hero-interior wrap">
       ${mediaHeader(p)}
       <div class="cut-shelf">
        <div class="cut-label">
          <div><span>片段预览</span><span class="mini" id="cut-no">01 / ${pad(N)}</span></div>
          <div class="cut-operations"><button data-continue title="从当前预览位置打开完整视频">从这里播放 ${icon('ne')}</button><button data-toggle aria-label="暂停预览">${icon('pause')}</button></div>
        </div>
        <div class="cut-strip" style="--n:${N}">
         ${p.video.cuts.map((c,i)=>`<button class="cut" data-cut="${i}" aria-label="预览 ${pad(i+1)} ${c.caption}" aria-pressed="false">
          <span class="cut-image"><img src="${clip(p,i,'s.webp')}" alt=""><i></i></span>
          <span class="cut-name"><b>${pad(i+1)}</b>${c.caption}</span>
         </button>`).join('')}
        </div>
       </div>
      </div>
      <button data-more class="work-down">${icon('down')}项目档案</button>
    </section>`;
  }
  // Each pair points back to its actual plate or document page, so zoom always opens the same piece.
  const selections={
    viking:[['viking-6','雪港全景'],['viking-4','主屋设计'],['viking-5','聚落布局'],['viking-3','视觉参考']],
    garage:[['scene-16','车库灯光'],['scene-6','摩托车单体']],
    sculpt:[['scene-4','女神像'],['scene-5','面具与角']],
    chapel:[['scene-28','建筑设定']],
    props:[['scene-8','帆船'],['scene-9','建筑'],['scene-7','器械']],
    paint:[['painting-0','持矛者'],['painting-1','光与影'],['painting-2','红与蓝'],['painting-3','金色逆光']],
    cup:[[12,'蓝黄杯身'],[13,'红白图案'],[11,'绿色版面']],
    exhibit:[['exhibit-14','展厅视角'],['exhibit-1','主视觉'],['exhibit-27','衍生物料']],
    zi:[[10,'展开页'],[9,'封面']],
    vr:[['ppt-1','星舵 · AR'],['vr-1','Coriolis · VR'],['vr-12','交互装置']],
    wax:[[14,'染蜡成品'],['wax-6','配色实验'],['wax-11','材料转译']],
    rhapsody:[[6,'环幕创作'],['rhapsody1-1','创作过程'],['rhapsody2-1','The Last Act']],
    architecture:[['su-6','共享空间'],[18,'改造总图'],['su-2','平面布局']],
    body:[[16,'Grasp · 抓握'],[15,'Flute · 吹奏']],
    watch:[[7,'符号提炼'],[8,'零件拆解']]
  };
  function shots(p,groups){
    const labelled=groups[0]?.captions&&groups[0].ids.map((id,i)=>[id,groups[0].captions[i]]);
    return (selections[p.id]||labelled||groups[0].ids.slice(0,3).map((id,i)=>[id,'图 '+(i+1)])).map(([k,text])=>{
      const key=String(k),g=groups.find(g=>g.ids.includes(key));
      if(!g)return null;
      return {key,text,gi:groups.indexOf(g),i:g.ids.indexOf(key)};
    }).filter(Boolean);
  }
  function still(p,groups){
    const deck=shots(p,groups),{key,gi,i}=deck[0];
    return `<section class="work-hero still">
      <div class="sky"><img class="sky-image" src="${cover(p)}" alt=""></div>
      <div class="hero-interior wrap">
       ${mediaHeader(p)}
       <div class="still-stage ${deck.every(s=>gallerySize(s.key)[0]>gallerySize(s.key)[1]*1.46)?'wide':''}">
        <button class="still-front" data-photo="${i}" data-group="${gi}" aria-label="放大${title(p)}">
          <img src="${art(key)}" alt="${groups[gi].descriptions?.[i]||title(p)}">
          <span class="magnify">${icon('zoom')}</span>
        </button>
        <div class="plate-select" role="group" aria-label="精选样张" ${deck.length===1?'hidden':''}>
         <button data-plate="-1" aria-label="上一张样张">${icon('left')}</button>
         <span class="plate-index mini"><b>01</b> / ${pad(deck.length)}</span>
         <span class="plate-label" aria-live="polite">${deck[0].text}</span>
         <button data-plate="1" aria-label="下一张样张">${icon('right')}</button>
        </div>
       </div>
      </div>
      <button data-more class="work-down">${icon('down')}项目档案</button>
    </section>`;
  }
  function mountStills(p,section,groups){
    const deck=shots(p,groups),front=$('.still-front',section),background=$('.sky-image',section),sheet=$('.still-stage',section);
    let index=0,pending=0,closed=false,sx=0,sy=0,suppress=0;
    async function flip(direction){
      if(deck.length<2)return;
      const id=++pending;
      index=(index+direction+deck.length)%deck.length;
      const {key,text,gi,i}=deck[index];
      const img=new Image();img.alt=groups[gi].descriptions?.[i]||title(p)+' · '+text;img.src=art(key);
      try{await img.decode()}catch{return}
      if(id!==pending||closed)return;
      const old=$('img',front);
      old.replaceWith(img);front.dataset.group=gi;front.dataset.photo=i;
      front.setAttribute('aria-label','放大'+text);
      background.src=art(key,true);
      $('.plate-index b',sheet).textContent=pad(index+1);
      $('.plate-label',sheet).textContent=text;
      if(!motion.matches){
        img.animate([{transform:`perspective(1200px) translateX(${direction*11}%) rotateY(${direction*32}deg) scale(.91)`,opacity:.45},{transform:'perspective(1200px) translateX(0) rotateY(0deg) scale(1)',opacity:1}],{duration:560,easing:'cubic-bezier(.18,.84,.22,1)'});
        background.animate([{opacity:.22},{opacity:.49}],{duration:650});
      }
    }
    function onKey(e){
      if(e.defaultPrevented||viewer.open||scrollY>section.offsetHeight*.55||e.metaKey||e.ctrlKey||e.altKey)return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();flip(e.key==='ArrowRight'?1:-1)}
    }
    $$('[data-plate]',sheet).forEach(b=>b.onclick=()=>flip(+b.dataset.plate));
    window.addEventListener('keydown',onKey);
    front.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;suppress=0});
    front.addEventListener('pointerup',e=>{
      const d=e.clientX-sx;
      if(Math.abs(d)>45&&Math.abs(d)>Math.abs(e.clientY-sy)*1.35){suppress=performance.now()+360;flip(d<0?1:-1)}
    });
    front.addEventListener('click',e=>{if(performance.now()<suppress){e.preventDefault();e.stopImmediatePropagation()}},true);
    return ()=>{window.removeEventListener('keydown',onKey);closed=true};
  }
  function mountClips(p,section){
    const video=$('.sky-film',section),poster=$('.sky-image',section),cuts=$$('.cut',section),toggle=$('[data-toggle]',section),N=cuts.length;
    let now=0,manual=motion.matches||!!navigator.connection?.saveData,visible=true,closed=false,token=0,raf=0,delay=0,hold=true;
    const playing=()=>!manual&&visible&&!viewer.open&&!document.hidden&&!closed;
    function progress(){
      if(!video.paused&&video.duration>0)$('i',cuts[now]).style.transform=`scaleX(${Math.min(1,video.currentTime/video.duration)})`;
      raf=0;if(!video.paused&&playing())raf=requestAnimationFrame(progress);
    }
    function sync(){
      if(closed)return;
      const t=++token;
      toggle.innerHTML=icon(manual?'play':'pause');toggle.setAttribute('aria-label',manual?'播放预览':'暂停预览');
      toggle.title=toggle.getAttribute('aria-label');
      if(!playing()){clearTimeout(delay);video.pause();return}
      if(hold){
        clearTimeout(delay);
        delay=setTimeout(()=>{if(playing()){hold=false;sync()}},2200);
        return;
      }
      video.muted=true;
      video.play().catch(err=>{
        if(t!==token||closed||err.name==='AbortError')return;
        manual=true;sync();
      });
    }
    function cue(index,fromUser=true){
      now=(index+N)%N;
      if(fromUser){manual=false;hold=false;clearTimeout(delay)}
      ++token;video.pause();video.classList.remove('live');
      if(!hold)poster.src=clip(p,now,'.webp');
      video.poster=poster.src;video.src=clip(p,now);
      cuts.forEach((c,i)=>{c.setAttribute('aria-pressed',String(now===i));$('i',c).style.transform='scaleX(0)'});
      $('#cut-no').textContent=pad(now+1)+' / '+pad(N);
      sync();
    }
    video.onplaying=()=>{video.classList.add('live');if(!raf)raf=requestAnimationFrame(progress)};
    video.onended=()=>{if(!closed)cue(now+1,false)};
    video.onerror=()=>{manual=true;video.classList.remove('live');sync()};
    cuts.forEach((c,i)=>c.onclick=()=>cue(i));
    toggle.onclick=()=>{manual=!manual;clearTimeout(delay);if(!manual)hold=false;sync()};
    $('[data-play]',section).onclick=()=>{video.pause();playback(p);sync()};
    $('[data-continue]',section).onclick=()=>{
      video.pause();
      // Preview clips use the original timecode. An earlier preview opens the first retained frame.
      const point=p.video.cuts[now].at+(Number.isFinite(video.currentTime)?video.currentTime:0)-(p.video.sourceStart||0);
      playback(p,Math.max(0,Math.min(point,p.video.duration-.25)));sync();
    };
    const onKey=e=>{
      if(!visible||viewer.open||document.hidden||e.metaKey||e.ctrlKey||e.altKey||e.defaultPrevented)return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();cue(now+(e.key==='ArrowRight'?1:-1))}
      if(e.key===' '&&e.target.matches('body,h1')){e.preventDefault();toggle.click()}
    };
    window.addEventListener('keydown',onKey);
    document.addEventListener('visibilitychange',sync);
    const observe=new IntersectionObserver(([v])=>{if(visible!==v.isIntersecting){visible=v.isIntersecting;sync()}},{threshold:.12});
    observe.observe(section);
    const modal=new MutationObserver(sync);modal.observe(viewer,{attributes:true,attributeFilter:['open']});
    bindSwipe(section,step=>cue(now+step));
    cue(p.opening??p.cut??0,false);
    return ()=>{closed=true;clearTimeout(delay);token++;video.onplaying=video.onended=video.onerror=null;
      observe.disconnect();modal.disconnect();cancelAnimationFrame(raf);media(video);
      document.removeEventListener('visibilitychange',sync);window.removeEventListener('keydown',onKey)};
  }
  window.openProject=function(p){
    const groups=groupsFor(p),catList=projects.filter(it=>it.cat===p.cat),next=catList.length>1?catList[(catList.findIndex(it=>it.id===(p.parent||p.id))+1)%catList.length]:projects[(projects.indexOf(p)+1)%projects.length];
    root.style.setProperty('--project-color',p.color);
    root.dataset.key=p.id;root.dataset.long=String(p.en.length>18);
    root.innerHTML=`${p.video?scene(p):still(p,groups)}
      <div class="archive wrap">
       <section class="project-info">
        <div class="project-identity"><span class="mini">Project　/　${p.num}</span><h2>${title(p)}</h2><span class="project-type">${p.type}</span>
          ${p.notes?`<dl class="fact-list">${p.notes.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`:''}
        </div>
        <div><p>${p.text}</p>
          <div class="jump-list">${groups.map((g,i)=>`<button data-jump="${i}">${g.label} ${icon('down')}</button>`).join('')}${p.related?`<a href="${link(find(p.related[0]))}">${p.related[1]} ${icon('ne')}</a>`:''}</div>
        </div>
       </section>
       ${p.lab?labInvite(p):''}
       ${groups.map((g,i)=>g.kind==='book'?book(g,i):album(g,i)).join('')}
       ${p.video?`<button class="replay" data-full>${icon('play')} ${posterLabel(p)} <span class="mini">${time(p.video.duration)}</span></button>`:''}
      </div>
      <a class="next-piece wrap" href="${link(next)}">
        <img class="next-art" src="${cover(next)}" style="object-position:${next.pos||'50%'}" loading="lazy" alt="">
        <span class="next-copy"><span class="mini">Next Project　/　${catList.length>1?'同类下一项':'下一项'}</span><strong>${next.en}</strong><small>${tag(next)}</small></span>
        <span class="open-round">${icon('right')}</span>
      </a>`;
    const section=$('.work-hero',root);
    const teardown=p.video?mountClips(p,section):mountStills(p,section,groups);
    const scrollToEl=el=>el.scrollIntoView({behavior:motion.matches?'instant':'smooth',block:'start'});
    $('[data-more]',root).onclick=()=>scrollToEl($('.project-info',root));
    const showGroup=g=>{
      let b=$('.book-view',g);
      if(!b||innerWidth<750||b.classList.contains('overview'))return scrollToEl(g);
      let room=innerHeight-mast.offsetHeight-b.offsetHeight;
      let y=b.getBoundingClientRect().top+scrollY-mast.offsetHeight-Math.max(15,room*.5);
      scrollTo({top:y,behavior:motion.matches?'instant':'smooth'});
    };
    if($('[data-read]',root))$('[data-read]',root).onclick=()=>showGroup($('.work-group',root));
    if($('[data-full]',root))$('[data-full]',root).onclick=()=>playback(p);
    $$('[data-jump]',root).forEach(el=>el.onclick=()=>showGroup($('#gallery-'+el.dataset.jump,root)));
    $$('[data-photo]',root).forEach(b=>b.onclick=()=>lightbox(p,groups[+b.dataset.group],+b.dataset.photo));
    $$('[data-book]',root).forEach(b=>setupBook(b,p,groups[+b.dataset.book]));
    const summary=$('.project-info',root);
    const chapters=[['回到预览',section],['项目档案',summary],...groups.map((g,i)=>[g.label,$('#gallery-'+i,root)])];
    mast.insertAdjacentHTML('beforeend',`<div class="contents" hidden>
       <button class="contents-trigger" aria-controls="chapter-list" aria-expanded="false">${icon('list')}<span>页内目录</span></button>
       <div class="chapter-list" id="chapter-list" hidden>
        <p>${title(p)}</p>
        ${chapters.map(([name],i)=>`<button data-chapter="${i}">${icon(i?'down':'up')}${name}</button>`).join('')}
        ${p.video?`<button data-movie>${icon('play')}${posterLabel(p)}</button>`:''}
       </div>
      </div>`);
    const contents=$('.contents',mast),trigger=$('.contents-trigger',contents),list=$('.chapter-list',contents);
    function closeMenu(){list.hidden=true;trigger.setAttribute('aria-expanded','false')}
    trigger.onclick=()=>{list.hidden=!list.hidden;trigger.setAttribute('aria-expanded',String(!list.hidden))};
    $$('[data-chapter]',contents).forEach(b=>b.onclick=()=>{
      const i=Number(b.dataset.chapter),target=chapters[i][1];closeMenu();
      if(i<=1)scrollToEl(target);else showGroup(target);
    });
    if(p.video)$('[data-movie]',contents).onclick=()=>{closeMenu();playback(p)};
    const outside=e=>{if(!contents.contains(e.target))closeMenu()};
    const esc=e=>{if(e.key==='Escape'&&!list.hidden){e.preventDefault();closeMenu();trigger.focus()}};
    document.addEventListener('pointerdown',outside);
    window.addEventListener('keydown',esc,true);
    function scroll(){
      mast.classList.toggle('scrolled',scrollY>55);
      contents.hidden=scrollY<section.offsetHeight*.42;
      if(contents.hidden)closeMenu();
      else{
        const selected=chapters.reduce((j,[,el],i)=>el.getBoundingClientRect().top<innerHeight*.5?i:j,0);
        $$('[data-chapter]',contents).forEach((b,i)=>b.classList.toggle('active',selected===i));
      }
    }
    window.addEventListener('scroll',scroll,{passive:true});scroll();
    return ()=>{
      teardown();window.removeEventListener('scroll',scroll);document.removeEventListener('pointerdown',outside);
      window.removeEventListener('keydown',esc,true);contents.remove();root.replaceChildren();
    };
  };
})();
