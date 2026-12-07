'use strict';
const fs=require('node:fs'),path=require('node:path'),{sha,exists}=require('./shared-runtime.cjs');
function importAsset(root,source,relative){
 root=path.resolve(root);source=path.resolve(source);
 const target=path.resolve(root,relative),rel=path.relative(root,target);
 if(!rel.startsWith('assets'+path.sep))throw Error('素材目标必须在工程 assets/ 内');
 if(exists(target))throw Error('素材目标已存在，未覆盖；修改素材时使用新文件名并更新引用');
 const local=path.join(root,'.studio-local.json'),config=JSON.parse(fs.readFileSync(local,'utf8'));
 const workspace=path.resolve(root,config.workspace),hash=sha(fs.readFileSync(source));
 const stored=path.join(workspace,'.video-assets',hash,'asset'+path.extname(source).toLowerCase());
 fs.mkdirSync(path.dirname(stored),{recursive:true});
 if(!fs.existsSync(stored)){try{fs.copyFileSync(source,stored,fs.constants.COPYFILE_EXCL);fs.chmodSync(stored,0o444)}catch(e){if(e.code!=='EEXIST')throw e}}
 if(sha(fs.readFileSync(stored))!==hash)throw Error('共享素材已损坏，不得静默复用');
 fs.mkdirSync(path.dirname(target),{recursive:true});
 try{fs.symlinkSync(path.relative(path.dirname(target),stored),target,'file')}catch(e){throw Error('不能创建共享素材链接；请配置符号链接权限后重试，不自动复制大文件：'+e.message)}
 config.assets=config.assets||{};config.assets[rel.split(path.sep).join('/')]=hash;
 fs.writeFileSync(local,JSON.stringify(config,null,2));return{relative:rel,sha256:hash,bytes:fs.statSync(stored).size};
}
module.exports={importAsset};
if(require.main===module){try{const [source,target]=process.argv.slice(2);if(!source||!target||source==='--help'){console.log('用法：node import-asset.cjs 已授权且不会原位修改的素材 assets/文件名\n按内容存一份，工程用链接引用；输出ZIP时自动实体化。许可证仍须登记。');process.exit(source==='--help'?0:2)}console.log(JSON.stringify(importAsset(__dirname,source,target),null,2))}catch(e){console.error(e.message);process.exitCode=2}}
