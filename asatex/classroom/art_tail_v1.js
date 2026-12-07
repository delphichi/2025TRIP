// ===== 美術課影片（接在教室場景後面；順序逐格）=====
const FPS=30,IN=4,OUT=6,BR=10,S0=7,NB=6,ENDT=S0+NB*BR,CARD=ENDT+5.5,TOTAL=CARD+4;
const COL=['#f4575b','#ff9a3d','#ffd23c','#49c46f','#3f9ff2','#9a66ea'],NAME=['紅','橙','黃','綠','藍','紫'];
const ACT=[['手抬起來 · 沾紅色','手從左畫到右'],['手抬起來 · 沾橙色','慢慢畫，跟著筆走'],['手抬起來 · 沾黃色','手從左畫到右'],['換手 · 沾綠色','手從右畫到左'],['手抬起來 · 沾藍色','越慢，線越穩'],['最後一筆 · 沾紫色','一路吐到底']];
const SYS=['第 1 筆 · 紅','第 2 筆 · 橙','第 3 筆 · 黃','換手！第 4 筆 · 綠','第 5 筆 · 藍','最後一筆 · 紫'];
const PW=5.5,PH=4.15,PY=2.75,PZ=-8.72,CX=0,CY=1.75,RAD=[2.42,2.15,1.88,1.61,1.34,1.07];
const pc=document.createElement('canvas');pc.width=2200;pc.height=1660;const pg=pc.getContext('2d');pg.fillStyle='#fffaf0';pg.fillRect(0,0,2200,1660);for(let i=0;i<9000;i++){pg.fillStyle=`rgba(120,90,50,${R()*.05})`;pg.fillRect(R()*2200,R()*1660,3,3)}
pg.strokeStyle='rgba(90,90,120,.16)';pg.lineWidth=5;pg.setLineDash([16,16]);const X=x=>(x+PW/2)/PW*2200,Y=y=>(PY+PH/2-y)/PH*1660;for(const r of RAD){pg.beginPath();pg.arc(X(CX),Y(CY),r*400,Math.PI,0);pg.stroke()}pg.setLineDash([]);
const pt=new T.CanvasTexture(pc);pt.colorSpace=T.SRGBColorSpace;pt.anisotropy=8;const paperMat=new T.MeshStandardMaterial({map:pt,roughness:.95,emissive:'#fff',emissiveMap:pt,emissiveIntensity:.34});add(new T.PlaneGeometry(PW,PH),paperMat,0,PY,PZ,{c:false});
for(const[w,h,x,y]of[[PW+.3,.16,0,PY+PH/2+.05],[PW+.3,.16,0,PY-PH/2-.05],[.16,PH+.2,-PW/2-.05,PY],[.16,PH+.2,PW/2+.05,PY]])box(w,h,.14,trim,x,y,PZ+.02);
const PX=[-2.1,-1.6,-1.1,1.1,1.6,2.1],PZ2=-6.55,paints=COL.map((c,i)=>{cyl(.22,.18,.46,M('#f6f1e6'),PX[i],.45,PZ2);cyl(.23,.23,.06,M('#e9dfcb'),PX[i],.67,PZ2);return cyl(.19,.19,.03,M(c,{roughness:.2}),PX[i],.69,PZ2)});
const rodM=M('#c98b57'),bru={rod:cyl(.035,.045,1,rodM,0,0,0),fer:cyl(.075,.06,.16,metal,0,0,0),tip:add(new T.ConeGeometry(.1,.3,18),M('#f7e9cf',{roughness:.5}),0,0,0)};
const V=(x,y,z)=>new T.Vector3(x,y,z),up=V(0,1,0);function brush(a,b){const d=b.clone().sub(a),L=d.length();d.normalize();const q=new T.Quaternion().setFromUnitVectors(up,d),rl=Math.max(.2,L-.42)+.25;bru.rod.scale.y=rl;bru.rod.position.copy(a).addScaledVector(d,rl/2-.25);bru.fer.position.copy(b).addScaledVector(d,-.36);bru.tip.position.copy(b).addScaledVector(d,-.14);for(const k in bru)bru[k].quaternion.copy(q)}
// --- stroke painting
let pb=-1,pp0=0;const hair=Array.from({length:34},()=>({o:(R()-.5)*.25,a:.16+R()*.3,w:8+R()*11,c:(R()-.5)*.22,dry:.75+R()*.6}));
const wob=(b,p)=>b===2?.34*Math.exp(-(((p-.36)/.055)**2))*Math.sin(p*60):0,ang=(b,p)=>b<3?Math.PI*(1-p):Math.PI*p,pos=(b,p)=>{const r=RAD[b]+wob(b,p),a=ang(b,p);return[CX+Math.cos(a)*r,CY+Math.sin(a)*r]};
const base=new T.Color;function paint(b,p){if(pb!==b){pb=b;pp0=0}const n=Math.max(1,Math.ceil((p-pp0)*420));base.set(COL[b]);for(let i=0;i<n;i++){const a=pp0+(p-pp0)*i/n,e=pp0+(p-pp0)*(i+1)/n;for(const h of hair){if(e>.92&&e>h.dry*1.02)continue;const r0=RAD[b]+wob(b,a)+h.o,r1=RAD[b]+wob(b,e)+h.o,A=ang(b,a),E2=ang(b,e);const c=base.clone().offsetHSL(h.c*.05,0,h.c*.22);pg.strokeStyle='#'+c.getHexString(T.SRGBColorSpace);pg.globalAlpha=h.a+.34;pg.lineWidth=h.w;pg.lineCap='round';pg.beginPath();pg.moveTo(X(CX+Math.cos(A)*r0),Y(CY+Math.sin(A)*r0));pg.lineTo(X(CX+Math.cos(E2)*r1),Y(CY+Math.sin(E2)*r1));pg.stroke()}}pg.globalAlpha=1;pp0=p;pt.needsUpdate=true}
function cloud(k){const[x,y]=pos(2,.36),cx=X(x),cy=Y(y);for(const[a,b,r]of[[-125,24,92],[-45,-42,114],[60,-30,106],[138,26,84],[12,38,112]]){pg.fillStyle='#ffffff';pg.beginPath();pg.arc(cx+a,cy+b,r*k,0,7);pg.fill()}pg.fillStyle='rgba(150,190,220,.28)';pg.beginPath();pg.ellipse(cx+5,cy+74*k,125*k,22*k,0,0,7);pg.fill();pt.needsUpdate=true}
// --- poses → textures
const AP=window.AW7_POSES,armR=(a)=>({...AP.idle,a0:[40,22,4,4,20,a],curl:[220,190,170,170,170,25],len:[1,1,1,1,1,1.45]}),armL=a=>({...AP.idle,a0:[a,20,4,4,22,40],curl:[25,170,170,170,190,220],len:[1.45,1,1,1,1,1]});
const tipOf=(P,i)=>{const L=[[-150,-1,2],[-92,-1,1],[-32,-1,0],[32,1,0],[92,1,1],[150,1,2]][i],n=36,len=(250+(2-L[2])*16)*.8*P.len[i],ds=len/n;let x=L[0],y=150;for(let k=0;k<n;k++){const s=k/n,a=L[1]*(P.a0[i]+P.curl[i]*Math.pow(s,2.3))*Math.PI/180;x+=Math.sin(a)*ds;y+=Math.cos(a)*ds}const r=P.rot*Math.PI/180,sx=1+(1-P.sq)*.5,X1=x*sx,Y1=y*P.sq;return[X1*Math.cos(r)-Y1*Math.sin(r),X1*Math.sin(r)+Y1*Math.cos(r)+P.dy]};
const TXS={};const NF=8;async function preload(){const J=[];for(const side of['R','L'])for(let k=0;k<=NF;k++){const u=k/NF,P=(side==='R'?armR:armL)(95+55*u),ti=tipOf(P,side==='R'?5:0);for(const st of['in','out','shock','happy'])J.push(svgT(A({state:st,pose:P,fill:u,f:0})).then(t=>TXS[side+st+k]={t,ti}))}J.push(svgT(A({state:'happy',pose:'wave',f:0})).then(t=>TXS.wave={t,ti:[0,0]}));for(const w of['calmar','aire','sereno','scallop'])for(const bk of[0,1])J.push(svgT(Fm({who:w,back:!!bk&&w!=='scallop',state:bk?'ready':'out'})).then(t=>TXS[w+bk]={t}));await Promise.all(J)}
const spr=(h,o={})=>{const m=new T.Mesh(new T.PlaneGeometry(h*.96,h),new T.MeshBasicMaterial({transparent:true,alphaTest:.1,toneMapped:false}));m.userData.h=h;S.add(m);const b=add(new T.PlaneGeometry(h*.8,h*.36),new T.MeshBasicMaterial({map:bl,transparent:true,depthWrite:false}),0,0,0,{c:false,r:[-1.57,0,0]});m.userData.b=b;return m};
const put=(m,x,y,z,sx=1,sy=1)=>{const h=m.userData.h;m.scale.set(sx,sy,1);m.position.set(x,y+h*.28+(sy-1)*h*.22,z);m.userData.b.position.set(x,y+.015,z)};
const hero=spr(2.25),cal=spr(1.5),air=spr(1.5),sca=spr(.85);
const fishT=(c)=>tex(256,160,g=>{g.fillStyle=c;g.strokeStyle='#3b2466';g.lineWidth=7;g.lineJoin='round';g.beginPath();g.moveTo(168,80);g.lineTo(238,36);g.lineTo(226,80);g.lineTo(238,124);g.closePath();g.fill();g.stroke();g.beginPath();g.ellipse(104,80,82,52,0,0,7);g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(90,56,42,13,-.2,0,7);g.fill();g.fillStyle='#3b2466';g.beginPath();g.arc(58,76,11,0,7);g.fill()});
const fishes=COL.map((c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(.62,.39),new T.MeshBasicMaterial({map:fishT(c),transparent:true,toneMapped:false,side:T.DoubleSide}));m.visible=false;S.add(m);return m});
S.traverse(o=>{if(o.isMesh&&o.geometry.type==='SphereGeometry')o.castShadow=false});const bubs=S.children.filter(o=>o.isMesh&&o.geometry.type==='SphereGeometry'&&o.material.opacity===.45);bubs.forEach((b,i)=>b.userData.p=[b.position.x,b.position.y,i]);
const set=(m,k)=>{const t=TXS[k].t;if(m.material.map!==t){m.material.map=t;m.material.needsUpdate=true}};
const E=id=>document.getElementById('f_'+id),vis=(id,o)=>E(id).style.opacity=o,ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)},L3=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
document.getElementById('ui').id='film';document.getElementById('film').innerHTML='<div id="f_top"><span id="f_lv"></span><span id="f_bub"></span></div><div id="f_hook" class="big"></div><div id="f_sys"></div><div id="f_act"></div><div id="f_ring"><span></span></div><div id="f_dots"></div><div id="f_demo"></div><div id="f_end"></div><div id="f_fade"></div>';
E('end').innerHTML='<img src="../品牌/logo-simple-color-whitevisor.svg"><div>章魚小學 · 美術課<br>你的第一筆是什麼顏色？留言告訴我</div><div style="font-size:46px;opacity:.9">FeelFul · 深呼吸，用遊戲學習</div>';
window.EV=[];const log=(t,k,v)=>EV.push([+t.toFixed(3),k,v??0]);window.TL={FPS,TOTAL,S0,BR,IN,OUT,NB,ENDT,CARD,ACT,SYS};
// stroke progress during exhale
const prog=(b,e)=>{if(b!==2)return ease(e/OUT)*.5+e/OUT*.5;if(e<1.4)return e/1.4*.2;if(e<2.1)return .2+(e-1.4)/.7*.32;return .52+.48*ease((e-2.1)/3.9)};
let last=-1,cl=0,hx=0,tipP=V(-2.4,1.8,PZ+.2);
// cameras: [位置, 目標, fov]
const CAM={wide:[[0,2.9,1.35],[0,1.75,-8],58],push0:[[0,3.4,8.2],[0,2.6,-8],58],pots:[[-.9,2.0,-2.4],[-.9,.85,-6.6],56],potsR:[[.9,2.0,-2.4],[.9,.85,-6.6],56],face:[[0,1.9,-1.2],[0,1.45,-6.5],56],top:[[0,5.9,-1.2],[0,1.6,-7.6],62],side:[[-3.4,2.7,0],[.3,1.7,-8.2],60],sideR:[[3.4,2.7,0],[-.3,1.7,-8.2],60],paper:[[0,3.1,.2],[0,1.55,-8.7],58]};
const SHOT=[['pots','wide'],['face','paper'],['wide','wide'],['potsR','sideR'],['top','paper'],['face','wide']];
window.setFrame=i=>{const t=i/FPS;let b=Math.floor((t-S0)/BR),u=t-S0-b*BR;if(t<S0)b=-1;if(t>=ENDT)b=NB;const on=b>=0&&b<NB,inn=on&&u<IN,out=on&&u>=IN,e=u-IN,side=b>=3&&b<NB?'R':'L';
 if(on&&Math.abs(u)<.017){log(t,'in');log(t,'sys')}if(on&&Math.abs(u-IN)<.017)log(t,'out');
 let hk='wave',tgt,st='happy';
 const wander=Math.sin(t*1.3)*.04;
 if(on){const start=pos(b,0),S3=V(start[0],start[1],PZ+.06),pot=V(PX[b],.72,PZ2),prev=b?pos(b-1,1):[-2.2,1.9],P3=V(prev[0],prev[1],PZ+.25),hi=V(PX[b],1.7,PZ2+.1);
  if(inn){if(u<1.2)tgt=P3.lerp(hi,ease(u/1.2));else if(u<1.8)tgt=hi.lerp(pot,ease((u-1.2)/.6));else if(u<2.5)tgt=pot.lerp(hi,ease((u-1.8)/.7));else tgt=hi.lerp(S3,ease((u-2.5)/1.5));if(Math.abs(u-1.8)<.017){log(t,'dip',b);}if(u>=1.8)bru.tip.material.color.set(COL[b])}
  else{const p=prog(b,e);paint(b,p);const q=pos(b,p);tgt=V(q[0],q[1],PZ+.06);if(i%3===0)log(t,'brush',+((prog(b,Math.min(6,e+.1))-p)*10).toFixed(3));if(b===2&&Math.abs(e-2.1)<.017)log(t,'err');if(b===2&&e>3.3){const k=ease((e-3.3)/1.4);if(k>cl){cl=k;cloud(k)}}if(b===2&&Math.abs(e-3.3)<.017)log(t,'cloud')}
  st=inn?'in':(b===2&&e>1.6&&e<3.1?'shock':'out')}
 else if(b===NB){const q=pos(5,1),k=ease((t-ENDT)/1.5);tgt=V(q[0],q[1],PZ+.25).lerp(V(-1.2,2.6,-6.2),k);st='happy'}else tgt=V(-1.3,2.55,-6.3);
 tipP.copy(tgt);
 hx+=((on||b===NB?Math.max(-.62,Math.min(.62,tgt.x*.34)):0)-hx)*.12;const fl=on?(inn?ease(u/IN):1-ease(e/OUT)):.5,k=Math.round(fl*NF),key=side+st+k;
 const usek=(b===-1&&t<3)?'wave':key;set(hero,usek);const sy=1+.06*fl,sx=1+.025*fl;put(hero,hx,.22,-6.2,sx,sy);
 const show=usek!=='wave';for(const q in bru)bru[q].visible=show;if(show){const ti=TXS[usek].ti,h=2.25,a=V(hx+ti[0]/1000*h*sx,.22+h*.28+(sy-1)*h*.22+(80-ti[1])/1000*h*sy,-6.27);brush(a,tipP)}
 const bob=1+.05*fl;for(const[m,w,x]of[[cal,'calmar',-1.42],[air,'aire',1.42]]){set(m,w+(b===NB?0:1));put(m,x,.02,-4.9,1+.02*fl,bob)}set(sca,'scallop0');put(sca,2.55,.22,-5.3,1,1+.08*fl);
 bubs.forEach(o=>{const[x,y,n]=o.userData.p;o.position.y=.4+((y+t*(.12+n%5*.03))%5.2);o.position.x=x+Math.sin(t*.7+n)*.15});
 if(b===NB){const v=t-ENDT;if(Math.abs(v)<.017)log(t,'fin');paperMat.emissiveIntensity=.34+.2*ease(v/1.5);hemi.intensity=1.35-.35*ease(v/1.5);fishes.forEach((m,n)=>{const p=Math.max(0,Math.min(1,(v-.5-n*.22)/3));m.visible=p>0&&p<1;const a=Math.PI*p;m.position.set(CX+Math.cos(a)*(RAD[n]+.02)*1.0,CY+Math.sin(a)*(RAD[n]+.02),PZ+.5);m.rotation.z=-(Math.PI/2-a)*-1+0;m.rotation.z=a-Math.PI/2;})}
 // camera
 let c;if(b===-1){const q=ease(t/6);c=[L3(CAM.push0[0],CAM.wide[0],q),L3(CAM.push0[1],CAM.wide[1],q),58]}else if(b===NB){const q=ease((t-ENDT)/5);c=[L3(CAM.wide[0],[0,3.5,5.2],q),L3(CAM.wide[1],[0,2.5,-8],q),58]}else{const n=SHOT[b][inn?0:1];c=CAM[n];const q=(inn?u/IN:e/OUT);c=[[c[0][0],c[0][1],c[0][2]-q*.28],c[1],c[2]];if(n==='face'){c[0][0]+=hx;c[1]=[hx,c[1][1],c[1][2]]}}
 {const n=on?SHOT[b][inn?0:1]:'wide',sh=n==='wide'||n==='top'||n==='paper';for(const m of[cal,air]){m.visible=sh;m.userData.b.visible=sh}}
 look(c[0],c[1],c[2]);hero.rotation.y=0;cal.rotation.y=air.rotation.y=0;
 rd.render(S,cam);
 // overlay
 vis('hook',t<3?1:0);E('hook').innerHTML='小孩坐不住？<br>伸出一隻手';vis('demo',b===-1&&t>=3?1:0);if(b===-1&&t>=3){const q=(t-3)%4,up2=q<1.6?ease(q/1.6):1,pr=q<1.6?0:ease((q-1.6)/2.4);const arc=(r,c)=>`<path d="M${420-r},330 A${r},${r} 0 0 1 ${420+r},330" fill="none" stroke="${c}" stroke-width="26" stroke-linecap="round" pathLength="1" stroke-dasharray="${pr} 2"/>`;const a=Math.PI*(1-pr),hxp=420+Math.cos(a)*250,hyp=330-Math.sin(a)*250+(1-up2)*70;E('demo').innerHTML=`<svg viewBox="0 0 840 400" style="width:760px;height:362px"><path d="M170,330 A250,250 0 0 1 670,330" fill="none" stroke="#d9d4c8" stroke-width="26" stroke-linecap="round"/>${arc(250,COL[0])}<circle cx="${hxp}" cy="${hyp}" r="34" fill="#fff" stroke="#17303c" stroke-width="8"/></svg><div>吸 4 秒，手抬起來<br>吐 6 秒，在空中畫一道彩虹</div><small>坐著就能做 · 不憋氣 · 手酸就畫小一點</small>`}
 for(const id of['ring','act','top','dots'])vis(id,on?1:0);
 if(on){const p=inn?u/IN:1-e/OUT,col=inn?'#ff9a4d':'#25b8b0';E('ring').style.background=`radial-gradient(circle,rgba(255,253,248,.95) 62%,transparent 63%),conic-gradient(${col} ${p*360}deg,rgba(255,253,248,.45) 0)`;E('ring').style.transform=`scale(${.86+.24*ease(p)})`;E('ring').firstChild.textContent=inn?Math.min(IN,Math.floor(u+.001)+1):Math.max(1,OUT-Math.floor(e+.001));let a=ACT[b][inn?0:1];if(b===2&&e>1.8&&e<3.3)a='歪了沒關係，把氣吐完';else if(b===2&&e>=3.3)a='歪的地方，變成雲';E('act').innerHTML=(inn?'<span style="color:#ffd9a8">吸 4</span>　':'<span style="color:#b8fff4">吐 6</span>　')+a;E('lv').textContent='美術課';E('bub').textContent=`第 ${b+1} / ${NB} 筆`;E('dots').innerHTML=COL.map((c,n)=>`<i style="background:${n<b||n===b&&e>5.2?c:'rgba(16,36,56,.35)'}"></i>`).join('');let s='',er=0;if(u<2.4)s=SYS[b];if(b===2&&e>1.8&&e<3.3){s='ERROR 太急了';er=1}else if(b===2&&e>=3.3&&e<5.4)s='雲 解鎖！';else if(e>5.2)s=NAME[b]+'色 完成 +1';E('sys').textContent=s;E('sys').className=er?'err':'';vis('sys',s?1:0)}else if(b===NB&&t<CARD){E('sys').className='';E('sys').textContent='6 口氣，一道彩虹';vis('sys',t>ENDT+.4?1:0)}else vis('sys',0);
 vis('end',b===NB?ease((t-CARD)/.6):0);vis('fade',0)};
preload().then(()=>{window.READY=1});
