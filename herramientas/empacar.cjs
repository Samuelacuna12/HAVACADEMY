// Ejecutar con Node.js desde la carpeta del repositorio.
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..','MOODBOARD');
const read=f=>fs.readFileSync(path.join(root,f.split('?')[0]),'utf8');
const base64=f=>fs.readFileSync(path.join(root,f)).toString('base64');
const css=f=>read(f).replace(/url\(\.\.\/(fonts\/[^)]+)\)/g,(_,font)=>'url(data:font/woff2;base64,'+base64(font)+')');
const single=read('index.html')
 .replace(/<link rel="stylesheet" href="(css\/[^"]+)">/g,(_,f)=>'<style>'+css(f)+'</style>')
 .replace(/<script src="(js\/[^"]+)"><\/script>/g,(_,f)=>'<script>'+read(f).replace('packed=false','packed=true')+'</script>');
let media=fs.readdirSync(path.join(root,'media')).filter(f=>/^[0-9a-z]+\.(mp4|webp)$/i.test(f)).sort().map(f=>'<script type="application/octet-stream" id="m'+f+'">'+base64('media/'+f)+'</script>').join('\n');
let licenses=fs.readdirSync(path.join(root,'fonts')).filter(f=>f.endsWith('LICENSE.txt')).map(f=>'<!-- '+read('fonts/'+f).replaceAll('--','—')+' -->').join('\n');
licenses+='<!-- '+read('js/three-LICENSE.txt').replaceAll('--','—')+' -->';
const file=process.argv[2]||'Moodboard HAV.html';
fs.writeFileSync(file,single.replace('</body>',()=>media+licenses+'</body>'));console.log(file);
