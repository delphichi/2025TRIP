// A/B 影片逐格：node render.mjs [still 秒,秒,…]  → video/raw.mp4 或 分鏡/s_秒.jpg
import {createRequire} from 'module';import {spawn} from 'child_process';import fs from 'fs';const rq=createRequire(new URL('../tropical-jetlag/package.json',import.meta.url));const{chromium}=rq('playwright');
const still=process.argv[2]==='still',W=(process.argv[3]||'').split(',').filter(Boolean).map(Number),PAGE=process.env.PAGE||'squirt01.html';
const b=await chromium.launch({channel:'chrome',headless:true,args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(new URL(PAGE,import.meta.url).href);await p.waitForFunction('window.READY');await p.evaluate(()=>document.fonts.ready);const TL=await p.evaluate('TL'),N=Math.round(TL.TOTAL*TL.FPS);
let ff;if(!still)ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','video/raw.mp4']);
const want=new Map(W.map((t,i)=>[Math.round(t*30),t])),t0=Date.now();
for(let i=0;i<N;i++){if(still&&![...want.keys()].some(k=>k>=i))break;await p.evaluate(`setFrame(${i})`);if(still){if(want.has(i))await p.screenshot({path:`分鏡/s_${want.get(i)}.jpg`,type:'jpeg',quality:85})}else{const s=await p.screenshot({type:'jpeg',quality:95});if(!ff.stdin.write(s))await new Promise(r=>ff.stdin.once('drain',r));if(i%300===0)console.log(i,N,((Date.now()-t0)/1000|0)+'s')}}
fs.writeFileSync('video/events.json',JSON.stringify({TL,EV:await p.evaluate('EV')}));if(ff){ff.stdin.end();await new Promise(r=>ff.on('close',r))}await b.close();console.log('done',(Date.now()-t0)/1000|0)
