'use strict';
// Rebuild the single-file game and run each local regression suite once.
const {readdirSync}=require('node:fs');
const {spawnSync}=require('node:child_process');
const run=args=>{
  const job=spawnSync(process.execPath,args,{cwd:__dirname,stdio:'inherit'});
  if(job.error)throw job.error;
  if(job.status!==0)process.exit(job.status??1);
};
run(['build.js']);
const files=readdirSync(__dirname).filter(name=>/^(?:tests|.*-tests|.*\.test)\.js$/.test(name)).sort();
if(!files.includes('tests.js')||!files.includes('ui-tests.js'))throw Error('Missing regression suites');
run(['--test',...files]);
