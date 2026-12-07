'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const sha=data=>crypto.createHash('sha256').update(data).digest('hex');
const readJson=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const exists=file=>{try{fs.lstatSync(file);return true}catch(e){if(e.code==='ENOENT')return false;throw e}};
function identity(root){return `${process.platform}-${process.arch}-node${process.versions.node.split('.')[0]}-${sha(fs.readFileSync(path.join(root,'package-lock.json'))).slice(0,24)}`}
function verifyBinding(root){
 const file=path.join(root,'.studio-local.json'),config=fs.existsSync(file)?readJson(file):{};
 if(config.runtimeKey&&config.runtimeKey!==identity(root))throw Error('环境指纹已变化；由 Agent 只移除本工程旧 node_modules 链接后重新 setup，保留共享池。若为实体目录，先确认迁移方案，不能直接删除');
}
function assertManifest(root){
 const pkg=readJson(path.join(root,'package.json')),lock=readJson(path.join(root,'package-lock.json'));
 const sorted=o=>JSON.stringify(Object.entries(o||{}).sort(([a],[b])=>a.localeCompare(b)));
 if(sorted(pkg.dependencies)!==sorted(lock.packages[''].dependencies))throw Error('package.json 依赖与锁文件不一致；先更新锁文件，不能复用旧环境');
 return lock;
}
function verifyInstalled(root,lock){
 const modules=path.join(root,'node_modules');
 const installed=readJson(path.join(modules,'.package-lock.json'));
 for(const [name,version]of Object.entries(lock.packages[''].dependencies)){
  if(readJson(path.join(modules,name,'package.json')).version!==version)throw Error('依赖版本不符：'+name);
 }
 for(const [key,entry]of Object.entries(lock.packages)){
  if(!key)continue;
  const got=installed.packages[key];
  if(!got){if(entry.optional)continue;throw Error('依赖不完整：'+key)}
  if(got.version!==entry.version||got.integrity!==entry.integrity||!fs.existsSync(path.join(root,key,'package.json')))throw Error('依赖锁不匹配：'+key);
 }
 return fs.realpathSync(modules);
}
function linkDirectory(source,target){fs.symlinkSync(process.platform==='win32'?source:path.relative(path.dirname(target),source),target,process.platform==='win32'?'junction':'dir')}
function setup(root,{local=false,reuseFrom=null,install=true}={}){
 root=path.resolve(root);if(Number(process.versions.node.split('.')[0])<22)throw Error('需要 Node.js 22 或更新版本');
 const lock=assertManifest(root),key=identity(root),localFile=path.join(root,'.studio-local.json');
 const settings=fs.existsSync(localFile)?readJson(localFile):{workspace:'..'};
 const workspace=path.resolve(root,settings.workspace||'..');
 const relative=path.relative(workspace,root);
 if(!relative||relative.startsWith('..')||path.isAbsolute(relative))throw Error('共享工作区必须是工程的父目录或祖先目录');
 const target=path.join(root,'node_modules');
 if(exists(target)){
  // A portable/local check must not silently validate a link to the author's machine.
  if(local&&fs.lstatSync(target).isSymbolicLink())throw Error('--local 要求全新解压且没有 node_modules 的目录，不修改现有链接');
  verifyBinding(root);
  verifyInstalled(root,lock);return{reused:true,key,modules:fs.realpathSync(target)};
 }
 const pool=local?root:path.join(workspace,'.video-runtime',key);
 if(!local)fs.mkdirSync(pool,{recursive:true});
 const mutex=path.join(pool,'.setup-lock');
 try{fs.mkdirSync(mutex)}catch(e){if(e.code==='EEXIST')throw Error('该共享环境正在安装或上次中断；检查 .setup-lock 后重试，不并发重装');throw e}
 try{
  if(!local){
   for(const file of ['package.json','package-lock.json']){
    const out=path.join(pool,file);if(!fs.existsSync(out))fs.copyFileSync(path.join(root,file),out);
   }
  }
  const poolModules=path.join(pool,'node_modules');
  const alreadyInstalled=exists(poolModules);
  if(alreadyInstalled)verifyInstalled(pool,lock);
  else if(reuseFrom){
   const donor=path.resolve(reuseFrom);
   if(identity(donor)!==key)throw Error('现有环境锁文件不一致，拒绝复用');
   const actual=verifyInstalled(donor,lock);
   if(local)throw Error('--local 必须独立安装，不能同时 --reuse-from');
   linkDirectory(actual,poolModules);
  }else{
   if(!install)throw Error('共享环境尚未安装');
   const npm=process.platform==='win32'?'npm.cmd':'npm';
   const result=cp.spawnSync(npm,['ci','--no-audit','--no-fund'],{cwd:pool,stdio:'inherit',shell:process.platform==='win32'});
   if(result.error)throw result.error;if(result.status!==0)throw Error('依赖安装失败；保留日志，未建立工程链接');
  }
  const actual=verifyInstalled(pool,lock);
  if(!local)linkDirectory(poolModules,target);
  settings.runtimeKey=key;fs.writeFileSync(localFile,JSON.stringify(settings,null,2));
  return{reused:!!reuseFrom||alreadyInstalled,key,modules:actual};
 }finally{fs.rmdirSync(mutex)}
}
module.exports={setup,identity,verifyInstalled,verifyBinding,sha,exists,linkDirectory};
