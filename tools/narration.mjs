// Writes the plain-text narration files for recording one long take at a time:
// an Arabic file with only the girl's lines that have no recording yet, and the English lines in three parts
// (game lines, animal names, animal facts). Items are separated by a line holding only «فاصل.» (Arabic) or «Break.» (English),
// so the long recording can be cut back at that word. A numbered copy of each sits next to it for checking.
// usage: node tools/narration.mjs <out folder>      (run girlscript.mjs and enscript.mjs first, so the number maps are current)
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'..');
const out=process.argv[2];if(!out)throw Error('usage: narration.mjs <out folder>');fs.mkdirSync(out,{recursive:true});
globalThis.window={};await import('file://'+path.join(root,'js/strings.js').replace(/\\/g,'/'));const S=globalThis.window.STR;
await import('file://'+path.join(root,'js/waqf.js').replace(/\\/g,'/'));
const W=JSON.parse(fs.readFileSync(path.join(here,'waqf.json'),'utf8')).on?globalThis.window.WAQF:s=>s;
const T=JSON.parse(fs.readFileSync(path.join(here,'voice-tashkeel.json'),'utf8'));
const cat=JSON.parse(fs.readFileSync(path.join(here,'catalog.json'),'utf8')),facts=JSON.parse(fs.readFileSync(path.join(here,'facts.json'),'utf8'));
const mapAr=JSON.parse(fs.readFileSync(path.join(here,'voice-map.json'),'utf8')),mapEn=JSON.parse(fs.readFileSync(path.join(here,'voice-map-en.json'),'utf8'));
const has=(v,l,k)=>fs.existsSync(path.join(root,'voices',v,l,k+'.mp3'));
const BOM='\ufeff',clean=s=>String(s).replace(/\s+/g,' ').trim();
const write=(name,items,sep)=>{
  fs.writeFileSync(path.join(out,name+'.txt'),BOM+items.map(i=>i.text).join(`\n${sep}\n`)+'\n');
  fs.writeFileSync(path.join(out,name+' - numbered.txt'),BOM+items.map(i=>`${i.n}. ${i.text}`).join('\n')+'\n');
  return items.length;};
// Arabic: the girl's lines still missing
const arText=k=>k.startsWith('animal.')?T.animal[k.slice(7)]:k.startsWith('fact.')?W(facts[k.slice(5)].ar):W(T.say[k]);
const arNew=mapAr.filter(x=>!has('girl','ar',x.key)).map(x=>({n:x.n,key:x.key,text:clean(arText(x.key))}));
const enText=k=>k.startsWith('animal.')?cat.animals.find(a=>a.id===k.slice(7)).en:k.startsWith('fact.')?facts[k.slice(5)].en:S.en.say[k];
// English: «[excited]» tag in front for the voice tool, and every item ends with a full stop (or its own ! ? mark)
const stop=t=>/[.!?…]$/.test(t)?t.replace(/\.\.\.$|…$/,'.'):t+'.';
const en=mapEn.map(x=>({n:x.n,key:x.key,text:'[excited] '+stop(clean(enText(x.key)))}));
const r=[write('وادي - جمل الراوية الجديدة',arNew,'فاصل.'),
  write('Wadi - English 1 - game lines',en.filter(x=>!x.key.includes('.')),'Break.'),
  write('Wadi - English 2 - animal names',en.filter(x=>x.key.startsWith('animal.')),'Break.'),
  ...(F=>[0,1,2].map(i=>write(`Wadi - English 3 - animal facts - part ${i+1} of 3`,F.slice(Math.round(i*F.length/3),Math.round((i+1)*F.length/3)),'Break.')))(en.filter(x=>x.key.startsWith('fact.')))];
console.log('arabic new',r[0],'· english',r.slice(1).join(' + '));
