// ===== 海邊家族盃 影片（照親子片骨架）=====
(async()=>{const FPS=30,BS=[9,19,33,43,53],MID=29,END=63,CARD=67,TOTAL=71.5;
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
const cup=new T.Group;S.add(cup);{const P=[[.02,0],[.3,.02],[.3,.1],[.1,.18],[.1,.4],[.36,.62],[.44,1.0]].map(a=>new T.Vector2(a[0]*.5,a[1]*.5));add(new T.LatheGeometry(P,40),M('#ffd24a',{metalness:.35,roughness:.25,side:T.DoubleSide,emissive:'#ffb300',emissiveIntensity:.18}),0,0,0,{p:cup});for(const s of[-1,1])add(new T.TorusGeometry(.11,.025,10,30),M('#ffd24a',{metalness:.35,roughness:.25}),s*.25,.37,0,{p:cup})}
// ---- 球路：吸＝球過來，吐＝球送過去
const HA=V(-.78,.8,-2.3),HS=V(1.72,.62,-2.35),OC=V(-.95,.85,2.75),OI=V(1.55,.85,2.75),seg=[];const go=(t0,t1,a,b,h)=>seg.push({t0,t1,a,b,h});
const come=(t,from,hit)=>{const bx=mix(from.x,hit.x,.8),b=V(bx,.15,-1.55);go(t+.1,t+2.9,from,b,1.35);go(t+2.9,t+4,b,hit,.18)};
const EV=[],ev=(t,k,v=0)=>EV.push([+t.toFixed(3),k,v]);
const send=(t,hit,to,h=1.25)=>{const b=V(to.x*.9,.15,1.5);go(t+4,t+8.3,hit,b,h);go(t+8.3,t+10,b,to,.25);ev(t+4,'hit',1);ev(t+8.3,'bounce')};
BS.forEach((t,n)=>{ev(t,'in',n);ev(t+4,'out',n);ev(t+.1,'hit',0);ev(t+2.9,'bounce')});
come(9,OC,HA);{const n0=V(-.5,.55,-.06),g=V(-.45,.15,-.5);go(13,13.42,HA,n0,.05);go(13.42,14,n0,g,.02);go(14,19,g,V(-1.1,.15,-1.2),0);ev(13,'slam');ev(13.42,'net')}
come(19,OC,HA);{const b=V(.2,.15,1.35),c=V(.5,.15,2.5);go(23,27.2,HA,b,1.25);go(27.2,28.3,b,c,.5);go(28.3,29,c,V(.75,.15,3.4),.2);ev(23,'hit',1);ev(27.2,'bounce');ev(28.3,'bounce');ev(28.3,'point',1)}
go(29.1,29.75,OI,V(1.9,.15,-2.9),.5);go(29.75,31,V(1.9,.15,-2.9),V(2.5,.15,-6),.6);go(31,33,V(2.5,.15,-6),V(2.6,.15,-6.4),0);ev(29.1,'hit',0);ev(29.75,'bounce');ev(29.9,'point',0);ev(31.7,'tap');
come(33,OI,HS);send(33,HS,OC);come(43,OC,HA);{const n0=V(-.35,.98,0),b=V(-.3,.15,.55);go(47,49.4,HA,n0,.75);go(49.4,50.3,n0,V(-.34,1.06,.04),.12);go(50.3,51.1,V(-.34,1.06,.04),b,.02);go(51.1,52,b,V(-.25,.15,1.0),.2);go(52,53,V(-.25,.15,1.0),V(-.2,.15,1.4),.05);ev(47,'hit',1);ev(49.4,'tape');ev(51.1,'bounce');ev(51.3,'point',1)}
come(53,OI,HS);{const b=V(3.24,.15,3.6);go(57,61.2,HS,b,1.6);go(61.2,62,b,V(3.6,.15,4.6),.35);go(62,63,V(3.6,.15,4.6),V(3.75,.15,5.1),.1);ev(57,'hit',1);ev(61.2,'bounce');ev(61.4,'end')}
[[3,'sys'],[4.9,'pick'],[5.45,'pick'],[END+1.3,'shake'],[END+2.1,'fan'],[.3,'sad']].forEach(([t,q])=>ev(t,q));EV.sort((a,b)=>a[0]-b[0]);window.EV=EV;
const ballAt=t=>{for(const s of seg)if(t>=s.t0&&t<s.t1){const u=(t-s.t0)/(s.t1-s.t0),p=mixV(s.a,s.b,u);p.y+=4*s.h*u*(1-u);return p}return null};
const MSG=['第 1 口 · 開球','第 2 口 · 輕輕推','第 3 口 · 換小扇貝','第 4 口 · 網前對決','第 5 口 · 最後一球'],ACT=[['手往後拉，像拉拍子','手往前推'],['手往後拉','慢慢推，球輕輕過網'],['手往後拉','慢慢推，一來一回'],['手往後拉','越慢，球越準'],['手往後拉','把這口氣吐完']];
window.TL={FPS,TOTAL,BS,MID,END,CARD,MSG,ACT};
UI.innerHTML='<svg id="sv" width="1080" height="1920" style="position:absolute;inset:0"></svg>';const SVG=document.getElementById('sv');
const sc2=t=>t<13.5?[8,8]:t<28.4?[8,9]:t<29.85?[9,9]:t<51.4?[9,10]:t<61.5?[10,10]:[10,11];
const stroke=(s,x,y,z,c='#fff',o=1,w=.16)=>`<text x="${x}" y="${y}" font-family='${F}' font-size="${z}" font-weight="900" text-anchor="middle" fill="${c}" stroke="rgba(13,40,50,.82)" stroke-width="${z*w}" paint-order="stroke" stroke-linejoin="round" opacity="${o}">${s}</text>`;
window.setFrame=i=>{const t=i/FPS;let b=-1,u=0;BS.forEach((q,n)=>{if(t>=q&&t<q+10){b=n;u=t-q}});const inn=b>=0&&u<4,out=b>=0&&u>=4,e=u-4,fl=inn?ez(u/4):out?1-ez(e/6):.35,mid=t>=MID&&t<33,end=t>=END,v=t-END,hook=t<3,equip=t>=4.5&&t<6,brk=t>=3&&t<4.5,bird=t>=6&&t<9;
 let cp,ct,fv=50;const L=(a,c2,q)=>[mixV(a[0],c2[0],q),mixV(a[1],c2[1],q)];const BROAD=[V(0,6.1,11.6),V(0,.35,-1.3)];
 if(hook){cp=V(.15-.1*t,1.5,.35-.15*t);ct=V(.75,.75,-4);fv=56}
 else if(brk){cp=V(0,9,15);ct=V(0,0,-3)}
 else if(equip){cp=V(0,2.1,7.2);ct=V(0,.75,-3)}
 else if(bird){const q=ez((t-6.2)/2.6);[cp,ct]=L([V(-5.5,23,15.5),V(0,0,1.6)],BROAD,q);fv=mix(54,50,q)}
 else if(b===0){if(inn){[cp,ct]=BROAD;cp=cp.clone().add(V(0,0,-.5*u/4))}else{cp=V(.2,2.5,4.4-.1*e);ct=V(-.25,.8,-2.5)}}
 else if(b===1){if(inn){cp=V(-4.6,4.2,6.2);ct=V(-.2,.5,-1.2);fv=52}else{cp=V(.4,11.2-.1*e,5.2);ct=V(-.1,0,-.5);fv=46}}
 else if(mid){const w=t-MID;if(w<1.2){cp=V(.6,3,6.8);ct=V(.7,.6,-3)}else if(w<2.4){const q=(w-1.2)/1.2;cp=V(1.3,1.0,-.15-.35*q);ct=V(1.5,.62,-3);fv=46}else{cp=V(.4,2.5,2.1);ct=V(.38,.45,-2.8);fv=50}}
 else if(b===2){const q=ez(u/10);cp=V(5.9-.4*q,3.0,1.6);ct=V(.62,.5,-1.95);fv=62}
 else if(b===3){if(inn){cp=V(3.4,3.4,7.0);ct=V(-.2,.6,-1.4)}else{const q=ez((e-.4)/2.4);[cp,ct]=L([V(.9,2.5,4.0),V(-.35,.9,-1.6)],[V(.5,1.7,2.5),V(-.4,.95,-.4)],q);fv=50}}
 else if(b===4){if(inn){cp=V(.3,2.4,4.2);ct=V(.6,.8,-2.6)}else{const q=ez((e-1)/3);[cp,ct]=L([V(.3,2.4,4.2),V(.6,.8,-2.6)],[V(4.4,2.6,8.6),V(2.7,.3,2.2)],q)}}
 else{cp=V(.1,2.2,9.9);ct=V(.1,1.15,-2)}
 umb.visible=b!==2;cam.position.copy(cp);cam.fov=fv;cam.lookAt(ct);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 // ---- 角色
 const bp=ballAt(t);let ax=-1.35,az=-2.75,ay=.1,sx=1.3,sz=-2.65,sy=.12,ar=0,sr=0;let as=inn?'in':out?'out':'happy',ss=as,armq=.35;
 const hitA=b===0||b===1||b===3,hitS=b===2||b===4;
 if(b>=0){armq=inn?ez(u/4):1-ez(e/(b===0?.5:5));if(!hitA)armq=.3+.2*Math.sin(t*2);ay+=Math.abs(Math.sin(t*3.1))*.03}
 if(b===0&&e>.5&&e<2.6)as='shock';if(b===4&&e>4.3){as='shock';ss='in'}if(b===3&&e>2.2&&e<3.4)as='in';
 if(hook){sx=1.0;sz=-4.2;ax=-.12;az=-5.4;as='shock';ss='in';ay=.15;sy=.2+Math.abs(Math.sin(t*9))*.02}
 if(mid){const w=t-MID;as=w<2.4?'shock':'out';ss='in';if(w>.5&&w<1.2)sr=.25*Math.sin((w-.5)*9);if(w>2.4){const q=ez((w-2.4)/.4);ax=mix(-1.35,-.55,q);ay=.1-.12*q;armq=.2+.6*ez((w-2.5)/.4)*(1-ez((w-2.9)/.3));ar=-.1*q;ss=w>3.1?'happy':'in'}}
 if(bird){as='happy';ss='happy';ax=-1.4;sx=1.4}
 const keyA='a'+(as)+Math.round(cl(armq)*NA);
 if(equip){ax=-.45;ay=.45;az=.1;sx=.85;sy=.45;sz=.45;set(oc,'wave')}else set(oc,end?'wave':keyA);
 set(sc,'s'+ss+Math.round(fl*6));
 let cx=-1.5,czz=3.1,ix=1.5,izz=3.1,cy=.1,iy=.1,cr=0,ir=0;
 if(!end){set(ca,'calmarb');set(ai,'aireb');const hc=BS.some((q,n)=>t>=q-.05&&t<q+.45&&(n===0||n===1||n===3)),hi=BS.some((q,n)=>t>=q-.05&&t<q+.45&&(n===2||n===4))||(t>29&&t<29.5);if(hc){cr=-.14;cy=.16}if(hi){ir=-.14;iy=.16}cx+=bp&&bp.z>0&&b>=0?cl((bp.x-cx)*.12,-.3,.3):0}
 else{set(ca,v<.8?'calmaro':'calmarh');set(ai,v<.8?'aireo':'aireh');const q=ez(v/1.1);ax=-1.5;az=1.2;ay=.1;sx=mix(-1.3,-.42,q);sz=mix(1.6,2.3,q);sy=.15+Math.abs(Math.sin(v*8))*.22*(1-q);cx=mix(1.2,.62,q);czz=1.9;ix=1.7;izz=1.1;ss='happy';if(v>1.2&&v<2){const s=Math.sin((v-1.2)*14)*.05;sy+=s;cy+=s;cr=.08;sr=-.08}set(sc,v<.5?'sin3':'shappy4');if(v>2.2){sy+=Math.abs(Math.sin((v-2.2)*6))*.18;iy+=Math.abs(Math.sin(v*5))*.08}}
 const vis=!brk;for(const m of[oc,sc])m.visible=m.userData.b.visible=vis;for(const m of[ca,ai])m.visible=m.userData.b.visible=vis&&!hook&&!equip;
 put(oc,ax,ay,az,ar);put(sc,sx,sy,sz,sr);put(ca,cx,cy,czz,cr);put(ai,ix,iy,izz,ir);
 // ---- 球拍握在觸手
 const R2=V(1,0,0).applyQuaternion(cam.quaternion),U2=V(0,1,0).applyQuaternion(cam.quaternion),F2=V(0,0,1).applyQuaternion(cam.quaternion);
 const hold=(p,m,ox,oy,rz,h)=>{p.position.copy(m.position).addScaledVector(R2,ox).addScaledVector(U2,oy).addScaledVector(F2,.12);p.quaternion.copy(cam.quaternion);p.rotateZ(rz)};
 const showP=vis&&!equip&&!end;padA.visible=showP;padS.visible=showP;padC.visible=padI.visible=showP&&!hook;
 if(showP){const ti=TX[keyA].ti,h=oc.userData.h;hold(padA,oc,ti[0]/1000*h,(80-ti[1])/1000*h,mix(-.75,.1,cl(armq)));const sw=hitS?(inn?ez(u/4):1-ez(e/5)):.35;hold(padS,sc,.5,-.08+.1*sw,mix(-.9,.1,sw));hold(padC,ca,.62,-.42,-.5+cr*4);hold(padI,ai,.62,-.42,-.5+ir*4)}
 if(equip){padS.visible=padA.visible=true;padA.position.set(-1.25,.5,.6);padA.quaternion.copy(cam.quaternion);padA.rotateZ(.25);padS.position.set(1.45,.5,.6);padS.quaternion.copy(cam.quaternion);padS.rotateZ(-.25);const pop=1+.18*Math.sin(cl((t-5.45)/.3)*3.14);padA.scale.setScalar(.62*pop);padS.scale.setScalar(.45*pop)}else{padA.scale.setScalar(.55);padS.scale.setScalar(.42)}
 // ---- 球、軌跡、落點
 let pb=bp;if(hook)pb=V(-.35+t*.1,.15,-2.6+t*.12);bl2.visible=!!pb&&!brk&&!equip&&!bird&&!end;if(pb){bl2.position.copy(pb);bl2.rotation.x=t*4}
 {const P=[];if(b>=0)for(let q=0;q<14;q++){const p=ballAt(t-q*.05);if(p)P.push(p)}trG.visible=P.length>3&&P[0].distanceTo(P[P.length-1])>.25;if(trG.visible){trG.geometry.dispose();trG.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(P),24,.03,6)}}
 ringM.visible=false;for(const q of EV)if(q[1]==='bounce'&&t>=q[0]&&t<q[0]+.6){const p=ballAt(q[0]+.001);if(p){ringM.visible=true;ringM.position.set(p.x,.03,p.z);ringM.scale.setScalar(1+(t-q[0])*3);ringM.material.opacity=1-(t-q[0])/.6}}
 const cry=hook||(mid&&t>MID+1.2&&t<MID+3.1);tears.forEach((m,n)=>{m.visible=cry;if(cry){const q=((t*.7+n*.5)%1);m.position.copy(sc.position).addScaledVector(R2,(n?1:-1)*.14*sc.userData.h/1.25).addScaledVector(U2,.0-q*.34).addScaledVector(F2,.1);m.scale.set(1,1.5,1).multiplyScalar(.6+.6*Math.sin(q*3.14))}});
 conf.forEach((m,n)=>{const st=END+2.1,q=t-st-(n%9)*.05;m.visible=end&&q>0;if(m.visible){m.position.set(((n*.618)%1-.5)*5,5.2-q*(1.1+(n%5)*.14)+Math.sin(q*3+n)*.15,.4+((n*.37)%1)*2.4);m.rotation.set(q*3+n,q*2,n)}});
 {const q=cl((v-2.0)/.5);cup.visible=end&&v>2;cup.position.set(-.42,mix(3.6,1.25,bk(q))+(v>2.2?Math.abs(Math.sin((v-2.2)*6))*.18:0),2.35);cup.rotation.y=t*1.4}
 rd.render(S,cam);
 // ---- 介面
 let h='';const[s1,s2]=sc2(t);if(b>=0||mid)h+=score(s1,s2);if(hook)h+=score(9,10)+bar('對手賽點 · 先到 11','#c73b35')+stroke('小孩輸了就哭？',540,1380,112);
 if(brk){const q=t-3,ln=(d,c,dl)=>`<path d="${d}" stroke="${c}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1-ez((q-dl)/.35)}"/>`;const G2='rgba(255,255,255,.75)',C='#ffb02e',fin=bk((q-.75)/.3);h+=`<rect width="1080" height="1920" fill="rgba(8,64,78,.78)"/>`+tx('海邊家族盃',540,210,104)+tx('親子雙打 · 淘汰賽 · 先到 11 分',540,296,46,'#ffe3a8',700)+`<g fill="none" stroke-width="12" stroke-linejoin="round" stroke-linecap="round">${ln('M780,740V850H540',G2,.15)}${ln('M300,740V850H540V960',C,.2)}${ln('M780,1390V1280H540',G2,.35)}${ln('M300,1390V1280H540V1170',C,.4)}</g>`+team(70,560,460,'aw','scallop','章魚隊',q>.35)+team(550,560,460,'fish','fish2','小魚隊',0,q>.35)+team(70,1400,460,'calmar','aire','魷魚隊',q>.55)+team(550,1400,460,'sereno','fish2','墨魚隊',0,q>.55)+(q>.3?tx('11 : 7',300,530,50,'#ffe3a8'):'')+(q>.5?tx('11 : 9',300,1640,50,'#ffe3a8'):'')+(fin>0?`<g transform="translate(540,1065) scale(${fin}) translate(-540,-1065)"><rect x="290" y="960" width="500" height="210" rx="50" fill="#ffb02e" stroke="#fff" stroke-width="8"/>${tx('決賽',540,1060,84,'#4a2a00')}${tx('章魚隊 vs 魷魚隊',540,1132,46,'#4a2a00')}</g>`:'')}
 if(equip){const q=t-4.5,opt=[['頭帶',['#ff8fae','#ffd15c','#4fc0b5'],.4],['球拍',['#5aa6e8','#9a7fe0','#ff7f6a'],.95]];h+=bar('選裝備','rgba(13,52,66,.92)',110);opt.forEach(([n,cs,tt],j)=>{const y=1290+j*240,tg=j?2:1,cur=q<tt?Math.min(tg,Math.floor(cl(q/tt)*(tg+1))):tg,done=q>=tt;h+=`<rect x="60" y="${y}" width="960" height="205" rx="44" fill="rgba(255,250,240,.94)"/>`+tx(n,160,y+120,54,INK);cs.forEach((c,m)=>{const x=390+m*230,on=m===cur;h+=`<rect x="${x-95}" y="${y+18}" width="190" height="170" rx="34" fill="${on?'#fff3cf':'#eef4f3'}" stroke="${on?'#ffb02e':'#cfdcdb'}" stroke-width="${on?10:4}"/>`+(j===0?`<g transform="translate(${x},${y+150}) scale(.32)">${band(c,'#fff')}</g>`:`<g transform="translate(${x},${y+100})"><rect x="-40" y="-64" width="80" height="94" rx="20" fill="${c}" stroke="#3b2466" stroke-width="6"/><rect x="-9" y="30" width="18" height="42" rx="7" fill="#3b2f3a"/></g>`)+(on&&done?`<circle cx="${x+82}" cy="${y+30}" r="32" fill="#17a07e" stroke="#fff" stroke-width="6"/><path d="M${x+66},${y+30}l12,13l22,-25" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`:'')})})}
 if(bird){const o=1-ez((t-8.5)/.4);h+=bar('決賽 · 貝殼中央球場','rgba(13,52,66,.92)',110)+`<g opacity="${o*ez((t-6.1)/.3)}"><rect x="70" y="1400" width="940" height="330" rx="54" fill="rgba(255,250,240,.95)"/>${tx('吸 4　手往後拉，像拉拍子',540,1500,58,'#c8641b')}${tx('吐 6　手慢慢推，球輕輕過網',540,1590,58,'#17827e')}${tx('站著坐著都可以 · 不憋氣',540,1675,42,'#4a606b',600)}</g>`}
 if(b>=0){let s='';let col;if(u<2.2)s=MSG[b];if(b===0&&e>.5&&e<3){s='太用力，掛網了';col='#c73b35'}if(b===1&&e>4.4){s='過了！9 : 9';col='#17827e'}if(b===2&&e>4.3&&e<6){s='小扇貝接到了！';col='#17827e'}if(b===3&&e>2.4&&e<4){s='停在網上…';col='#b7791f'}if(b===3&&e>=4.2){s='DINK！10 : 10';col='#17827e'}if(b===4&&e>4.2){s='出界一點點…10 : 11';col='#b7791f'}if(s)h+=bar(s,col);
  let a=ACT[b][inn?0:1];if(b===0&&e>1.2)a='沒關係，把氣吐完';h+=act2(inn?'吸 4':'吐 6',inn?'#ffd9a8':'#b8fff4',a)+ring(inn?Math.min(4,Math.floor(u+.001)+1):Math.max(1,6-Math.floor(e+.001)),inn?u/4:1-e/6,inn?'#ff9a4d':'#25b8b0');h+=BS.map((_,n)=>`<circle cx="${110+n*58}" cy="1830" r="17" fill="${n<b||n===b&&u>9.4?'#ffd15c':'rgba(13,52,66,.45)'}" stroke="#fff" stroke-width="5"/>`).join('')}
 if(mid){const w=t-MID;h+=w<1.2?(w>.85?bar('失分 9 : 10','#c73b35'):''):w<2.4?bar('眼眶紅了…','rgba(13,52,66,.92)'):bar('沒關係，再一球','#17827e')}
 if(end&&t<CARD+.6){h+=score(10,11)+bar(v<2?'走過去，握手':'最有風度獎','#17827e');if(v>2.2)h+=stroke('輸了，也能走過去',540,1480,72,'#fff',ez((v-2.2)/.3))+stroke('再來一局？',540,1590,56,'#ffe3a8',ez((v-2.6)/.3))}
 const kd=ez((t-CARD)/.5);if(kd>0){const jp=n=>-Math.abs(Math.sin((t-CARD)*4.2+n*.7))*46,w=t-CARD,up=.5+.5*Math.sin(w*4.2),P=window.aw7Tween('idle','stretch',up),pk=(x,y,c,r)=>`<g transform="translate(${x},${y}) rotate(${r})"><rect x="-38" y="-92" width="76" height="92" rx="20" fill="${c}" stroke="#3b2466" stroke-width="6"/><rect x="-9" y="0" width="18" height="44" rx="7" fill="#3b2f3a"/></g>`,fam=(who,x,y,sz,n)=>window.aw7family({who,x:0,y:0,s:1,f:i,fill:up,lively:1,state:'happy'}).replace(/^/,`<g transform="translate(${x},${y+jp(n)}) scale(${sz})">`)+'</g>';
 h+=`<g opacity="${kd}"><rect width="1080" height="1920" fill="rgba(10,64,78,.97)"/><image href="../品牌/logo-simple-color-whitevisor.svg" x="430" y="110" width="220" height="220"/><g transform="translate(540,500) scale(${bk((w-.3)/.4)}) translate(-540,-500)">${tx('大家一起來運動！',540,520,112,'#ffd15c')}</g><g opacity="${ez((w-.7)/.4)}">${tx('深呼吸，動一動，輸贏都好玩',540,625,52,'#cfeeff',800)}</g><ellipse cx="540" cy="1250" rx="470" ry="60" fill="rgba(0,0,0,.22)"/>${fam('calmar',200,1040,.36,1)}${fam('aire',880,1040,.36,2)}${fam('sereno',330,1130,.34,3)}${fam('scallop',745,1160,.36,4)}${A({state:'happy',pose:P,fill:up,f:i,x:540,y:990+jp(0),s:.56}).replace(/<\/g>\s*$/,'')+'</g>'}<g transform="translate(540,${990+jp(0)-20*up}) scale(.56)">${BD}</g>${pk(745,930+jp(0),'#ff7f6a',22+14*Math.sin(w*4.2))}${pk(105,960+jp(1),'#5aa6e8',-18)}${pk(985,960+jp(2),'#5aa6e8',18)}<g opacity="${ez((w-1)/.4)}">${tx('你今天想找誰一起動？',540,1440,66)}${tx('留言告訴我',540,1525,50,'#ffe3a8',700)}</g>${tx('訂閱 FeelFul',540,1690,58,'#ffd15c')}${tx('深呼吸，用遊戲學習',540,1765,40,'#cfeeff',700)}</g>`}
 let fd=0;[3,4.5,6,13,29,33,43,53,63].forEach(c=>fd=Math.max(fd,(c===13||c===43?.35:.8)-Math.abs(t-c)/.2));if(fd>0)h+=`<rect width="1080" height="1920" fill="#fff" opacity="${fd}"/>`;
 SVG.innerHTML=h};
window.READY=1})();
