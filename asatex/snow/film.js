// 呼吸滑雪 影片：setFrame(i) 逐格（順序跑，物理模擬不可跳格）
const FPS=30,IN=4,OUT=6,BR=10,S0=7,NB=6,ENDT=S0+NB*BR,TOTAL=ENDT+7.5;
// 每口氣：[場景, 起始 z, 任務, 吸的操作, 吐的操作]；同一座山的第二口氣接著滑
const B=[['lift',0,'MISSION 開始 · 坐纜車上山','站高，慢慢吸飽','蹲低，慢慢吐光'],
['dawn',300,'LEVEL 1 晨光草原坡','站高 · 蓄力','蹲低 · 放氣往下滑'],
['dusk',560,'LEVEL 2 晚霞峽谷','站高 · 看準下一顆光泡','蹲低 · 跳台起飛'],
['dusk',-1,'連續光泡出現','站高 · 重新集氣','蹲低 · 慢慢吐，別急'],
['aurora',480,'LEVEL 3 極光火山脊','站高 · 慢慢吸','蹲低 · 貼著雪面滑'],
['aurora',1672,'最後一口 · 滑回小屋','站高 · 吸到頂','蹲低 · 一路吐到家']];
const $f=document.getElementById('film');$f.innerHTML='<div id="f_top"><span id="f_lv"></span><span id="f_bub"></span></div><div id="f_hook" class="big"></div><div id="f_sys"></div><div id="f_act"></div><div id="f_ring"><span></span></div><div id="f_spd"></div><div id="f_dots"></div><div id="f_demo"></div><div id="f_end"></div><div id="f_fade"></div>';
const E=id=>document.getElementById('f_'+id),vis=(id,o)=>E(id).style.opacity=o,ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
const G=window.__g;document.body.classList.add('film');G.manual=true;G.film={bk:1.25,up:1.2};
window.EV=[];let cur='',bub=0,lastLan=0,lastAir=false,lastStun=0,prevSp=false,keepLan=0,log=(t,k,v)=>window.EV.push([+t.toFixed(3),k,v??0]);
E('end').innerHTML='<img src="../品牌/logo-simple-color-whitevisor.svg"><div>6 口氣，滑完三座山<br>你最喜歡哪一座？留言告訴我</div><div style="font-size:46px;opacity:.9">FeelFul · 深呼吸，用遊戲學習</div>';
function seg(run,z,v){const i={dawn:0,dusk:1,aurora:2}[run];G.pick(i);G.startRide();const F=G.W().F;G.z=z;G.x=F.cx(z);G.y=F.h(G.x,z);G.th=Math.atan2(F.cx(z+10)-F.cx(z-2),12);G.vx=Math.sin(G.th)*v;G.vz=Math.cos(G.th)*v;G.pvy=undefined;G.bot=true;G.keys={};G.lan=0;lastLan=0;G.W().lan.forEach(l=>{if(l.m.position.z<z){l.got=true;l.m.visible=false}});G.cam.position.set(G.x-Math.sin(G.th)*9,G.y+3.7,G.z-Math.cos(G.th)*9)}
window.TL={FPS,TOTAL,S0,BR,IN,OUT,NB,B:B.map(b=>b.slice(2)),ENDT};
window.setFrame=i=>{const t=i/FPS,dt=1/FPS;
 // --- which scene
 let b=Math.floor((t-S0)/BR),u=t-S0-b*BR,key;if(t<S0){key='hook';b=-1}else if(t>=ENDT){key='end';b=NB}else key='b'+b;
 if(key!==cur){if(key==='hook')seg('dusk',860,22);else if(key==='b0'){G.pick(0);G.startLift();G.view=0}else if(key!=='end'&&B[b][1]>=0)seg(B[b][0],B[b][1],17);cur=key;if(b>=0&&b<NB)log(t,'sys');}
 if(key==='end'){G.bot=true;G.keys.u=0;G.keys.sp=0}
 if(G.done&&!window.FIN){window.FIN=1;log(t,'fin')}
 // --- breath → keys
 const inn=b>=0&&b<NB&&u<IN,out=b>=0&&b<NB&&u>=IN;
 if(b>=1&&b<NB){G.keys.sp=inn?1:0;G.keys.u=out?1:0;
   if(b===3&&Math.abs(u-6.2)<.018&&G.stun<=0){G.fall('');log(t,'fall')}
   if(b===3&&G.stun>0)G.keys.sp=0}
 if(b===0)G.liftT=u;
 G.film.bk=1.25-(inn?.18*ease(u/IN):out?.18*(1-ease((u-IN)/2)):0);
 let cm='back';if(b===1&&u>=4&&u<6.4)cm='side';if(b===2&&u<3.6)cm='front';if(b===3)cm=u<3.6?'top':u>=6.2&&u<8.6?'front':'back';if(b===4&&u>=6.4&&u<9.2)cm='top';if(key==='end'||G.done)cm='front';if(key==='hook'&&t<1.5)cm='front';G.film.cam=cm;
 if(i>=0)G.frame(dt,t);
 // --- events
 if(b>=1&&b<=NB||key==='hook'){if(G.lan>lastLan){if(b>=1)bub+=G.lan-lastLan;log(t,'bub',G.lan);lastLan=G.lan}if(G.air!==lastAir){log(t,G.air?'jump':'land');lastAir=G.air}}
 if(i%6===0)log(t,'spd',G.state==='lift'?10:Math.hypot(G.vx,G.vz)*3.6);
 if(b>=0&&b<NB&&(Math.abs(u)<1/60||Math.abs(u-IN)<1/60))log(t,u<1?'in':'out');
 // --- overlay
 const hk=key==='hook';vis('hook',hk&&t<3?1:0);E('hook').innerHTML='下班了<br>腦袋還在加班？';vis('demo',hk&&t>=3?1:0);
 if(hk&&t>=3){const q=(t-3)%4,up=q<1.6?ease(q/1.6):1-ease((q-1.6)/2.4),P=window.aw7Tween?window.aw7Tween('crouch','stretch',up):(up>.5?'stretch':'crouch');E('demo').innerHTML='<svg viewBox="-420 -440 840 900">'+window.awaluz7({state:q<1.6?'in':'out',pose:P,fill:up,f:i,x:0,y:0,s:1})+'</svg><div>站起來，膝蓋微彎<br>吸 4 秒站高，吐 6 秒蹲低</div><small>不憋氣 · 膝蓋不舒服就坐著做</small>'}
 const on=b>=0&&b<NB;vis('ring',on?1:0);vis('act',on?1:0);vis('top',on?1:0);vis('dots',on?1:0);vis('spd',on&&b>0?1:0);
 if(on){const p=inn?u/IN:1-(u-IN)/OUT,col=inn?'#ff9a4d':'#25b8b0';E('ring').style.background=`radial-gradient(circle,rgba(255,253,248,.95) 62%,transparent 63%),conic-gradient(${col} ${p*360}deg,rgba(255,253,248,.45) 0)`;E('ring').style.transform=`scale(${.86+.24*ease(p)})`;E('ring').firstChild.textContent=inn?Math.min(IN,Math.floor(u+.001)+1):Math.max(1,OUT-Math.floor(u-IN+.001));
  const st=G.stun>0&&b===3;E('act').innerHTML=(inn?'<span style="color:#ffd9a8">吸 4</span>　':'<span style="color:#b8fff4">吐 6</span>　')+(st?'跌倒了，把這口氣吐完':B[b][inn?3:4]);
  E('lv').textContent=`第 ${b+1} / ${NB} 口氣`;E('bub').textContent=`光泡 ${bub}`;E('spd').innerHTML=`${Math.round(Math.hypot(G.vx,G.vz)*3.6)}<small>km/h</small>`;E('dots').innerHTML=Array.from({length:NB},(_,k)=>`<i class="${k<b||k===b&&u>9.4?'on':''}"></i>`).join('');
  let sys='',er=0;if(u<2.6)sys=B[b][2];if(b===3&&u>6.2&&u<8.4){sys='ERROR 太急了';er=1}else if(b===3&&u>=8.4)sys='RECOVER 穩住了';else if(u>IN+.1&&u<IN+1.6&&b>0&&b!==3)sys='EXHALE BOOST';E('sys').textContent=sys;E('sys').className=er?'err':'';vis('sys',sys?1:0)}else vis('sys',0);
 vis('end',key==='end'?ease((t-ENDT-1.7)/.8):0);
 let fd=0;[S0,S0+10,S0+20,S0+40,S0+50].forEach(c=>fd=Math.max(fd,1-Math.abs(t-c)/.22));vis('fade',Math.max(0,fd));
};
