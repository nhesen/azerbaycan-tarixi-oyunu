// M0 şablonunun statik nəzarəti. Dinamik sorğular və görünüş ayrıca brauzerdə sınanır.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');

function checkOffline(html, source) {
  const styles = [];
  // Skript mətnindəki HTML nümunələrini teq kimi sayma.
  const markup = html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script\s*>/gi, '$1')
    .replace(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi, (_, css) => {
      styles.push(css.trim());
      return '';
    }).replace(/<!--[\s\S]*?-->/g, '');
  assert.doesNotMatch(markup, /<script\b[^>]*\ssrc\s*=/i, 'Kənar skript');
  assert.doesNotMatch(markup, /<link\b[^>]*\shref\s*=/i, 'Kənar link');
  assert.deepEqual(styles, [source.trim()], 'Daxili üslub mənbəyə uyğun deyil');
  const css = source.replace(/\/\*[\s\S]*?\*\//g, '').trim();
  assert.ok(css.length, 'Üslub boşdur');
  assert.doesNotMatch(css, /@import\b/i, 'CSS idxalı');
  for (const [,url] of css.matchAll(/\burl\(\s*["']?([^"')]+)["']?\s*\)/gi)) {
    assert.match(url.trim(), /^(?:#|data:)/i, 'Kənar CSS resursu');
  }
}

test('QA · oflayn HTML skript və üslub üçün qonşu fayl istəmir', () => {
  checkOffline(read('Qala_Qapisi_M0.html'), read('style.css'));
});

test('QA · süni asılılıq testdən keçmir, daxili istinad keçir', () => {
  const css = '/* @import "./ignore.css"; */ body{filter:url(#fog)}';
  const html = '<style>'+css+'</style>';
  checkOffline(html+'<script>const s="<link href=x>";</script>', css);
  assert.throws(() => checkOffline(html+'<script defer src="helper.js"></script>', css), /Kənar skript/);
  assert.throws(() => checkOffline(html+"<LINK href='theme.css' rel=stylesheet>", css), /Kənar link/);
  assert.throws(() => checkOffline('<style></style>', ''), /Üslub boşdur/);
  for (const [bad, error] of [['@import url("./theme.css");', /CSS idxalı/],
                             ['body{background:url(logo.png)}', /Kənar CSS resursu/]]) {
    assert.throws(() => checkOffline('<style>'+bad+'</style>', bad), error);
  }
});
