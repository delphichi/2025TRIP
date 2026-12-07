'use strict';
const fs=require('node:fs'),path=require('node:path'),{files}=require('./project-files.cjs'),{exists}=require('./shared-runtime.cjs');
function pack(root,output){
 root=path.resolve(root);output=path.resolve(output);
 if(output===root||output.startsWith(root+path.sep))throw Error('ZIP 必须输出到工程目录之外，避免递归打包');
 if(exists(output))throw Error('ZIP 已存在，未覆盖；请指定新文件名');
 require('./check-text.cjs').check(root);
 const entries=files(root,{pack:true}),AdmZip=require('adm-zip'),archive=new AdmZip();
 for(const item of entries)archive.addFile(item.rel,fs.readFileSync(item.file));
 archive.addFile('PACKAGE-MANIFEST.json',Buffer.from(JSON.stringify({format:1,files:entries.map(({rel,size,hash})=>({path:rel,bytes:size,sha256:hash})),runtime:'解压后由 Agent 执行 npm run setup；默认共享工作区环境。首次独立迁移测试执行 npm run setup -- --local。'},null,2)));
 fs.mkdirSync(path.dirname(output),{recursive:true});const data=archive.toBuffer();
 const check=new AdmZip(data);if(!check.test())throw Error('ZIP 完整性检查失败');
 fs.writeFileSync(output,data,{flag:'wx'});
 return{output,bytes:data.length,files:entries.length,materializedAssetLinks:entries.filter(x=>fs.lstatSync(x.file).isSymbolicLink()).length};
}
module.exports={pack};
if(require.main===module){try{const args=process.argv.slice(2);if(args.length!==1||args[0]==='--help'){console.log('用法：npm run pack -- ../交付/当前段-源工程.zip\n保留源码、实际素材、母带、字体、许可与核验摘要；实体化已登记素材链接；排除依赖/缓存/QA截图/顶层成片/输入原件。不覆盖已有ZIP。');process.exit(args[0]==='--help'?0:2)}console.log(JSON.stringify(pack(__dirname,args[0]),null,2))}catch(e){console.error(e.message);process.exitCode=2}}
