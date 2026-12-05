// Downloads the Commons files listed in sources.json into a cache folder,
// then makes small game-ready media: 640x480 jpg, a short loud mp3, a short mp4 clip.
// usage: node process.mjs <cacheDir> [ffmpegDir]
import fs from 'node:fs';import path from 'node:path';import {execFileSync,spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'..');
const cache=process.argv[2];if(!cache)throw Error('cache dir?');fs.mkdirSync(cache,{recursive:true});
const ffdir=process.argv[3]||'';const FF=path.join(ffdir,'ffmpeg'),FP=path.join(ffdir,'ffprobe');
const UA='animal-edu-game-builder/1.0 (educational project)';
const src=JSON.parse(fs.readFileSync(path.join(here,'sources.json'),'utf8'));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const only=process.env.ONLY?process.env.ONLY.split(','):null;

async function download(url,dest){
  if(fs.existsSync(dest)&&fs.statSync(dest).size>0)return dest;
  // a recording the project owner supplied: a file path relative to the project, not a URL
  if(!/^https?:/.test(url)){fs.copyFileSync(path.resolve(root,url),dest);return dest;}
  for(let i=0;i<6;i++){try{const r=await fetch(url,{headers:{'User-Agent':UA}});
      if(r.ok){fs.writeFileSync(dest,Buffer.from(await r.arrayBuffer()));await sleep(2500);return dest;}console.error('  http',r.status,url);if(r.status===429){await sleep(45000*(i+1));continue;}}
    catch(e){console.error('  neterr',e.cause?.code||e.message);}await sleep(3000*(i+1));}
  throw Error('download failed '+url);
}
const ext=u=>(u.split('?')[0].match(/\.([a-z0-9]+)$/i)||[,'bin'])[1].toLowerCase();
const ff=args=>{const r=spawnSync(FF,['-v','error','-y',...args],{maxBuffer:1<<28});if(r.status)throw Error('ffmpeg: '+r.stderr);return r.stdout;};
function hasAudio(f){const o=spawnSync(FP,['-v','error','-select_streams','a','-show_entries','stream=index','-of','csv=p=0',f]).stdout.toString().trim();return !!o;}
function duration(f){return +spawnSync(FP,['-v','error','-show_entries','format=duration','-of','csv=p=0',f]).stdout.toString().trim()||0;}
// loudest window of `win` seconds, measured in 100 ms blocks
function loudest(f,win){
  const pcm=ff(['-i',f,'-vn','-ac','1','-ar','8000','-f','s16le','-']);
  const s=new Int16Array(pcm.buffer,pcm.byteOffset,pcm.length>>1),B=800,n=Math.floor(s.length/B),e=new Float64Array(n);
  for(let b=0;b<n;b++){let a=0;for(let i=b*B;i<(b+1)*B;i++)a+=s[i]*s[i];e[b]=a/B;}
  const total=n/10;if(total<=win)return {start:0,len:total,peak:Math.max(...e)};
  const w=Math.round(win*10);let sum=0,best=0,at=0;for(let b=0;b<n;b++){sum+=e[b];if(b>=w)sum-=e[b-w];if(b>=w-1&&sum>best){best=sum;at=b-w+1;}}
  // start a little before the first loud block inside the window
  let first=at;const pk=Math.max(...e.slice(at,at+w));while(first<at+w&&e[first]<pk*.05)first++;
  const start=Math.min(Math.max(0,(first-2)/10),Math.max(0,total-win));return {start,len:Math.min(win,total-start),peak:pk};
}
// a window the reviewer chose by hand: at=[start,end|null]
const fixed=(f,at,max)=>{const t=duration(f),st=Math.min(at[0],Math.max(0,t-.5));return {start:st,len:(at[1]!=null?Math.min(at[1],t):Math.min(st+max,t))-st};};
// animals that make no sound we can hear: no sound file, and their clip may be silent
const SIL=new Set(JSON.parse(fs.readFileSync(path.join(here,'catalog.json'),'utf8')).animals.filter(a=>a.silent).map(a=>a.id));
const report=[];const FORCE=!!process.env.FORCE;const done=f=>!FORCE&&fs.existsSync(f);
for(const [id,r] of Object.entries(src)){
  if(only&&!only.includes(id))continue;
  const line=[id];
  if(r.img&&done(path.join(root,'media/img',id+'.jpg')))line.push('img cached');else if(r.img){const raw=await download(r.img.url,path.join(cache,`${id}.img.${ext(r.img.url)}`));const out=path.join(root,'media/img',id+'.jpg');
    ff(['-i',raw,'-vf','scale=640:480:force_original_aspect_ratio=increase,crop=640:480','-frames:v','1','-q:v','5',out]);line.push('img '+(fs.statSync(out).size>>10)+'k');}
  if(r.snd&&r.snd.clip&&done(path.join(root,'media/snd',id+'.mp3')))line.push('snd cached');else if(r.snd){const raw=await download(r.snd.url,path.join(cache,`${id}.snd.${ext(r.snd.url)}`));const L=r.snd.at?fixed(raw,r.snd.at,5):loudest(raw,5);const out=path.join(root,'media/snd',id+'.mp3');
    const fo=Math.max(0,L.len-.35);
    const af=`loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:d=0.04,afade=t=out:st=${fo.toFixed(2)}:d=0.35`;
    if(r.snd.repeat){const t=out+'.wav';ff(['-ss',String(L.start),'-t',String(L.len),'-i',raw,'-vn','-ac','1','-ar','44100','-af',af,t]);ff(['-stream_loop',String(r.snd.repeat-1),'-i',t,'-b:a','96k',out]);fs.unlinkSync(t);}
    else ff(['-ss',String(L.start),'-t',String(L.len),'-i',raw,'-vn','-ac','1','-ar','44100','-af',af,'-b:a','96k',out]);
    r.snd.clip=[+L.start.toFixed(1),+L.len.toFixed(1)];line.push(`snd ${(fs.statSync(out).size>>10)}k @${L.start.toFixed(1)}s`);}
  if(r.vid&&(r.vid.clip||r.vid.noAudio)&&!FORCE)line.push('vid cached');else if(r.vid){const raw=await download(r.vid.url,path.join(cache,`${id}.vid.${ext(r.vid.url)}`));const out=path.join(root,'media/vid',id+'.mp4');
    const na=!hasAudio(raw);if(na&&!SIL.has(id)){line.push('vid NO AUDIO - skipped');r.vid.noAudio=true;if(fs.existsSync(out))fs.unlinkSync(out);}
    else{const L=r.vid.at?fixed(raw,r.vid.at,4):na?fixed(raw,[Math.min(2,duration(raw)/3)],4):loudest(raw,4);const fo=Math.max(0,L.len-.3);
      ff(['-ss',String(L.start),'-t',String(L.len),'-i',raw,'-vf','scale=480:360:force_original_aspect_ratio=increase,crop=480:360'+(r.vid.cropx!=null?':(iw-ow)*'+r.vid.cropx+':0':'')+',fps=25','-c:v','libx264','-profile:v','main','-pix_fmt','yuv420p','-crf','28','-preset','slow',
        ...(na?['-an']:['-af',`loudnorm=I=-16:TP=-1.5,afade=t=in:d=0.05,afade=t=out:st=${fo.toFixed(2)}:d=0.3`,'-c:a','aac','-b:a','96k','-ac','1']),'-movflags','+faststart',out]);
      if(fs.statSync(out).size>700<<10){ff(['-i',out,'-c:v','libx264','-profile:v','main','-pix_fmt','yuv420p','-crf','33','-preset','slow','-c:a','copy','-movflags','+faststart',out+'.tmp.mp4']);fs.renameSync(out+'.tmp.mp4',out);}
      // animals with no separate recording take their sound from the clip, before any muting
      const so=path.join(root,'media/snd',id+'.mp3');if(!r.snd&&!na&&!SIL.has(id))ff(['-i',out,'-vn','-ac','1','-ar','44100','-b:a','96k',so]);
      // mute: the reviewer chose to show this clip without its own sound
      if(r.vid.mute){ff(['-i',out,'-c:v','copy','-an','-movflags','+faststart',out+'.tmp.mp4']);fs.renameSync(out+'.tmp.mp4',out);}
      r.vid.clip=[+L.start.toFixed(1),+L.len.toFixed(1)];line.push(`vid ${(fs.statSync(out).size>>10)}k @${L.start.toFixed(1)}s`);}}
  console.log(line.join(' | '));report.push(line);fs.writeFileSync(path.join(here,'sources.json'),JSON.stringify(src,null,1));
}
fs.writeFileSync(path.join(here,'sources.json'),JSON.stringify(src,null,1));
