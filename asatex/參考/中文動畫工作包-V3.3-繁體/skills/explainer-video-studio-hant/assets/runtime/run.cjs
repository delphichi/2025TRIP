const path=require('node:path'),{spawn}=require('node:child_process'),{report,binaries}=require('./env.cjs');
const args=process.argv.slice(2);
if(!args.length||args[0]==='--help'){console.log('命令：node run.cjs check | preview | render --quality looks --workers 2 --output output.mp4\n先 npm run setup，再 node doctor.cjs。浏览器路径可通过 HYPERFRAMES_BROWSER_PATH 指定。');process.exit(0)}
// A small wrapper for this project's checked entry; do not forward alternative
// directories, compositions or arbitrary entry-changing CLI options.
const entryMessage='此包装器只处理当前工程 index.html；请进入对应项目目录后运行 npm run check / npm run render。render 仅支持 --quality、--workers、--output 参数。';
const valueOptions=new Set(args[0]==='render'?['--quality','-q','--workers','-w','--output','-o']:[]);
try{
 if(!['check','preview','render'].includes(args[0]))throw Error(entryMessage);
 for(let i=1;i<args.length;i++){
  const token=args[i],equal=token.indexOf('='),name=equal<0?token:token.slice(0,equal);
  if(token==='--help'||token==='-h')continue;
  if(!valueOptions.has(name))throw Error(entryMessage);
  const value=equal<0?args[++i]:token.slice(equal+1);
  if(!value||value.startsWith('-'))throw Error(entryMessage);
 }
}catch(e){console.error(e.message);process.exit(2)}
if(['check','render'].includes(args[0]))require('./artifact-state.cjs').invalidate(args[0],__dirname);
// Direct node run.cjs render must enforce the same guards as npm run render.
try{if(['render','check','preview'].includes(args[0]))require('./check-text.cjs').check(__dirname)}
catch(e){console.error(e.message);process.exit(2)}
const status=report();if(!status.ready){console.error(status.missing.join('\n'));process.exit(2)}
const {ffmpeg,ffprobe}=binaries();const env={...process.env,DO_NOT_TRACK:'1',HYPERFRAMES_NO_TELEMETRY:'1',HYPERFRAMES_BROWSER_PATH:status.browser,HYPERFRAMES_FFMPEG_PATH:ffmpeg,HYPERFRAMES_FFPROBE_PATH:ffprobe,PATH:[path.dirname(ffmpeg),path.dirname(ffprobe),path.dirname(process.execPath),process.env.PATH].join(path.delimiter)};
const inputFingerprint=require('./artifact-state.cjs').fingerprint(__dirname);
const child=spawn(process.execPath,[path.join(__dirname,'node_modules/hyperframes/bin/hyperframes.mjs'),...args],{cwd:__dirname,env,stdio:'inherit'});child.on('error',e=>{console.error(e.message);process.exitCode=1});child.on('exit',c=>{
 process.exitCode=c??1;
 if(c===0&&['check','render'].includes(args[0])){
  try{
   let output='output.mp4';for(let i=1;i<args.length;i++){if(['--output','-o'].includes(args[i]))output=args[i+1];else if(args[i].startsWith('--output=')||args[i].startsWith('-o='))output=args[i].slice(args[i].indexOf('=')+1)}
   require('./artifact-state.cjs').record(args[0],__dirname,args[0]==='render'?path.resolve(__dirname,output):null,inputFingerprint,args);
  }catch(e){console.error('记录输入指纹失败：'+e.message);process.exitCode=1}
 }
});
