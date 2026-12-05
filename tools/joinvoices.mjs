// Joins numbered recordings into one long file, in number order, with a fixed silence between them,
// so the whole set can go through a voice changer in one go and be cut back apart with splitvoices.mjs.
// When a number has several files (e.g. 42.mp3 and a re-recorded 42.mp4) the newest one is used.
// Writes <out>.wav (for the voice changer), <out>.mp3 (for listening) and <out>.json (the numbers and timings).
// usage: node tools/joinvoices.mjs <folder> <from> <to> <out path without extension> [gap seconds=2]   (env RATE=24000 keeps a long file smaller)
import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';import os from 'node:os';
const [dir,from,to,out,gap='2']=process.argv.slice(2);if(!out)throw Error('usage: joinvoices.mjs <folder> <from> <to> <out> [gap]');
const R=+(process.env.RATE||48000),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'join-'));
const ff=a=>{const r=spawnSync('ffmpeg',['-v','error','-y',...a]);if(r.status)throw Error(String(r.stderr));};
const dur=f=>+spawnSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f]).stdout.toString();
const files=fs.readdirSync(dir),list=[],missing=[];
for(let n=+from;n<=+to;n++){const c=files.filter(f=>new RegExp(`^0*${n}\\.[a-z0-9]+$`,'i').test(f)).map(f=>path.join(dir,f))
  .filter(f=>fs.statSync(f).size>5000).sort((a,b)=>fs.statSync(b).mtimeMs-fs.statSync(a).mtimeMs);
  if(!c.length){missing.push(n);continue;}list.push({n,src:path.basename(c[0]),f:c[0]});}
if(missing.length)throw Error('no usable file for '+missing.join(' '));
// each piece: mono 48k, quiet edges trimmed lightly, then the gap of silence after it
const trim='silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse';
ff(['-f','lavfi','-i',`anullsrc=r=${R}:cl=mono`,'-t',gap,'-c:a','pcm_s16le',path.join(tmp,'gap.wav')]);
let t=+gap,concat='';ff(['-f','lavfi','-i',`anullsrc=r=${R}:cl=mono`,'-t',gap,'-c:a','pcm_s16le',path.join(tmp,'lead.wav')]);concat+=`file 'lead.wav'\n`;
for(const x of list){const p=path.join(tmp,x.n+'.wav');ff(['-i',x.f,'-vn','-ac','1','-ar',String(R),'-af',trim,'-c:a','pcm_s16le',p]);
  x.start=+t.toFixed(3);x.len=+dur(p).toFixed(3);t+=x.len+ +gap;concat+=`file '${x.n}.wav'\nfile 'gap.wav'\n`;}
fs.writeFileSync(path.join(tmp,'list.txt'),concat);
ff(['-f','concat','-safe','0','-i',path.join(tmp,'list.txt'),'-c:a','pcm_s16le',out+'.wav']);
ff(['-i',out+'.wav','-b:a','128k',out+'.mp3']);
fs.writeFileSync(out+'.json',JSON.stringify({gap:+gap,total:+t.toFixed(3),items:list.map(({n,src,start,len})=>({n,src,start,len}))},null,1));
fs.rmSync(tmp,{recursive:true,force:true});
console.log(`${list.length} pieces (${from}-${to}) · ${(t/60).toFixed(1)} min · gap ${gap}s → ${out}.wav / .mp3 / .json`);
console.log('newer re-recordings used for: '+list.filter(x=>!/\.mp3$/i.test(x.src)).map(x=>x.n).join(' '));
