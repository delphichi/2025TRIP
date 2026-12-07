'use strict';
// Explicit experimental branches only. Normal revisions stay in the same project.
const fs=require('node:fs'),path=require('node:path'),{files}=require('../assets/runtime/project-files.cjs'),{importAsset}=require('../assets/runtime/import-asset.cjs');
const [sourceArg,destArg]=process.argv.slice(2);
if(!sourceArg||!destArg||sourceArg==='--help'){console.log('用法：node scripts/branch-project.cjs 已有工程 新分支目录\n只有确需保留可运行对照分支时使用；过滤渲染工具/输出/缓存，静态素材共享，源码独立。普通修改原位进行。');process.exit(sourceArg==='--help'?0:2)}
try{
 const source=path.resolve(sourceArg),dest=path.resolve(destArg);
 if(!fs.existsSync(path.join(source,'setup-runtime.cjs')))throw Error('源工程尚未支持共享环境；先按当前工作包迁移，不能直接复制旧版工程');
 if(fs.existsSync(dest))throw Error('目标已存在，未覆盖');
 if(dest.startsWith(source+path.sep))throw Error('不能在源工程内部建立分支');
 const local=path.join(source,'.studio-local.json'),settings=fs.existsSync(local)?JSON.parse(fs.readFileSync(local,'utf8')):{workspace:'..'};
 const workspace=path.resolve(source,settings.workspace||'..'),rel=path.relative(workspace,dest);
 if(!rel||rel.startsWith('..')||path.isAbsolute(rel))throw Error('分支须在原共享工作区内');
 const inputs=files(source); // Validate every symlink before writing anything.
 fs.mkdirSync(dest,{recursive:true});fs.writeFileSync(path.join(dest,'.studio-local.json'),JSON.stringify({workspace:path.relative(dest,workspace),assets:{}},null,2));
 for(const entry of inputs){
  if(entry.rel.startsWith('assets/')&&/\.(ttf|otf|woff2?|png|jpe?g|webp|svg|mp[34]|wav|flac|mov|webm)$/i.test(entry.rel))importAsset(dest,entry.file,entry.rel);
  else{const out=path.join(dest,entry.rel);fs.mkdirSync(path.dirname(out),{recursive:true});fs.copyFileSync(entry.file,out)}
 }
 console.log('已创建轻量分支：'+dest+'；执行 npm run setup 绑定同一环境。旧检查记录不继承，新分支仍须完整验收。');
}catch(e){console.error(e.message);process.exitCode=2}
