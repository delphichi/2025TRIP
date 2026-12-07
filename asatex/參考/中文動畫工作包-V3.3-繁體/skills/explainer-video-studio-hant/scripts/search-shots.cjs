const fs=require('node:fs'),path=require('node:path');
const args=process.argv.slice(2),json=args.includes('--json'),query=args.filter(x=>x!=='--json').join(' ').toLowerCase();
const data=JSON.parse(fs.readFileSync(path.join(__dirname,'../catalog/shotcraft-library.json'),'utf8'));
const base='https://github.com/Vincentwei1021/video-shotcraft/blob/43bd349a136651865ecfa6ea1cf012f6e957d304/';
const rows=data.cards.filter(c=>!query||[c.name,c.summary,c.use,c.category,...c.styles.map(s=>s.key)].join(' ').toLowerCase().includes(query)).map(c=>({name:c.name,category:data.categories[c.category]?.zh||c.category,summary:c.summary,use:c.use,recipe:base+c.source,variants:c.styles.map(s=>s.key),gallery:'https://vincentwei1021.github.io/video-shotcraft/library.html'}));
if(json)console.log(JSON.stringify(rows,null,2));else{console.log(`匹配 ${rows.length} 张配方（固定版本索引，共 ${data.cards.length} 张）`);for(const r of rows)console.log(`\n${r.name}｜${r.category}\n${r.summary}\n${r.recipe}\n变体：${r.variants.join(' / ')}`)}
