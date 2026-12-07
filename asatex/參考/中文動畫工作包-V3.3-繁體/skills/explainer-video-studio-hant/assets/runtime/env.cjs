const fs=require('node:fs'),path=require('node:path');
function browserPath(){
 const list=[process.env.HYPERFRAMES_BROWSER_PATH,process.env.CHROME_PATH,
 '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
 '/Applications/Chromium.app/Contents/MacOS/Chromium',
 process.env.PROGRAMFILES&&path.join(process.env.PROGRAMFILES,'Google/Chrome/Application/chrome.exe'),
 process.env['PROGRAMFILES(X86)']&&path.join(process.env['PROGRAMFILES(X86)'],'Microsoft/Edge/Application/msedge.exe'),
 process.env.LOCALAPPDATA&&path.join(process.env.LOCALAPPDATA,'Google/Chrome/Application/chrome.exe')];
 for(const dir of (process.env.PATH||'').split(path.delimiter))for(const file of ['google-chrome','google-chrome-stable','chromium','chromium-browser'])list.push(path.join(dir,file));
 return list.find(p=>p&&fs.existsSync(p))||null;
}
function binaries(){const ffmpeg=require('@ffmpeg-installer/ffmpeg').path,ffprobe=require('@ffprobe-installer/ffprobe').path;for(const p of [ffmpeg,ffprobe])if(process.platform!=='win32'){try{fs.accessSync(p,fs.constants.X_OK)}catch{fs.chmodSync(p,0o755)}}return{ffmpeg,ffprobe}}
function report(){const missing=[];if(Number(process.versions.node.split('.')[0])<22)missing.push('Node.js 22 或更新版本');for(const name of ['hyperframes','gsap','puppeteer-core','opencc-js','@ffmpeg-installer/ffmpeg','@ffprobe-installer/ffprobe'])try{require.resolve(name==='hyperframes'?name+'/package.json':name)}catch{missing.push('缺少 '+name+'；请在项目目录运行 npm run setup')}
 try{const runtime=require('./shared-runtime.cjs');runtime.verifyBinding(__dirname);runtime.verifyInstalled(__dirname,JSON.parse(fs.readFileSync(path.join(__dirname,'package-lock.json'),'utf8')))}catch(e){missing.push('共享依赖需检查：'+e.message+'；运行 npm run setup')}
 const browser=browserPath();if(!browser)missing.push('安装 Chrome/Chromium，或设置 HYPERFRAMES_BROWSER_PATH 为可执行文件路径');return{ready:missing.length===0,node:process.version,platform:process.platform,arch:process.arch,browser,missing,optional:'现有素材渲染不需要 Python。重新生成旁白/混音时，共用工作区内兼容 requirements-audio.txt 的 Python 虚拟环境；首次安装一次，见 references/setup-and-render.md。'};}
module.exports={browserPath,binaries,report};
