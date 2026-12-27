// A procedural study of the research centre. All geometry, lighting and print shading are local.
'use strict';
window.makeMonument=function(T,host,{smooth,lerp,clamp}){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.12,420);
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false,preserveDrawingBuffer:false});
 const mobile=host.clientWidth<720,PI=Math.PI,TAU=PI*2;
 renderer.setPixelRatio(Math.min(mobile?1.8:1.45,window.devicePixelRatio||1));
 renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 host.appendChild(renderer.domElement);
 const ink={value:0},clock={value:0};
 const C={marble:0xd6c8a8,bone:0xf6e3b2,light:0xe0d8be,sand:0xbcab90,ochre:0xc19354,mid:0x968772,deep:0x645a4e,iron:0x423d34,slate:0x30403d,black:0x171f23,red:0xab1813,blood:0x811416,lamp:0xe0b75d};
 const viewWidth=()=>host.clientWidth,viewHeight=()=>host.clientHeight;
 let disposed=false;
 const materials=[],buffers=[];
 const takeM=m=>{materials.push(m);return m},takeG=g=>{buffers.push(g);return g};
 const world=new T.Group();scene.add(world);
 // Warm low-angle light and a cool sky keep the three-dimensional stage legible before inking.
 const sun=new T.DirectionalLight(0xffdda5,3.75);
 sun.position.set(19,17,9);sun.castShadow=true;sun.shadow.mapSize.set(mobile?1024:2048,mobile?1024:2048);
 Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-19,near:.7,far:66});
 sun.shadow.normalBias=.021;sun.shadow.bias=-.00019;sun.shadow.radius=2.4;
 sun.target.position.set(0,2,0);
 const sky=new T.HemisphereLight(0xb8dee9,0xba8b61,.94),rim=new T.DirectionalLight(0xffac63,1.38);
 rim.position.set(-7,9,-12);scene.add(sky,sun,sun.target,rim);
 scene.fog=new T.FogExp2(0xc7a87d,.013);
 const skyMaterial=takeM(new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,uniforms:{uInk:ink,uTime:clock},
   vertexShader:`varying vec3 vDir; void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
   fragmentShader:`varying vec3 vDir;
   uniform float uInk;uniform float uTime;
   float hash(vec2 p){return fract(sin(dot(p,vec2(23.17,89.58)))*24269.283);}
   float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
   float bands(vec2 p){float n=0.,w=.55;for(int i=0;i<5;i++){n+=noise(p)*w;w*=.51;p=p*2.04+vec2(4.24,5.92);}return n;}
   void main(){
     vec3 d=normalize(vDir);float a=atan(d.x,-d.z);
     float h=d.y;float glow=exp(-length(vec2(a-.49,(h-.09)*1.7))*3.8);
     float cloud=bands(vec2(a*3.5+uTime*.005,h*15.-a*1.48+1.));
     float cloudBand=bands(vec2(a*4.8+.14*cloud,h*37.-a*1.9+uTime*.007));
     vec3 sky=mix(vec3(.86,.68,.45),vec3(.014,.094,.112),smoothstep(-.10,.44,h+cloud*.14));
     sky+=glow*vec3(.79,.54,.22)+.31*vec3(.85,.76,.66)*(cloud-.53);
     sky+=vec3(.23,.168,.103)*smoothstep(.36,.75,cloudBand)*(1.-smoothstep(.15,.48,h));
     sky=mix(sky,vec3(.026,.145,.15),.76*smoothstep(-.54,.43,-a)*smoothstep(-.06,.31,h));
     vec3 paper=mix(vec3(.96,.77,.44),vec3(.99,.59,.034),smoothstep(-.01,.44,h));
     float film=hash(floor(gl_FragCoord.xy))-.5;
     gl_FragColor=vec4(mix(sky,paper,uInk)+film*.038,1.);
   }`
 }));
 const dome=new T.Mesh(takeG(new T.SphereGeometry(314,34,22)),skyMaterial);dome.renderOrder=-5;scene.add(dome);
 // Distant ridgelines recede as perspective gives way to the poster's flat skyline.
 const ridges=[];
 for(let j=0;j<3;j++){
   const pos=[],r=90-j*16;
   const point=i=>{
     const a=i*TAU/408;
     const crest=.87+Math.sin(a*7.2+j*1.6)*.16+Math.sin(a*19.1+2.2*j)*.15+Math.sin(a*34.6)*.071+Math.cos(a*87+j*3.6)*.078+Math.sin(a*161)*.027;
     return {x:r*Math.sin(a),z:-r*Math.cos(a),h:r*crest*(.164-j*.044)};
   };
   for(let i=0;i<408;i++){
     let a=point(i),b=point(i+1);
     pos.push(a.x,-3,a.z,a.x,a.h,a.z,b.x,b.h,b.z,a.x,-3,a.z,b.x,b.h,b.z,b.x,-3,b.z);
   }
   let g=takeG(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   let haze=takeM(new T.MeshBasicMaterial({color:[0xc9976c,0x896b52,0x4e5247][j],transparent:true,side:T.DoubleSide,fog:false,depthWrite:false}));
   let ridge=new T.Mesh(g,haze);ridge.renderOrder=-4+j;scene.add(ridge);ridges.push(haze);
 }
 const mat=takeM(new T.MeshStandardMaterial({roughness:.94,metalness:.018,vertexColors:true}));
 mat.onBeforeCompile=shader=>{
   shader.uniforms.uInk=ink;
   shader.fragmentShader='uniform float uInk;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     float value=dot(outgoingLight,vec3(.25,.59,.16));
     vec3 pen=vec3(.005,.004,.003);
     vec3 printTone=value<.131?pen:value<.24?vec3(.156,.065,.022):value<.53?vec3(.51,.275,.077):value<.82?vec3(.81,.586,.244):vec3(.996,.888,.633);
     if(diffuseColor.r>diffuseColor.g*3.5)printTone=mix(vec3(.27,.002,.002),vec3(.83,.012,.006),step(.036,value));
     float hatch=mod(gl_FragCoord.x+gl_FragCoord.y*.77,4.7);
     if(value>.065&&value<.245&&hatch<.84)printTone=mix(printTone,pen,.6);
     float grit=fract(sin(dot(floor(gl_FragCoord.xy),vec2(17.67,76.51)))*43031.27);
     outgoingLight=mix(outgoingLight,printTone,uInk)*(.965+grit*.072);
     #include <opaque_fragment>`);
 };
 const stroke=takeM(new T.LineBasicMaterial({color:0x22180f,transparent:true,opacity:0,depthWrite:false}));
 // Bake static primitives into two buffers. No per-column draw calls while scrubbing.
 function collection(){return{p:[],n:[],c:[],e:[]}}
 let solids=collection(),plaza=collection(),batch=solids;
 const blocks=new Map(),edges=new Map(),axes=new T.Object3D(),normalM=new T.Matrix3(),vec=new T.Vector3(),color=new T.Color();
 const primitive=(key,make)=>{
   if(!blocks.has(key)){
     const a=make(),g=a.index?a.toNonIndexed():a;if(a!==g)a.dispose();
     blocks.set(key,g);
   }
   return blocks.get(key);
 };
 function put(g,c,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0,edge=true){
   axes.position.set(x,y,z);axes.rotation.set(rx,ry,rz,'YXZ');axes.scale.set(w,h,d);axes.updateMatrix();
   const a=g.attributes.position,n=g.attributes.normal;
   normalM.getNormalMatrix(axes.matrix);color.set(c);
   for(let i=0;i<a.count;i++){
     vec.fromBufferAttribute(a,i).applyMatrix4(axes.matrix);
     batch.p.push(vec.x,vec.y,vec.z);
     vec.fromBufferAttribute(n,i).applyNormalMatrix(normalM);
     batch.n.push(vec.x,vec.y,vec.z);
     batch.c.push(color.r,color.g,color.b);
   }
   if(!edge||batch!==solids)return;
   if(!edges.has(g))edges.set(g,new T.EdgesGeometry(g,23));
   const ep=edges.get(g).attributes.position;
   for(let i=0;i<ep.count;i++){vec.fromBufferAttribute(ep,i).applyMatrix4(axes.matrix);batch.e.push(vec.x,vec.y,vec.z)}
 }
 const cube=primitive('box',()=>new T.BoxGeometry());
 const slab=(x,y,z,w,h,d,c,rz=0,ry=0,edge=true)=>put(cube,c,x,y,z,w,h,d,0,ry,rz,edge);
 const pillar=(x,y,z,top,bottom,h,c,s=12)=>put(primitive('c'+[top,bottom,s],()=>new T.CylinderGeometry(top,bottom,1,s,1)),c,x,y,z,1,h,1);
 function ring(x,y,z,r,t,c,rz=0,sy=1){
   let g=primitive('r'+[r,t],()=>new T.TorusGeometry(r,t,6,42));
   put(g,c,x,y,z,1,sy,1,0,0,rz,false);
 }
 function ball(x,y,z,r,c,stretch=1){
   put(primitive('ball',()=>new T.IcosahedronGeometry(1,1)),c,x,y,z,r,r*stretch,r,0,0,0,false);
 }
 function beam(x,y,z,xx,yy,w,d,c){
   slab((x+xx)*.5,(y+yy)*.5,z,w,Math.hypot(xx-x,yy-y),d,c,-Math.atan2(xx-x,yy-y));
 }
 function prism(x,y,z,w,h,d,c,flip=false){
   const g=primitive('t'+flip,()=>{
     const a=new T.Shape();a.moveTo(-.5,-.5);a.lineTo(.5,-.5);a.lineTo(flip?-.5:.5,.5);a.closePath();
     const shape=new T.ExtrudeGeometry(a,{depth:1,bevelEnabled:false});shape.translate(0,0,-.5);return shape;
   });
   put(g,c,x,y,z,w,h,d);
 }
 // Entry plaza and long, shallow steps.
 slab(0,-.38,-.9,17.7,.76,9.2,C.mid);
 for(let i=0;i<10;i++){
   const h=.075;
   slab(0,-.035-h*i,3.89+i*.258,11.05+i*.24,h,.3,i%2?C.marble:C.sand);
   slab(0,-.034-h*i,4.035+i*.258,11.06+i*.24,.018,.028,C.light,0,0,false);
 }
 for(const s of [-1,1]){
   slab(7.85*s,-.12,4.05,2.72,.52,2,C.sand);
   slab(7.85*s,.18,4.04,2.84,.13,2.13,C.light);
   for(let i=0;i<5;i++)slab(s*(6.55+i*.42),-.37,5.5,.37,.77,.93,C.mid);
 }
 // Recessed upper shaft and beveled vertical fins.
 slab(0,5.65,-1.25,4.77,11.3,4.25,C.iron);
 slab(0,9.15,.96,3.22,4.88,.39,C.deep);
 slab(0,9.0,1.18,2.28,4.7,.28,C.sand);
 slab(0,9.14,1.34,1.91,4.26,.17,C.iron);
 slab(0,9.08,1.45,1.18,4.04,.18,C.mid);
 for(let i=0;i<4;i++)slab(0,8.9+i*.5,1.562,1.03,.043,.08,C.iron);
 for(let i=0;i<4;i++)slab(0,11.07+i*.21,.15,3.68-i*.35,.2,2.85-i*.19,i===0?C.ochre:C.sand);
 for(let i=0;i<17;i++)slab((i-8)*.157,11.0,1.4,.072,.85,.13,C.ochre,0,0,false);
 slab(0,11.74,.02,3.03,.08,2.53,C.iron);slab(0,11.87,.04,2.47,.18,2.16,C.marble);
 pillar(0,12.37,.04,.013,.039,.96,C.iron,8);
 for(const s of [-1,1]){
   slab(s*2.22,6.12,-.55,.56,12.24,4.18,C.sand);
   for(let j=0;j<7;j++){
     const z=-2.54+j*.565;
     slab(s*2.517,9.5,z,.062,4.83,.26,C.mid,0,0,false);
     slab(s*2.606,9.62,z+.171,.204,5.01,.102,C.light,0,0,false);
     for(let i=0;i<5;i++)slab(s*2.563,7.61+.81*i,z,.081,.057,.257,C.iron,0,0,false);
   }
   for(let j=0;j<4;j++)slab(s*2.592,11.83+j*.098,-.555,.283,.042,4.15,j%2===0?C.ochre:C.sand,0,0,false);
   slab(s*2.38,6.01,1.75,.27,12.02,.5,C.marble);
   slab(s*2.09,6.08,1.59,.13,12.16,.26,C.deep);
   slab(s*1.675,5.98,1.17,.59,11.96,1.82,C.iron);
   slab(s*1.43,5.975,1.6,.16,11.95,1.2,C.light);
   slab(s*1.225,5.86,1.64,.24,11.72,.59,C.bone);
   slab(s*.818,8.97,1.51,.165,4.2,.27,C.ochre);
   for(let i=0;i<10;i++){
     slab(s*1.93,6.82+i*.504,1.71,.282,.451,.1,i<9?C.light:C.bone);
     slab(s*2.39,6.75+i*.519,2.01,.246,.026,.04,C.iron,0,0,false);
   }
   slab(s*1.16,8.32,1.75,.245,2.89,.079,C.blood);
   prism(s*1.14,9.37,1.871,.48,.77,.044,C.red,s<0);
   for(let j=0;j<3;j++)slab(s*(1.17+j*.59),11.25,-1.92,.23,1.25,2.47,C.sand);
   // Secondary stair-stepped buttresses, tapering toward the outer colonnade.
   slab(s*3.77,3.79,-1.39,2.63,7.58,3.89,C.sand);
   slab(s*4.84,3.99,-.63,.74,7.98,2.73,C.marble);
   slab(s*5.05,8.02,-.6,.49,.105,2.88,C.light);
   prism(s*5.99,4.13,-.42,2.21,5.51,2.25,C.mid,s>0);
   slab(s*5.98,4.22,.43,.325,5.84,1.17,C.marble,s*.388);
   slab(s*3.59,3.6,.58,1.45,7.2,2.28,C.light);
   slab(s*3.24,3.64,1.35,.53,7.28,1.59,C.marble);
   slab(s*2.94,3.12,1.75,.145,6.24,1.18,C.iron);
   slab(s*3.735,3.59,1.79,.175,7.18,.34,C.deep);
   prism(s*3.24,7.52,1.62,.53,.58,1.08,C.light,s<0);
   slab(s*4.13,3.57,1.64,.3,7.14,.58,C.sand);
 }
 // Suspended orbit emblem.
 pillar(0,7.12,1.42,.56,.58,.2,C.iron,24);
 const disc=primitive('round',()=>new T.CylinderGeometry(1,1,1,40));
 put(disc,C.iron,0,7.76,1.64,.865,.25,.865,PI/2);
 put(disc,C.blood,0,7.76,1.79,.776,.089,.776,PI/2);
 ring(0,7.76,1.88,.785,.038,C.ochre);
 for(let i=0;i<3;i++)ring(0,7.76,1.95,.73,.061,C.bone,i*PI/3,.365);
 ball(0,7.76,2.01,.125,C.bone);
 // Central podium. Deep openings allow the moving camera to reveal actual shadows.
 slab(0,2.13,.05,13.71,4.26,4.65,C.deep);
 slab(0,4.38,.46,13.62,.2,4.05,C.marble);
 slab(0,2.46,2.18,5.54,4.9,1.19,C.iron);
 for(let i=-3;i<=3;i++){
   slab(i*.581,2.09,2.92,.48,3.97,.19,C.black);
   slab(i*.581,1.93,3.04,.09,3.86,.12,C.ochre);
   for(let j=0;j<2;j++)slab(i*.581,.88+j*1.55,3.062,.39,.063,.13,C.mid);
 }
 for(const s of [-1,1]){
   prism(3.45*s,5.25,.28,6.91,1.65,4.85,C.mid,s>0);
   slab(s*3.48,5.24,2.69,7.23,.255,.52,C.marble,-s*.236);
   slab(s*3.46,5.43,2.63,7.22,.108,.68,C.light,-s*.236);
   slab(s*3.48,5.04,2.71,7.18,.083,.45,C.iron,-s*.236);
   for(let i=0;i<6;i++){
     let x=2.16+i*.898,y=5.85-x*.24,z=3.02-i*.132;
     slab(s*x,y*.5,z-.225,.32,y,.8,C.sand);
     slab(s*(x-.07),(y-.17)*.5,z+.18,.18,y-.17,.12,C.marble);
     slab(s*(x+.102),y*.5,z+.163,.069,y,.12,C.light);
     slab(s*x,.23,z-.05,.46,.46,.77,C.mid);
     slab(s*x,1.05,z+.09,.38,.22,.58,C.ochre);
     slab(s*x,y-.18,z+.02,.41,.28,.67,C.light);
     if(i===5)break;
     let bx=x+.44,bh=y-.355;
     slab(s*bx,bh*.5,z-.52,.59,bh,.15,C.black);
     slab(s*bx,bh*.5,z-.41,.405,bh-.09,.153,C.iron);
     for(let j=0;j<2;j++)slab(s*(bx-.099+j*.201),bh*.5,z-.297,.034,bh-.16,.095,C.mid,0,0,false);
     for(let j=0;j<7;j++){
       const a=j*PI/7,b=(j+1)*PI/7,h=bh-.067;
       beam(s*(bx+.3*Math.cos(a)),h+.348*Math.sin(a),z-.022,s*(bx+.3*Math.cos(b)),h+.348*Math.sin(b),.101,.35,C.marble);
     }
     for(let j=0;j<5;j++)slab(s*(bx-.23+j*.113),1.02,z-.103,.046,.47,.2,C.ochre,0,0,false);
   }
   slab(s*2.2,1.194,3.418,.508,2.39,.146,C.red);
   slab(s*2.19,2.45,3.416,.584,.082,.176,C.iron);
   slab(s*2.19,.052,3.418,.565,.103,.184,C.deep);
   slab(s*1.7,2.81,3.14,.242,5.13,.45,C.sand);
   slab(s*1.37,2.51,3.23,.18,4.99,.36,C.light);
   slab(s*1.08,2.29,3.26,.158,4.58,.298,C.mid);
   beam(0,3.3,3.56,s*1.18,4.59,.175,.39,C.marble);
   beam(s*1.16,4.56,3.56,s*1.7,4.71,.138,.39,C.marble);
 }
 // Sculptural stepped fountain, asymmetrical folded stone and a central spire.
 for(let i=0;i<4;i++)pillar(0,.106+i*.177,3.41,1.14-i*.139,1.24-i*.139,.2,i%2===0?C.sand:C.ochre,8);
 pillar(0,1.94,3.37,.36,.58,2.7,C.marble,8);
 for(let j=0;j<8;j++)slab(0,.88+j*.235,3.91,.85-j*.05,.18,.23,j%2===0?C.marble:C.sand,Math.sin(j*1.84)*.5,j*.129);
 pillar(0,3.34,3.38,.42,.28,1.37,C.light,6);
 pillar(0,4.21,3.38,.29,.52,.32,C.sand,8);
 pillar(0,4.91,3.38,.155,.35,1.27,C.marble,6);
 ball(0,5.71,3.38,.162,C.light,1.25);
 for(const s of [-1,1])beam(s*.15,5.33,3.37,s*.27,4.69,.121,.26,C.sand);
 // Gate pylons with the atom motifs of the source elevation.
 for(const s of [-1,1]){
   const x=9.1*s,z=2.12;
   pillar(x,.57,z,.69,.91,2.54,C.mid,8);
   for(let i=0;i<4;i++)pillar(x,1.79+i*.17,z,.85-i*.053,.85-i*.063,.144,i%2===0?C.iron:C.ochre,8);
   pillar(x,2.67,z,.639,.464,.76,C.marble,8);
   for(const dir of [-1,1]){
     beam(x,2.81,z,x+dir*.89,3.24,.42,.79,C.sand);
     beam(x+dir*.89,3.2,z,x+dir*1.01,3.94,.35,.7,C.marble);
     for(let k=0;k<3;k++)beam(x+dir*(.76+.115*k),3.49,z+.09,x+dir*(.85+.102*k),4.09-k*.085,.124,.42,C.light);
   }
   ball(x,3.92,z,.194,C.red);
   for(let j=0;j<7;j++){
     const a=(j+.5)*PI/3.5,xx=x+.66*Math.sin(a),yy=3.92-.66*Math.cos(a);
     beam(x,3.92,z,xx,yy,.027,.03,C.iron);ball(xx,yy,z,.062,C.blood);
   }
   for(let i=0;i<3;i++){
     const x=s*(11.95+i*3.05),z=-.65-i*2.05;
     pillar(x,.51,z,.73,.935,2.51,C.sand,4);
     pillar(x,1.86,z,.78,.78,.214,C.iron,4);
     pillar(x,3.79,z,.065,.64,3.94,C.marble,4);
     slab(x,2.21,z+.255,.12,2.32,.19,C.deep,s*.25);
   }
 }
 // Outlying walls and paving recede into haze.
 batch=plaza;
 slab(0,-.878,0,300,.19,250,C.mid);
 for(let i=-13;i<=13;i++){
   slab(i*1.44,-.766,10,.022,.018,30,C.deep);
   if(i>=0)slab(0,-.764,6.4+i*1.3,44,.012,.025,C.deep);
 }
 for(const s of [-1,1]){
   for(let i=0;i<15;i++){
     slab(s*(11.43+i*1.58),-.47,3.57,1.48,.7,1.04,C.sand);
     slab(s*(11.43+i*1.58),-.059,3.57,1.52,.1,1.08,C.marble);
     const x=7.81+i*2.21,z=-5.3-i*.94;
     pillar(s*x,1.11,z,.082,.425,3.76,C.slate,7);
     pillar(s*x,1.95,z,.018,.31,2.82,C.slate,7);
   }
   for(let i=0;i<22;i++){
     const x=s*(5.2+i*2.19),h=2.61+Math.sin(i*1.4)*.8+Math.sin(i*2.717)*1.39;
     slab(x,h*.45,-13-i*1.63,3.56,h,3.02,C.deep);
     slab(x,h,-13-i*1.63,1.23,h*.22,1.67,C.mid);
   }
 }
 function bake(data){
   const g=takeG(new T.BufferGeometry());
   for(const [name,values] of [['position',data.p],['normal',data.n],['color',data.c]])g.setAttribute(name,new T.Float32BufferAttribute(values,3));
   g.computeBoundingSphere();
   const m=new T.Mesh(g,mat);
   m.castShadow=m.receiveShadow=true;world.add(m);
   if(data.e.length){
     const e=takeG(new T.BufferGeometry());e.setAttribute('position',new T.Float32BufferAttribute(data.e,3));
     const line=new T.LineSegments(e,stroke);line.renderOrder=3;world.add(line);
   }
 }
 bake(solids);bake(plaza);solids=plaza=batch=null;
 [...blocks.values(),...edges.values()].forEach(g=>g.dispose());blocks.clear();edges.clear();
 function resize(){
   if(disposed)return;
   const w=Math.max(1,viewWidth()),h=Math.max(1,viewHeight());
   renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
 }
 resize();
 function update(v,sec,px=0,py=0,printRatio=1){
   if(disposed)return;
   const align=smooth(.01,.535,v),flat=smooth(.31,.7,v),settle=smooth(.56,.88,v),falloff=1-align;
   let theta=(-.657+.22*px+.021*Math.sin(sec*.57))*falloff+.047*Math.sin(align*PI);
   const distance=lerp(26.4,112,flat*flat),y=lerp(2.6-py*1.38,6.01,flat),focus=lerp(5.51,6.03,flat);
   const wide=clamp(camera.aspect/1.42,.46,1);
   let coverage=lerp(.74,.802,align)*wide;
   coverage=lerp(coverage,.377*printRatio,settle);
   const hf=12.91/coverage;
   camera.position.set(Math.sin(theta)*distance,y,Math.cos(theta)*distance);
   camera.lookAt(0,focus,0);
   camera.fov=2*Math.atan(hf/(2*distance))*180/PI;
   camera.updateProjectionMatrix();dome.position.copy(camera.position);
   scene.fog.density=lerp(.0105,.00038,flat);
   ridges.forEach((m,j)=>{m.opacity=(.51+j*.099)*(1-smooth(.35,.575,v))});
   ink.value=smooth(.275,.655,v);clock.value=sec;
   stroke.opacity=lerp(.04,.82,smooth(.31,.605,v));
   renderer.render(scene,camera);
 }
 function dispose(){
   disposed=true;materials.forEach(m=>m.dispose());buffers.forEach(b=>b.dispose());
   sun.shadow.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();
 }
 return{resize,update,dispose};
};
