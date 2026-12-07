import {createRequire} from 'module';const rq=createRequire(new URL('../tropical-jetlag/package.json',import.meta.url));const{chromium}=rq('playwright');
const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>['error','warning'].includes(m.type())&&console.log(m.type(),m.text().slice(0,200)));
await p.goto(new URL('呼吸滑雪.html',import.meta.url).href);await p.waitForFunction('window.__g&&__g.ready');await p.waitForTimeout(1200);await p.screenshot({path:'shots/menu.png'});
await p.click('#go');await p.waitForTimeout(6500);await p.screenshot({path:'shots/lift.png'});
await p.click('#skip');await p.keyboard.down('ArrowUp');await p.waitForTimeout(3500);console.log('keys',await p.evaluate('({z:__g.z,v:Math.hypot(__g.vx,__g.vz),th:__g.th})'));await p.keyboard.down('ArrowLeft');await p.waitForTimeout(700);console.log('left',await p.evaluate('({x:__g.x,th:__g.th})'));await p.keyboard.up('ArrowLeft');await p.keyboard.up('ArrowUp');
for(let i=0;i<3;i++){await p.evaluate(`__g.menu();__g.pick(${i});__g.startRide();__g.bot=true`);await p.waitForTimeout(5000);await p.screenshot({path:`shots/run${i}.png`});
 const fps=await p.evaluate(()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t>2000?r(n/2):requestAnimationFrame(f)};f()}));
 const res=await p.evaluate(()=>{let g=0,off=0;while(!__g.done&&g++<160*90){__g.sim(1);if(__g.off>0)off++}return{t:__g.t,done:__g.done>0,max:__g.max*3.6,falls:__g.falls,lan:__g.lan,offPct:off/g}});console.log(i,'fps',fps,JSON.stringify(res));await p.waitForTimeout(3200);if(i==0)await p.screenshot({path:'shots/end.png'})}
await p.evaluate('__g.bot=false;__g.startRide();__g.view=2');await p.waitForTimeout(3000);await p.screenshot({path:'shots/visor.png'});await b.close();
