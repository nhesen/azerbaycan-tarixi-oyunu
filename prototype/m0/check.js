'use strict';
// "node check.js" rebuilds locally. "--release" checks the already published
// bundle in a fresh directory and never repairs the candidate in place.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const {createHash} = require('node:crypto');

const bundle = 'Qala_Qapisi_M0.html';
const required = ['tests.js', 'ui-tests.js', 'commander.test.js',
  'commander-audit.test.js', 'render-tests.js'];
const suite = name => /^(?:tests|.*-tests|.*\.test)\.js$/.test(name);

function run(dir, args) {
  const env = {...process.env};
  if (dir !== __dirname) {
    env.NODE_PATH = [path.join(__dirname,'node_modules'),env.NODE_PATH]
      .filter(Boolean).join(path.delimiter);
  }
  const job = spawnSync(process.execPath, args, {cwd:dir, stdio:'inherit', env});
  if (job.error) throw job.error;
  if (job.status !== 0) throw Error('Uğursuz oldu · node '+args.join(' '));
}

function check(dir, release) {
  const files = fs.readdirSync(dir).filter(suite).sort();
  const missing = required.filter(name => !files.includes(name));
  if (missing.length) throw Error('Çatışmayan sınaq faylları · '+missing.join(', '));
  run(dir,['build.js']);
  if (release) {
    const fresh = fs.readFileSync(path.join(dir,bundle));
    const supplied = fs.readFileSync(path.join(__dirname,bundle));
    if (!fresh.equals(supplied))
      throw Error('Oflayn HTML mənbədən fərqlənir. node build.js ilə yenidən yığın.');
    console.log('HTML SHA-256',createHash('sha256').update(fresh).digest('hex'));
  }
  run(dir,['--test',...files]);
}

function releaseCheck() {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(),'qala-check-'));
  try {
    for (const entry of fs.readdirSync(__dirname,{withFileTypes:true})) {
      if (!entry.isFile() || !/\.(js|css|html)$/.test(entry.name) || entry.name===bundle) continue;
      fs.copyFileSync(path.join(__dirname,entry.name),path.join(temp,entry.name));
    }
    check(temp,true);
  } finally {
    fs.rmSync(temp,{recursive:true,force:true});
  }
}

try {
  if (process.argv.length===2) check(__dirname,false);
  else if (process.argv.length===3 && process.argv[2]==='--release') releaseCheck();
  else throw Error('node check.js [--release]');
} catch (error) {
  console.error(error.message);
  process.exitCode=1;
}
