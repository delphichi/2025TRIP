// ===== 海邊家族盃 v3（2026-12-03 心理引導五階段：挑戰→好奇→體驗→發現→記憶點；每球＝吸2吐2×2）=====
(async()=>{const FPS=30,BS=[9.7,17.7,29.7,37.7,45.7],MID=25.7,END=53.7,CARD=60.2,TOTAL=64.7,BL=8,H0=3,H1=4.2,H2=5.2,H3=6.7,H4=9.7;
const PH=u=>{const k=Math.min(3,Math.floor(u/2));return{k,pin:k%2===0,pu:u-k*2}};
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ez=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,bk=u=>{u=cl(u);const c=1.9;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2)},V=(x,y,z)=>new T.Vector3(x,y,z),mixV=(a,b,u)=>a.clone().lerp(b,u);
S.fog=null;
const umb=new T.Group;S.add(umb);for(const s of[-1,1])for(let i=0;i<5;i++){const z=-7+i*3.4,x=s*8.2;cyl(.05,.05,2.2,M('#fff'),x,1.1,z,{p:umb});add(new T.ConeGeometry(1.35,.7,10),M(['#ff8f7a','#ffd15c','#4fc0b5','#b7a1ee','#ff9fc0'][(i+(s>0?2:0))%5],{flatShading:true}),x,2.3,z,{p:umb});box(.9,.18,1.7,M('#fff6e2'),x+.9*s,.25,z,{p:umb})}
// ---- 角色貼圖
const BD=band('#ffd15c','#ff7f6a'),AP=window.AW7_POSES,armP=a=>({...AP.idle,a0:[36,20,4,4,20,a],curl:[230,200,170,170,200,20],len:[1,1,1,1,1,1.35]});
const tipOf=(P,i)=>{const L=[[-150,-1,2],[-92,-1,1],[-32,-1,0],[32,1,0],[92,1,1],[150,1,2]][i],n=36,len=(250+(2-L[2])*16)*.8*P.len[i],ds=len/n;let x=L[0],y=150;for(let q=0;q<n;q++){const s=q/n,a=L[1]*(P.a0[i]+P.curl[i]*Math.pow(s,2.3))*Math.PI/180;x+=Math.sin(a)*ds;y+=Math.cos(a)*ds}return[x,y]};
const TX={},NA=10,J=[];for(let q=0;q<=NA;q++){const P=armP(62+62*q/NA),ti=tipOf(P,5);for(const st of['in','out','shock','happy'])J.push(svgT(A({state:st,pose:P,fill:q/NA})+BD).then(t=>TX['a'+st+q]={t,ti}))}
for(let q=0;q<=6;q++)for(const st of['in','out','happy'])J.push(svgT(Fm({who:'scallop',state:st,fill:q/6})).then(t=>TX['s'+st+q]={t}));
for(const w of['calmar','aire'])for(const[n,o]of[['b',{back:true,state:'ready'}],['h',{state:'happy'}],['o',{state:'out'}]])J.push(svgT(Fm({who:w,...o}),'-547 -560 1094 1140').then(t=>TX[w+n]={t}));J.push(svgT(A({state:'happy',pose:'wave'})+BD).then(t=>TX.wave={t}));await Promise.all(J);
const spr=(h,sq)=>{const s=sq?1.14:1,m=new T.Mesh(new T.PlaneGeometry(h*.96*s,h*s),new T.MeshBasicMaterial({map:TX.wave.t,transparent:true,alphaTest:.08,toneMapped:false,fog:false}));m.userData={h,c:h*(sq?.35:.28)};S.add(m);m.userData.b=add(new T.PlaneGeometry(h*.8,h*.4),new T.MeshBasicMaterial({map:bl,transparent:true,depthWrite:false}),0,.025,0,{c:false,r:[-1.571,0,0]});return m};
const oc=spr(2.0),sc=spr(1.25),ca=spr(1.9,1),ai=spr(1.9,1);const set=(m,key)=>{const t=TX[key].t;if(m.material.map!==t){m.material.map=t;m.material.needsUpdate=true}};
const put=(m,x,y,z,rz=0)=>{m.position.set(x,y+m.userData.c,z);m.quaternion.copy(cam.quaternion);m.rotateZ(rz);m.userData.b.position.set(x,.025,z)};
const padA=paddle(0,0,0,.55,0,'#ff7f6a'),padS=paddle(0,0,0,.42,0,'#ff7f6a'),padC=paddle(0,0,0,.58,0,'#5aa6e8'),padI=paddle(0,0,0,.58,0,'#5aa6e8');
const bl2=ball(0,0,0,.15);const trM=new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.5}),trG=new T.Mesh(new T.BufferGeometry,trM);trG.frustumCulled=false;S.add(trG);
const tears=[-1,1].map(()=>{const m=add(new T.SphereGeometry(.035,14,10),M('#8fdcff',{roughness:.05,transparent:true,opacity:.95}),0,0,0,{c:false});m.scale.y=1.5;return m});
const ringM=add(new T.RingGeometry(.16,.21,40),new T.MeshBasicMaterial({color:'#fff',transparent:true,side:T.DoubleSide}),0,.03,0,{r:[-1.571,0,0],c:false});
const conf=Array.from({length:90},(_,n)=>{const m=add(new T.PlaneGeometry(.09,.13),new T.MeshStandardMaterial({color:['#ff6f61','#ffd15c','#3fb8af','#9a7fe0','#ffffff'][n%5],side:T.DoubleSide}),0,0,0,{c:false});return m});
// ---- 場邊神秘獎盃（伏筆）：台座＋蓋布，結局揭開
const PED=V(-3.55,0,1.6),ped=new T.Group;S.add(ped);ped.position.copy(PED);cyl(.42,.48,.9,M('#fff6e2'),0,.45,0,{p:ped});cyl(.5,.5,.08,M('#ffd15c'),0,.92,0,{p:ped});
const cloth=(()=>{const P=[[.001,.6],[.14,.585],[.26,.53],[.34,.42],[.37,.25],[.39,0],[.43,-.25],[.5,-.45],[.55,-.52]].map(a=>new T.Vector2(a[0],a[1])),g=new T.LatheGeometry(P,64),pa=g.attributes.position;for(let n=0;n<pa.count;n++){const x=pa.getX(n),y=pa.getY(n),z=pa.getZ(n),r=Math.hypot(x,z);if(r<.01)continue;const th=Math.atan2(z,x),k=cl((.45-y)/.95),f=1+(.09*Math.sin(9*th)+.04*Math.sin(17*th+1.3))*k*k;pa.setXYZ(n,x*f,y-.03*k*k*(1+Math.sin(9*th)),z*f)}g.computeVertexNormals();return add(g,M('#c73b35',{roughness:.9,side:T.DoubleSide}),0,0,0,{c:false})})();const knot=add(new T.SphereGeometry(.07,12,10),M('#ffd15c'),0,0,0,{c:false});
const cup=new T.Group;S.add(cup);{const P=[[.02,0],[.3,.02],[.3,.1],[.1,.18],[.1,.4],[.36,.62],[.44,1.0]].map(a=>new T.Vector2(a[0]*.5,a[1]*.5));add(new T.LatheGeometry(P,40),M('#ffd24a',{metalness:.35,roughness:.25,side:T.DoubleSide,emissive:'#ffb300',emissiveIntensity:.18}),0,0,0,{p:cup});for(const s of[-1,1])add(new T.TorusGeometry(.11,.025,10,30),M('#ffd24a',{metalness:.35,roughness:.25}),s*.25,.37,0,{p:cup})}
// ---- 球路：吸＝球過來，吐＝球送過去
const HA=V(-.78,.8,-2.3),HS=V(1.72,.62,-2.35),OC=V(-.95,.85,2.75),OI=V(1.55,.85,2.75),seg=[];const go=(t0,t1,a,b,h)=>seg.push({t0,t1,a,b,h});
// v3：一球 8 秒＝吸2（球過來）吐2（送回去）吸2（再過來）吐2（結果）
const come=(t,from,hit)=>{const bx=mix(from.x,hit.x,.8),b=V(bx,.15,-1.55);go(t+.05,t+1.45,from,b,1.2);go(t+1.45,t+2,b,hit,.15)};
const EV=[],ev=(t,k,v=0)=>EV.push([+t.toFixed(3),k,v]);
const send=(t,hit,to,h=1.1)=>{const b=V(to.x*.9,.15,1.5);go(t,t+1.4,hit,b,h);go(t+1.4,t+2,b,to,.2);ev(t,'hit',1);ev(t+1.4,'bounce')};
BS.forEach((t,n)=>{for(const o of[0,4]){ev(t+o,'in',n);ev(t+o+2,'out',n);ev(t+o+.05,'hit',0);ev(t+o+1.45,'bounce')}});
const R1=(t,hit,from)=>{come(t,from,hit);send(t+2,hit,from);come(t+4,from,hit)};
R1(9.7,HA,OC);{const t=15.7,n0=V(-.5,.55,-.06),g=V(-.45,.15,-.5);go(t,t+.42,HA,n0,.05);go(t+.42,t+1,n0,g,.02);go(t+1,t+2,g,V(-1.1,.15,-1.2),0);ev(t,'slam');ev(t+.42,'net')}
R1(17.7,HA,OC);{const t=23.7,b=V(.2,.15,1.35),c=V(.5,.15,2.5);go(t,t+1.3,HA,b,1.1);go(t+1.3,t+1.75,b,c,.4);go(t+1.75,t+2,c,V(.75,.15,3.4),.15);ev(t,'hit',1);ev(t+1.3,'bounce');ev(t+1.75,'bounce');ev(t+1.75,'point',1)}
go(25.8,26.45,OI,V(1.9,.15,-2.9),.5);go(26.45,27.7,V(1.9,.15,-2.9),V(2.5,.15,-6),.6);go(27.7,29.7,V(2.5,.15,-6),V(2.6,.15,-6.4),0);ev(25.8,'hit',0);ev(26.45,'bounce');ev(26.6,'point',0);ev(28.4,'tap');
R1(29.7,HS,OI);send(35.7,HS,OC);
R1(37.7,HA,OC);{const t=43.7,n0=V(-.35,.98,0),b=V(-.3,.15,.55);go(t,t+.8,HA,n0,.6);go(t+.8,t+1.3,n0,V(-.34,1.06,.04),.12);go(t+1.3,t+1.6,V(-.34,1.06,.04),b,.02);go(t+1.6,t+1.85,b,V(-.25,.15,1.0),.2);go(t+1.85,t+2,V(-.25,.15,1.0),V(-.2,.15,1.4),.05);ev(t,'hit',1);ev(t+.8,'tape');ev(t+1.6,'bounce');ev(t+1.65,'point',1)}
R1(45.7,HS,OI);{const t=51.7,b=V(3.24,.15,3.6);go(t,t+1.35,HS,b,1.4);go(t+1.35,t+1.7,b,V(3.6,.15,4.6),.3);go(t+1.7,t+2,V(3.6,.15,4.6),V(3.75,.15,5.1),.1);ev(t,'hit',1);ev(t+1.35,'bounce');ev(t+1.5,'end')}
[[3,'sys'],[4.5,'pick'],[4.9,'pick'],[H2+.1,'beat'],[END+.9,'shake'],[END+2.1,'beat'],[END+4.1,'reveal'],[END+4.4,'fan'],[.3,'sad']].forEach(([t,q])=>ev(t,q));EV.sort((a,b)=>a[0]-b[0]);window.EV=EV;
const ballAt=t=>{for(const s of seg)if(t>=s.t0&&t<s.t1){const u=(t-s.t0)/(s.t1-s.t0),p=mixV(s.a,s.b,u);p.y+=4*s.h*u*(1-u);return p}return null};
const MSG=['第 1／5 球 · 開球','第 2／5 球 · 輕輕推','第 3／5 球 · 換小扇貝','第 4／5 球 · 網前對決','第 5／5 球 · 最後一球'],ACT=[['手往後拉','手往前推'],['手往後拉','慢慢推過網'],['手往後拉','一來一回'],['手往後拉','越慢越準'],['手往後拉','推完這一下']];
window.TL={FPS,TOTAL,BS,MID,END,CARD,MSG,ACT,BL,H:[H0,H1,H2,H3,H4]};
UI.innerHTML='<svg id="sv" width="1080" height="1920" style="position:absolute;inset:0"></svg>';const SVG=document.getElementById('sv');
const sc2=t=>t<16.2?[8,8]:t<25.45?[8,9]:t<26.6?[9,9]:t<45.35?[9,10]:t<53.2?[10,10]:[10,11];
const stroke=(s,x,y,z,c='#fff',o=1,w=.16)=>`<text x="${x}" y="${y}" font-family='${F}' font-size="${z}" font-weight="900" text-anchor="middle" fill="${c}" stroke="rgba(13,40,50,.82)" stroke-width="${z*w}" paint-order="stroke" stroke-linejoin="round" opacity="${o}">${s}</text>`;
window.setFrame=i=>{const t=i/FPS;let b=-1,u=0;BS.forEach((q,n)=>{if(t>=q&&t<q+BL){b=n;u=t-q}});const ph=PH(u),half=u<4,e2=u-4,inn=b>=0&&ph.pin,out=b>=0&&!ph.pin,pu=ph.pu,fl=inn?ez(pu/2):out?1-ez(pu/2):.35,mid=t>=MID&&t<MID+4,end=t>=END,v=t-END,hook=t<H0,brk=t>=H0&&t<H1,equip=t>=H1&&t<H2,heart=t>=H2&&t<H3,bird=t>=H3&&t<H4,peek=b===1&&ph.k===1;
 let cp,ct,fv=50;const L=(a,c2,q)=>[mixV(a[0],c2[0],q),mixV(a[1],c2[1],q)];const BROAD=[V(0,6.1,11.6),V(0,.35,-1.3)];
 if(hook){cp=V(.15-.1*t,1.5,.35-.15*t);ct=V(.75,.75,-4);fv=56}
 else if(brk){cp=V(0,9,15);ct=V(0,0,-3)}
 else if(equip||heart){cp=V(0,2.1,7.2);ct=V(0,.75,-3)}
 else if(peek){const q=ez(pu/2);cp=V(-1.5+.2*q,2.0,6.0-.4*q);ct=V(-3.55,1.15,1.6);fv=44}
 else if(bird){const q=ez((t-H3-.2)/2.6);[cp,ct]=L([V(-5.5,23,15.5),V(0,0,1.6)],BROAD,q);fv=mix(54,50,q)}
 else if(b===0){if(half){[cp,ct]=BROAD;cp=cp.clone().add(V(0,0,-.5*u/4))}else{cp=V(.2,2.5,4.4-.15*e2);ct=V(-.25,.8,-2.5)}}
 else if(b===1){if(half){cp=V(-4.6,4.2,6.2);ct=V(-.2,.5,-1.2);fv=52}else{cp=V(.4,11.2-.15*e2,5.2);ct=V(-.1,0,-.5);fv=46}}
 else if(mid){const w=t-MID;if(w<1.2){cp=V(.6,3,6.8);ct=V(.7,.6,-3)}else if(w<2.4){const q=(w-1.2)/1.2;cp=V(1.3,1.0,-.15-.35*q);ct=V(1.5,.62,-3);fv=46}else{cp=V(.4,2.5,2.1);ct=V(.38,.45,-2.8);fv=50}}
 else if(b===2){const q=ez(u/8);cp=V(5.9-.4*q,3.0,1.6);ct=V(.62,.5,-1.95);fv=62}
 else if(b===3){if(half){cp=V(3.4,3.4,7.0);ct=V(-.2,.6,-1.4)}else{const q=ez((e2-2)/.8);[cp,ct]=L([V(.9,2.5,4.0),V(-.35,.9,-1.6)],[V(.5,1.7,2.5),V(-.4,.95,-.4)],q);fv=50}}
 else if(b===4){if(half){cp=V(.3,2.4,4.2);ct=V(.6,.8,-2.6)}else{const q=ez((e2-2.3)/1.5);[cp,ct]=L([V(.3,2.4,4.2),V(.6,.8,-2.6)],[V(4.4,2.6,8.6),V(2.7,.3,2.2)],q)}}
 else{const q=ez((v-4)/.8);[cp,ct]=L([V(.1,2.2,9.9),V(.1,1.15,-2)],[V(-1.9,1.9,6.4),V(-2.9,1.15,1.4)],q);fv=mix(50,48,q)}
 umb.visible=b!==2;cam.position.copy(cp);cam.fov=fv;cam.lookAt(ct);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 // ---- 角色
 const bp=ballAt(t);let ax=-1.35,az=-2.75,ay=.1,sx=1.3,sz=-2.65,sy=.12,ar=0,sr=0;let as=inn?'in':out?'out':'happy',ss=as,armq=.35;
 const hitA=b===0||b===1||b===3,hitS=b===2||b===4;
 if(b>=0){armq=inn?ez(pu/2):1-ez(pu/(b===0&&ph.k===3?.5:1.6));if(!hitA)armq=.3+.2*Math.sin(t*2);ay+=Math.abs(Math.sin(t*3.1))*.03}
 if(b===0&&u>6.4)as='shock';if(b===4&&u>7.5){as='shock';ss='in'}if(b===3&&u>6.6&&u<7.3)as='in';
 if(hook){sx=1.0;sz=-4.2;ax=-.12;az=-5.4;as='shock';ss='in';ay=.15;sy=.2+Math.abs(Math.sin(t*9))*.02}
 if(mid){const w=t-MID;as=w<2.4?'shock':'out';ss='in';if(w>.5&&w<1.2)sr=.25*Math.sin((w-.5)*9);if(w>2.4){const q=ez((w-2.4)/.4);ax=mix(-1.35,-.55,q);ay=.1-.12*q;armq=.2+.6*ez((w-2.5)/.4)*(1-ez((w-2.9)/.3));ar=-.1*q;ss=w>3.1?'happy':'in'}}
 if(bird){as='happy';ss='happy';ax=-1.4;sx=1.4}
 const keyA='a'+(as)+Math.round(cl(armq)*NA);
 if(equip||heart){ax=-.45;ay=.45;az=.1;sx=.85;sy=.45;sz=.45;set(oc,equip?'wave':'ahappy3')}else set(oc,end?'wave':keyA);
 set(sc,'s'+ss+Math.round(fl*6));
 let cx=-1.5,czz=3.1,ix=1.5,izz=3.1,cy=.1,iy=.1,cr=0,ir=0;
 if(!end){set(ca,'calmarb');set(ai,'aireb');const hit2=q=>[0,4].some(o=>t>=q+o-.05&&t<q+o+.45),hc=BS.some((q,n)=>hit2(q)&&(n===0||n===1||n===3)),hi=BS.some((q,n)=>hit2(q)&&(n===2||n===4))||(t>MID&&t<MID+.5);if(hc){cr=-.14;cy=.16}if(hi){ir=-.14;iy=.16}cx+=bp&&bp.z>0&&b>=0?cl((bp.x-cx)*.12,-.3,.3):0}
 else{set(ca,v<.8?'calmaro':'calmarh');set(ai,v<.8?'aireo':'aireh');const q=ez(v/1.1);ax=-1.5;az=1.2;ay=.1;sx=mix(-1.3,-.42,q);sz=mix(1.6,2.3,q);sy=.15+Math.abs(Math.sin(v*8))*.22*(1-q);cx=mix(1.2,.62,q);czz=1.9;ix=1.7;izz=1.1;ss='happy';if(v>1.2&&v<2){const s=Math.sin((v-1.2)*14)*.05;sy+=s;cy+=s;cr=.08;sr=-.08}set(sc,v<.5?'sin3':'shappy4');if(v>2.2){sy+=Math.abs(Math.sin((v-2.2)*6))*.18;iy+=Math.abs(Math.sin(v*5))*.08}}
 const vis=!brk;for(const m of[oc,sc])m.visible=m.userData.b.visible=vis;for(const m of[ca,ai])m.visible=m.userData.b.visible=vis&&!hook&&!equip&&!heart;
 put(oc,ax,ay,az,ar);put(sc,sx,sy,sz,sr);put(ca,cx,cy,czz,cr);put(ai,ix,iy,izz,ir);
 // ---- 球拍握在觸手
 const R2=V(1,0,0).applyQuaternion(cam.quaternion),U2=V(0,1,0).applyQuaternion(cam.quaternion),F2=V(0,0,1).applyQuaternion(cam.quaternion);
 const hold=(p,m,ox,oy,rz,h)=>{p.position.copy(m.position).addScaledVector(R2,ox).addScaledVector(U2,oy).addScaledVector(F2,.12);p.quaternion.copy(cam.quaternion);p.rotateZ(rz)};
 const showP=vis&&!equip&&!heart&&!end;padA.visible=showP;padS.visible=showP;padC.visible=padI.visible=showP&&!hook;
 if(showP){const ti=TX[keyA].ti,h=oc.userData.h;hold(padA,oc,ti[0]/1000*h,(80-ti[1])/1000*h,mix(-.75,.1,cl(armq)));const sw=hitS?(inn?ez(pu/2):1-ez(pu/1.6)):.35;hold(padS,sc,.5,-.08+.1*sw,mix(-.9,.1,sw));hold(padC,ca,.62,-.42,-.5+cr*4);hold(padI,ai,.62,-.42,-.5+ir*4)}
 if(equip){padS.visible=padA.visible=true;padA.position.set(-1.25,.5,.6);padA.quaternion.copy(cam.quaternion);padA.rotateZ(.25);padS.position.set(1.45,.5,.6);padS.quaternion.copy(cam.quaternion);padS.rotateZ(-.25);const pop=1+.18*Math.sin(cl((t-5.45)/.3)*3.14);padA.scale.setScalar(.62*pop);padS.scale.setScalar(.45*pop)}else{padA.scale.setScalar(.55);padS.scale.setScalar(.42)}
 // ---- 球、軌跡、落點
 let pb=bp;if(hook)pb=V(-.35+t*.1,.15,-2.6+t*.12);bl2.visible=!!pb&&!brk&&!equip&&!heart&&!bird&&!end;if(pb){bl2.position.copy(pb);bl2.rotation.x=t*4}
 {const P=[];if(b>=0)for(let q=0;q<14;q++){const p=ballAt(t-q*.05);if(p)P.push(p)}trG.visible=P.length>3&&P[0].distanceTo(P[P.length-1])>.25;if(trG.visible){trG.geometry.dispose();trG.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(P),24,.03,6)}}
 ringM.visible=false;for(const q of EV)if(q[1]==='bounce'&&t>=q[0]&&t<q[0]+.6){const p=ballAt(q[0]+.001);if(p){ringM.visible=true;ringM.position.set(p.x,.03,p.z);ringM.scale.setScalar(1+(t-q[0])*3);ringM.material.opacity=1-(t-q[0])/.6}}
 const cry=hook||(mid&&t>MID+1.2&&t<MID+3.1);tears.forEach((m,n)=>{m.visible=cry;if(cry){const q=((t*.7+n*.5)%1);m.position.copy(sc.position).addScaledVector(R2,(n?1:-1)*.14*sc.userData.h/1.25).addScaledVector(U2,.0-q*.34).addScaledVector(F2,.1);m.scale.set(1,1.5,1).multiplyScalar(.6+.6*Math.sin(q*3.14))}});
 conf.forEach((m,n)=>{const st=END+4.4,q=t-st-(n%9)*.05;m.visible=end&&q>0;if(m.visible){m.position.set(((n*.618)%1-.5)*5,5.2-q*(1.1+(n%5)*.14)+Math.sin(q*3+n)*.15,.4+((n*.37)%1)*2.4);m.rotation.set(q*3+n,q*2,n)}});
 {const r=end?ez((v-4)/.7):0;cup.visible=true;cup.position.set(PED.x,.96+(v>4.6?Math.abs(Math.sin((v-4.6)*5))*.12:0),PED.z);cup.rotation.y=v>4?t*1.4:0;cloth.visible=knot.visible=r<.99;cloth.position.set(PED.x+.6*r,1.44+1.6*r,PED.z+.3*r);cloth.rotation.set(.3*r,0,-.7*r);cloth.scale.set(1-.3*r,1-.45*r,1-.3*r);knot.position.set(cloth.position.x-.35*r,cloth.position.y+.6*(1-.45*r),cloth.position.z)}
 rd.render(S,cam);
 // ---- 介面
 const hb=(x,y,sz,bt)=>`<g transform="translate(${x},${y}) scale(${sz*(1+.12*Math.pow(Math.max(0,Math.sin(bt)),8))})"><path d="M0,30 C-60,-10 -70,-60 -35,-75 C-15,-83 0,-70 0,-55 C0,-70 15,-83 35,-75 C70,-60 60,-10 0,30Z" fill="#ff5a6e" stroke="#fff" stroke-width="6"/></g>`;
 let h='';const[s1,s2]=sc2(t);if(b>=0||mid)h+=score(s1,s2);if(hook)h+=score(9,10)+bar('對手賽點 · 先到 11','#c73b35')+stroke('小孩輸了就哭？',540,1210,96)+`<g transform="translate(540,1420) scale(${bk((t-1.2)/.35)}) translate(-540,-1420)">`+stroke('賭你撐不完',540,1390,116,'#ffd15c')+stroke('5 球比賽',540,1530,116,'#ffd15c')+'</g>';
 if(brk){const q=t-3,ln=(d,c,dl)=>`<path d="${d}" stroke="${c}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1-ez((q-dl)/.35)}"/>`;const G2='rgba(255,255,255,.75)',C='#ffb02e',fin=bk((q-.75)/.3);h+=`<rect width="1080" height="1920" fill="rgba(8,64,78,.78)"/>`+tx('海邊家族盃',540,210,104)+tx('親子雙打 · 淘汰賽 · 先到 11 分',540,296,46,'#ffe3a8',700)+`<g fill="none" stroke-width="12" stroke-linejoin="round" stroke-linecap="round">${ln('M780,740V850H540',G2,.15)}${ln('M300,740V850H540V960',C,.2)}${ln('M780,1390V1280H540',G2,.35)}${ln('M300,1390V1280H540V1170',C,.4)}</g>`+team(70,560,460,'aw','scallop','章魚隊',q>.35)+team(550,560,460,'fish','fish2','小魚隊',0,q>.35)+team(70,1400,460,'calmar','aire','魷魚隊',q>.55)+team(550,1400,460,'sereno','fish2','墨魚隊',0,q>.55)+(q>.3?tx('11 : 7',300,530,50,'#ffe3a8'):'')+(q>.5?tx('11 : 9',300,1640,50,'#ffe3a8'):'')+(fin>0?`<g transform="translate(540,1065) scale(${fin}) translate(-540,-1065)"><rect x="290" y="960" width="500" height="210" rx="50" fill="#ffb02e" stroke="#fff" stroke-width="8"/>${tx('決賽',540,1060,84,'#4a2a00')}${tx('章魚隊 vs 魷魚隊',540,1132,46,'#4a2a00')}</g>`:'')}
 if(equip){const q=t-H1,opt=[['頭帶',['#ff8fae','#ffd15c','#4fc0b5'],.3],['球拍',['#5aa6e8','#9a7fe0','#ff7f6a'],.7]];h+=bar('選裝備','rgba(13,52,66,.92)',110);opt.forEach(([n,cs,tt],j)=>{const y=1290+j*240,tg=j?2:1,cur=q<tt?Math.min(tg,Math.floor(cl(q/tt)*(tg+1))):tg,done=q>=tt;h+=`<rect x="60" y="${y}" width="960" height="205" rx="44" fill="rgba(255,250,240,.94)"/>`+tx(n,160,y+120,54,INK);cs.forEach((c,m)=>{const x=390+m*230,on=m===cur;h+=`<rect x="${x-95}" y="${y+18}" width="190" height="170" rx="34" fill="${on?'#fff3cf':'#eef4f3'}" stroke="${on?'#ffb02e':'#cfdcdb'}" stroke-width="${on?10:4}"/>`+(j===0?`<g transform="translate(${x},${y+150}) scale(.32)">${band(c,'#fff')}</g>`:`<g transform="translate(${x},${y+100})"><rect x="-40" y="-64" width="80" height="94" rx="20" fill="${c}" stroke="#3b2466" stroke-width="6"/><rect x="-9" y="30" width="18" height="42" rx="7" fill="#3b2f3a"/></g>`)+(on&&done?`<circle cx="${x+82}" cy="${y+30}" r="32" fill="#17a07e" stroke="#fff" stroke-width="6"/><path d="M${x+66},${y+30}l12,13l22,-25" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`:'')})})}
 if(heart){const w=t-H2;h+=`<rect x="70" y="1180" width="940" height="560" rx="60" fill="rgba(255,250,240,.95)" opacity="${ez(w/.25)}"/>`+hb(540,1400,1.6,w*Math.PI*2*1.4)+tx('先摸一下心跳',540,1560,84,INK)+tx('記住它跳多快',540,1660,50,'#c73b35',800)}
 if(bird){const o=1-ez((t-H4+.5)/.4);h+=bar('決賽 · 貝殼中央球場','rgba(13,52,66,.92)',110)+`<g opacity="${o*ez((t-H3-.1)/.3)}"><rect x="70" y="1400" width="940" height="330" rx="54" fill="rgba(255,250,240,.95)"/>${tx('吸 2　手往後拉',540,1490,62,'#c8641b')}${tx('吐 2　手慢慢推',540,1580,62,'#17827e')}${tx('一球＝吸吐兩次 · 不用會打球',540,1672,42,'#4a606b',700)}</g>`}
 if(b>=0){let s='';let col;if(u<1.6)s=MSG[b];if(b===0&&u>6.4){s='太用力，掛網了';col='#c73b35'}if(b===1&&u>7.45){s='過了！9 : 9';col='#17827e'}if(b===2&&u>6.3){s='小扇貝接到了！';col='#17827e'}if(b===3&&u>6.8&&u<7.4){s='停在網上…';col='#b7791f'}if(b===3&&u>=7.4){s='DINK！10 : 10';col='#17827e'}if(b===4&&u>7.3){s='出界一點點…10 : 11';col='#b7791f'}if(peek&&!s){s='場邊蓋著布的是什麼？';col='#8a4fd0'}if(s)h+=bar(s,col);
  let a=ACT[b][inn?0:1];if(b===0&&u>6.6)a='沒關係，吐完';h+=act2(inn?'吸 2':'吐 2',inn?'#ffd9a8':'#b8fff4',a)+ring(inn?Math.min(2,Math.floor(pu+.001)+1):Math.max(1,2-Math.floor(pu+.001)),inn?pu/2:1-pu/2,inn?'#ff9a4d':'#25b8b0');h+=tx(`第 ${b+1}／5 球 · 第 ${ph.k<2?1:2} 次`,1010,1844,40,'#fff',800,'end');h+=BS.map((_,n)=>`<circle cx="${110+n*58}" cy="1830" r="17" fill="${n<b||n===b&&u>7.6?'#ffd15c':'rgba(13,52,66,.45)'}" stroke="#fff" stroke-width="5"/>`).join('')}
 if(mid){const w=t-MID;h+=w<1.2?(w>.85?bar('失分 9 : 10','#c73b35'):''):w<2.4?bar('眼眶紅了…','rgba(13,52,66,.92)'):bar('沒關係，再一球','#17827e')}
 if(end&&t<CARD+.6){h+=score(10,11)+bar(v<2?'走過去，握手':v<4?'再摸一下心跳 ♥':'揭開布：最有風度獎','#17827e');if(v>=2&&v<4)h+=hb(540,1330,1.1,(v-2)*Math.PI*2*1.1)+stroke('有不一樣嗎？',540,1560,84,'#fff',ez((v-2.2)/.3));if(v>4.7)h+=stroke('輸了，也能走過去',540,1480,72,'#fff',ez((v-4.7)/.3))+stroke('再來一局？',540,1590,56,'#ffe3a8',ez((v-5.1)/.3))}
 const kd=ez((t-CARD)/.5);if(kd>0){const jp=n=>-Math.abs(Math.sin((t-CARD)*4.2+n*.7))*46,w=t-CARD,up=.5+.5*Math.sin(w*4.2),P=window.aw7Tween('idle','stretch',up),pk=(x,y,c,r)=>`<g transform="translate(${x},${y}) rotate(${r})"><rect x="-38" y="-92" width="76" height="92" rx="20" fill="${c}" stroke="#3b2466" stroke-width="6"/><rect x="-9" y="0" width="18" height="44" rx="7" fill="#3b2f3a"/></g>`,fam=(who,x,y,sz,n)=>window.aw7family({who,x:0,y:0,s:1,f:i,fill:up,lively:1,state:'happy'}).replace(/^/,`<g transform="translate(${x},${y+jp(n)}) scale(${sz})">`)+'</g>';
 h+=`<g opacity="${kd}"><rect width="1080" height="1920" fill="rgba(10,64,78,.97)"/><image href="../品牌/logo-simple-color-whitevisor.svg" x="430" y="110" width="220" height="220"/><g transform="translate(540,500) scale(${bk((w-.3)/.4)}) translate(-540,-500)">${tx('大家一起來運動！',540,520,112,'#ffd15c')}</g><g opacity="${ez((w-.7)/.4)}">${tx('給自己一分鐘，好好呼吸。',540,625,56,'#cfeeff',800)}</g><ellipse cx="540" cy="1250" rx="470" ry="60" fill="rgba(0,0,0,.22)"/>${fam('calmar',200,1040,.36,1)}${fam('aire',880,1040,.36,2)}${fam('sereno',330,1130,.34,3)}${fam('scallop',745,1160,.36,4)}${A({state:'happy',pose:P,fill:up,f:i,x:540,y:990+jp(0),s:.56}).replace(/<\/g>\s*$/,'')+'</g>'}<g transform="translate(540,${990+jp(0)-20*up}) scale(.56)">${BD}</g>${pk(745,930+jp(0),'#ff7f6a',22+14*Math.sin(w*4.2))}${pk(105,960+jp(1),'#5aa6e8',-18)}${pk(985,960+jp(2),'#5aa6e8',18)}<g opacity="${ez((w-1)/.4)}">${tx('下次一起做甚麼運動？',540,1440,66)}${tx('留言告訴我',540,1525,50,'#ffe3a8',700)}</g>${tx('訂閱 FeelFul',540,1690,58,'#ffd15c')}${tx('深呼吸，用遊戲學習',540,1765,40,'#cfeeff',700)}</g>`}
 let fd=0;[H0,H1,H2,H3,H4,MID,MID+4,END,19.7,21.7].forEach(c=>fd=Math.max(fd,(c>19&&c<22?.35:.8)-Math.abs(t-c)/.2));if(fd>0)h+=`<rect width="1080" height="1920" fill="#fff" opacity="${fd}"/>`;
 SVG.innerHTML=h};
window.READY=1})();
