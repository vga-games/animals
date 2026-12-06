// Takes a folder of numbered recordings (1.m4a, 2.mp3, 017.wav ... any format ffmpeg reads), looks each number up
// in voice-map.json, and writes voices/<voice>/ar/<key>.mp3: mono, silence trimmed at both ends, loudness evened out.
// usage: node tools/importvoices.mjs <folder> [voice=girl] [ffmpegDir] [lang=ar]     then: node tools/build.mjs
// lang en uses voice-map-en.json (made by enscript.mjs)
import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'..');
const [dir,voice='girl',ffdir='',lang='ar']=process.argv.slice(2);if(!dir)throw Error('usage: importvoices.mjs <folder> [voice] [ffmpegDir]');
const FF=path.join(ffdir,'ffmpeg');
const map=new Map(JSON.parse(fs.readFileSync(path.join(here,lang==='ar'?'voice-map.json':`voice-map-${lang}.json`),'utf8')).map(x=>[x.n,x.key]));
const out=path.join(root,'voices',voice,lang);fs.mkdirSync(out,{recursive:true});
// cut rumble, soften room hiss, trim breaths and quiet at both ends (reverse trick; -38dB keeps soft word endings), then even loudness, short fades so nothing clicks
const af='highpass=f=80,afftdn=nf=-45,silenceremove=start_periods=1:start_threshold=-38dB:start_silence=0.06,areverse,silenceremove=start_periods=1:start_threshold=-38dB:start_silence=0.12,areverse,loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:d=0.03';
const done=[],skip=[];
for(const f of fs.readdirSync(dir).sort((a,b)=>parseInt(a)-parseInt(b))){const m=f.match(/^0*(\d+)\.[a-z0-9]+$/i);
  if(!m){skip.push(f+' (name is not a number)');continue;}const key=map.get(+m[1]);if(!key){skip.push(f+' (no line with this number)');continue;}
  const r=spawnSync(FF,['-v','error','-y','-i',path.join(dir,f),'-vn','-ac','1','-ar','44100','-af',af,'-b:a','64k',path.join(out,key+'.mp3')]);
  if(r.status){skip.push(f+' (could not read: '+String(r.stderr).trim().split('\n').pop()+')');continue;}done.push(+m[1]);}
console.log(`${done.length} recordings → voices/${voice}/${lang}`);
const all=[...map.keys()],left=all.filter(n=>!fs.existsSync(path.join(out,map.get(n)+'.mp3')));
console.log(`still missing ${left.length} of ${all.length}${left.length&&left.length<60?': '+left.join(' '):''}`);
for(const s of skip)console.log('  skipped',s);
