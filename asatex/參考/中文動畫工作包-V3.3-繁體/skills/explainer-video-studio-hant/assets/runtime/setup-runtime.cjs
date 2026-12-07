'use strict';
const path=require('node:path'),{setup}=require('./shared-runtime.cjs');
if(process.argv.includes('--help')){console.log('用法：node setup-runtime.cjs [--reuse-from 已安装且锁文件一致的工程] [--local]\n默认在当前工作区共用依赖；--local 只用于新机器/新工作区的独立便携检查。不复制 node_modules。');process.exit(0)}
try{
 const args=process.argv.slice(2),options={};
 for(let i=0;i<args.length;i++){
  if(args[i]==='--local')options.local=true;
  else if(args[i]==='--reuse-from'&&args[i+1])options.reuseFrom=path.resolve(args[++i]);
  else throw Error('未知参数：'+args[i]);
 }
 if(options.local&&options.reuseFrom)throw Error('--local 和 --reuse-from 不能同时使用');
 console.log(JSON.stringify(setup(__dirname,options),null,2));
}catch(e){console.error(e.message);process.exitCode=2}
