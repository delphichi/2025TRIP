// Convert display strings only. Narration and captions.source.json remain untouched.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const {validateProject}=require('./duration-policy.cjs');
const {normalizeSubtitle,validateCaptions,captionsToSrt}=require('./subtitle-policy.cjs');
function prepare(root=__dirname){
 const cfg=validateProject(root),mode=cfg.videoScript;
 if(!['Hans','Hant'].includes(mode))throw Error('project.json.videoScript 必须为 Hans 或 Hant');
 const cc=require('opencc-js').Converter(mode==='Hant'?{from:'cn',to:'t'}:{from:'t',to:'cn'});
 const convert=s=>/^https?:\/\//i.test(s)?s:cc(s);
 const source=JSON.parse(fs.readFileSync(path.join(root,'screen-text.source.json'),'utf8'));
 for(const [key,value]of Object.entries(source))if(typeof value!=='string')throw Error('屏幕文案必须为字符串：'+key);
 const output=Object.fromEntries(Object.entries(source).map(([k,v])=>[k,convert(v)]));
 const rawCaptions=JSON.parse(fs.readFileSync(path.join(root,'captions.source.json'),'utf8'));
 validateCaptions(rawCaptions,cfg.duration);
 const captions=rawCaptions.map(c=>({...c,text:normalizeSubtitle(convert(c.text))}));
 validateCaptions(captions,cfg.duration);
 for(const [name,data]of [['screen-text.json',output],['captions.json',captions]])
  fs.writeFileSync(path.join(root,name),JSON.stringify(data,null,2));
 fs.writeFileSync(path.join(root,'subtitles.srt'),captionsToSrt(captions));
 return{mode,output,captions,cfg};
}
module.exports={prepare};
if(require.main===module){
 try{const r=prepare();console.log('已生成'+(r.mode==='Hant'?'繁体':'简体')+'显示文字、无普通标点字幕及同源 subtitles.srt；原旁白和字幕源稿保持不变。')}
 catch(e){console.error(e.message);process.exitCode=2}
}
