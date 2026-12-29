'use strict';
// "node check.js" rebuilds locally. "--release" checks the already published
// bundle in a fresh directory and never repairs the candidate in place.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const {createHash} = require('node:crypto');

const {bundle} = require('./build.js');
// These files were absent or stale in the 588-test release (QA-195-DOC).
const weaponCases = {
  'game-archer-choice.test.js':2, 'game-archer-melee.test.js':8,
  'game-bow-reload.test.js':6, 'game-facing.test.js':11, 'game-sword-aim.test.js':5
};
const required = ['tests.js', 'ui-tests.js', 'commander.test.js',
  'commander-audit.test.js', 'render-tests.js', 'pm-release.test.js',
  'ai-battles.test.js', 'ai-intel.test.js', 'ai-succession.test.js',
  'game-bend.test.js', 'game-contacts.test.js', 'world-obstacles.test.js', 'qa-offline.test.js',
  'game-bot-shot.test.js', 'qa-mechanics.test.js', 'qa-ai-boundaries.test.js',
  'game-tie.test.js', 'qa-history.test.js', 'qa-inputs.test.js',
  'qa-first-contact.test.js', 'qa-pointer.test.js', 'qa-resume.test.js',
  'ai-stagger.test.js', 'ai-contact-geometry.test.js', 'ai-intel-edge.test.js',
  'qa-map-clock.test.js', 'qa-visual.test.js', 'qa-idle.test.js',
  'qa-arrow-tie.test.js', 'qa-wall-tie.test.js', ...Object.keys(weaponCases)];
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
  for (const name of files) {
    if (!fs.readFileSync(path.join(dir,name),'utf8').trim())
      throw Error('Boş sınaq faylı · '+name);
  }
  run(dir,['build.js']);
  if (release) {
    const fresh = fs.readFileSync(path.join(dir,bundle));
    const supplied = fs.readFileSync(path.join(__dirname,bundle));
    if (!fresh.equals(supplied))
      throw Error('Oflayn HTML mənbədən fərqlənir. node build.js ilə yenidən yığın.');
    console.log('HTML SHA-256',createHash('sha256').update(fresh).digest('hex'));
    run(dir,['--test','--test-reporter=spec','--test-reporter-destination=stdout',
      '--test-reporter=./release-reporter.js','--test-reporter-destination=results.ndjson',...files]);
    const results = fs.readFileSync(path.join(dir,'results.ndjson'),'utf8')
      .split('\n').filter(Boolean).map(line=>JSON.parse(line));
    verifySuites(files,results);
    verifyRules(results.filter(([kind])=>kind==='@rule').map(([,name])=>name));
    return;
  }
  run(dir,['--test',...files]);
}

function verifySuites(files,results) {
  const seen = new Map(results);
  for (const name of files) {
    const counts = seen.get(name);
    if (!counts?.tests)
      throw Error('Qeydiyyata alınmış sınaq tapılmadı · '+name+' · Node.js 24 ilə yoxlayın.');
    if (counts.passed!==counts.tests)
      throw Error('Natamam yoxlama · '+name+' · '+counts.passed+'/'+counts.tests);
    if (counts.tests < (weaponCases[name] ?? 0))
      throw Error('Çatışmayan sınaqlar · '+name+' · '+counts.tests+'/'+weaponCases[name]);
  }
}

// Minimum number of distinct, successful named cases in each accepted M0 group.
// Test files can be split and new checks added without updating the baseline.
const minima = {
  '01':1, '02':3, '03':3, '04':3, '05':3, '06':2, '06b':1, '07':1, '07d':1,
  '08':1, '09':1, '09e':1, '10':3, '11a':1, '11b':1, '11c':1, '12a':1,
  '12b':1, '12c':1, '12d':1, '12e':1, '13':1, '13a':1, '14':2, '15':3, '16':2
};

function verifyRules(names, expected=minima) {
  const counts = new Map();
  for (const name of new Set(names)) {
    const id = /^M0-(\d{2}[a-z]?)\b/.exec(name)?.[1];
    if (id) counts.set(id,(counts.get(id)||0)+1);
  }
  const missing = Object.keys(expected).filter(id=>(counts.get(id)||0)<expected[id]);
  if (missing.length)
    throw Error('Çatışmayan M0 sınaqları · '+missing.sort().map(id=>'M0-'+id).join(', '));
}

function releaseCheck() {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(),'qala-check-'));
  try {
    for (const entry of fs.readdirSync(__dirname,{withFileTypes:true})) {
      if (!entry.isFile() || !/\.(js|css|html)$/.test(entry.name) || entry.name===bundle) continue;
      fs.copyFileSync(path.join(__dirname,entry.name),path.join(temp,entry.name));
    }
    const history = path.join(__dirname,'history');
    if (fs.existsSync(history)) {
      fs.mkdirSync(path.join(temp,'history'));
      for (const item of fs.readdirSync(history,{withFileTypes:true})) {
        if (item.isFile() && /\.(md|json|txt|csv)$/.test(item.name))
          fs.copyFileSync(path.join(history,item.name),path.join(temp,'history',item.name));
      }
    }
    check(temp,true);
  } finally {
    fs.rmSync(temp,{recursive:true,force:true});
  }
}

module.exports = {verifySuites,verifyRules};
if (require.main===module) try {
  if (process.argv.length===2) check(__dirname,false);
  else if (process.argv.length===3 && process.argv[2]==='--release') releaseCheck();
  else throw Error('node check.js [--release]');
} catch (error) {
  console.error(error.message);
  process.exitCode=1;
}
