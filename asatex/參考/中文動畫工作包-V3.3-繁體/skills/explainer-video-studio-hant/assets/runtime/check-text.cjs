'use strict';
const fs=require('node:fs'),path=require('node:path'),{prepare}=require('./prepare-text.cjs');
function check(root=__dirname){
 const result=prepare(root),{output,captions,cfg}=result;
 if(!Object.values(output).some(x=>x.trim()))throw Error('画布尚无内容：先填写 screen-text.source.json 并实现已选分镜，不能把空白工程当作成片。');
 if(cfg.audio&&!fs.existsSync(path.join(root,'assets/audio/final-mix.wav')))throw Error('缺少配音母带：先生成旁白及混音，不得以静音替代有声任务');
 if(cfg.audio&&!captions.length)throw Error('有声任务尚无字幕，请从实际旁白生成 captions.source.json');
 return result;
}
module.exports={check};
if(require.main===module){
 try{const {mode}=check();console.log('显示字幕与同源 SRT、字幕时序、60 秒上限及 HTML 时长检查通过：'+mode+'。语义分句、硬编码文字、实际画面和声音仍需审核。')}
 catch(e){console.error(e.message);process.exitCode=2}
}
