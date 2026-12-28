// Usage: node build.js [destination]. No package install, network or server.
const fs=require('node:fs');
const path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const html=read('index.html')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+read('style.css')+'</style>')
  .replace(/<script src="([\w.-]+)"><\/script>/g,(_,file)=>'<script>\n'+read(file).replace(/<\/script/gi,'<\\/script')+'\n</script>');
if(/<script src=|<link rel="stylesheet"/.test(html))throw new Error('Unbundled files');
const destination=process.argv[2]||path.join(__dirname,'Qala_Qapisi_M0.html');
fs.writeFileSync(destination,html);
console.log('Yığıldı',path.basename(destination),Buffer.byteLength(html),'bayt');
