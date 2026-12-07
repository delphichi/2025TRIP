// Verify an exported video plus deterministic timeline seeking. Inspect the PNGs too.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),cp=require('node:child_process');
const {binaries,browserPath}=require('./env.cjs');
const {validateProject,validateEncodedVideo}=require('./duration-policy.cjs');
const {normalizeSubtitle,validateCaptions,captionsToSrt}=require('./subtitle-policy.cjs');
if(process.argv.includes('--help')){console.log('用法：node verify.cjs [output.mp4]\n输出 qa/report.json、网页关键帧和成片抽帧。需先 npm run setup 和渲染。');process.exit(0)}
(async()=>{
 const root=__dirname,video=path.resolve(root,process.argv[2]||'output.mp4'),qa=path.join(root,'qa');fs.mkdirSync(qa,{recursive:true});
 require('./artifact-state.cjs').invalidate('verify',root);
 const cfg=validateProject(root),{ffmpeg,ffprobe}=binaries(),inputFingerprint=require('./artifact-state.cjs').fingerprint(root);
 const sourceCaptions=JSON.parse(fs.readFileSync(path.join(root,'captions.source.json'),'utf8'));
 const displayCaptions=JSON.parse(fs.readFileSync(path.join(root,'captions.json'),'utf8'));
 validateCaptions(sourceCaptions,cfg.duration);validateCaptions(displayCaptions,cfg.duration);
 if(!['Hans','Hant'].includes(cfg.videoScript))throw Error('project.json.videoScript 必须为 Hans 或 Hant');
 const convert=require('opencc-js').Converter(cfg.videoScript==='Hant'?{from:'cn',to:'t'}:{from:'t',to:'cn'});
 const expected=sourceCaptions.map(c=>({...c,text:normalizeSubtitle(convert(c.text))}));
 if(JSON.stringify(displayCaptions)!==JSON.stringify(expected))throw Error('显示字幕与源稿的规范化结果不一致，请重新准备显示字幕');
 if(fs.readFileSync(path.join(root,'subtitles.srt'),'utf8')!==captionsToSrt(displayCaptions))throw Error('subtitles.srt 与显示字幕不一致，请重新导出');
 const info=JSON.parse(cp.execFileSync(ffprobe,['-v','error','-show_streams','-show_format','-of','json',video],{encoding:'utf8'}));const v=info.streams.find(x=>x.codec_type==='video'),a=info.streams.find(x=>x.codec_type==='audio');
 const report={duration:Number(info.format.duration),frames:Number(v.nb_frames),size:[v.width,v.height],fps:v.r_frame_rate,audio:!!a,errors:[],timelineDuration:null,repeatSeekIdentical:false,subjectiveListening:false};
 validateEncodedVideo(report,cfg);
 if(a){const pcm=cp.execFileSync(ffmpeg,['-v','error','-i',video,'-f','f32le','-ar','48000','-ac','2','-'],{maxBuffer:128*1024*1024});let peak=0,clips=0;for(let i=0;i<pcm.length;i+=4){const x=Math.abs(pcm.readFloatLE(i));peak=Math.max(peak,x);if(x>=1)clips++}report.audioPeakDbfs=20*Math.log10(Math.max(peak,1e-12));report.clippedSamples=clips}
 const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.wav':'audio/wav','.mp3':'audio/mpeg','.ttf':'font/ttf','.woff2':'font/woff2'};
 const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+decodeURIComponent(req.url.split('?')[0]));if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403);return res.end()}const target=file===root?path.join(root,'index.html'):file;fs.readFile(target,(e,data)=>{if(e){res.writeHead(404);return res.end()}res.setHeader('Content-Type',mime[path.extname(target)]||'application/octet-stream');res.end(data)})});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;try{browser=await require('puppeteer-core').launch({headless:true,executablePath:browserPath()});
 }catch(e){if(browser)await browser.close();await new Promise(r=>server.close(r));throw e}
 // A fresh page keeps the exact same init sequence as the renderer.
 try{const page=await browser.newPage();await page.setViewport({width:cfg.width,height:cfg.height});page.on('pageerror',e=>report.errors.push(e.message));await page.goto(`http://127.0.0.1:${server.address().port}/`,{waitUntil:'networkidle0'});await page.waitForFunction(()=>window.__timelines&&Object.values(window.__timelines).length>0);await page.evaluate(async()=>{if(window.__ready)await window.__ready;await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))});
 const seek=async t=>page.evaluate(async t=>{if(window.__setTime)window.__setTime(t);else Object.values(window.__timelines)[0].pause(t,false);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))},t);
 report.timelineDuration=await page.evaluate(()=>Object.values(window.__timelines)[0].duration());report.imagesLoaded=await page.evaluate(()=>[...document.images].every(x=>x.complete&&x.naturalWidth>0));
 const times=[.8,cfg.duration/3,cfg.duration*2/3,cfg.duration-.4];for(const [i,t]of times.entries()){await seek(t);await page.screenshot({path:path.join(qa,`browser-${i}.png`)});cp.execFileSync(ffmpeg,['-v','error','-ss',String(t),'-i',video,'-frames:v','1','-vf','scale=960:540','-y',path.join(qa,`video-${i}.jpg`)])}
 const state=()=>page.evaluate(()=>[...document.querySelectorAll('#root,#root *')].filter(e=>!(e instanceof HTMLMediaElement)).map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return [e.id,e.tagName,e.childElementCount?null:e.textContent,[r.x,r.y,r.width,r.height],s.transform,s.opacity,s.visibility,s.fontFamily,s.fontSize,s.fontWeight]}));const end=cfg.duration-.4;await seek(end);const stateA=await state(),first=await page.screenshot();await seek(1);await seek(end);const stateB=await state(),second=await page.screenshot();report.repeatSeekStateIdentical=JSON.stringify(stateA)===JSON.stringify(stateB);const sharp=require('sharp');const pixelsA=await sharp(first).raw().toBuffer(),pixelsB=await sharp(second).raw().toBuffer();report.repeatSeekIdentical=pixelsA.equals(pixelsB);if(!report.repeatSeekIdentical){fs.writeFileSync(path.join(qa,'repeat-a.png'),first);fs.writeFileSync(path.join(qa,'repeat-b.png'),second);report.changedChannels=pixelsA.reduce((n,x,i)=>n+(x!==pixelsB[i]),0)}
 }finally{await browser.close();await new Promise(r=>server.close(r))}
 report.pass=Math.abs(report.duration-cfg.duration)<1/cfg.fps+.001&&report.frames===Math.round(cfg.duration*cfg.fps)&&v.width===cfg.width&&v.height===cfg.height&&(!cfg.audio||report.audio)&&(!report.audio||report.clippedSamples===0)&&report.errors.length===0&&report.imagesLoaded&&Math.abs(report.timelineDuration-cfg.duration)<.01&&report.repeatSeekStateIdentical;
 report.warnings=report.repeatSeekIdentical?[]:['同一时间的浏览器像素存在差异，请对照 repeat-a/b.png；pass 仅代表数值、资源及重复定位后的 DOM/几何状态检查通过，非逐像素或主观画质认证。'];
 if(report.pass){report.provenance=require('./artifact-state.cjs').record('verify',root,video,inputFingerprint,['verify',path.relative(root,video)])}
 fs.writeFileSync(path.join(qa,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));if(!report.pass)process.exitCode=1;
})().catch(e=>{console.error(e.stack);process.exitCode=1});
