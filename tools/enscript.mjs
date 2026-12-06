// Writes the numbered English narration lines (game lines, animal names, animal facts) as "<n>. <text>" for salma.py,
// and tools/voice-map-en.json that ties each number to its game key for importvoices.mjs (lang en).
// usage: node tools/enscript.mjs <numbered.txt>
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'..');
const out=process.argv[2];if(!out)throw Error('usage: enscript.mjs <numbered.txt>');
globalThis.window={};await import('file://'+path.join(root,'js/strings.js').replace(/\\/g,'/'));const S=globalThis.window.STR;
const cat=JSON.parse(fs.readFileSync(path.join(here,'catalog.json'),'utf8')),facts=JSON.parse(fs.readFileSync(path.join(here,'facts.json'),'utf8'));
const L=[];
for(const k of Object.keys(S.en.say))L.push({key:k,text:S.en.say[k]});
for(const a of cat.animals)L.push({key:'animal.'+a.id,text:a.en});
for(const a of cat.animals)L.push({key:'fact.'+a.id,text:facts[a.id].en});
L.forEach((l,i)=>l.n=i+1);
fs.writeFileSync(path.join(here,'voice-map-en.json'),JSON.stringify(L.map(({n,key})=>({n,key})),null,0).replace(/\},\{/g,'},\n{')+'\n');
fs.mkdirSync(path.dirname(out),{recursive:true});
fs.writeFileSync(out,L.map(l=>`${l.n}. ${l.text.replace(/\s+/g,' ').trim()}`).join('\n')+'\n');
const s1=Object.keys(S.en.say).length;
console.log(`${L.length} lines: 1-${s1} game lines, ${s1+1}-${s1+cat.animals.length} names, ${s1+cat.animals.length+1}-${L.length} facts`);
