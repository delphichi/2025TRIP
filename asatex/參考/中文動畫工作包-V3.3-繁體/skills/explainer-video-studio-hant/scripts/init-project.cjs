const fs=require('node:fs'),path=require('node:path');
const {validateDuration}=require('../assets/runtime/duration-policy.cjs');
const {importAsset}=require('../assets/runtime/import-asset.cjs');
const args=process.argv.slice(2),root=path.resolve(__dirname,'..');
if(!args[0]||args[0]==='--help'){console.log('用法：node scripts/init-project.cjs <新的项目目录> [--duration 秒数] [--workspace 共享工作区]\n仅创建轻量脚本与空白画布，字体共享，不复制 node_modules 或成片模板。默认工作区为工程父目录。');process.exit(args[0]==='--help'?0:2)}
const dest=path.resolve(args[0]),idx=args.indexOf('--duration'),duration=idx<0?15:Number(args[idx+1]);
try{validateDuration(duration)}catch(e){console.error(e.message);process.exit(2)}
let workspace=path.dirname(dest);
for(let i=1;i<args.length;i++){if(!['--duration','--workspace'].includes(args[i])||!args[i+1]){console.error('参数不完整或不支持：'+args[i]);process.exit(2)}if(args[i]==='--workspace')workspace=path.resolve(args[i+1]);i++}
const relative=path.relative(workspace,dest);
if(!relative||relative.startsWith('..')||path.isAbsolute(relative)){console.error('共享工作区必须是工程的父目录或祖先目录');process.exit(2)}
if(fs.existsSync(dest)){console.error('目标已存在，未覆盖：'+dest);process.exit(2)}
const cfg=JSON.parse(fs.readFileSync(path.join(root,'defaults.json'),'utf8'));
fs.mkdirSync(dest,{recursive:true});
// Only the checked-in runtime source files belong in each project, never installed tools.
for(const file of fs.readdirSync(path.join(root,'assets/runtime'),{withFileTypes:true})){
 if(file.isFile()&&/\.(cjs|py|json|txt)$/.test(file.name)&&!file.name.startsWith('.'))fs.copyFileSync(path.join(root,'assets/runtime',file.name),path.join(dest,file.name));
}
fs.mkdirSync(path.join(dest,'assets/audio'),{recursive:true});
fs.writeFileSync(path.join(dest,'.studio-local.json'),JSON.stringify({workspace:path.relative(dest,workspace),assets:{}},null,2));
importAsset(dest,path.join(root,'assets/fonts',cfg.font_file),'assets/'+cfg.font_file);
fs.copyFileSync(path.join(root,'assets/licenses',cfg.font_license||'Noto-OFL.txt'),path.join(dest,'assets/FONT-LICENSE.txt'));
fs.cpSync(path.join(root,'assets/production-forms'),path.join(dest,'planning'),{recursive:true});
fs.writeFileSync(path.join(dest,'project.json'),JSON.stringify({duration,width:1920,height:1080,fps:30,audio:true,videoScript:cfg.video_script,language:cfg.video_language},null,2));
for(const [name,data]of Object.entries({'screen-text.source.json':{title:''},'captions.source.json':[],'narration.json':[]}))fs.writeFileSync(path.join(dest,name),JSON.stringify(data,null,2));
fs.writeFileSync(path.join(dest,'index.html'),`<!doctype html><html lang="${cfg.video_language}"><head><meta charset="utf-8"><title>自定义视频画布</title><style>@font-face{font-family:'Video Sans';src:url('assets/${cfg.font_file}') format('truetype');font-weight:100 900;font-display:block}*{box-sizing:border-box}html,body{margin:0;overflow:hidden;font-family:'Video Sans',sans-serif}#root{width:1920px;height:1080px;position:relative;background:#fff}#caption{position:absolute;bottom:60px;left:80px;right:80px;text-align:center;font-size:40px}</style><script src="node_modules/gsap/dist/gsap.min.js"></script></head><body><main id="root" data-composition-id="custom" data-start="0" data-duration="${duration}" data-width="1920" data-height="1080" data-fps="30"><audio id="soundtrack" src="assets/audio/final-mix.wav" data-start="0" data-duration="${duration}" data-track-index="1"></audio><!-- Agent 根据分镜创建图形，展示文案使用 data-text-key 绑定 --> <div data-text-key="title"></div><div id="caption"></div></main><script src="motion.js"></script><script>window.__timelines=window.__timelines||{};</script></body></html>`);
fs.writeFileSync(path.join(dest,'motion.js'),`// 空白技术画布；Agent 必须根据用户选定的动效重新编排镜头。
const DURATION=${duration},clock={t:0};let captions=[];
function renderAt(t){const c=captions.find(c=>t>=c.start&&t<c.end);document.getElementById('caption').textContent=c?.text||'';}
const timeline=gsap.timeline({paused:true}).to(clock,{t:DURATION,duration:DURATION,ease:'none',onUpdate:()=>renderAt(clock.t)});
window.__timelines={custom:timeline};window.__setTime=t=>{timeline.pause(t,false);renderAt(t)};
window.__ready=Promise.all([fetch('screen-text.json').then(r=>r.json()),fetch('captions.json').then(r=>r.json()),document.fonts.ready]).then(async([copy,caps])=>{captions=caps;document.querySelectorAll('[data-text-key]').forEach(e=>e.textContent=copy[e.dataset.textKey]??'');renderAt(0);await document.fonts.load('400 48px \"Video Sans\"');await document.fonts.ready});
`);
fs.writeFileSync(path.join(dest,'.gitignore'),'node_modules/\n.hyperframes/\n.studio-local.json\n.video-runtime/\n.video-assets/\n.venv/\n__pycache__/\nqa/*.png\nqa/*.jpg\n*.zip\noutput.mp4\n');
console.log('已创建轻量空白项目：'+dest+'\n视频文字：'+cfg.video_script+'；先 npm run setup，再 doctor。共享工作区：'+workspace+'。填写内容/分镜/声音后再 check、render、verify。');
