// Downloads a small transcode of candidate videos and makes a contact sheet of the loudest 4 s,
// so a person can check the animal is on screen while it calls.
// usage: node tools/vidscreen.mjs <cacheDir> <ffmpegDir> <reviewDir> id="File title.webm" [id="..."]...
import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';
const [cache,ffdir,rev,...pairs]=process.argv.slice(2);fs.mkdirSync(rev,{recursive:true});
const FF=path.join(ffdir,'ffmpeg'),FP=path.join(ffdir,'ffprobe');
const UA={'User-Agent':'animal-edu-game-builder/1.0 (educational project)'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function get(u,bin){for(let i=0;i<7;i++){try{const r=await fetch(u,{headers:UA});if(r.ok)return bin?Buffer.from(await r.arrayBuffer()):r.json();console.error('  http',r.status);if(r.status===429){await sleep(40000*(i+1));continue;}}catch(e){console.error('  neterr',e.message);}await sleep(3000*(i+1));}throw Error('fail '+u);}
const ff=a=>{const r=spawnSync(FF,['-v','error','-y',...a],{maxBuffer:1<<28});if(r.status)throw Error(String(r.stderr));return r.stdout;};
function energy(f){const pcm=ff(['-i',f,'-vn','-ac','1','-ar','8000','-f','s16le','-']);const s=new Int16Array(pcm.buffer,pcm.byteOffset,pcm.length>>1),B=800,n=Math.floor(s.length/B),e=new Float64Array(n);
  for(let b=0;b<n;b++){let a=0;for(let i=b*B;i<(b+1)*B;i++)a+=s[i]*s[i];e[b]=a/B;}return e;}
for(const p of pairs){const i=p.indexOf('=');const id=p.slice(0,i),file=p.slice(i+1);
  try{
  const d=await get('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',formatversion:'2',titles:'File:'+file,prop:'videoinfo',viprop:'derivatives|url'}));
  const v=d.query.pages[0].videoinfo?.[0];const ds=(v?.derivatives||[]).filter(x=>/webm|mp4/.test(x.type)&&x.height>=240);
  ds.sort((a,b)=>Math.abs(a.height-360)-Math.abs(b.height-360));const url=ds[0]?.src||v.url;
  const tag=id+'-'+file.replace(/[^\w]+/g,'_').slice(0,40);const raw=path.join(cache,'cand',tag+'.'+(url.split('?')[0].split('.').pop()));fs.mkdirSync(path.dirname(raw),{recursive:true});
  if(!fs.existsSync(raw)){fs.writeFileSync(raw,await get(url,true));await sleep(2500);}
  const e=energy(raw),n=e.length,w=40;let sum=0,best=0,at=0;for(let b=0;b<n;b++){sum+=e[b];if(b>=w)sum-=e[b-w];if(b>=Math.min(w,n)-1&&sum>best){best=sum;at=Math.max(0,b-w+1);}}
  const med=[...e].sort((a,b)=>a-b)[n>>1]||1,pk=Math.max(...e.slice(at,at+w));
  const t0=at/10,ts=[.4,1.3,2.2,3.1].map(x=>Math.min(t0+x,n/10-.2));
  const sheet=path.join(rev,tag+'.jpg');
  ff(['-ss',String(t0),'-t','4','-i',raw,'-vf','fps=1,scale=240:-2,tile=4x1','-frames:v','1','-q:v','4',sheet]);
  console.log(`${id} | ${file} | ${(n/10).toFixed(0)}s | win@${t0.toFixed(1)} | peak/median ${(10*Math.log10(pk/med)).toFixed(0)}dB | ${path.basename(sheet)} | ${url}`);
  }catch(err){console.log(`${id} | ${file} | ERROR ${err.message.slice(0,120)}`);}
}
