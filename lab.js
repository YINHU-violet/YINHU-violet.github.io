(() => {
  'use strict';
  const {$,$$,icon,projects,find,art,clip,cover,pad,link,title,clamp,motion,viewer,media,lightbox}=UI;
  const root=$('#lab'),mast=$('#mast');
  const labs=projects.filter(p=>p.lab);
  const labels={
    mist:['Form to Print','三维建筑','套色线稿','平面海报'],
    space:['Unfold Space','环幕空间','放映转角','横向影像'],
    speech:['Type in Orbit','文字轨道','拆分版式','字体海报']
  };
  const smooth=(a,b,p)=>{const t=clamp((p-a)/(b-a),0,1);return t*t*(3-2*t)};
  const lerp=(a,b,p)=>a+(b-a)*p;
  const shaderStage={smooth,lerp,clamp};
  let threePromise;
  function three(){
    if(window.THREE)return Promise.resolve(THREE);
    if(!threePromise)threePromise=new Promise((resolve,reject)=>{
      const tag=document.createElement('script');tag.src='vendor/three.min.js';
      tag.onload=()=>resolve(window.THREE);tag.onerror=reject;document.head.appendChild(tag);
    });
    return threePromise;
  }
  function motionCover(el,key){
    el.innerHTML=`<div class="lab-under" style="background-image:url(${art(key)})"></div>`;
    return $('.lab-under',el);
  }
  function mountMist(stage,trigger){
    const base=motionCover(stage,35);
    stage.insertAdjacentHTML('beforeend',`<div class="mist-viewport"></div><div class="ink-aura"></div>
      <div class="print-finish"><img class="ink-source" alt="白霭区研究中心宣传画" src="${art(20)}"></div>`);
    const page=$('.print-finish',stage),aura=$('.ink-aura',stage),view=$('.mist-viewport',stage);
    let scene=null,disposed=false,error=false;
    const init=three().then(T=>{
      if(disposed)return;
      scene=window.makeMonument(T,view,shaderStage);
      if(disposed){scene.dispose();return}
      trigger();base.hidden=true;
    }).catch(e=>{
      console.warn('3D 视图已使用原图替代。',String(e));error=true;view.hidden=true;
      if(!disposed)root.classList.add('flat-mode');
    });
    return {
      ready:init,
      frame(v,sec,px,py){
        const frame=smooth(.63,.97,v),ink=smooth(.67,.94,v),end=smooth(.88,1,v);
        const scale=lerp(1.79,1,frame);
        const ratio=Math.min(.94,stage.clientWidth/stage.clientHeight*1.31);
        const reveal=smooth(.68,.97,v);
        page.style.height=(ratio*100)+'%';page.style.transform=`translate(-50%,-50%) scale(${scale})`;
        page.style.opacity=smooth(.635,.735,v);
        const r=(1-reveal)*69;
        page.style.setProperty('--window',r+'%');
        page.style.maskImage=r>0?`radial-gradient(ellipse at 50% 50%, transparent ${r}%, #000 ${r+8}%)`:'none';
        aura.style.opacity=Math.max(0,ink-.23*end);
        view.style.opacity=1-smooth(.86,.953,v);
        if(error||!scene){
          base.style.transform=`perspective(1000px) rotateY(${(v-1)*11}deg) scale(${1.3-v*.21})`;
          base.style.opacity=1-smooth(.58,.95,v);
        }
        if(scene&&v<.962)scene.update(v,sec,px,py,scale*ratio);
      },
      resize(){scene?.resize()},
      dispose(){disposed=true;scene?.dispose();scene=null}
    };
  }
  function mountSpace(stage){
    const p=find('space');
    stage.innerHTML=`<div class="hall">
     <div class="room-lines"></div>
     <div class="room">
      ${[0,1,2,3].map((k,i)=>`<div class="wall wall-${i}">
        <video muted loop preload="auto" playsinline poster="${clip(p,k,'.webp')}" src="${UI.surfaceVideo(p,k)}"></video>
        <div class="film-tags"><b>${pad(i+1)}</b>${p.video.cuts[k].caption}</div>
      </div>`).join('')}
      <div class="hall-title"><span>FOR ALL MANKIND</span><span>为全人类</span></div>
      <div class="hall-bottom"><span>4 SCREENS</span><span>SPATIAL NARRATIVE &nbsp;·&nbsp; 2025</span></div>
     </div>
    </div>`;
    const walls=$$('.wall',stage),room=$('.room',stage),vids=$$('video',stage);
    let playing=false;
    function setPlaying(yes){if(playing===yes)return;playing=yes;vids.forEach(v=>{v.muted=true;if(yes)v.play().catch(()=>{});else v.pause()})}
    return {
      frame(v,sec,px,py,run){
        let k=smooth(.035,.93,v),flat=smooth(.63,.98,v),start=1-smooth(0,.7,v),angle=69*(1-k);
        room.style.transform=`translate(-50%,-50%) translateY(${(-3+2*flat)}%) scale(${1.17-.17*k}) rotateX(${(-6+py*4)*start}deg) rotateY(${(10+px*13)*start}deg)`;
        walls[0].style.transform=`rotateY(${angle}deg) translateX(${-3*flat}%)`;
        walls[1].style.transform=`translateX(${-flat}%)`;
        walls[2].style.transform=`translateX(${flat}%)`;
        walls[3].style.transform=`rotateY(${-angle}deg) translateX(${3*flat}%)`;
        walls.forEach((w,i)=>{w.style.setProperty('--shade',i===1||i===2?0:(.29-.1*px*(i-1.5))*(1-k))});
        room.style.setProperty('--flat',flat);
        $('.hall',stage).style.setProperty('--fold',1-k);
        setPlaying(run||(!motion.matches&&v<.99&&!document.hidden&&!viewer.open&&stage.dataset.hold!=='yes'));
      },
      resize(){},
      dispose(){vids.forEach(media)}
    };
  }
  function mountSpeech(stage){
    const src=art('speech-1');
    const pieces=[[.416,.000,.649,.157],[.416,.179,.649,.346],[.409,.683,.649,.842],[.409,.841,.649,.997]];
    stage.innerHTML=`<div class="type-field"><div class="type-grain"></div>
      <div class="type-page"><img src="${src}" alt="话语运动 A1 首张版面"></div>
      <div class="orbit"></div>
      <div class="type-notes"><span>言意　0.33s</span><span>340 m/s</span></div>
     </div>`;
    const container=$('.orbit',stage),sheet=$('.type-page',stage),paper=$('.type-field',stage),notes=$('.type-notes',stage);
    const blocks=[];
    for(let i=0;i<20;i++){
      const a=document.createElement('div'),[x,y,x2,y2]=pieces[i%4];
      a.className='glyph';
      a.style.backgroundImage='url("'+src+'")';
      a.style.backgroundSize=`${100/(x2-x)}% ${100/(y2-y)}%`;
      a.style.backgroundPosition=`${x*100/(1-(x2-x))}% ${y*100/(1-(y2-y))}%`;
      container.appendChild(a);blocks.push(a);
    }
    const rails=nums(3).map((_,i)=>{
      const rail=document.createElement('div');rail.className='orbital';
      rail.innerHTML='<i></i><i></i><i></i>';container.appendChild(rail);return rail;
    });
    let w=0,h=0,size=0,pageH=0,pageW=0;
    function resize(){
      w=stage.clientWidth;h=stage.clientHeight;
      pageH=Math.min(h*.955,w*1.23);pageW=pageH*398/563;
      size=Math.min(w*.445,h*.59);
      sheet.style.height=pageH+'px';sheet.style.width=pageW+'px';
      blocks.forEach((b,i)=>{
        const [x,y,x2,y2]=pieces[i%4];b.style.width=(x2-x)*pageW+'px';b.style.height=(y2-y)*pageH+'px';
      });
      rails.forEach((r,i)=>{r.style.width=r.style.height=size*(2.35-i*.14)+'px'});
    }
    resize();
    return {
      resize,
      frame(v,sec,px,py){
        const k=smooth(.18,.83,v),reveal=smooth(.68,.995,v),turn=smooth(0,.8,v);
        const seed=(motion.matches?0:sec*.11)*Math.pow(1-k,2);
        sheet.style.opacity=reveal;
        sheet.style.transform=`translate(-50%,-50%) scale(${.88+.12*reveal})`;
        notes.style.opacity=1-smooth(.35,.7,v);
        paper.style.setProperty('--paper',reveal);
        container.style.perspective=Math.max(h*1.9,w*.9)+'px';
        blocks.forEach((b,i)=>{
          const j=i%4,g=Math.floor(i/4);
          const phase=seed+(g*2+j*5)*Math.PI*.1+turn*5.15;
          const [x1,y1,x2,y2]=pieces[j];
          const x=(Math.sin(phase)*size*.96+px*size*.12),z=Math.cos(phase)*size*.82;
          const y=(j-1.5)*size*.192+size*.145*Math.cos(phase-.35)+py*size*.057;
          const dx=pageW*((x1+x2)/2-.5),dy=pageH*((y1+y2)/2-.5);
          const delta=smooth(.23+j*.033,.85,v);
          let q=g===0?delta:smooth(.23,.72,v);
          const rz=(Math.sin(phase)*-14+6)*(1-q);
          const rx=(Math.cos(phase)*-8)*(1-q);
          const ry=Math.sin(phase)*-55*(1-q);
          const s0=.58+(.5+Math.cos(phase)*.5)*.61;
          b.style.transform=`translate(-50%,-50%) translate3d(${lerp(x,dx,q)}px,${lerp(y,dy,q)}px,${z*(1-q)}px) rotateY(${ry}deg) rotateZ(${rz}deg) rotateX(${rx}deg) scale(${lerp(s0,1,q)})`;
          b.style.opacity=g===0?(1-smooth(.805,.96,v)):(.22+.75*(1+Math.cos(phase))/2)*(1-smooth(.26+g*.085,.69+g*.039,v));
        });
        rails.forEach((r,i)=>{
          r.style.opacity=(.36-.06*i)*(1-smooth(.25,.82,v));
          r.style.transform=`translate(-50%,-50%) rotateZ(${-15+i*14+px*9}deg) rotateX(${69-i*7+py*3}deg) rotate(${(v*240+seed*70)*(i===1?-1:1)}deg)`;
        });
      },
      dispose(){}
    };
  }
  function nums(n){return Array.from({length:n},(_,i)=>i)}
  window.openExperiment=function(p){
    const [name,start,mid,end]=labels[p.id],num=labs.indexOf(p)+1,ms=p.id==='mist'?9200:8200;
    const associatedKey=p.id==='mist'?20:p.id==='speech'?'speech-1':17;
    mast.insertAdjacentHTML('beforeend',`<div class="lab-nav">${labs.map((a,i)=>`<a href="#lab/${a.id}" ${a===p?'aria-current="page"':''}><small>${pad(i+1)}</small>${a.zh}</a>`).join('')}</div>`);
    root.className='lab-page lab-'+p.id;
    root.innerHTML=`<div class="lab-shell">
     <div class="stage-frame">
      <div class="lab-stage" aria-label="${p.lab}，左右拖动切换三维与二维"></div>
      <button class="open-original" title="放大原作" aria-label="放大原作">${icon('zoom')}</button>
      <div class="lab-hint">${icon('left')}左右拖动${icon('right')}</div>
      <div class="stage-code mini">${icon('cube')}<span>3D</span></div>
     </div>
     <div class="lab-console">
       <div class="lab-title">
        <div class="mini">Motion Lab　/　${pad(num)}</div>
        <h1>${name}</h1>
        <a href="${link(p)}">${p.zh} · ${p.lab} ${icon('ne')}</a>
       </div>
       <div class="lab-transport">
         <button class="lab-play circle" aria-label="播放转换">${icon('play')}</button>
         <div class="lab-scrub">
          <div class="ticks"><button data-jump="0">${start}</button><button data-jump="${p.id==='mist'?.62:.5}">${mid}</button><button data-jump="1">${end}</button></div>
          <input aria-label="从三维到二维的进度" type="range" min="0" max="1000" step="1" value="0">
         </div>
         <button class="lab-reset" aria-label="回到起点" title="回到起点">${icon('loop')}</button>
       </div>
     </div>
    </div>`;
    const stage=$('.lab-stage',root),range=$('input',root),play=$('.lab-play',root),code=$('.stage-code',root);
    const frame=$('.stage-frame',root),btn=$('.open-original',root);
    let v=0,px=0,py=0,targetX=0,targetY=0,elapsed=0,stamp=performance.now(),tickId=0,alive=true,run=false,drag=null,touched=false,auto=0,dirty=true,flight=null;
    const graphics=({mist:mountMist,space:mountSpace,speech:mountSpeech})[p.id](stage,()=>{dirty=true});
    function updateUi(){
      const f=Math.round(v*1000);range.value=f;
      range.style.setProperty('--progress',(f/10)+'%');range.setAttribute('aria-valuetext',(f/10).toFixed(1)+'%');
      const next=run?'pause':v>.998?'loop':'play';
      if(play.dataset.state!==next){
        play.dataset.state=next;play.innerHTML=icon(next);
        play.title=run?'暂停转换':v>.998?'重新播放':'播放转换';
        play.setAttribute('aria-label',play.title);
      }
      const label=root.classList.contains('flat-mode')?'2D / 原图':v<.29?'3D':v>.935?'2D':'3D → 2D';
      if($('span',code).textContent!==label)code.innerHTML=icon(v>.935?'photo':'cube')+'<span>'+label+'</span>';
      frame.classList.toggle('at-end',v>.94);frame.classList.toggle('touched',touched);
      stage.dataset.hold=touched&&!run?'yes':'no';
      dirty=true;
    }
    function draw(t){
      if(!alive)return;
      const dt=clamp(t-stamp,0,75);stamp=t;
      if(!document.hidden&&!viewer.open){
        if(run||(!touched&&!motion.matches))elapsed+=dt/1000;
        if(flight){
          flight.t+=dt;const u=clamp(flight.t/flight.ms,0,1);
          v=lerp(flight.a,flight.b,smooth(0,1,u));if(u>=1)flight=null;
          updateUi();
        }else if(run){
          v=Math.min(1,v+dt/ms);
          if(v>=1){run=false;touched=true}
          updateUi();
        }
        if(!motion.matches&&v<.9){
          const blend=1-Math.exp(-dt*.008);
          if(Math.abs(px-targetX)+Math.abs(py-targetY)>.001)dirty=true;
          px=lerp(px,targetX,blend);py=lerp(py,targetY,blend);
        }
        if(dirty||(!touched&&!motion.matches)){
          graphics.frame(v,elapsed,px,py,run);dirty=false;
        }
      }
      tickId=requestAnimationFrame(draw);
    }
    function interrupt(){
      clearTimeout(auto);touched=true;run=false;flight=null;
    }
    function toggle(){
      let was=run;interrupt();run=!was;
      if(run&&v>.998){v=0;elapsed=0}
      updateUi();
    }
    function seek(k,smoothly=false){
      interrupt();
      let b=clamp(k,0,1);
      if(smoothly&&!motion.matches)flight={t:0,ms:450+Math.abs(v-b)*970,a:v,b};
      else v=b;
      updateUi();
    }
    function eventKey(e){
      if(viewer.open||e.target===range||e.ctrlKey||e.metaKey||e.altKey)return;
      if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();seek(v+(e.key==='ArrowRight'?.025:-.025))}
      if(e.key===' '&&!e.target.closest('button,a')){e.preventDefault();toggle()}
    }
    play.onclick=toggle;
    range.oninput=()=>seek(+range.value/1000);
    range.onpointerdown=()=>{interrupt();updateUi()};
    $('.lab-reset',root).onclick=()=>seek(0,true);
    $$('[data-jump]',root).forEach(b=>b.onclick=()=>seek(+b.dataset.jump,true));
    btn.onclick=()=>{interrupt();updateUi();graphics.frame(v,elapsed,px,py,false);lightbox(p,{ids:[String(associatedKey)],label:p.id==='space'?'空间设计展板':'原作'},0)};
    function move(e){
      const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      targetX=clamp(x*2-1,-1,1);targetY=clamp(y*2-1,-1,1);
      if(drag&&e.isPrimary)seek(drag.v+(e.clientX-drag.x)/(r.width*.72));
    }
    stage.onpointermove=move;
    stage.onpointerdown=e=>{if(!e.isPrimary||e.button)return;interrupt();stage.setPointerCapture(e.pointerId);drag={v,x:e.clientX};updateUi();stage.classList.add('scrubbing')};
    stage.onpointerup=stage.onpointercancel=()=>{drag=null;stage.classList.remove('scrubbing')};
    stage.onpointerleave=()=>{targetX=targetY=0};
    const obs=new ResizeObserver(()=>{graphics.resize();dirty=true});obs.observe(stage);
    window.addEventListener('keydown',eventKey);
    updateUi();graphics.resize();tickId=requestAnimationFrame(draw);
    Promise.resolve(graphics.ready).then(()=>{
      if(!alive||motion.matches||touched)return;
      auto=setTimeout(()=>{if(!touched&&alive){run=true;updateUi()}},1320);
    });
    return ()=>{alive=false;cancelAnimationFrame(tickId);clearTimeout(auto);graphics.dispose();obs.disconnect();window.removeEventListener('keydown',eventKey);$('.lab-nav',mast)?.remove();root.replaceChildren()};
  };
})();
