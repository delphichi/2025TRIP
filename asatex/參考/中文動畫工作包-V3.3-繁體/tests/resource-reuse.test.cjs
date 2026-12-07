'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),cp=require('node:child_process');
const kit=path.resolve(__dirname,'..'),skill=path.join(kit,'skills',fs.readdirSync(path.join(kit,'skills'))[0]);
const donor=process.env.STUDIO_TEST_RUNTIME;
const command=(file,args=[],cwd=kit)=>cp.spawnSync(process.execPath,[file,...args],{cwd,encoding:'utf8'});
const ok=r=>assert.equal(r.status,0,r.stderr||r.stdout);
function base(t){const p=fs.mkdtempSync(path.join(os.tmpdir(),'studio reuse '));t.after(()=>fs.rmSync(p,{recursive:true,force:true}));return p}
function init(root,name){const dest=path.join(root,name);ok(command(path.join(skill,'scripts/init-project.cjs'),[dest,'--duration','2','--workspace',root]));return dest}
test('two projects share the font while keeping editable source independent',t=>{
 const root=base(t),a=init(root,'a'),b=init(root,'b'),font=JSON.parse(fs.readFileSync(path.join(skill,'defaults.json'))).font_file;
 assert.equal(fs.realpathSync(path.join(a,'assets',font)),fs.realpathSync(path.join(b,'assets',font)));
 assert.equal(fs.existsSync(path.join(a,'node_modules')),false);
 fs.writeFileSync(path.join(a,'motion.js'),'custom');assert.notEqual(fs.readFileSync(path.join(b,'motion.js'),'utf8'),'custom');
});
test('initialization copies only runtime sources, never installed renderer files',t=>{
 const root=base(t),project=init(root,'p');
 assert.ok(fs.existsSync(path.join(project,'setup-runtime.cjs')));assert.ok(fs.existsSync(path.join(project,'.studio-local.json')));
 assert.equal(fs.existsSync(path.join(project,'qa')),false);
});
test('explicit branch keeps source editable and shares assets without old output or QA',t=>{
 const root=base(t),a=init(root,'a'),b=path.join(root,'b');
 fs.mkdirSync(path.join(a,'qa'));fs.writeFileSync(path.join(a,'qa/check-state.json'),'{}');fs.writeFileSync(path.join(a,'output.mp4'),'old');
 ok(command(path.join(skill,'scripts/branch-project.cjs'),[a,b]));
 const font=JSON.parse(fs.readFileSync(path.join(skill,'defaults.json'))).font_file;
 assert.equal(fs.realpathSync(path.join(a,'assets',font)),fs.realpathSync(path.join(b,'assets',font)));
 assert.equal(fs.existsSync(path.join(b,'qa')),false);assert.equal(fs.existsSync(path.join(b,'output.mp4')),false);assert.equal(fs.existsSync(path.join(b,'node_modules')),false);
 fs.writeFileSync(path.join(b,'motion.js'),'branch');assert.notEqual(fs.readFileSync(path.join(a,'motion.js'),'utf8'),'branch');
});
test('shared dependency binding validates lock, reuses one tree, and refuses incompatible or portable-link reuse',{skip:!donor},t=>{
 const root=base(t),a=init(root,'a'),b=init(root,'b');
 ok(command(path.join(a,'setup-runtime.cjs'),['--reuse-from',donor],a));
 ok(command(path.join(b,'setup-runtime.cjs'),[],b));
 assert.equal(fs.realpathSync(path.join(a,'node_modules')),fs.realpathSync(path.join(b,'node_modules')));
 assert.equal(fs.readdirSync(path.join(root,'.video-runtime')).length,1);
 assert.notEqual(command(path.join(a,'setup-runtime.cjs'),['--local'],a).status,0);
 const c=init(root,'c'),lock=path.join(c,'package-lock.json');fs.appendFileSync(lock,'\n');
 assert.notEqual(command(path.join(c,'setup-runtime.cjs'),['--reuse-from',donor],c).status,0);
 assert.equal(fs.existsSync(path.join(c,'node_modules')),false);
 const configPath=path.join(b,'.studio-local.json'),settings=JSON.parse(fs.readFileSync(configPath));settings.runtimeKey='different-node-or-lock';fs.writeFileSync(configPath,JSON.stringify(settings));
 const stale=command(path.join(b,'setup-runtime.cjs'),[],b);assert.notEqual(stale.status,0);assert.match(stale.stderr,/环境指纹已变化/);
 const diagnosis=command(path.join(b,'doctor.cjs'),[],b);assert.notEqual(diagnosis.status,0);assert.match(diagnosis.stdout,/环境指纹已变化/);
});
function fill(project){
 const cfg=JSON.parse(fs.readFileSync(path.join(project,'project.json')));cfg.audio=false;fs.writeFileSync(path.join(project,'project.json'),JSON.stringify(cfg));
 fs.writeFileSync(path.join(project,'screen-text.source.json'),JSON.stringify({title:'资金流向'}));
 fs.writeFileSync(path.join(project,'captions.source.json'),JSON.stringify([{start:0,end:1.8,text:'效率80%，温度−20.5℃。'}]));
 fs.writeFileSync(path.join(project,'narration.json'),JSON.stringify([{text:'效率80%，温度−20.5℃。'}]));
 ok(command(path.join(project,'prepare-text.cjs'),[],project));
}
test('portable ZIP materializes registered assets, excludes tools/images/videos/secrets, preserves full sources',{skip:!donor},t=>{
 const root=base(t),project=init(root,'工程');ok(command(path.join(project,'setup-runtime.cjs'),['--reuse-from',donor],project));fill(project);
 fs.mkdirSync(path.join(project,'qa'));fs.writeFileSync(path.join(project,'qa/test.png'),'screenshot');fs.writeFileSync(path.join(project,'qa/report.json'),'{}');
 fs.writeFileSync(path.join(project,'output.mp4'),'video');fs.writeFileSync(path.join(project,'.env'),'secret');
 const out=path.join(root,'source.zip');ok(command(path.join(project,'pack-project.cjs'),[out],project));
 const AdmZip=require(path.join(donor,'node_modules/adm-zip')),zip=new AdmZip(out),names=zip.getEntries().map(e=>e.entryName);
 assert.ok(zip.test());assert.ok(names.includes('motion.js'));assert.ok(names.includes('planning/storyboard.json'));assert.ok(names.includes('qa/report.json'));assert.ok(names.includes('PACKAGE-MANIFEST.json'));
 assert.equal(names.some(n=>/node_modules|\.studio-local|test\.png|output\.mp4|\.env/.test(n)),false);
 const font=JSON.parse(fs.readFileSync(path.join(skill,'defaults.json'))).font_file;
 assert.deepEqual(zip.readFile('assets/'+font),fs.readFileSync(path.join(project,'assets',font)));
 const unpacked=path.join(root,'解压工程');zip.extractAllTo(unpacked);assert.equal(fs.lstatSync(path.join(unpacked,'assets',font)).isSymbolicLink(),false);
 const before=fs.readFileSync(out);assert.notEqual(command(path.join(project,'pack-project.cjs'),[out],project).status,0);assert.deepEqual(fs.readFileSync(out),before);
 const leak=path.join(root,'private.txt');fs.writeFileSync(leak,'unregistered');fs.symlinkSync(leak,path.join(project,'assets/unregistered.txt'));
 assert.notEqual(command(path.join(project,'pack-project.cjs'),[path.join(root,'bad.zip')],project).status,0);
 assert.equal(fs.existsSync(path.join(root,'bad.zip')),false);
});
test('result evidence becomes stale when source or MP4 changes; QA screenshots do not invalidate it',{skip:!donor},t=>{
 const root=base(t),project=init(root,'evidence');ok(command(path.join(project,'setup-runtime.cjs'),['--reuse-from',donor],project));fill(project);
 const state=require(path.join(project,'artifact-state.cjs')),output=path.join(project,'output.mp4');fs.writeFileSync(output,'first');
 state.record('render',project,output);assert.equal(state.status(project).stages.render.current,true);
 fs.writeFileSync(path.join(project,'qa/extra.png'),'extra');assert.equal(state.status(project).stages.render.current,true);
 fs.writeFileSync(output,'changed');assert.equal(state.status(project).stages.render.current,false);
 state.record('render',project,output);const original=state.fingerprint(project);fs.appendFileSync(path.join(project,'motion.js'),'\n// change');
 assert.equal(state.status(project).stages.render.current,false);assert.throws(()=>state.record('check',project,null,original),/输入发生变化/);
 state.record('render',project,output);state.invalidate('render',project);assert.equal(state.status(project).stages.render.current,false);
});
test('mix cache skips unchanged encoding, rebuilds changed input, and still rejects slot overflow',{skip:!donor},t=>{
 const root=base(t),project=init(root,'mix');ok(command(path.join(project,'setup-runtime.cjs'),['--reuse-from',donor],project));
 fs.writeFileSync(path.join(project,'screen-text.source.json'),JSON.stringify({title:'共享环境'}));
 const audio=path.join(project,'assets/audio'),ff=require(path.join(donor,'node_modules/@ffmpeg-installer/ffmpeg')).path;
 const tone=hz=>{const r=cp.spawnSync(ff,['-v','error','-f','lavfi','-i',`sine=frequency=${hz}:duration=0.6`,'-y',path.join(audio,'voice-01.mp3')],{encoding:'utf8'});ok(r)};
 tone(400);fs.writeFileSync(path.join(audio,'voice-01.json'),JSON.stringify([{text:'共享环境',offset:0,duration:5000000}]));
 const plan=[{start:0,text:'共享环境',captions:['共享环境']}];fs.writeFileSync(path.join(project,'narration.json'),JSON.stringify(plan));
 const mix=()=>cp.spawnSync('python3',['build_audio.py'],{cwd:project,encoding:'utf8'});
 ok(mix());const output=path.join(audio,'final-mix.wav'),first=fs.readFileSync(output),mtime=fs.statSync(output).mtimeMs;
 const cached=mix();ok(cached);assert.match(cached.stdout,/复用已生成母带/);assert.equal(fs.statSync(output).mtimeMs,mtime);
 tone(700);ok(mix());assert.notDeepEqual(fs.readFileSync(output),first);
 plan[0].start=1.9;fs.writeFileSync(path.join(project,'narration.json'),JSON.stringify(plan));const invalid=mix();assert.notEqual(invalid.status,0);assert.match(invalid.stderr,/槽位|重叠/);
});
