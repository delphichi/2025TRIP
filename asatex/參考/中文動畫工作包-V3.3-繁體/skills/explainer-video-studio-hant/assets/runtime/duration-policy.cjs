'use strict';
const fs=require('node:fs'),path=require('node:path');
// Per production project. Deliberately not a configurable bypass.
const MAX_SECONDS=60;
function validateDuration(duration){
 if(typeof duration!=='number'||!Number.isFinite(duration)||duration<=0||duration>MAX_SECONDS)
  throw Error('单次制作时长必须是大于 0 且不超过 60 秒的数字；超过一分钟请先拆分并确认当前段，不得自动截断内容');
 return duration;
}
function validateConfig(cfg){
 if(!cfg||typeof cfg!=='object')throw Error('project.json 无效');
 validateDuration(cfg.duration);
 if(typeof cfg.fps!=='number'||!Number.isFinite(cfg.fps)||cfg.fps<=0)throw Error('project.json.fps 帧率必须为正数');
 return cfg;
}
function attributes(tag){
 const result={};
 for(const m of tag.matchAll(/([:\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>\x60]+))/g)){
  const key=m[1].toLowerCase();
  if(Object.hasOwn(result,key))throw Error('HTML 存在重复属性：'+key);
  result[key]=m[2]??m[3]??m[4];
 }
 return result;
}
function htmlNumber(value,name){
 if(typeof value!=='string'||!value.trim()||!Number.isFinite(Number(value)))throw Error('HTML '+name+' 时长/帧率声明无效');
 return Number(value);
}
function validateHtml(html,cfg){
 const clean=html.replace(/<!--[\s\S]*?-->/g,'').replace(/<script\b[\s\S]*?<\/script\s*>/gi,'');
 const tags=[...clean.matchAll(/<[A-Za-z][^>]*>/g)].map(m=>attributes(m[0]));
 const root=tags.find(a=>a.id==='root'&&Object.hasOwn(a,'data-composition-id'));
 if(!root)throw Error('HTML 必须有 id="root" 的根 composition 和明确的 data-duration');
 const duration=htmlNumber(root['data-duration'],'data-duration');
 validateDuration(duration);
 if(Math.abs(duration-cfg.duration)>1e-7)throw Error('HTML 根时长与 project.json.duration 不一致');
 if(htmlNumber(root['data-start']??'0','data-start')!==0)throw Error('HTML 根 composition 必须从 0 秒开始');
 if(Object.hasOwn(root,'data-fps')&&htmlNumber(root['data-fps'],'data-fps')!==cfg.fps)throw Error('HTML 帧率与 project.json.fps 不一致');
 for(const a of tags.filter(a=>Object.hasOwn(a,'data-duration'))){
  const d=htmlNumber(a['data-duration'],'data-duration'),start=htmlNumber(a['data-start']??'0','data-start');
  if(d<=0||start<0||d>MAX_SECONDS||start+d>cfg.duration+1e-7)throw Error('HTML 轨道时长越界；每段总长必须不超过 60 秒并位于项目内');
 }
 return cfg;
}
function validateProject(root){
 const cfg=validateConfig(JSON.parse(fs.readFileSync(path.join(root,'project.json'),'utf8')));
 validateHtml(fs.readFileSync(path.join(root,'index.html'),'utf8'),cfg);
 return cfg;
}
function validateEncodedVideo(media,cfg){
 validateConfig(cfg);
 const [num,den=1]=String(media.fps).split('/').map(Number),fps=num/den;
 if(!Number.isFinite(fps)||fps<=0||Math.abs(fps-cfg.fps)>1e-6)throw Error('成片帧率 fps 与项目不一致');
 if(!Number.isInteger(media.frames)||media.frames<=0||media.frames>Math.floor(MAX_SECONDS*fps+1e-7))
  throw Error('成片帧数无效或超过 60 秒上限');
 if(media.frames!==Math.round(cfg.duration*fps))throw Error('成片帧数与项目时长不一致');
 if(typeof media.duration!=='number'||!Number.isFinite(media.duration)||media.duration<=0||
  Math.abs(media.duration-cfg.duration)>=1/fps||media.duration>=MAX_SECONDS+1/fps)
  throw Error('成片时长与项目不一致或超过 60 秒上限；仅容许小于一帧的封装误差');
 return true;
}
module.exports={MAX_SECONDS,validateDuration,validateConfig,validateHtml,validateProject,validateEncodedVideo};
