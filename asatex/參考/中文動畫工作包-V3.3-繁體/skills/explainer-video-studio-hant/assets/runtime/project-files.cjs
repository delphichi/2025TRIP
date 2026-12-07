'use strict';
const fs=require('node:fs'),path=require('node:path'),{sha}=require('./shared-runtime.cjs');
const ignored=new Set(['node_modules','.hyperframes','.git','.venv','venv','__pycache__','.video-runtime','.video-assets','delivery','deliverables','交付','inputs']);
function files(root,{pack=false}={}){
 root=path.resolve(root);const realRoot=fs.realpathSync(root),list=[];
 const local=path.join(root,'.studio-local.json');const registry=fs.existsSync(local)?JSON.parse(fs.readFileSync(local,'utf8')).assets||{}:{};
 function walk(dir){
  for(const name of fs.readdirSync(dir).sort()){
   const file=path.join(dir,name),rel=path.relative(root,file).split(path.sep).join('/');
   if(ignored.has(name)||name==='qa'&&!pack||name.startsWith('.')&&name!=='.gitignore'||name==='PACKAGE-MANIFEST.json'||/\.(zip|pyc|pem|key|p12)$/i.test(name))continue;
   if(!rel.includes('/')&&/\.(mp4|mov|webm|wav|mp3)$/i.test(name))continue;
   if(rel.startsWith('qa/')&&!/^qa\/(report\.json|final-review\.md)$/.test(rel))continue;
   const info=fs.lstatSync(file);
   if(info.isSymbolicLink()){
    if(!rel.startsWith('assets/')||!registry[rel]||!fs.statSync(file).isFile())throw Error('未登记的外部素材链接，拒绝打包/指纹检查：'+rel);
    const data=fs.readFileSync(file);if(sha(data)!==registry[rel])throw Error('共享素材内容已改变：'+rel);
    list.push({rel,file,size:data.length,hash:registry[rel]});
   }else if(info.isDirectory())walk(file);
   else if(info.isFile()){
    const actual=fs.realpathSync(file);if(!actual.startsWith(realRoot+path.sep))throw Error('文件超出工程：'+rel);
    list.push({rel,file,size:info.size,hash:sha(fs.readFileSync(file))});
   }
  }
 }
 walk(root);return list;
}
module.exports={files};
