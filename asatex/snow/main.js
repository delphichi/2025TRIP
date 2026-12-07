import * as T from 'three';
const $=i=>document.getElementById(i),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
let seed=1;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const hs=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
const ns=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return lerp(lerp(hs(i,j),hs(i+1,j),u),lerp(hs(i,j+1),hs(i+1,j+1),u),v)*2-1};
const sp=(v,k)=>{const q=v/k;return q>30?v:k*Math.log(1+Math.exp(q))};
const RUNS=[
 {id:'dawn',name:'晨光草原坡',lv:'輕鬆',c:'#2fae8f',L:1150,S:.23,w:20,top:2180,a:[34,170,12,61],kick:[420,800],trees:1500,sky:['#4f9fc4','#ffd8bd'],sun:'#ffe2bf',hemi:['#bfe6f5','#e8c9b4'],snow:'#ffffff',fogd:.0011,sunDir:[-.6,.42,.5],ex:1.22,night:0,hint:'坡寬、彎大，適合第一次'},
 {id:'dusk',name:'晚霞峽谷',lv:'進階',c:'#e8743b',L:1550,S:.28,w:15,top:2760,a:[48,150,17,52],kick:[330,700,1080,1360],trees:2300,sky:['#39407c','#ff9d78'],sun:'#ffb184',hemi:['#98a0dc','#d88f86'],snow:'#ffe6dc',fogd:.0012,sunDir:[.75,.24,.6],ex:1.1,night:0,hint:'連續彎道和四座跳台'},
 {id:'aurora',name:'極光火山脊',lv:'挑戰',c:'#7c5cd6',L:1850,S:.33,w:12,top:3420,a:[52,125,20,47],kick:[300,610,900,1240,1600],trees:2700,sky:['#071427','#1f5a66'],sun:'#a9d8ff',hemi:['#4f86a8','#24405c'],snow:'#d8ecff',fogd:.0014,sunDir:[-.4,.6,.5],ex:1.25,night:1,hint:'窄、陡、夜滑，跟著光泡走'}];
const XL=-128;
function field(r){const cx=z=>(r.a[0]*Math.sin(z/r.a[1])+r.a[2]*Math.sin(z/r.a[3]))*ss(-10,160,z);
 const base=z=>-r.S*(r.L-sp(r.L-sp(z,14),26))+3.2*Math.sin(z/58)*ss(60,200,z)*(1-ss(r.L-140,r.L,z));
 const h=(x,z)=>{const d=Math.abs(x-cx(z)),o=Math.max(0,d-r.w);let y=base(z)+15*(1-Math.exp(-o*o/3200))+o*.035+ns(x/46,z/46)*2.6*ss(0,30,o)+ns(x/17,z/17)*.18;
  for(const k of r.kick){const q=z-k;if(q>-30&&q<30)y+=2.1*Math.exp(-q*q/70)*(1-ss(6,11,d))}
  return y+Math.max(0,Math.abs(x)-190)*.22+ns(x/120+9,z/120)*Math.max(0,Math.abs(x)-190)*.12};
 return{cx,h,base}}
// ---------- renderer
const cv=$('gl'),rd=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;rd.toneMapping=T.ACESFilmicToneMapping;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.1,4200);
const size=()=>{const w=innerWidth,h=innerHeight;rd.setPixelRatio(Math.min(devicePixelRatio,1.6));rd.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(G.state==='menu')drawMap()};
const sun=new T.DirectionalLight('#fff',2.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:1,far:320});sun.shadow.bias=-.0006;sun.shadow.normalBias=.35;scene.add(sun,sun.target);
const hemi=new T.HemisphereLight('#fff','#fff',1.5);scene.add(hemi);
const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color},b:{value:new T.Color},s:{value:new T.Vector3},sc:{value:new T.Color},n:{value:0},t:{value:0}},
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 a,b,s,sc;uniform float n,t;float hh(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(b,a,pow(smoothstep(0.,.62,y),.7));float m=max(dot(v,normalize(s)),0.);c+=sc*(pow(m,8.)*.22+pow(m,60.)*.35+smoothstep(.9988,.9993,m)*1.2);
 if(n>.5){float st=step(.9975,hh(floor(v*190.)));c+=st*.8*smoothstep(.05,.3,v.y);float q=v.x*3.2+sin(v.z*4.+t*.15)*.6;float e=v.y-.28-.09*sin(q*1.7+t*.2);float band=exp(-e*e*70.)*(.6+.4*sin(q*9.+t*.5));c+=vec3(.12,.85,.55)*band*.75+vec3(.45,.2,.8)*exp(-pow(e-.14,2.)*60.)*.35;}
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
const sky=new T.Mesh(new T.SphereGeometry(3600,40,24),skyM);sky.frustumCulled=false;scene.add(sky);
function ctex(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8}return t}
const snowT=ctex(512,512,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){g.fillStyle='rgba(110,140,185,.13)';g.fillRect(x,0,6,h)}for(let i=0;i<5200;i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,.7)':'rgba(120,150,190,.13)';g.fillRect(Math.random()*w,Math.random()*h,2,2)}},1);
const glowT=ctex(128,128,(g)=>{const q=g.createRadialGradient(64,64,2,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,230,160,.65)');q.addColorStop(1,'rgba(255,190,90,0)');g.fillStyle=q;g.fillRect(0,0,128,128)});
const blobT=ctex(128,128,(g)=>{const q=g.createRadialGradient(64,64,4,64,64,62);q.addColorStop(0,'rgba(40,50,90,.6)');q.addColorStop(1,'rgba(40,50,90,0)');g.fillStyle=q;g.fillRect(0,0,128,128)});
// ---------- Awaluz7 (standard IP function, 2D)
const TX={};
function aw(key,opt){return new Promise(ok=>{const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="768" height="864" viewBox="-400 -370 800 900">${window.awaluz7({x:0,y:0,s:1,f:0,fill:.5,...opt})}</svg>`,im=new Image;im.onload=()=>{const c=document.createElement('canvas');c.width=768;c.height=864;c.getContext('2d').drawImage(im,0,0,768,864);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;TX[key]=t;TX[key+'_c']=c;ok()};im.onerror=()=>ok();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)})}
const hero=new T.Mesh(new T.PlaneGeometry(2.1,2.36),new T.MeshBasicMaterial({transparent:true,alphaTest:.08,side:T.DoubleSide,fog:false}));hero.renderOrder=5;
const bs=new T.Shape();bs.absellipse(0,.95,.27,.35,0,Math.PI);bs.absellipse(0,-.95,.27,.35,Math.PI,Math.PI*2);
const bg=new T.ExtrudeGeometry(bs,{depth:.06,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2,curveSegments:16});bg.rotateX(Math.PI/2);
const board=new T.Mesh(bg,new T.MeshStandardMaterial({color:'#17a3a3',roughness:.4}));board.castShadow=true;
for(const z of[-.45,.45]){const m=new T.Mesh(new T.BoxGeometry(.5,.1,.2),new T.MeshStandardMaterial({color:'#ffd15c'}));m.position.set(0,.06,z);board.add(m)}
const blob=new T.Mesh(new T.PlaneGeometry(2.6,2.6).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));
scene.add(hero,board,blob);
// spray + snowfall + track
const NP=260,pp=new Float32Array(NP*3).fill(-9999),pv=[];for(let i=0;i<NP;i++)pv.push([0,0,0,0]);let pi=0;
const pg=new T.BufferGeometry;pg.setAttribute('position',new T.BufferAttribute(pp,3));const spray=new T.Points(pg,new T.PointsMaterial({color:'#fff',size:.2,map:glowT,transparent:true,depthWrite:false,opacity:.75}));spray.material.map=ctex(64,64,g=>{const q=g.createRadialGradient(32,32,1,32,32,31);q.addColorStop(0,'#fff');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)});spray.frustumCulled=false;
const NF=700,fp=new Float32Array(NF*3);for(let i=0;i<NF*3;i++)fp[i]=Math.random()*50;const fg=new T.BufferGeometry;fg.setAttribute('position',new T.BufferAttribute(fp,3));const fall=new T.Points(fg,new T.PointsMaterial({color:'#fff',size:.14,map:spray.material.map,transparent:true,depthWrite:false,opacity:.8}));fall.frustumCulled=false;
const NT=420,tp=new Float32Array(NT*6),ti=[];for(let i=0;i<NT-1;i++){const a=i*2;ti.push(a,a+1,a+2,a+1,a+3,a+2)}const tg=new T.BufferGeometry;tg.setAttribute('position',new T.BufferAttribute(tp,3));tg.setIndex(ti);const track=new T.Mesh(tg,new T.MeshBasicMaterial({color:'#7f9fca',transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3}));track.frustumCulled=false;scene.add(spray,fall,track);let tn=[];
// ---------- world
let W=null;
function build(r){if(W){scene.remove(W.g);W.g.traverse(o=>{o.geometry?.dispose()})}seed=r.L;const F=field(r),g=new T.Group;scene.add(g);W={r,F,g,obs:new Map,lan:[],cabs:[]};
 const xs=[];for(let x=-520;x<-150;x+=26)xs.push(x);for(let x=-150;x<=150;x+=3)xs.push(x);for(let x=176;x<=540;x+=26)xs.push(x);const zs=[];for(let z=-160;z<-30;z+=10)zs.push(z);for(let z=-30;z<=r.L+60;z+=3)zs.push(z);for(let z=r.L+75;z<r.L+700;z+=22)zs.push(z);
 const n=xs.length,m=zs.length,P=new Float32Array(n*m*3),C=new Float32Array(n*m*3),U=new Float32Array(n*m*2),I=new Uint32Array((n-1)*(m-1)*6);const c0=new T.Color(r.snow),c1=c0.clone().multiply(new T.Color('#c9d8ee')),c=new T.Color;let k=0,q=0;
 for(let j=0;j<m;j++){const z=zs[j],cc=F.cx(z);for(let i=0;i<n;i++,k++){const x=xs[i];P[k*3]=x;P[k*3+1]=F.h(x,z);P[k*3+2]=z;U[k*2]=(x-cc)/5;U[k*2+1]=z/9;c.copy(c1).lerp(c0,1-ss(r.w-1,r.w+5,Math.abs(x-cc)));C.set([c.r,c.g,c.b],k*3);if(i<n-1&&j<m-1){I.set([k,k+n,k+1,k+1,k+n,k+n+1],q);q+=6}}}
 const tge=new T.BufferGeometry;tge.setAttribute('position',new T.BufferAttribute(P,3));tge.setAttribute('color',new T.BufferAttribute(C,3));tge.setAttribute('uv',new T.BufferAttribute(U,2));tge.setIndex(new T.BufferAttribute(I,1));tge.computeVertexNormals();
 const ter=new T.Mesh(tge,new T.MeshStandardMaterial({vertexColors:true,map:snowT,roughness:.86}));ter.receiveShadow=true;g.add(ter);
 // trees
 const tr=[],rk=[];for(let i=0;i<r.trees*2.2&&tr.length<r.trees;i++){const x=(rnd()-.5)*420,z=-30+rnd()*(r.L+150),d=Math.abs(x-F.cx(z));if(d<r.w+4+rnd()*8||Math.abs(x-XL)<11||(z>r.L-25&&Math.abs(x-F.cx(r.L))<75)||ns(x/38,z/38)<-.35)continue;tr.push([x,z,.75+rnd()*1.1])}
 for(let i=0;i<170;i++){const x=(rnd()-.5)*300,z=rnd()*r.L,d=Math.abs(x-F.cx(z));if(d<r.w+1||Math.abs(x-XL)<9)continue;rk.push([x,z,.5+rnd()*1.3])}
 const M=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,V=new T.Vector3,Sv=new T.Vector3;
 const inst=(geo,mat,list,f)=>{const im=new T.InstancedMesh(geo,mat,list.length);list.forEach((o,i)=>{f(o,i);im.setMatrixAt(i,M)});im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;g.add(im)};
 const put=(x,y,z,s,ry,sy=s)=>{E.set(0,ry,0);Q.setFromEuler(E);M.compose(V.set(x,y,z),Q,Sv.set(s,sy,s))};
 const cone=(R,h,y)=>{const a=new T.ConeGeometry(R,h,8);a.translate(0,y,0);return a};
 const tree=r.night?'#1d4a55':r.id==='dusk'?'#4a4a68':'#2f6f67';
 inst(new T.CylinderGeometry(.18,.26,1.4,6).translate(0,.6,0),new T.MeshStandardMaterial({color:'#5a4038'}),tr,o=>put(o[0],F.h(o[0],o[1]),o[1],o[2],0));
 for(const[R,h,y]of[[1.5,2.2,2],[1.2,2,3.2],[.85,1.8,4.3]]){inst(cone(R,h,y),new T.MeshStandardMaterial({color:tree,flatShading:true,roughness:1}),tr,(o,i)=>put(o[0],F.h(o[0],o[1]),o[1],o[2],i));inst(cone(R*.8,h*.6,y+h*.23),new T.MeshStandardMaterial({color:r.snow,flatShading:true,roughness:1}),tr,(o,i)=>put(o[0],F.h(o[0],o[1]),o[1],o[2],i+.4))}
 inst(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({color:'#6d6672',flatShading:true}),rk,(o,i)=>put(o[0],F.h(o[0],o[1])+.1,o[1],o[2],i,o[2]*.8));
 const ob=(x,z,R)=>{const b=Math.floor(z/10);(W.obs.get(b)||W.obs.set(b,[]).get(b)).push([x,z,R])};tr.forEach(o=>ob(o[0],o[1],.45*o[2]));rk.forEach(o=>ob(o[0],o[1],.85*o[2]));
 // edge markers
 const mk=[];for(let z=10;z<r.L;z+=28)for(const s of[-1,1])mk.push([F.cx(z)+s*(r.w+1.5),z]);inst(new T.CylinderGeometry(.06,.06,2.2,6).translate(0,1,0),new T.MeshStandardMaterial({color:r.c,emissive:r.c,emissiveIntensity:r.night?1:.25}),mk,o=>put(o[0],F.h(o[0],o[1]),o[1],1,0));
 // light bubbles
 for(let z=70;z<r.L-30;z+=36){const x=F.cx(z)+Math.sin(z*.071)*r.w*.55,a=new T.Mesh(new T.IcosahedronGeometry(.42,2),new T.MeshStandardMaterial({color:'#fff0c2',emissive:'#ffc04d',emissiveIntensity:1.5,transparent:true,opacity:.9}));const s=new T.Sprite(new T.SpriteMaterial({map:glowT,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));s.scale.setScalar(3.4);a.add(s);a.position.set(x,F.h(x,z)+1.3,z);g.add(a);W.lan.push({m:a,got:false})}
 // far peaks
 const pm=new T.MeshStandardMaterial({color:new T.Color(r.snow).lerp(new T.Color(r.sky[1]),.55),flatShading:true,roughness:1,fog:false});
 for(let i=0;i<30;i++){const an=i/30*6.283+rnd()*.1,R=1250+rnd()*700,H=420+rnd()*520,x=Math.cos(an)*R,z=r.L/2+Math.sin(an)*(R+r.L*.5),pe=new T.Mesh(new T.ConeGeometry(330+rnd()*240,H,9,5),pm),a=pe.geometry.attributes.position;for(let j=0;j<a.count;j++){if(a.getY(j)<H/2-1){const u=hs(Math.round(a.getX(j)),Math.round(a.getZ(j))+i);a.setX(j,a.getX(j)*(.75+u*.5));a.setZ(j,a.getZ(j)*(.75+u*.5))}}pe.geometry.computeVertexNormals();pe.position.set(x,-r.S*r.L+H/2-200,z);g.add(pe)}
 // lift: shell gondolas
 const hp=z=>F.h(XL,z)+11+Math.sin((z/90)*Math.PI)**2*-1.2;W.lift=hp;const ln=[[],[]];for(let z=-8;z<=r.L+20;z+=8)[-2.6,2.6].forEach((o,i)=>ln[i].push(new T.Vector3(XL+o,hp(z),z)));ln.forEach(l=>g.add(new T.Line(new T.BufferGeometry().setFromPoints(l),new T.LineBasicMaterial({color:'#2d3142'}))));
 const pom=new T.MeshStandardMaterial({color:'#efe9e0',roughness:.7});for(let z=0;z<=r.L+20;z+=90){const y=F.h(XL,z),a=new T.Mesh(new T.CylinderGeometry(.35,.5,11.5,8),pom);a.position.set(XL,y+5.6,z);const b=new T.Mesh(new T.BoxGeometry(6.4,.35,.6),pom);b.position.set(XL,y+11.2,z);a.castShadow=b.castShadow=true;g.add(a,b);ob(XL,z,.8)}
 const shell=()=>{const G2=new T.Group,cols=['#ff8f7a','#ffd15c','#17a3a3'],col=cols[W.cabs.length%3];const bot=new T.Mesh(new T.SphereGeometry(1.25,18,10,0,6.3,Math.PI*.55,Math.PI*.45),new T.MeshStandardMaterial({color:col,roughness:.5,side:T.DoubleSide}));const top=new T.Mesh(new T.SphereGeometry(1.3,10,8,0,6.3,0,Math.PI*.25),new T.MeshStandardMaterial({color:col,flatShading:true,roughness:.5,side:T.DoubleSide}));top.position.y=.25;G2.add(bot,top);for(let i=0;i<5;i++){const p=new T.Mesh(new T.CylinderGeometry(.04,.04,1.35,5),pom);const t=i/5*6.283;p.position.set(Math.cos(t)*1.05,.45,Math.sin(t)*1.05);G2.add(p)}const ar=new T.Mesh(new T.CylinderGeometry(.06,.06,1.6,6),pom);ar.position.y=2.1;G2.add(ar);g.add(G2);return G2};
 for(let i=0;i<Math.floor(r.L/70);i++)W.cabs.push(shell());W.me=shell();
 // lodge + finish arch
 const fx=F.cx(r.L),box=(w,h,d,x,y,z,col,em)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:col,emissive:em||'#000',emissiveIntensity:em?1.1:0,roughness:.8}));b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;g.add(b);return b};
 for(const s of[-1,1])box(.6,6,.6,fx+s*11,F.h(fx+s*11,r.L)+3,r.L,'#17a3a3');const bn=ctex(1024,128,(c,w,h)=>{c.fillStyle='#17a3a3';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 76px "PingFang TC",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('吐一口氣・到家了',w/2,h/2+4)});const ban=new T.Mesh(new T.PlaneGeometry(22,2.7),new T.MeshBasicMaterial({map:bn}));ban.position.set(fx,F.h(fx,r.L)+5.6,r.L-.35);ban.rotation.y=Math.PI;g.add(ban);
 const lx=fx+32,lz=r.L+30,ly=F.h(lx,lz);box(15,5,10,lx,ly+2.3,lz,'#9c5a45');for(let i=0;i<3;i++)box(1.7,1.7,.2,lx-5+i*5,ly+2.6,lz-5.05,'#ffe6a8','#ffb547');const rf=new T.Mesh(new T.CylinderGeometry(.01,8.6,5,4,1).rotateY(Math.PI/4),new T.MeshStandardMaterial({color:r.snow,flatShading:true}));rf.scale.set(1.35,1,1);rf.position.set(lx,ly+7.2,lz);rf.castShadow=true;g.add(rf);ob(lx,lz,9);
 // light
 const u=skyM.uniforms;u.a.value.set(r.sky[0]);u.b.value.set(r.sky[1]);u.s.value.set(...r.sunDir);u.sc.value.set(r.sun);u.n.value=r.night;scene.fog=new T.FogExp2(new T.Color(r.sky[1]),r.fogd);sun.color.set(r.sun);sun.intensity=r.night?1.1:2.5;hemi.color.set(r.hemi[0]);hemi.groundColor.set(r.hemi[1]);hemi.intensity=r.night?1.25:1.25;rd.toneMappingExposure=r.ex;track.material.color.set(r.night?'#5f86b8':'#8ea6cc')}
// ---------- sound
let AC=null,wind,wf,mute=false;function audio(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext);const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=AC.createBufferSource();s.buffer=b;s.loop=true;wf=AC.createBiquadFilter();wf.type='bandpass';wf.Q.value=.6;wind=AC.createGain();wind.gain.value=0;s.connect(wf).connect(wind).connect(AC.destination);s.start()}catch(e){AC=null}}
function tone(f,d=.5,v=.07,ty='sine'){if(!AC||mute)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start();o.stop(t+d)}
// ---------- game
const G={state:'menu',sel:0,view:0,keys:{},t:0,x:0,y:0,z:0,vx:0,vz:0,vy:0,th:0,air:false,airT:0,stun:0,inh:0,exh:0,exhMax:1,lan:0,lean:0,crouch:0,calm:0,cal:0,bot:false};window.__g=G;
const best=id=>{try{return+localStorage.getItem('aw7snow_'+id)||0}catch(e){return 0}},fmt=t=>`${Math.floor(t/60)}:${(t%60).toFixed(1).padStart(4,'0')}`;
function show(s){G.state=s;document.body.dataset.s=s}
let toastT=0;function toast(s,d=1.6){$('toast').textContent=s;$('toast').classList.add('on');toastT=d}
function menu(){show('menu');list();drawMap();pick(G.sel)}
function list(){$('runs').innerHTML=RUNS.map((r,i)=>`<button class="run${i===G.sel?' on':''}" data-i="${i}" style="--c:${r.c}"><b>${r.name}</b><i>${r.lv}</i><span>${(r.L/1000).toFixed(2)} 公里 · 落差 ${Math.round(r.L*r.S)} 公尺${best(r.id)?' · 最佳 '+fmt(best(r.id)):''}</span><em>${r.hint}</em></button>`).join('');document.querySelectorAll('.run').forEach(b=>b.onclick=()=>{pick(+b.dataset.i)})}
function pick(i){G.sel=i;if(!W||W.r!==RUNS[i])build(RUNS[i]);list();drawMap();hero.visible=board.visible=blob.visible=false}
function drawMap(){const c=$('map'),r=RUNS[G.sel],F=field(r),w=c.width=Math.max(300,c.clientWidth*1.5|0),h=c.height=Math.max(220,c.clientHeight*1.5|0),g=c.getContext('2d'),Z0=-60,Z1=r.L+110,sc=(Z1-Z0)/w,X=v=>(v-Z0)/sc,H=h*sc,Y=v=>h/2+v/sc;
 const im=g.createImageData(w,h),lo=new T.Color(r.night?'#16324a':r.id==='dusk'?'#8c6d93':'#8fc3c9'),hi=new T.Color(r.night?'#b9e6ee':'#fffaf2'),st=2;lo.convertLinearToSRGB();hi.convertLinearToSRGB();
 for(let j=0;j<h;j+=st)for(let i=0;i<w;i+=st){const z=Z0+i*sc,x=(j-h/2)*sc,a=F.h(x,z),b=F.h(x+3,z),d=F.h(x,z+3)+r.S*3;let l=clamp(.72+(a-b)*.11+(a-d)*.13,0,1);const e=a-Math.floor(a/14)*14;if(e<.9)l*=.82;const R=lerp(lo.r,hi.r,l)*255,Gg=lerp(lo.g,hi.g,l)*255,B=lerp(lo.b,hi.b,l)*255;for(let p=0;p<st;p++)for(let o=0;o<st;o++){if(i+o>=w||j+p>=h)continue;const k=((j+p)*w+i+o)*4;im.data[k]=R;im.data[k+1]=Gg;im.data[k+2]=B;im.data[k+3]=255}}g.putImageData(im,0,0);
 seed=r.L;g.fillStyle=r.night?'#0f3b46':'#3d7d76';for(let i=0;i<900;i++){const z=rnd()*r.L,x=(rnd()-.5)*H,d=Math.abs(x-F.cx(z));if(d<r.w+9||Math.abs(x-XL)<12)continue;const px=X(z),py=Y(x);g.globalAlpha=.75;g.beginPath();g.moveTo(px,py-7);g.lineTo(px+4,py+3);g.lineTo(px-4,py+3);g.fill()}g.globalAlpha=1;
 const line=(lw,col)=>{g.strokeStyle=col;g.lineWidth=lw;g.lineCap=g.lineJoin='round';g.beginPath();for(let z=0;z<=r.L;z+=8)g.lineTo(X(z),Y(F.cx(z)));g.stroke()};line(17,'#fff');line(10,r.c);
 g.setLineDash([3,9]);g.strokeStyle=r.night?'#fff':'#38405a';g.lineWidth=3;g.beginPath();g.moveTo(X(0),Y(XL));g.lineTo(X(r.L),Y(XL));g.stroke();g.setLineDash([]);
 const fs=Math.max(17,w/50);g.font=`700 ${fs}px "PingFang TC",sans-serif`;g.textAlign='center';const tag=(x,y,s)=>{const q=g.measureText(s).width+20;x=clamp(x,q/2+6,w-q/2-6);g.fillStyle='#fffdf8';g.beginPath();g.roundRect(x-q/2,y-fs*.9,q,fs*1.8,fs*.9);g.fill();g.fillStyle='#20303f';g.fillText(s,x,y+fs*.36)};
 tag(X(0),Y(F.cx(0))+fs*2,'山頂 '+r.top+' m');tag(X(r.L),Y(F.cx(r.L))+fs*2.2,'小屋 '+Math.round(r.top-r.L*r.S)+' m');tag(X(r.L/2),Y(XL),'貝殼纜車');
 const a=TX.front_c;if(a)g.drawImage(a,X(0)-fs*1.6,Y(F.cx(0))-fs*3.4,fs*3.2,fs*3.6)}
function startLift(){audio();G.t=0;G.lp=0;G.liftT=0;G.view=0;G.calm=0;G.last='';show('lift');hero.visible=true;board.visible=blob.visible=false;hero.material.map=TX.front;hero.material.needsUpdate=true;hero.scale.setScalar(.62);track.visible=false}
function startRide(){const F=W.F;Object.assign(G,{t:0,x:F.cx(4),z:4,vx:0,vz:7,vy:0,th:0,air:false,airT:0,stun:0,inh:0,exh:0,lan:0,lean:0,off:0,done:0,max:0,falls:0});G.y=F.h(G.x,G.z);W.lan.forEach(l=>{l.got=false;l.m.visible=true});tn=[];hero.visible=board.visible=blob.visible=track.visible=true;hero.scale.setScalar(1);show('ride');cam.position.set(G.x,G.y+4,G.z-9);toast(G.calm?'呼吸穩了，出發！':'出發！',1.8);$('help').classList.add('on');setTimeout(()=>$('help').classList.remove('on'),9000)}
function finish(){G.done=.001;const r=W.r,b=best(r.id),nb=!b||G.t<b;if(nb)try{localStorage.setItem('aw7snow_'+r.id,G.t.toFixed(2))}catch(e){}const all=W.lan.length,s=1+(G.lan>=all*.5)+(G.lan>=all*.8&&G.falls<2);[523,659,784].forEach((f,i)=>setTimeout(()=>tone(f,1.2,.08),i*160));
 $('res').innerHTML=`<h2>${'★'.repeat(s)}${'☆'.repeat(3-s)}</h2><p class="big">${fmt(G.t)}${nb?' <small>新紀錄</small>':` <small>最佳 ${fmt(b)}</small>`}</p><p>光泡 ${G.lan}/${all} · 最快 ${Math.round(G.max*3.6)} km/h · 跌倒 ${G.falls} 次</p><p>停下來，慢慢吐一口氣 6 秒。</p>`;hero.material.map=TX.front;hero.material.needsUpdate=true;setTimeout(()=>{if(G.state==='ride'&&G.done)show('end')},2300)}
const K={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',ArrowUp:'u',w:'u',ArrowDown:'b',s:'b',' ':'sp'};
addEventListener('keydown',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key,m=K[k];if(m){G.keys[m]=1;e.preventDefault()}if(e.repeat)return;if(k==='c')G.view=(G.view+1)%3;if(k==='m')mute=!mute;if(k==='p'&&(G.state==='ride'||G.state==='pause'))show(G.state==='ride'?'pause':'ride');if(k==='r'&&G.state!=='menu'&&G.state!=='lift')startRide();if(k==='Escape')menu();if(k==='Enter'){e.preventDefault();if(G.state==='menu')startLift();else if(G.state==='lift')startRide();else if(G.state==='end')startRide()}if(G.state==='menu'&&(m==='l'||m==='u'))pick((G.sel+2)%3);if(G.state==='menu'&&(m==='r'||m==='b'))pick((G.sel+1)%3)});
addEventListener('keyup',e=>{const m=K[e.key.length===1?e.key.toLowerCase():e.key];if(m)G.keys[m]=0});addEventListener('blur',()=>{G.keys={}});
document.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);G.keys[k]=1});for(const ev of['pointerup','pointercancel'])b.addEventListener(ev,()=>G.keys[k]=0)});
$('go').onclick=startLift;$('skip').onclick=startRide;$('again').onclick=startRide;$('toMenu').onclick=menu;$('view').onclick=()=>G.view=(G.view+1)%3;$('resume').onclick=()=>show('ride');$('back').onclick=menu;$('pz').onclick=()=>show('pause');
const nrm=new T.Vector3,v1=new T.Vector3,v2=new T.Vector3;
function step(dt){const F=W.F,r=W.r,k=G.keys;if(G.bot){let tx=F.cx(G.z+24),tz=24;if(G.film){for(const l of W.lan){const q=l.m.position;if(!l.got&&q.z>G.z+5&&q.z<G.z+42){tx=q.x;tz=q.z-G.z;break}}if(Math.abs(G.x-F.cx(G.z))>r.w-3){tx=F.cx(G.z+24);tz=24}}const d=Math.atan2(tx-G.x,tz)-G.th;k.l=d>.06?1:0;k.r=d<-.06?1:0;if(!G.film){k.u=1;k.sp=(G.t%9)<4?1:0}}
 const ste=(k.l?1:0)-(k.r?1:0);let sx=Math.sin(G.th),sz=Math.cos(G.th),v=Math.hypot(G.vx,G.vz);
 if(G.stun>0)G.stun-=dt;else if(!G.done)G.th+=ste*(G.air?1.3:1.75-Math.min(.85,v*.025))*dt*(G.exh>0?1.15:1);G.th=clamp(G.th,-1.75,1.75);G.lean=lerp(G.lean,ste*Math.min(1,v/12),1-Math.exp(-7*dt));
 // breath
 if(k.sp&&!G.done&&G.stun<=0){if(G.inh===0)tone(330,1.2,.05);G.inh=Math.min(4,G.inh+dt);G.exh=0}else if(G.inh>0){const c=G.inh/4;G.exh=G.exhMax=6*c;if(!G.air){G.vy=Math.max(G.vy,0)+1.5+3.2*c;G.y+=.12;G.air=true;G.airT=0}tone(220,1+c*3,.06);if(c>.95)toast('吸滿 4 秒！慢慢吐 6 秒');G.inh=0}if(G.exh>0)G.exh=Math.max(0,G.exh-dt);
 const e=1.2,gx=(F.h(G.x+e,G.z)-F.h(G.x-e,G.z))/(2*e),gz=(F.h(G.x,G.z+e)-F.h(G.x,G.z-e))/(2*e),g=9.8;G.off=Math.abs(G.x-F.cx(G.z))-r.w;
 if(!G.air){const nn=1+gx*gx+gz*gz;G.vx-=g*gx/nn*dt;G.vz-=g*gz/nn*dt;sx=Math.sin(G.th);sz=Math.cos(G.th);let f=G.vx*sx+G.vz*sz,l=G.vx*sz-G.vz*sx;l*=Math.exp(-(3.4+(G.exh>0?1.6:0))*dt);let dec=.045*g+(k.u?.0021:.0033)*(G.exh>0?.65:1)*f*f+(G.off>0?Math.min(4,G.off*.25)+.012*f*f*Math.min(1,G.off/12):0)+(k.b?7:0)+(G.done?9:0);f=f>0?Math.max(0,f-dec*dt):Math.min(0,f+dec*dt);if(G.exh>0&&!G.done)f+=1.3*dt;if(f<1.2&&!k.b&&!G.done&&G.stun<=0)f+=2*dt;G.vx=f*sx+l*sz;G.vz=f*sz-l*sx;G.slip=Math.abs(l)}
 else{G.vy-=g*dt;G.airT+=dt}
 G.x+=G.vx*dt;G.z+=G.vz*dt;const h=F.h(G.x,G.z);
 if(G.air){G.y+=G.vy*dt;if(G.y<=h){G.y=h;G.air=false;if(G.airT>.7){toast(`騰空 ${G.airT.toFixed(1)} 秒`);puff(14)}const vd=Math.atan2(G.vx,G.vz);if(G.airT>.5&&Math.abs(vd-G.th)>1.1)fallDown('落地歪了，沒事再來');G.vy=0}}
 else{const gy=gx*G.vx+gz*G.vz,by=G.y+(G.pvy??gy)*dt-.5*g*dt*dt;if(by>h+.05&&G.vz>9){G.air=true;G.airT=0;G.vy=G.pvy??gy;G.y=by}else G.y=h;G.pvy=gy}
 if(G.air)G.pvy=undefined;
 if(G.stun<=0&&!G.done&&G.y-h<3)for(let b=-1;b<=1;b++)for(const o of W.obs.get(Math.floor(G.z/10)+b)||[]){const dx=G.x-o[0],dz=G.z-o[1],d=Math.hypot(dx,dz);if(d<o[2]+.55){G.x=o[0]+dx/d*(o[2]+.9);G.z=o[1]+dz/d*(o[2]+.9);fallDown('噗！陷進雪裡，吐口氣再滑')}}
 if(Math.abs(G.x)>185){G.x=clamp(G.x,-185,185);G.vx*=-.3;G.th*=.3}
 for(const l of W.lan)if(!l.got){const p=l.m.position;if(Math.abs(p.z-G.z)<1.8&&Math.hypot(p.x-G.x,p.z-G.z)<2.1&&Math.abs(p.y-G.y-1)<3){l.got=true;l.m.visible=false;G.lan++;tone(660+(G.lan%6)*70,.7,.08)}}
 if(!G.done){G.t+=dt;G.max=Math.max(G.max,v);if(G.z>=r.L)finish()}else G.done+=dt;
 if(!G.air&&v>5&&(G.slip>1.2||k.b||G.off>0))puff(1)}
function fallDown(s){G.stun=1.3;G.vx*=.12;G.vz*=.12;G.th*=.3;G.falls++;G.inh=G.exh=0;toast(s);puff(26);tone(140,.4,.09,'triangle')}
function puff(n){for(let i=0;i<n;i++){const q=pi++%NP;pp[q*3]=G.x+(Math.random()-.5)*.8;pp[q*3+1]=G.y+.15;pp[q*3+2]=G.z+(Math.random()-.5)*.8;pv[q]=[G.vx*.35+(Math.random()-.5)*4,1+Math.random()*3,G.vz*.35+(Math.random()-.5)*4,.9]}}
const look=new T.Vector3;
function frame(dt,now){const r=W.r,F=W.F;skyM.uniforms.t.value=now;
 const lt=(now*.012)%1;W.cabs.forEach((c,i)=>{const u=(i/W.cabs.length+lt)%1,up=i%2,z=up?lerp(r.L+15,0,u):lerp(0,r.L+15,u);c.position.set(XL+(up?2.6:-2.6),W.lift(z)-2.9,z)});W.me.visible=G.state==='lift';
 W.lan.forEach((l,i)=>l.m.visible&&l.m.scale.setScalar(1+Math.sin(now*2+i)*.08));
 if(G.state==='menu'){const z=r.L*.35+Math.sin(now*.08)*120,x=F.cx(z)+16*Math.sin(now*.11);cam.position.set(x,F.h(x,z)+16,z-30);look.set(F.cx(z+60),F.h(F.cx(z+60),z+60)+4,z+60);cam.lookAt(look)}
 if(G.state==='lift'){G.liftT+=dt*(G.keys.sp?3:1);const D=20,u=clamp(G.liftT/D,0,1),z=lerp(r.L+6,2,ss(0,1,u)*.35+u*.65),sw=Math.sin(now*1.1)*.05;W.me.position.set(XL+2.6,W.lift(z)-2.9,z);W.me.rotation.z=sw;hero.position.set(XL+2.6,W.lift(z)-2.35,z);const b=G.liftT%10,inn=b<4;hero.scale.setScalar(.62*(1+.06*(inn?b/4:1-(b-4)/6)));
  const V=G.film?[4.6,1.5,5.2]:[[9,3,9],[17,9,16],[0,.9,.2]][G.view],p=W.me.position;cam.position.set(p.x+V[0],p.y+V[1]+(G.view===2?.6:0),p.z+V[2]);look.set(p.x-(G.view===2?0:.5),p.y+(G.view===2?3:1),p.z-(G.view===2?20:1));cam.lookAt(look);hero.visible=G.view!==2;
  const p2=inn?b/4:1-(b-4)/6;$('lring').style.setProperty('--p',p2);$('lring').style.transform=`scale(${.72+.28*p2})`;$('ltx').textContent=inn?`吸 ${Math.floor(b)+1}`:`吐 ${6-Math.floor(b-4)}`;const ph=inn?'i':'o';if(ph!==G.last){G.last=ph;tone(inn?330:220,inn?2.2:3.2,.05)}$('lbar').style.width=u*100+'%';$('lalt').textContent=Math.round(r.top-r.L*r.S*(1-u))+' m';if(G.liftT>=D){G.calm=1;startRide()}}
 if(G.state==='ride'||G.state==='end'){const n=Math.max(1,Math.ceil(dt/(1/90)));for(let i=0;i<n;i++)step(dt/n)}
 if(G.state==='ride'||G.state==='end'||G.state==='pause'){const v=Math.hypot(G.vx,G.vz),e=1,gx=(F.h(G.x+e,G.z)-F.h(G.x-e,G.z))/2,gz=(F.h(G.x,G.z+e)-F.h(G.x,G.z-e))/2;nrm.set(-gx,1,-gz).normalize();if(G.air)nrm.lerp(v1.set(0,1,0),.5).normalize();
  v1.set(Math.sin(G.th),0,Math.cos(G.th));v2.crossVectors(nrm,v1).normalize();v1.crossVectors(v2,nrm);const mm=new T.Matrix4().makeBasis(v2,nrm,v1);board.quaternion.setFromRotationMatrix(mm);board.rotateZ(-G.lean*.35);board.position.set(G.x,G.y+.14,G.z);
  const hh=F.h(G.x,G.z);blob.position.set(G.x,hh+.06,G.z);blob.quaternion.setFromUnitVectors(v1.set(0,1,0),v2.set(-gx,1,-gz).normalize());blob.material.opacity=clamp(1-(G.y-hh)/6,.15,1);
  G.crouch=lerp(G.crouch,(G.keys.u?.6:0)+(G.inh>0&&!G.film?.5:0),1-Math.exp(-8*dt));const key=G.done?'front':G.air?'jump':G.crouch>.35?'crouch':'back';const fk=G.film&&(G.film.cam==='front'||G.film.cam==='side')?(G.done?'front':G.stun>0?'f_shock':G.inh>0?'f_in':'f_out'):0;const kk=fk||key;if(TX[kk]&&hero.material.map!==TX[kk]){hero.material.map=TX[kk];hero.material.needsUpdate=true}if(0){hero.material.map=TX[key];hero.material.needsUpdate=true}
  const f=G.inh/4*.1,st=G.film?G.inh/4*.2:0;hero.scale.set(1+f*(G.film?.3:1),(1+f+st)*(1-G.crouch*.08),1);hero.position.set(G.x,G.y+1.05+st*1.1-(G.film&&(key==='crouch'||G.film.cam==='side'||(G.film.cam==='front'&&!G.inh&&!G.done&&G.stun<=0))?.42:0),G.z);
  const vw=G.done?0:G.view,bk=(G.film?.bk??1)*[7.2,13,-.4][vw],up=(G.film?.up??1)*[3.1,6.2,1.5][vw],ct=G.th*.55;if(vw===2){cam.position.set(G.x,G.y+1.5,G.z);look.set(G.x+Math.sin(G.th)*12,G.y-1.2+(G.air?1:0),G.z+Math.cos(G.th)*12)}else{v1.set(G.x-Math.sin(ct)*bk,G.y+up,G.z-Math.cos(ct)*bk);v1.y=Math.max(v1.y,F.h(v1.x,v1.z)+1.6);cam.position.lerp(v1,1-Math.exp(-9*dt));cam.position.z=lerp(cam.position.z,v1.z,1-Math.exp(-16*dt));look.set(G.x+Math.sin(ct)*7,G.y+.6,G.z+Math.cos(ct)*7)}if(G.film){const cm=G.film.cam||'back',C={front:[1.2,2.1,7.6,1.5],top:[2,12.5,-5.5,0],side:[8.4,1.9,2.2,1.5]}[cm];if(C){const s=Math.sin(ct),c=Math.cos(ct),sg=G.film.sg||1;cam.up.set(0,1,0);v1.set(G.x+s*C[2]+c*C[0]*sg,G.y+C[1],G.z+c*C[2]-s*C[0]*sg);v1.y=Math.max(v1.y,F.h(v1.x,v1.z)+.9);cam.position.copy(v1);look.set(G.x,G.y+C[3],G.z);if(cm==='top')look.z+=2.2}else if(G.film.last!=='back'&&G.film.last)cam.position.set(G.x-Math.sin(ct)*bk,G.y+up,G.z-Math.cos(ct)*bk);G.film.last=cm}
  cam.lookAt(look);const fv=60+Math.min(16,v*.5);cam.fov=lerp(cam.fov,fv,.06);cam.updateProjectionMatrix();hero.visible=board.visible=vw!==2;hero.quaternion.copy(cam.quaternion);hero.rotateZ(G.lean*(G.film?.cam==='front'?-.42:.42)+(G.stun>0?Math.sin(G.stun*9)*.6:0));
  if(!G.air&&G.state==='ride'&&dt>0){const l=tn[tn.length-1];if(!l||Math.hypot(l[0]-G.x,l[1]-G.z)>.6){tn.push([G.x,G.z,Math.cos(G.th)*.27,-Math.sin(G.th)*.27]);if(tn.length>NT)tn.shift()}}for(let i=0;i<NT;i++){const o=tn[Math.min(i,tn.length-1)]||[G.x,G.z,0,0];for(const s of[0,1]){const x=o[0]+(s?1:-1)*o[2],z=o[1]+(s?1:-1)*o[3],q=(i*2+s)*3;tp[q]=x;tp[q+1]=i<tn.length?trk(o,s,x,z):-999;tp[q+2]=z}}tg.attributes.position.needsUpdate=true;
  hud(v)}
 if(G.state==='lift')hero.quaternion.copy(cam.quaternion);
 for(let i=0;i<NP;i++){const p=pv[i];if(p[3]>0){p[3]-=dt;p[1]-=9*dt;pp[i*3]+=p[0]*dt;pp[i*3+1]+=p[1]*dt;pp[i*3+2]+=p[2]*dt;if(p[3]<=0)pp[i*3+1]=-9999}}pg.attributes.position.needsUpdate=true;
 for(let i=0;i<NF;i++){fp[i*3+1]-=dt*1.6;fp[i*3]+=dt*.5;for(const a of[0,1,2]){const c=cam.position.getComponent(a);let d=fp[i*3+a]-c;d=((d+25)%50+50)%50-25;fp[i*3+a]=c+d}}fg.attributes.position.needsUpdate=true;
 sky.position.copy(cam.position);const fo=G.state==='menu'||G.state==='lift'?look:board.position;sun.target.position.copy(fo);v1.set(...r.sunDir).normalize().multiplyScalar(140);sun.position.copy(fo).add(v1);
 if(wind){const v=G.state==='ride'?Math.hypot(G.vx,G.vz):G.state==='lift'?3:0;wind.gain.setTargetAtTime(mute?0:Math.min(.16,v*.0052),AC.currentTime,.15);wf.frequency.setTargetAtTime(260+v*32,AC.currentTime,.15)}
 if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').classList.remove('on')}
 rd.render(scene,cam)}
function trk(o,s,x,z){const k=s?4:5;return o[k]??(o[k]=W.F.h(x,z)+.05)}
function hud(v){const r=W.r,F=W.F;$('spd').textContent=Math.round(v*3.6);$('alt').textContent=Math.round(r.top-r.L*r.S+(G.y+r.S*r.L))+' m';$('tm').textContent=fmt(G.t);$('lc').textContent=`${G.lan}/${W.lan.length}`;
 const p=G.inh>0?G.inh/4:G.exh>0?G.exh/6:0;$('ring').style.setProperty('--p',p);$('ring').dataset.m=G.inh>0?'i':G.exh>0?'o':'';$('rtx').textContent=G.inh>0?`吸 ${Math.min(4,Math.floor(G.inh)+1)}`:G.exh>0?`吐 ${Math.ceil(G.exh)}`:matchMedia('(pointer:coarse)').matches?'呼吸':'空白鍵';
 $('offp').classList.toggle('on',G.off>4&&!G.done);$('offp').textContent=G.x>F.cx(G.z)?'離開雪道 · 往右回去 →':'← 離開雪道 · 往左回去';$('visor').style.opacity=G.view===2&&!G.done?1:0;
 const c=$('rib'),g=c.getContext('2d');g.clearRect(0,0,120,460);const Y=z=>16+z/r.L*428,X=x=>60+x*.55;g.lineCap='round';for(const[lw,col]of[[11,'rgba(255,255,255,.9)'],[6,r.c]]){g.lineWidth=lw;g.strokeStyle=col;g.beginPath();for(let z=0;z<=r.L;z+=14)g.lineTo(X(-F.cx(z)),Y(z));g.stroke()}g.fillStyle='#17303c';g.beginPath();g.arc(X(-G.x),Y(clamp(G.z,0,r.L)),10,0,7);g.fill();g.fillStyle='#ff9fc6';g.beginPath();g.arc(X(-G.x),Y(clamp(G.z,0,r.L)),7,0,7);g.fill()}
let last=0;function loop(ms){const t=ms/1000,dt=Math.min(.05,t-last);last=t;if(!G.manual)frame(G.state==='pause'?0:dt,t);requestAnimationFrame(loop)}
G.W=()=>W;G.cam=cam;G.fall=fallDown;G.puff=puff;G.sim=n=>{for(let i=0;i<n;i++)step(1/90)};G.frame=frame;G.menu=menu;G.startLift=startLift;G.startRide=startRide;G.pick=pick;
(async()=>{await Promise.all([aw('back',{view:'back',pose:'idle'}),aw('crouch',{view:'back',pose:'crouch'}),aw('jump',{view:'back',pose:'stretch'}),aw('front',{state:'happy',pose:'idle'}),aw('f_in',{state:'in',pose:'idle',fill:1}),aw('f_out',{state:'out',pose:'crouch'}),aw('f_shock',{state:'shock',pose:'stretch'})]);pick(0);menu();size();addEventListener('resize',size);requestAnimationFrame(loop);G.ready=1})();
