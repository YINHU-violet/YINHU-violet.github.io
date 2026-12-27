/* HongLi Portfolio / title sequence. All coordinates and timing are derived from the
   viewport and the playhead, so a missed animation frame never changes a cut. */
(() => {
'use strict';
const clip=x=>Math.min(1,Math.max(0,x));
const pct=(x,a,b)=>clip((x-a)/(b-a)),out=x=>1-(1-clip(x))**3;
const fract=x=>x-Math.floor(x),rand=(a,b=0)=>fract(Math.sin(a*52.32+b*9.371+830)*4732.487);
const TAU=Math.PI*2,BLACK='#08070d',PAPER='#f7f5ff',LILAC='#bc9bff',ICE='#9bcaff',FIELD='#5622dc';
const MONO='"SFMono-Regular",Consolas,"Liberation Mono",monospace';
const CN='"PingFang SC","Microsoft YaHei UI","Microsoft YaHei",sans-serif';
const book='"Times New Roman",Times,serif';
const path=d=>new Path2D(d);
// An isometric H and L share a corner. Its roof is also the registration mark on the map.
const block=[
  path('M5 37 26 48V70L45 79V57L66 68V140L45 129V101L26 92V120L5 109Z'),
  path('M73 68 95 57V107L136 86V109L73 140Z'),
  path('M8 30 70 0 133 30 111 41 70 21 29 41Z M49 50 70 39 91 50 70 61Z')
];
// The wordmark uses the same stroke on the square H and L, the circular o
// and the open, horizontal terminal on the g. Keep the mixed case in every frame.
const word=[
 [0,   'M0 0H17V38H67V0H84V95H67V54H17V95H0Z'],
 [94,  'M39 18C61 18 78 35 78 57.5S61 97 39 97S0 80 0 57.5S17 18 39 18Z M39 33.8C26.1 33.8 16.7 43.7 16.7 57.5S26.1 81.2 39 81.2S61.3 71.3 61.3 57.5S51.9 33.8 39 33.8Z'],
 [182, 'M0 20H37C58 20 70 31.5 70 52V95H53.5V53C53.5 41 47.5 35.5 35.7 35.5H16.5V95H0Z'],
 [262, 'M59.7 20H76V88C76 111.6 64.4 123.5 41.5 123.5H10V108H40C53.4 108 59.5 101.7 59.5 89.2V85C54.7 91.2 45.7 95 35.8 95C15.6 95 0 78.7 0 56.5S15.6 18 36 18C46.9 18 54.4 22.1 59.7 28.5Z M38.4 33.6C25.7 33.6 16.6 43.3 16.6 56.5S25.7 79.4 38.4 79.4C51.2 79.4 60.1 69.7 60.1 56.5S51.2 33.6 38.4 33.6Z'],
 [352, 'M0 0H17.2V79H70V95H0Z'],
 [433, 'M0 20H16.5V95H0Z M0 -3H16.5V11H0Z']
].map(([x,d])=>[x,path(d)]);
function text(g,s,x,y,font,color,align='center',tracking=0){
 g.font=font;g.fillStyle=color;g.textBaseline='middle';g.textAlign=align;
 if('letterSpacing' in g)g.letterSpacing=tracking+'px';
 g.fillText(s,x+(align==='center'?tracking/2:0),y);
 if(tracking&&'letterSpacing' in g)g.letterSpacing='0px';
}
function cross(g,x,y,r,c,w=1){
 g.fillStyle=c;g.fillRect(x-r,y-w/2,r*2,w);g.fillRect(x-w/2,y-r,w,r*2);
}
function stroke(g,x,y,w,h,c,lw=1){g.strokeStyle=c;g.lineWidth=lw;g.strokeRect(x,y,w,h)}
function alpha(g,value,callback){if(value<=0)return;g.save();g.globalAlpha*=clip(value);callback();g.restore()}
function cube(g,x,y,size,shade=false){
 g.save();g.translate(x,y);g.scale(size/140,size/140);g.translate(-70,-70);
 for(let j=0;j<3;j++){
   g.fillStyle=(shade?['#ae81ff','#8750fb','#d0b9ff']:['#e7dbff','#ba98ff','#fcfbff'])[j];g.fill(block[j]);
 }
 g.restore();
}
function lockup(g,t,W,H){
 const step=Math.floor(t*32),scale=Math.min(W*(.289+.264*pct(W/H,1.58,.64))/624,H*.17/150,1.91);
 g.save();g.translate(W*.5,H*.492);g.scale(scale,scale);g.translate(-310,-76);
 const fade=1-pct(t,2.04,2.49);
 const phase=Math.floor((t-1.99)*27);
 const tilt=clip((t-.02)/.38);
 const stamps=()=>{
   if(phase<7||phase%2===0){
     const hit=pct(t,.78,.96);
     g.save();
     const flash=t>=.78&&t<.96?1-hit:0;
     g.translate(66,72);g.scale(1+flash*.045,1+flash*.045);
     cube(g,0,0,133,flash<.5);
     g.restore();
   }
   g.save();g.translate(169,0);
   const shine=t>=1.38&&t<1.58?1-pct(t,1.38,1.58):0;
   g.fillStyle=shine>.2?'white':'#f3f1fa';
   for(let i=0;i<word.length;i++){
     if(phase>=0&&rand(i,phase)<.33+phase*.055)continue;
     const [x,d]=word[i];g.save();g.translate(x,phase<0?0:Math.round((rand(phase,i)-.5)*9));
     g.fill(d,'evenodd');g.restore();
   }
   const font='600 '+(W<630?33:27)+'px Space,Arial,sans-serif';
   if(t>1.68&&t<1.92)g.shadowBlur=10*scale;
   for(const [i,ch] of [...'Portfolio'].entries()){
     if(phase>=0&&rand(phase,76+i)<.36+phase*.04)continue;
     text(g,ch,9+i*53.9,149,font,t>=1.68&&t<1.87?PAPER:LILAC);
   }
   g.restore();
 };
 const scan=(y,h,dx,dy)=>{
   g.save();g.translate(dx,dy);g.beginPath();g.rect(-10,y,646,h);g.clip();stamps();g.restore();
 };
 if(t<.4||t>=1.96){
   const q=t<.4?1-tilt:1-fade;
   alpha(g,Math.min(fade,.85),()=>{
     for(const x of [-22,646])for(const y of [-39,186])cross(g,x,y,8,LILAC,1.4);
     text(g,'HL    /    CG',620,-37,'bold 12px '+MONO,ICE,'right',1.4);
   });
   alpha(g,fade,()=>{
    let y=-7;
    for(let i=0;y<173;i++){
      const h=9+Math.round(rand(i,step)*41);
      const dx=q*(rand(step,i)-.5)*175;
      const dy=t<.22?(i%2?-1:1)*q*(54+rand(i)*49):0;
      scan(y,h,dx,dy);y+=h;
    }
   });
   if(t>.14&&t<.4)alpha(g,.43,()=>scan(65,23,10,84));
 }else{
   alpha(g,1-.36*pct(t,1.84,1.99),()=>{
     g.shadowBlur=Math.min(18,5*scale);g.shadowColor='#7f41e94d';stamps();
   });
 }
 g.restore();
}
// Six parts of the folio, scattered like islands on an architectural survey.
const pins=[[.20,.30],[.69,.23],[.84,.59],[.71,.77],[.28,.74],[.115,.49]];
const tallPins=[[.23,.22],[.59,.14],[.85,.32],[.71,.73],[.33,.82],[.13,.67]];
function makeMap(w,h){
 const unit=Math.max(9,Math.min(w,h)/32),cols=Math.ceil(w/unit),rows=Math.ceil(h/unit);
 const cells=[];
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const X=i-(cols-1)/2,Y=j-(rows-1)/2;
   const u=X/cols,v=Y/rows;
   const a=Math.atan2(v,u),r=Math.hypot(u*2.12,v*1.91);
   const e=.84+.10*Math.cos(a*4+1)+.095*Math.sin(a*7-1.3)+.09*Math.sin(X*.54+Y*.83)+.08*Math.cos(X*.98-Y*.31)+.13*(rand(i,j)-.5);
   const n=e-r;
   if(n<-.16||(n<.02&&rand(j,i)<.76))continue;
   const zone=n<.05?0:n<.17?1:n<.32?2:n<.55?3:4;
   cells.push({x:X-.5,y:Y-.5,layer:zone,order:.7*r+.10*rand(i,j)+.10*Math.sin(a*5),mark:rand(i*2,j)});
 }
 cells.sort((a,b)=>a.order-b.order);
 return {unit,cells};
}
function mapFrame(g,w,h,t,map){
 const dt=t-3.04,ratio=w/h,s=Math.min(w,h)/760;
 const zoom=1+.30*Math.pow(pct(t,3.45,5.15),1.55)
    +(t>=5.16 ? .2:0)+(t>=5.31 ? .42:0)+(t>=5.45?1.28:0);
 const size=map.unit*zoom;
 const fade=out(pct(t,5.46,5.65));
 const phase=pct(dt,0,.92);
 const colors=['#23136f','#3422ae','#4021cc','#5223e4','#5d28ef'];
 if(phase<=0)return;
 g.save();g.translate(w/2,h/2);
 const gx=9*size;
 g.fillStyle='#150f24';
 for(let x=-Math.floor(w/(gx*2));x<=w/(gx*2);x++){
   g.fillRect(Math.floor(gx*x),-h/2,1,h);
   for(let y=-Math.floor(h/(gx*2));y<=h/(gx*2);y++){
     if(!x)g.fillRect(-w/2,Math.floor(gx*y),w,1);
     cross(g,Math.round(x*gx),Math.round(y*gx),4*s,'#7354c9',1);
   }
 }
 for(const c of map.cells){
   if(c.order>phase)break;
   const x=Math.floor(c.x*size),y=Math.floor(c.y*size);
   if(Math.abs(x)>w*.5+size||Math.abs(y)>h*.5+size)continue;
   const dx=Math.ceil((c.x+1)*size)-x,dy=Math.ceil((c.y+1)*size)-y;
   const newCell=phase<.985&&c.order>phase-.055;
   g.fillStyle=newCell?(c.mark>.35?'#9763ff':ICE):colors[c.layer];g.fillRect(x,y,dx,dy);
   const sp=size/3,ps=Math.max(1,sp*.25);
   g.fillStyle=c.mark<.2?'#20136065':'#1b006666';
   for(let k=0;k<3;k++)for(let j=0;j<3;j++)g.fillRect(x+sp*(k+.36),y+sp*(j+.36),ps,ps);
   if(c.layer<=1&&c.mark>.82)cross(g,x+dx*.5,y+dy*.5,dx*.22,ICE,Math.max(1,s));
   // Short, offset clusters stay attached to their grid cells as the camera
   // advances. Reserve a clear window for the name and the Chinese credit.
   const outside=Math.abs(x+dx*.5)>w*(ratio<1 ? .355 : .229)||Math.abs(y+dy*.5)>h*(ratio<1 ? .133 : .209);
   if(outside&&!newCell&&c.mark<.168&&dt>.23){
     const seed=rand(c.x,c.y),beat=fract((dt-.23)*(.98+.47*seed)+rand(c.y,c.x));
     const pulse=out(pct(beat,0,.08))*(1-pct(beat,.106,.29));
     if(pulse>0){
       const light=pulse*pct(dt,.23,.54)*(1-pct(t,5.25,5.58));
       const cx=x+dx*.5,cy=y+dy*.5;
       const dim=Math.max(2,Math.min(dx*.78,(.18+seed*.47)*size));
       const tone=seed>.77?'#dfd3ff':seed>.43?'#8cbcff':'#b790ff';
       g.globalAlpha=light*.24;g.fillStyle=tone;g.fillRect(x,y,dx,dy);
       g.globalAlpha=light*.94;
       if(seed>.87)stroke(g,cx-dim/2,cy-dim/2,dim,dim,tone,Math.max(1,dim*.115));
       else{
         g.fillRect(cx-dim*.5,cy-dim*.5,dim,dim);
         if(seed<.19){
           g.globalAlpha=light*.65;
           g.fillRect(cx+dim,cy-dim*.5,dim*.6,dim*.6);
           g.fillRect(cx-dim*.5,cy+dim,dim*.6,dim*.6);
         }
       }
       g.globalAlpha=1;
     }
   }
 }
 g.restore();
 const mt=pct(t,3.53,3.81);
 if(mt&&t<5.31){
   const vertical=ratio<.94;
   const dx=vertical?[.87,.745,.66]:[.84,.64,.49];
   const dy=vertical?[.71,.56,.36]:[.73,.61,.44];
   const nudge=.5*(zoom-1);
   for(let i=0;i<3;i++){
     const a=out(pct(t,3.49+i*.07,3.97+i*.07));
     if(a===0)continue;
     const x=w*dx[i]*(1+nudge)*.5,y=h*dy[i]*(1+nudge)*.5;
     const c=['#dbe0ffbc','#a4c8ffac','#e2d6ff8f'][i];
     g.save();g.translate(w/2,h/2);g.strokeStyle=c;g.lineWidth=Math.max(.8,s);
     g.beginPath();
     for(const side of [-1,1]){
       g.moveTo(-a*x,y*side);g.lineTo(a*x,y*side);g.moveTo(x*side,-y*a);g.lineTo(x*side,y*a);
     }
     g.stroke();
     for(const side of [-1,1])for(const top of [-1,1])cross(g,x*side,y*top,6*s,PAPER,1.3*s);
     g.restore();
   }
 }
 if(fade){g.fillStyle='rgba(86,34,220,'+fade+')';g.fillRect(0,0,w,h)}
}
function labels(g,w,h,t,info){
 const narrow=w<h*.94,compact=w<600&&h<570;
 const shape=compact?[[.13,.205],[.77,.115],[.86,.26],[.83,.704],[.39,.789],[.13,.68]]:narrow?tallPins:pins;
 const u=Math.min(w/(narrow?540:1280),h/720),z=1+.14*pct(t,3.64,5.18);
 const pts=Math.max(10,12*u),ch=Math.max(10.5,13*u);
 if(t<3.64||t>5.45)return;
 alpha(g,1-pct(t,5.17,5.34),()=>{
   for(const [j,[a,b]] of shape.entries()){
     const ready=pct(t,3.64+.092*j,3.81+.092*j);
     if(!ready)continue;
     const x=w*(.5+(a-.5)*z),y=h*(.5+(b-.5)*z);
     const [,name,en]=info.categories[j];
     const step=Math.max(4,u*6),sign=a>.5?-1:1;
     const align=sign===1?'left':'right';
     const s=step*(1+(1-ready)*.6);
     g.fillStyle=j===0?PAPER:ICE;g.fillRect(x-s,y-s,s*2,s*2);
     g.save();g.translate(x,y);g.rotate(Math.PI/4);cross(g,0,0,s*.95,BLACK,Math.max(1,1.6*u));g.restore();
     if(ready<.45)continue;
     const xx=x+sign*(s+4);
     const id=String(j+1).padStart(2,'0');
     const caption=id+' / '+(compact&&j===5?'Agent':name);
     const font='600 '+ch+'px '+CN;
     g.font=font;
     const span=g.measureText(caption).width;
     const offset=xx+sign*6;
     g.fillStyle='#0a051fe6';g.fillRect(xx,y-ch*.89,sign*(span+13),ch*1.78);
     text(g,caption,offset,y+.4,font,PAPER,align);
     if(!narrow&&w>920){
       text(g,en.toUpperCase(),offset,y+ch*1.58,'bold '+(pts*.8)+'px '+MONO,'#efebff',align,1);
     }
     if(!compact&&j%2===1){
       for(let k=0;k<3;k++)for(let l=0;l<3;l++){
         g.fillStyle=PAPER;g.fillRect(x+(k-1)*step*.93,y+step*(1.9+l),s*.27,s*.27);
       }
     }
   }
   if(t<4.02)return;
   if(!narrow&&!compact){
     const sx=w*.775,sy=h*.283;
     const sz=Math.max(14,u*24);
     g.fillStyle=ICE;
     for(let i=0;i<info.projects.length;i++){
       if(rand(i)>out(pct(t,4.02,4.34)))continue;
       g.fillRect(sx+i*sz*.18,sy,sz*(i%4===0 ? .135:.063),sz*(.45+rand(i)*.55));
     }
     text(g,'FEMTOMETER',sx,sy+sz*1.45,'bold '+pts+'px '+MONO,ICE,'left',1);
     const x=w*.151,y=h*.68;
     text(g,String(info.projects.length),x,y,'700 '+Math.round(u*64)+'px '+MONO,ICE);
     text(g,'WORKS',x,y+u*42,'bold '+pts+'px '+MONO,PAPER,'center',3*u);
   }
 });
}
// Turn the isometric mark through a shallow arc, then print it flat above the title.
function badge(g,cx,cy,size,t){
 const age=pct(t,2.65,3.18);
 const angle=(1-out(age))*2.4+.34*Math.sin(pct(t,3.2,5.6)*Math.PI);
 const arrival=1-pct(t,5.06,5.58),offset=Math.sin(angle);
 g.save();g.translate(cx,cy);
 g.scale(size/140,size/140);
 g.transform(Math.cos(angle),-.10*offset,0,1,0,0);
 g.translate(-70,-70);
 for(let i=5;i>=0;i--){
   g.save();g.translate(-offset*i*4,offset*i*2);
   for(let j=0;j<3;j++){
     g.fillStyle=i?['#744df1','#7346eb','#8860fe'][j]:[PAPER,'#c1bdff','#ffffff'][j];
     g.fill(block[j]);
   }
   g.restore();
 }
 g.restore();
 if(arrival>0){
   const arm=size*.84;
   for(const side of [-1,1]){
     alpha(g,arrival,()=>{
       cross(g,cx+side*arm,cy,Math.max(2,size*.052),ICE,1);
       g.fillStyle=ICE;g.fillRect(cx+side*arm,cy,side*size*.22,1);
     });
   }
 }
}
function caption(g,w,h,t,info){
 const short=w<h*.94;
 const span=Math.min(w*(short ? .82:.68),h*1.22);
 const unit=Math.min(w/(short?530:1180),h/700);
 const s=Math.max(.60,unit);
 const a=out(pct(t,2.65,2.97));
 const turn=out(pct(t,5.55,6.02));
 const cy=h*.49;
 const progress=pct(t,7.47,7.86);
 const defocus=1+progress*.074;
 const k=Math.min(1+turn*.12,short?1.03:1.12);
 const family=book;
 const size=Math.min((short?43:61)*unit,span/7.4)*k;
 const sub=Math.max(11.25,15*unit)*k;
 const mark=(short?60:66)*unit*k;
 const gap=Math.max(6,10*unit);
 const secondLine='场景设计   /   数字影像';
 const entered=Math.max(0,Math.floor((t-2.90)*44));
 const seq='HONGSLI/01+*';
 const decode=(txt,idx)=>[...txt].map((ch,i)=>{
   if(t>2.89+(i+idx)*.035||ch===' ')return ch;
   return seq[Math.floor(rand(i,Math.floor(t*27))*seq.length)];
 }).join('');
 if(a<=0||progress>=1)return;
 g.save();g.translate(w/2,cy);g.scale(defocus,defocus);g.globalAlpha=1-progress;
 if(t>3.12&&t<5.62){
   const r=Math.min(span*.45,Math.max(7.4*size,mark*2.7));
   const grad=g.createRadialGradient(0,0,0,0,0,r);
   grad.addColorStop(0,'rgba(25,5,82,.50)');grad.addColorStop(1,'rgba(22,8,79,0)');
   g.fillStyle=grad;g.fillRect(-r,-r,2*r,2*r);
 }
 badge(g,0,-size*.79-gap-mark*.5,mark*(.5+.5*a),t);
 if(t>2.765){
   const full='500 '+size+'px '+family,italic='italic '+size+'px '+family;
   const one=decode('HongLi',0),two=decode('Portfolio',7);
   g.font=full;const a=g.measureText('HongLi ').width;
   g.font=italic;const b=g.measureText('Portfolio').width;
   const fix=Math.min(1,span/(a+b));
   g.save();g.scale(fix,fix);
   g.shadowColor='rgba(23,4,82,.2)';g.shadowBlur=Math.min(12,unit*6);
   text(g,one,-(a+b)*.5,0,full,PAPER,'left');
   text(g,two,(a-b)*.5,0,italic,PAPER,'left');
   g.restore();
 }
 const line='郭宏立   /   '+secondLine;
 const base=Math.max(size*.76,sub*2)+gap*.55;
 const subfont='500 '+sub+'px '+CN;
 const space=Math.min(short ? .9:1.65,unit*1.42);
 if(entered){
   g.font=subfont;
   const wd=g.measureText(line).width+space*(line.length-1);
   const typed=line.slice(0,entered);
   text(g,typed,-wd/2,base,subfont,PAPER,'left',space);
 }
 const dots=info.projects.length+' WORKS   +   '+String(info.categories.length).padStart(2,'0')+' CATEGORIES';
 if(t>3.53){
   const type=Math.max(9,s*11),shown=Math.floor((t-3.53)*40);
   alpha(g,.85,()=>text(g,dots.slice(0,shown),0,base+sub*1.82,'bold '+type+'px '+MONO,'#dcd8ff','center',s*1.22));
 }
 g.restore();
}
// A set of geometric figures drawn for the violet title. The straight cuts
// on 2, 3, 5 and 7 repeat the HongLi mark, with circular counters on 0 and %.
// Each number has a 100-unit cap height. No font download changes its width.
const figures=[
 'M46 0C73 0 92 21 92 50S73 100 46 100 0 79 0 50 19 0 46 0Z M46 16C29 16 17 30 17 50S29 84 46 84 75 70 75 50 63 16 46 16Z',
 'M17 19 43 2H57V98H40V23L17 38Z',
 'M7 17Q21 0 44 0C66 0 80 12 80 31C80 46 71 54 54 65L29 82H81V98H7V83L46 54C58 45 63 40 63 32C63 22.5 56 16 43 16Q23 16 7 38Z',
 'M8 2H78V16L51 41C69 42 82 52 82 69C82 89 66 100 43 100Q21 100 6 89V69Q23 84 43 84C56 84 65 78 65 69S57 55 43 55H29V43L56 18H8Z',
 'M54 2H72V62H87V77H72V98H55V77H1V64Z M55 25 24 62H55Z',
 'M11 2H78V18H27L26 40C33 36 40 34 49 34C70 34 84 46 84 66C84 87 68 100 44 100Q22 100 7 89V70Q23 84 43 84C58 84 67 77 67 66C67 55 59 49 45 49Q34 49 24 56H10Z',
 'M63 1 39 33C71 32 86 45 86 65C86 85 70 100 46 100C22 100 6 85 6 65C6 53 11 43 20 31L43 1Z M46 47C32 47 23 55 23 66S32 85 46 85 69 77 69 66 60 47 46 47Z',
 'M5 2H85V16L38 98H18L64 18H5Z',
 'M46 0C68 0 82 11 82 27Q82 41 68 48C79 52 87 60 87 72C87 89 71 100 46 100S5 89 5 72Q5 55 24 48Q10 41 10 27C10 11 24 0 46 0Z M46 14C34 14 27 20 27 28S34 41 46 41 65 36 65 28 58 14 46 14Z M46 55C31 55 22 61 22 70S31 86 46 86 70 80 70 70 61 55 46 55Z'
].map(path);
const perCent=path('M45 1H55L14 63H4Z M14 0A14 14 0 1 1 14 28A14 14 0 1 1 14 0Z M14 8A6 6 0 1 1 14 20A6 6 0 1 1 14 8Z M45 36A14 14 0 1 1 45 64A14 14 0 1 1 45 36Z M45 44A6 6 0 1 1 45 56A6 6 0 1 1 45 44Z');
function countIn(g,w,h,t){
 // This is intro choreography, not a network estimate. Use the same clock as
 // the rulers and the title, including when playback resumes or the tab rotates.
 const enter=out(pct(t,5.65,5.84)),leave=pct(t,7.47,7.86);
 if(!enter||leave===1)return;
 const p=pct(t,5.86,7.35);
 const value=p===1?100:Math.floor(100*(p-.054*Math.sin(TAU*p)));
 const size=Math.min(h*.137,w*.185);
 const center=h*(.778-.047*pct(w/h,1.1,.47));
 const before=value===100?155:value>=10?100:0;
 const digits=String(value),scale=size/100;
 g.save();
 g.globalAlpha=enter*(1-leave);
 g.translate(w/2,center+size*((1-enter)*.17-.10*leave));
 g.scale(scale,scale);
 g.translate(-.5*(163+before),-50);
 g.fillStyle=PAPER;
 // Right-align the rolling places so that narrow ones never shake the line.
 g.translate(before,0);
 for(let i=digits.length-1;i>=0;i--){
   const n=Number(digits[i]);
   g.save();
   if(n===9){g.translate(92,100);g.rotate(Math.PI)}
   if(n===1&&i===0)g.translate(value===100?31:value>=10?23:8,0);
   g.fill(figures[n===9?6:n],'evenodd');
   g.restore();
   if(i>0)g.translate(-100,0);
 }
 g.translate(100*(digits.length-1)+104,1);
 g.fillStyle='#dcd6ff';
 g.fill(perCent,'evenodd');
 g.restore();
}
function field(g,w,h,t,info){
 g.fillStyle=FIELD;g.fillRect(0,0,w,h);
 const u=Math.min(w,h)/770,alphaIn=pct(t,5.6,5.88),f=1-pct(t,7.36,7.88);
 // Keep the centre still for reading. A faint survey grid recedes to the edges.
 const air=g.createRadialGradient(w*.51,h*.5,0,w*.51,h*.5,Math.max(w,h)*.66);
 air.addColorStop(0,'#712df7');air.addColorStop(.4,'#5c24e8');air.addColorStop(1,'#3d18be');
 g.fillStyle=air;g.fillRect(0,0,w,h);
 const small=w<h*.92;
 const gap=Math.max(24,Math.round(47*u)),d=Math.max(.9,u*1.3);
 const n=Math.floor(w/(gap*2)),m=Math.floor(h/(gap*2));
 alpha(g,alphaIn,()=>{
   for(let i=-n;i<=n;i++)for(let j=-m;j<=m;j++){
     const x=i*gap,y=j*gap;
     if(Math.hypot(x/w,y/h)<.365)continue;
     const a=Math.floor(rand(i,j)*4);
     g.fillStyle=['#f8f5ff2b','#f8f5ff47','#f8f5ff14','#f8f5ff2d'][a];
     g.fillRect(w*.5+x,h*.5+y,d,d);
   }
 });
 const x=Math.max(w*.056,22),y=h*.13,r=Math.max(4,u*7);
 alpha(g,alphaIn*f,()=>{
   for(const a of [x,w-x])for(const b of [y,h-y])cross(g,a,b,r,PAPER,Math.max(1,1.55*u));
   // Rulers move in opposite directions. The index line briefly catches a
   // passing graduation on each side, then both align for the cut.
   const travel=pct(t,5.65,7.66),guide=travel*TAU;
   const swing=Math.sin(guide)*(.82+.18*Math.sin(guide*.5));
   const pitch=Math.max(3.2,h*(small ? .0069 : .0092));
   const sz=small?Math.min(1,Math.max(.48,u)):Math.max(.62,u);
   const ticks=small?13:17;
   for(const side of [-1,1]){
     const a=side<0?x:w-x;
     const slide=side*(swing*8+Math.sin(guide*2)*1.25);
     const needle=-side*(swing*4.45+Math.sin(guide*2)*.48);
     for(let i=-ticks-12;i<=ticks+12;i++){
       const pos=i+slide,edge=clip((ticks+.9-Math.abs(pos))/2);
       if(edge<=0)continue;
       const yy=h*.5+pos*pitch;
       const hit=Math.exp(-Math.pow((pos-needle)/1.5,2));
       const stroke=Math.max(.78,(1.02+.44*hit)*sz);
       const len=(i%5===0?12:5)+5.8*hit;
       g.fillStyle='rgba(228,225,255,'+edge*(.54+.42*hit)+')';
       g.fillRect(a,yy-stroke*.5,-side*len*sz,stroke);
     }
     const indexY=h*.5+needle*pitch,thick=Math.max(1.55,2.9*sz);
     g.fillStyle=ICE;
     g.fillRect(a,indexY-thick*.5,-side*(22+3.5*Math.abs(swing))*sz,thick);
   }
 });
 caption(g,w,h,t,info);
 countIn(g,w,h,t);
}
function surface(w,h){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 return canvas;
}
function dotMask(g,p){
 const tile=surface(p,p),c=tile.getContext('2d');
 c.fillStyle='#ffffff';c.beginPath();c.arc(p*.5,p*.5,p*.36,0,TAU);c.fill();
 return g.createPattern(tile,'repeat');
}
// Convert the real first shot to a coarse violet LED print before the last pass.
// No pixel data is read back, including in the offline file edition.
function print(w,h,d,cover){
 const p=Math.max(4,Math.round(Math.min(w,h)*d/102)),pw=Math.round(w*d),ph=Math.round(h*d);
 const back=surface(pw,ph),b=back.getContext('2d'),film=surface(pw,ph),f=film.getContext('2d');
 b.fillStyle=BLACK;b.fillRect(0,0,pw,ph);
 f.fillStyle='#210e55';f.fillRect(0,0,pw,ph);
 if(cover?.naturalWidth){
   const rect=cover.getBoundingClientRect(),pos=getComputedStyle(cover).objectPosition.split(' ').map(parseFloat);
   const scale=Math.max(rect.width/cover.naturalWidth,rect.height/cover.naturalHeight);
   const iw=cover.naturalWidth*scale,ih=cover.naturalHeight*scale;
   const x=rect.x+(rect.width-iw)*pos[0]/100,y=rect.y+(rect.height-ih)*pos[1]/100;
   f.globalCompositeOperation='screen';
   f.drawImage(cover,Math.round(x*d),Math.round(y*d),Math.ceil(iw*d),Math.ceil(ih*d));
 }else{
   f.fillStyle='#865aff';
   for(let j=0;j<24;j++)f.fillRect(rand(j)*pw,rand(j,6)*ph,p*6,p*8);
 }
 f.globalCompositeOperation='screen';f.fillStyle='#350c73';f.fillRect(0,0,pw,ph);
 f.globalCompositeOperation='multiply';f.fillStyle='#c9aaff';f.fillRect(0,0,pw,ph);
 f.globalCompositeOperation='destination-in';f.fillStyle=dotMask(f,p);f.fillRect(0,0,pw,ph);
 b.drawImage(film,0,0);
 for(let m=0;m<48;m++){
   const n=Math.floor(rand(m)*pw/p),j=Math.floor(rand(m,5)*ph/p);
   const ix=3+Math.round(rand(34,m)*13),iy=2+Math.floor(rand(3,m)*9);
   b.fillStyle=m%4?'#120937c0':'#05040bdf';b.fillRect(n*p,j*p,p*ix,p*iy);
   for(let i=0;i<ix;i++)for(let k=0;k<iy;k++){
     const x=p*(n+i+.5),y=p*(j+k+.5);
     if(m%4)cross(b,x,y,p*.30,m%2?'#8651fa':'#5446cd',Math.max(1,p*.112));
     else stroke(b,x-p*.24,y-p*.24,p*.48,p*.48,'#9883f2',p*.085);
   }
 }
 film.width=film.height=1;
 return back;
}
function panels(w,h){
 const rows=h>w?5:3,cols=Math.max(4,Math.round(w/h*rows*2));
 const tiles=[],ghosts=[];
 for(let r=0;r<rows;r++){
   let c=0;
   const y=Math.round(h*r/rows),bottom=Math.round(h*(r+1)/rows);
   while(c<cols){
     const noise=rand(r+3,c+6),count=Math.min(cols-c,noise<.4?1:noise<.88?2:3);
     const sx=Math.round(w*c/cols),ex=Math.round(w*(c+count)/cols);
     const x=r%2?w-ex:sx,width=ex-sx,height=bottom-y;
     const order=(r+c/cols)/rows;
     tiles.push({x,y,width,height,order,noise});
     c+=count;
   }
 }
 // Fragments leave the screen in the same direction as the large blocks.
 for(let j=0;j<rows*6;j++)for(let i=0;i<cols*3;i++){
   const seed=rand(i,2+j);
   if(seed<.74)continue;
   const r=Math.floor(j/6),order=(r+(r%2?1-i/(cols*3):i/(cols*3)))/rows;
   const x=w*i/(cols*3),y=h*j/(rows*6);
   ghosts.push({x,y,order,seed,width:w/(cols*3),height:h/(rows*6),end:10.15+rand(i,j)*.68});
 }
 return {tiles,ghosts};
}
function wipe(g,w,h,t,d,cache){
 const {tiles,ghosts}=cache.blocks;
 if(t<8.85){g.fillStyle=FIELD;g.fillRect(0,0,w,h)}
 for(const {x,y,width,height,order,noise} of tiles){
   const flash=8.055+.71*order,lead=9.035+.99*order;
   if(t<flash)continue;
   if(t<flash+.085){
     g.fillStyle=noise<.4?'#bea3ff':'#b8caff';g.fillRect(x,y,width,height);
     const p=Math.max(4,Math.floor(Math.min(w,h)/82));
     g.fillStyle='#6849db';
     for(let xx=0;xx<width-p;xx+=p)for(let yy=0;yy<height-p;yy+=p){
       g.fillRect(x+xx+p*.3,y+yy+p*.3,p*.4,p*.4);
     }
   }else if(t<lead){
     g.drawImage(cache.print,x*d,y*d,width*d,height*d,x,y,width,height);
   }else if(t<lead+.245){
     const k=Math.round(width/Math.max(10,height*.5))||1;
     for(let a=0;a<k;a++)for(let j=0;j<2;j++){
       const left=x+Math.round(width*a/k),top=y+Math.round(height*j/2);
       const dx=x+Math.round(width*(a+1)/k)-left,dy=y+Math.round(height*(j+1)/2)-top;
       const v=rand(a+Math.trunc(92*noise),j+1);
       if(t>lead+.135+.11*v)continue;
       g.fillStyle=v<.12?'#9daeff':v<.32?'#8554ff':'#a070ff';
       g.fillRect(left,top,dx,dy);
       if(v>.82)cross(g,left+dx*.5,top+dy*.5,Math.min(dx,dy)*.145,'#3e14b1',Math.max(1,dx*.027));
     }
   }
 }
 if(t<9.19)return;
 for(const item of ghosts){
   const {x,y,order,seed,width,height,end}=item;
   if(t<9.19+order*.99||t>=end)continue;
   const gone=1-pct(t,end-.16,end);
   const cell=Math.min(width,height);
   alpha(g,gone*clip((11-t)*1.6),()=>{
     if(seed>.963){
       g.fillStyle='#110a20bb';g.fillRect(x,y,width,height);
     }
     const n=seed>.905?4:2,p=cell/n;
     for(let i=0;i<n;i++)for(let j=0;j<n;j++){
       cross(g,x+p*(i+.5),y+p*(j+.5),p*.21,seed>.89?'#c1a0ff':'#9663ff',Math.max(p*.095,1));
     }
   });
 }
}
window.createHongLiTitle=(canvas,info,cover)=>{
 const g=canvas.getContext('2d',{alpha:true});
 let cache={};
 function render(t){
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(!(w&&h))return;
   const d=Math.min(devicePixelRatio||1,2.25,Math.sqrt(4400000/(w*h)),4096/Math.max(w,h));
   if(cache.w!==w||cache.h!==h||d!==cache.d){
     canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);cache={w,h,d};
     g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
     g.imageSmoothingEnabled=false;
   }
   if(t>=8.055)g.clearRect(0,0,w,h);
   if(t>=11)return;
   if(t<5.65){
     g.fillStyle=BLACK;g.fillRect(0,0,w,h);
     if(t<2.65){lockup(g,t,w,h);return}
     if(!cache.map)cache.map=makeMap(w,h);
     mapFrame(g,w,h,t,cache.map);
     labels(g,w,h,t,info);
     caption(g,w,h,t,info);
     return;
   }
   if(t<8.055)field(g,w,h,t,info);
   if(t>6.65&&!cache.blocks)cache.blocks=panels(w,h);
   if(t>7.16&&(!cache.print||(!cache.ready&&cover?.naturalWidth&&t<8.055))){
     cache.print=print(w,h,d,cover);cache.ready=!!cover?.naturalWidth;
   }
   if(t>=8.055)wipe(g,w,h,t,d,cache);
 }
 return {render,free(){
   if(cache.print)cache.print.width=cache.print.height=1;
   canvas.width=canvas.height=1;cache={};
 }};
};
})();
