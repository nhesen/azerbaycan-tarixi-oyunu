'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {checkOffline,writeHTML,build} = require('./build.js');
const {verifySuites,verifyRules} = require('./check.js');

function temp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'qala-pm-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  return name=>path.join(dir,name);
}

test('Oflayn HTML · çatışmayan şəkil, video və SVG resursunu rədd edir',()=>{
  for (const tag of ['<img src="absent.png">',"<video poster='a.webp'>",
    '<source SRC = ./a.ogg>','<use xlink:href="gate.svg#symbol"/>',
    '<img srcset="a.jpg 1x, b.jpg 2x">','<script defer src="missing.js"></script>'])
    assert.throws(()=>checkOffline(tag),/Oflayn/);
});

test('Oflayn CSS · xarici şəkil, şrift və stil yükləməsini rədd edir',()=>{
  for (const css of ['body{background:url("./absent.png")}',"@import 'fonts.css';",
    '@font-face{src:URL( font.woff2 )}','body{background:image-set("a.png" 1x)}'])
    assert.throws(()=>checkOffline('<style>'+css+'</style>'),/Oflayn/);
  assert.throws(()=>checkOffline('<b style="background:url(a.png)">'),/Oflayn/);
});

test('Oflayn HTML · daxili SVG, data, şərh və skript mətni ayrıca tanınır',()=>{
  checkOffline('<svg xmlns="http://www.w3.org/2000/svg"><use href="#gate"/></svg>'+
    '<img src="data:image/png;base64,AQ=="><style>path{fill:url(#x)}</style>'+
    '<!-- <img src="a"> --><script>const s=\'<a href="a">\';</script>');
});

test('Yığım · kodu və giriş şablonunu əvəz etmir',t=>{
  const file=temp(t);
  for (const name of ['check.js','style.css','index.html','INDEX.HTML']){
    fs.writeFileSync(file(name),'input');
    assert.throws(()=>writeHTML(file(name),'output'),/Çıxış/);
    assert.equal(fs.readFileSync(file(name),'utf8'),'input');
  }
  writeHTML(file('game.html'),'old');
  writeHTML(file('game.html'),'new');
  assert.equal(fs.readFileSync(file('game.html'),'utf8'),'new');
});

test('Yığım · eyni mənbələrdə LF və CRLF fərqi yeni sətirlərə də aiddir',t=>{
  const file=temp(t);
  function render(eol) {
    fs.writeFileSync(file('index.html'),['<link rel="stylesheet" href="style.css">',
      '<script src="app.js"></script>',''].join(eol));
    fs.writeFileSync(file('app.js'),'demo()'+eol);
    fs.writeFileSync(file('style.css'),'body{}'+eol);
    return build(file('.'));
  }
  assert.equal(render('\r\n'),render('\n').replace(/\n/g,'\r\n'));
});

test('Təhvil · boş faylı və buraxılmış sınaqları tam qəbul etmir',()=>{
  const one=['tests.js'], passed={tests:2,passed:2};
  verifySuites(one,[['tests.js',passed]]);
  assert.throws(()=>verifySuites(one,[]),/tapılmadı/);
  assert.throws(()=>verifySuites(one,[['tests.js',{tests:2,passed:1,skipped:1}]]),/Natamam/);
});

test('QA-115 · əlavə sınaq itmiş qaydanı və ya təkrarlanan adı əvəz etmir',()=>{
  const cases=['M0-02 · 329','M0-02 · 330','M0-02 · 331','M0-07d · keçid'];
  const expected={'02':3,'07d':1};
  verifyRules([...cases,'M0-02 · yeni'],expected);
  assert.throws(()=>verifyRules(cases.slice(0,3),expected),/M0-07d/);
  assert.throws(()=>verifyRules([cases[1],...cases.slice(1)],expected),/M0-02/);
  assert.throws(()=>verifyRules(['placeholder']),/M0-01/);
});

test('QA-195-DOC · köhnə silah sınaqları başqa fayldakı artımla əvəz olunmur',()=>{
  const accepted = {'game-archer-choice.test.js':2, 'game-archer-melee.test.js':8,
    'game-bow-reload.test.js':6, 'game-facing.test.js':11, 'game-sword-aim.test.js':5};
  const ok = tests=>({tests,passed:tests});
  for (const [name,count] of Object.entries(accepted)) {
    const files = [name,'other.test.js'];
    const results = n=>[[name,ok(n)],['other.test.js',ok(40-n)]];
    verifySuites(files,results(count));
    verifySuites(files,results(count+1));
    assert.throws(()=>verifySuites(files,results(count-1)),err=>err.message.includes(name));
  }
});
