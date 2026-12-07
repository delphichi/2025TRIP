'use strict';
// Narration keeps punctuation. Only already-segmented display captions use this policy.
const unitAtom='(?:[kMGTmunpμµ]?m|[kMmunpμµ]?s|[kmunpμµ]?g|[kMGTmunpμµ]?(?:Hz|Pa|J|W|V|A|N|C|F|Ω)|K|mol|cd|L|l|h|min)';
const unitPattern=new RegExp('^'+unitAtom+'[²³⁻¹⁰-⁹]*(?:[·/]'+unitAtom+'[²³⁻¹⁰-⁹]*)+$','u');
function normalizeSubtitle(value){
 if(typeof value!=='string')throw Error('字幕 text 必须为字符串');
 const input=value.replace(/\r\n?/g,'\n');
 if(/https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/i.test(input))
  throw Error('字幕包含网址或邮箱：请改写成口语，完整地址放在独立画面标签');
 if(/[=<>^*\\]|[A-Za-z][+#]|\+\+|-->/u.test(input))
  throw Error('字幕包含可能影响公式或专名含义的符号：请改写成口语或独立公式图示');
 const units=new Set();
 for(const match of input.matchAll(/[A-Za-zμµΩ][A-Za-z0-9μµΩ²³⁻¹⁰-⁹]*[./·_-][A-Za-zμµΩ][A-Za-z0-9μµΩ²³⁻¹⁰-⁹]*(?:[./·_-][A-Za-zμµΩ][A-Za-z0-9μµΩ²³⁻¹⁰-⁹]*)*/gu)){
  if(!unitPattern.test(match[0]))throw Error('字幕中的专名或公式符号无法安全自动处理：'+match[0]+'；请改写或改用画面标签');
  for(let i=match.index;i<match.index+match[0].length;i++)units.add(i);
 }
 let out='';
 for(let i=0;i<input.length;i++){
  const ch=input[i],prev=input[i-1]||'',next=input[i+1]||'';
  const digit=/[0-9０-９]/u;
  const left=input.slice(0,i).trimEnd().slice(-1),right=input.slice(i+1).trimStart()[0]||'';
  const betweenDigits=digit.test(left)&&digit.test(right);
  const numericSign=/[+\-−±＋－]/u.test(ch)&&digit.test(right);
  const numericRange=/[–—~～]/u.test(ch)&&betweenDigits;
  const decimal=/[.．]/u.test(ch)&&digit.test(next)&&(digit.test(prev)||!/[A-Za-z0-9０-９.．]/u.test(prev));
  const decimalOrRatio=decimal||/[:：/]/u.test(ch)&&betweenDigits;
  const percentage=/[%％‰‱]/u.test(ch)&&digit.test(left);
  const multiplication=/[×÷]/u.test(ch)&&betweenDigits;
  if(units.has(i)||numericSign||numericRange||decimalOrRatio||percentage||multiplication){out+=ch;continue;}
  // Replace separators rather than concatenate, so “1，2” never becomes “12”.
  if(/[\p{P}+−±~～×÷]/u.test(ch))out+=' ';else out+=ch;
 }
 out=out.split('\n').map(line=>line.replace(/[^\S\n]+/g,' ').trim()).filter(Boolean).join('\n');
 if(!/[\p{L}\p{N}]/u.test(out))throw Error('字幕去除普通标点后没有有效内容，请重写这一短句');
 return out;
}
function validateCaptions(captions,duration){
 if(!Array.isArray(captions))throw Error('字幕必须为按时序排列的数组');
 let end=0;
 for(const [i,c]of captions.entries()){
  if(!c||typeof c!=='object'||typeof c.start!=='number'||typeof c.end!=='number'||
   !Number.isFinite(c.start)||!Number.isFinite(c.end)||c.start<end||c.end<=c.start||c.end>duration)
   throw Error('字幕第 '+(i+1)+' 条时序重叠、越界或无效；start/end 必须是数字');
  normalizeSubtitle(c.text);end=c.end;
 }
 return captions;
}
function timestamp(seconds){
 const total=Math.round(seconds*1000),ms=total%1000,sec=Math.floor(total/1000)%60,min=Math.floor(total/60000)%60,hour=Math.floor(total/3600000);
 return [hour,min,sec].map(n=>String(n).padStart(2,'0')).join(':')+','+String(ms).padStart(3,'0');
}
function captionsToSrt(captions){
 return captions.map((c,i)=>(i+1)+'\n'+timestamp(c.start)+' --> '+timestamp(c.end)+'\n'+c.text+'\n').join('\n');
}
module.exports={normalizeSubtitle,validateCaptions,captionsToSrt};
