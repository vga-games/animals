// Remakes an animal's game photo (media/img/<id>.jpg, 640x480) from its square original WITHOUT cutting the animal:
// the whole picture sits in the middle and the sides are filled with a soft blurred copy of it.
// The original is looked up by the animal's Arabic name in the folder of new pictures.
// usage: node tools/fitphoto.mjs <folder of originals> <id> [id...]      then: node tools/build.mjs
import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';
const [dir,...ids]=process.argv.slice(2);if(!ids.length)throw Error('usage: fitphoto.mjs <originals folder> <id...>');
const win={};new Function('window',fs.readFileSync('js/data.js','utf8'))(win);
const files=fs.readdirSync(dir);
for(const id of ids){const a=win.WADI.animals.find(x=>x.id===id);if(!a)throw Error('no animal '+id);
  const f=files.find(n=>path.parse(n).name===a.ar);if(!f){console.log(`${id}: no original named «${a.ar}»`);continue;}
  const r=spawnSync('ffmpeg',['-v','error','-y','-i',path.join(dir,f),'-filter_complex',
    '[0]split[a][b];[a]scale=640:480:force_original_aspect_ratio=increase,crop=640:480,gblur=sigma=22,eq=brightness=-0.04[bg];[b]scale=640:480:force_original_aspect_ratio=decrease[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2',
    '-frames:v','1','-q:v','3',`media/img/${id}.jpg`]);
  if(r.status)throw Error(String(r.stderr));console.log(`${id} ← ${f}`);}
