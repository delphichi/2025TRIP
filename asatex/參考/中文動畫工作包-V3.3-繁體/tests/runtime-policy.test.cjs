'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process');
const kit=path.resolve(__dirname,'..');
const skill=path.join(kit,'skills',fs.readdirSync(path.join(kit,'skills'))[0]);
const runtime=path.join(skill,'assets/runtime');
function fixture(t,overrides={}){
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'video-policy-'));
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 fs.cpSync(runtime,root,{recursive:true});
 const cfg={duration:20,fps:30,width:1920,height:1080,audio:false,videoScript:'Hans',...overrides};
 fs.writeFileSync(path.join(root,'project.json'),JSON.stringify(cfg));
 fs.writeFileSync(path.join(root,'screen-text.source.json'),JSON.stringify({title:'冰立方'}));
 fs.writeFileSync(path.join(root,'captions.source.json'),JSON.stringify([{start:0.25,end:3.5,text:'看，微光亮起来了！'}]));
 fs.writeFileSync(path.join(root,'narration.json'),JSON.stringify([{text:'看，微光亮起来了！'}]));
 fs.writeFileSync(path.join(root,'index.html'),`<main id="root" data-composition-id="custom" data-start="0" data-duration="${cfg.duration}" data-fps="30"></main>`);
 return root;
}
function run(root,file,args=[]){return cp.spawnSync(process.execPath,[path.join(root,file),...args],{encoding:'utf8',env:process.env});}
function read(root,file){return fs.readFileSync(path.join(root,file),'utf8');}
function caps(root,value){fs.writeFileSync(path.join(root,'captions.source.json'),JSON.stringify(value));}
function ok(result){assert.equal(result.status,0,result.stderr||result.stdout);}
function rejected(result,pattern){assert.notEqual(result.status,0);assert.match(result.stderr+result.stdout,pattern);}

test('prepare removes ordinary punctuation without mutating sources or timing and exports matching SRT',t=>{
 const root=fixture(t),source=read(root,'captions.source.json'),narration=read(root,'narration.json');
 ok(run(root,'prepare-text.cjs'));
 assert.deepEqual(JSON.parse(read(root,'captions.json')),[{start:0.25,end:3.5,text:'看 微光亮起来了'}]);
 assert.equal(read(root,'subtitles.srt'),'1\n00:00:00,250 --> 00:00:03,500\n看 微光亮起来了\n');
 assert.equal(read(root,'captions.source.json'),source);assert.equal(read(root,'narration.json'),narration);
 const displayed=read(root,'captions.json'),srt=read(root,'subtitles.srt');
 ok(run(root,'prepare-text.cjs'));assert.equal(read(root,'captions.json'),displayed);assert.equal(read(root,'subtitles.srt'),srt);
});
test('subtitle separation does not merge numbers and scientific notation remains meaningful',t=>{
 const root=fixture(t);caps(root,[{start:0,end:8,text:'1，2；3.14，−20.5℃，80%，1:30，1:100，10–20，m/s，10⁻³。\n2026. 然后，+5。'}]);
 ok(run(root,'prepare-text.cjs'));
 assert.equal(JSON.parse(read(root,'captions.json'))[0].text,'1 2 3.14 −20.5℃ 80% 1:30 1:100 10–20 m/s 10⁻³\n2026 然后 +5');
});
test('target script conversion happens before subtitle punctuation formatting',t=>{
 const root=fixture(t,{videoScript:'Hant'});caps(root,[{start:0,end:2,text:'这个探测器，能看见什么？'}]);ok(run(root,'prepare-text.cjs'));
 assert.equal(JSON.parse(read(root,'captions.json'))[0].text,'這個探測器 能看見什麼');
});
test('leading decimals, spaced negative numbers and ranges, and fullwidth figures never lose meaning',t=>{
 const root=fixture(t);
 caps(root,[{start:0,end:8,text:'.5%，− 20.5℃，10 – 20，２０．５％，2026. 然后。'}]);
 ok(run(root,'prepare-text.cjs'));
 assert.equal(JSON.parse(read(root,'captions.json'))[0].text,'.5% − 20.5℃ 10 – 20 ２０．５％ 2026 然后');
});
test('empty punctuation-only captions and ambiguous formulas are refused instead of silently damaged',t=>{
 const root=fixture(t);
 for(const value of ['……？！','E=mc^2','访问 https://example.com/a','C++']){
  caps(root,[{start:0,end:2,text:value}]);rejected(run(root,'prepare-text.cjs'),/字幕|符号|改写/);
 }
});
test('subtitle times reject strings, overlap, nonfinite values and end past project',t=>{
 const root=fixture(t);
 for(const value of [[{start:'0',end:2,text:'有效内容'}],[{start:0,end:null,text:'有效内容'}],[{start:0,end:2,text:'第一句'},{start:1,end:3,text:'第二句'}],[{start:0,end:20.1,text:'有效内容'}]]){
  caps(root,value);rejected(run(root,'prepare-text.cjs'),/字幕|时序/);
 }
});
test('initialization refuses long or malformed durations before creating any project',t=>{
 const base=fs.mkdtempSync(path.join(os.tmpdir(),'video-init-'));t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
 for(const [i,duration]of ['61','130','NaN','0','-1','Infinity'].entries()){
  const dest=path.join(base,'p'+i),result=run(path.join(skill,'scripts'),'init-project.cjs',[dest,'--duration',duration]);
  rejected(result,/时长|60/);assert.equal(fs.existsSync(dest),false);
 }
});
test('initialization accepts exactly 60 seconds and carries policy modules into the project',t=>{
 const base=fs.mkdtempSync(path.join(os.tmpdir(),'video-init-'));t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
 const dest=path.join(base,'one');ok(run(path.join(skill,'scripts'),'init-project.cjs',[dest,'--duration','60']));
 assert.equal(JSON.parse(read(dest,'project.json')).duration,60);
 assert.ok(fs.existsSync(path.join(dest,'subtitle-policy.cjs')));assert.ok(fs.existsSync(path.join(dest,'duration-policy.cjs')));
});
test('check and direct render reject a project over 60 seconds even if maxDuration is overridden',t=>{
 const root=fixture(t,{duration:130,maxDuration:999});
 for(const [file,args]of [['check-text.cjs',[]],['run.cjs',['render']],['run.cjs',['check']],['verify.cjs',['missing.mp4']]])rejected(run(root,file,args),/60/);
});
test('project duration must be a positive finite number, not a numeric string',t=>{
 for(const duration of ['20',null,0,-1]){
  const root=fixture(t,{duration});rejected(run(root,'check-text.cjs'),/时长|duration/);
 }
});
test('check and direct render refuse HTML duration that disagrees with safe project config',t=>{
 const root=fixture(t,{duration:60});fs.writeFileSync(path.join(root,'index.html'),'<main id="root" data-composition-id="custom" data-start="0" data-duration="130" data-fps="30"></main>');
 for(const [file,args]of [['check-text.cjs',[]],['run.cjs',['render']],['verify.cjs',['missing.mp4']]])rejected(run(root,file,args),/HTML|60|一致/);
});
test('metadata checks permit less than one frame packaging overhead but never extra frames',()=>{
 const modulePath=path.join(runtime,'duration-policy.cjs');assert.ok(fs.existsSync(modulePath),'encoded-video duration policy is missing');
 const {validateEncodedVideo}=require(modulePath),cfg={duration:60,fps:30};
 const base={duration:60.02,frames:1800,fps:'30/1'};
 assert.doesNotThrow(()=>validateEncodedVideo(base,cfg));
 assert.throws(()=>validateEncodedVideo({...base,frames:1801},cfg),/帧|60/);
 assert.throws(()=>validateEncodedVideo({...base,duration:60.04},cfg),/时长|60/);
 assert.throws(()=>validateEncodedVideo({...base,fps:'60/1'},cfg),/帧率|fps/);
 assert.throws(()=>validateEncodedVideo({...base,frames:NaN},cfg),/帧/);
});
test('wrapper rejects alternate directories and composition entry flags before spawning renderer',t=>{
 const root=fixture(t);
 for(const args of [
  ['render','../other-project'],
  ['render','--composition','other.html'],
  ['render','--composition=other.html'],
  ['render','-c','other.html'],
  ['render','--quality','looks','../other-project'],
  ['check','../other-project'],
  ['preview','--composition','other.html']
 ])rejected(run(root,'run.cjs',args),/当前工程 index\.html.*进入对应项目/s);
 // Supported render options still reach the real project guard, not the CLI rejection.
 const cfg=JSON.parse(read(root,'project.json'));cfg.duration=130;
 fs.writeFileSync(path.join(root,'project.json'),JSON.stringify(cfg));
 rejected(run(root,'run.cjs',['render','--quality','looks','--workers=2','--output','out file.mp4']),/60 秒/);
});
