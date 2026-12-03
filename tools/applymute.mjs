// Applies the "MUTE wadi" text copied from mute.html: "mute <id>" shows the clip without its own sound,
// "unmute <id>" gives it back (from the copy kept in extras/old/vid when it was muted).
// The animal's separate sound file is not touched. usage: node tools/applymute.mjs <mute.txt> <ffmpegDir>
import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'..');
const [mf,ffdir]=process.argv.slice(2);const FF=path.join(ffdir||'','ffmpeg');
const F=path.join(here,'sources.json'),src=JSON.parse(fs.readFileSync(F,'utf8'));
const keep=id=>path.join(root,'extras/old/vid',`${id}--with-sound.mp4`);fs.mkdirSync(path.join(root,'extras/old/vid'),{recursive:true});
for(const l of fs.readFileSync(mf,'utf8').split(/\r?\n/)){const m=l.trim().match(/^(mute|unmute) (\S+)$/);if(!m)continue;const [,op,id]=m;
  const v=path.join(root,'media/vid',id+'.mp4');if(!src[id]?.vid||!fs.existsSync(v)){console.error('  no clip',id);continue;}
  if(op==='mute'){if(!fs.existsSync(keep(id)))fs.copyFileSync(v,keep(id));
    const r=spawnSync(FF,['-v','error','-y','-i',v,'-c:v','copy','-an','-movflags','+faststart',v+'.tmp.mp4']);if(r.status)throw Error(String(r.stderr));
    fs.renameSync(v+'.tmp.mp4',v);src[id].vid.mute=true;}
  else{if(!fs.existsSync(keep(id))){console.error('  no copy with sound for',id);continue;}fs.copyFileSync(keep(id),v);delete src[id].vid.mute;}
  console.log(op.padEnd(6),id);}
fs.writeFileSync(F,JSON.stringify(src,null,1));
