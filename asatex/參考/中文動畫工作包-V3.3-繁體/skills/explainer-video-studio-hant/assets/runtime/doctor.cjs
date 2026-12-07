const {report}=require('./env.cjs');const result=report();
if(process.argv.includes('--json'))console.log(JSON.stringify(result,null,2));else{console.log(result.ready?'渲染环境已就绪。':'渲染环境尚未就绪：');result.missing.forEach(x=>console.log('- '+x));console.log(result.optional)}
process.exitCode=result.ready?0:2;
