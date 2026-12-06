// Brings in the owner's round laughing faces (PNG, transparent corners) as media/face/<id>.jpg (320x320).
// Each picture is found by the animal's Arabic name; the corners get the page colour, since the game shows them round anyway.
// usage: node tools/importfaces.mjs <folder of PNGs>        then: node tools/build.mjs
import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';
const dir=process.argv[2];if(!dir)throw Error('usage: importfaces.mjs <folder>');
const win={};new Function('window',fs.readFileSync('js/data.js','utf8'))(win);
const norm=s=>s.normalize('NFC').replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/\s+/g,' ').trim();
const byName=new Map(win.WADI.animals.map(a=>[norm(a.ar),a]));
const miss=[];let n=0;
for(const f of fs.readdirSync(dir).filter(f=>/\.png$/i.test(f))){
  const a=byName.get(norm(path.parse(f).name));if(!a){miss.push(f);continue;}
  const r=spawnSync('ffmpeg',['-v','error','-y','-f','lavfi','-i','color=c=0xeef5d9:s=320x320','-i',path.join(dir,f),
    '-filter_complex','[1]scale=320:320[f];[0][f]overlay=format=auto','-frames:v','1','-q:v','3',`media/face/${a.id}.jpg`]);
  if(r.status)throw Error(String(r.stderr));n++;}
console.log(n,'faces');if(miss.length)console.log('no animal for:',miss.join(' · '));
