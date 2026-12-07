'use strict';
const fs=require('node:fs'),path=require('node:path'),{files}=require('./project-files.cjs'),{sha}=require('./shared-runtime.cjs');
function fingerprint(root=__dirname){
 const rows=files(root).map(({rel,hash})=>[rel,hash]);
 const {browserPath}=require('./env.cjs'),browser=browserPath(),stat=browser&&fs.statSync(browser);
 const env={node:process.version,platform:process.platform,arch:process.arch,browser,browserMtime:stat?.mtimeMs,browserSize:stat?.size,rendererFlags:process.env.HYPERFRAMES_BROWSER_ARGS||null};
 return sha(JSON.stringify({rows,env}));
}
function record(stage,root=__dirname,output=null,expected=null,command=null){
 const qa=path.join(root,'qa');fs.mkdirSync(qa,{recursive:true});
 const current=fingerprint(root);if(expected&&expected!==current)throw Error('检查/渲染期间工程输入发生变化，结果不能标为当前版本，请重新运行受影响步骤');
 const value={stage,inputSha256:current,command,output:output&&path.relative(root,output),outputSha256:output&&sha(fs.readFileSync(output)),recordedAt:new Date().toISOString()};
 fs.writeFileSync(path.join(qa,stage+'-state.json'),JSON.stringify(value,null,2));return value;
}
function invalidate(stage,root=__dirname){
 if(!['check','render','verify'].includes(stage))throw Error('未知检查阶段');
 fs.rmSync(path.join(root,'qa',stage+'-state.json'),{force:true});
}
function status(root=__dirname){
 const input=fingerprint(root),stages={};
 for(const stage of ['check','render','verify']){
  const file=path.join(root,'qa',stage+'-state.json');if(!fs.existsSync(file)){stages[stage]={current:false,reason:'无成功记录'};continue}
  const value=JSON.parse(fs.readFileSync(file,'utf8')),output=value.output&&path.resolve(root,value.output);
  stages[stage]={current:value.inputSha256===input&&(!output||fs.existsSync(output)&&sha(fs.readFileSync(output))===value.outputSha256),command:value.command,recordedAt:value.recordedAt};
 }
 return{inputSha256:input,stages,note:'只说明本机输入与文件是否变化；不替代内容核验、逐镜审阅、字幕全文核对、用户预览确认或主观试听。外链资源变化需另外核对。命令本身不会跳过检查或渲染。'};
}
module.exports={fingerprint,record,status,invalidate};
if(require.main===module){try{console.log(JSON.stringify(status(),null,2))}catch(e){console.error(e.message);process.exitCode=2}}
