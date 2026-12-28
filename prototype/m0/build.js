'use strict';
// Usage: node build.js [output.html]. No package install, network or server.
const fs = require('node:fs');
const path = require('node:path');
const bundle = 'Qala_Qapisi_M0.html';

function offlineRef(value) {
  if (!/^(?:#|data:)/i.test(value.trim()))
    throw Error('Oflayn paketdən kənar resurs · '+value.slice(0,100));
}

// Check the static references used in the M0 template. JavaScript behaviour is
// tested separately. Avoid treating JS strings, data-attributes or xmlns as URLs.
function checkCSS(css) {
  const source = css.replace(/\/\*[\s\S]*?\*\//g,'');
  if (/@import\b|(?:^|[^\w-])(?:-webkit-)?image-set\s*\(/i.test(source))
    throw Error('Oflayn paketdə CSS import və image-set istifadə etməyin.');
  for (const match of source.matchAll(/\burl\s*\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/gi))
    offlineRef(match[1] ?? match[2] ?? match[3]);
}

function checkOffline(html) {
  // Retain opening tags so that script and style attributes are checked too.
  const markup = html.replace(/<!--[\s\S]*?-->|(<(script|style)\b[^>]*>)([\s\S]*?)<\/\2\s*>/gi,
    (_, start, tag, body) => {
      if (!start) return '';
      if (tag.toLowerCase()==='style') checkCSS(body);
      return start;
    });
  for (const [,tag,attrs] of markup.matchAll(/<([a-z][\w:-]*)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi)) {
    for (const [,key,dq,sq,bare] of attrs.matchAll(/\s+([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
      const name = key.toLowerCase(), value = dq ?? sq ?? bare;
      if (name==='srcset' || name==='imagesrcset')
        throw Error('Oflayn paketdə srcset əvəzinə tək daxili şəkil seçin.');
      if (/^(?:src|href|xlink:href|poster|background|action|formaction)$/.test(name) ||
          (tag.toLowerCase()==='object' && name==='data')) offlineRef(value);
      if (/^(?:style|fill|stroke|mask|filter|clip-path|cursor)$/.test(name)) checkCSS(value);
    }
  }
}

function build(dir) {
  const read = name => fs.readFileSync(path.join(dir,name),'utf8');
  const template = read('index.html');
  const eol = template.includes('\r\n') ? '\r\n' : '\n';
  const html = template
    .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+eol+read('style.css')+'</style>')
    .replace(/<script src="([\w.-]+\.js)"><\/script>/g,(_,file)=>
      '<script>'+eol+read(file).replace(/<\/script/gi,'<\\/script')+eol+'</script>');
  checkOffline(html);
  return html;
}

function writeHTML(destination,html) {
  const file = path.resolve(destination);
  const prev = fs.lstatSync(file,{throwIfNoEntry:false});
  if (!/\.html$/i.test(file) || /^index\.html$/i.test(path.basename(file)) ||
      (prev && (!prev.isFile() || prev.nlink!==1)))
    throw Error('Çıxış üçün ayrıca .html faylı seçin.');
  // Build and validate first. A failed write must leave the known-good copy alone.
  const tmp = fs.mkdtempSync(path.join(path.dirname(file),'.qala-'));
  try {
    const fresh = path.join(tmp,bundle);
    fs.writeFileSync(fresh,html);
    fs.renameSync(fresh,file);
  } finally {
    fs.rmSync(tmp,{recursive:true,force:true});
  }
}

if (require.main===module) {
  try {
    if (process.argv.length>3) throw Error('node build.js [output.html]');
    const destination = process.argv[2] || path.join(__dirname,bundle);
    const html = build(__dirname);
    writeHTML(destination,html);
    console.log('Yığıldı',path.basename(destination),Buffer.byteLength(html),'bayt');
  } catch (error) {
    console.error(error.message);
    process.exitCode=1;
  }
}
module.exports = {bundle,build,writeHTML,checkOffline};
