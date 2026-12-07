// Capture only the URL and optional selector explicitly supplied for this video.
const fs=require('node:fs'),path=require('node:path'),{browserPath}=require('./env.cjs');
const [url,selector,outputFolder]=process.argv.slice(2);
if(!url||url==='--help'){console.log('用法：node capture-page.cjs <已授权的页面 URL> [功能区域 CSS 选择器] [输出目录]\n输出 assets/capture/page.png、detail.png、layout.json。先准备演示数据；不会登录或修改目标页面。');process.exit(url==='--help'?0:2)}
(async()=>{const browser=await require('puppeteer-core').launch({headless:true,executablePath:browserPath()});try{const page=await browser.newPage();await page.setViewport({width:1440,height:1000,deviceScaleFactor:1});await page.goto(url,{waitUntil:'networkidle0'});await page.evaluate(()=>document.fonts.ready);const out=path.resolve(__dirname,outputFolder||'assets/capture');fs.mkdirSync(out,{recursive:true});await page.screenshot({path:path.join(out,'page.png'),fullPage:true});
 let detail=null;if(selector){const el=await page.$(selector);if(!el)throw Error('没有找到功能区域：'+selector);detail=await el.boundingBox();await el.screenshot({path:path.join(out,'detail.png')})}
 const tokens=await page.evaluate(()=>{const c=getComputedStyle(document.body);return{fontFamily:c.fontFamily,fontSize:c.fontSize,color:c.color,backgroundColor:c.backgroundColor}});
 fs.writeFileSync(path.join(out,'layout.json'),JSON.stringify({source:url,viewport:{width:1440,height:1000},selector:selector||null,detail,tokens},null,2));console.log('页面采集完成：'+out);
}finally{await browser.close()}})().catch(e=>{console.error(e.message);process.exitCode=1});
