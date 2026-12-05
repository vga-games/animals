// Cuts a long joined recording (made by joinvoices.mjs, maybe passed through a voice changer since) back into
// numbered files, by finding the long silences between pieces (the gap must be longer than any pause inside a piece;
// use 4s or more for paragraphs). It tries a few loudness levels until it finds
// exactly the expected number of pieces; if none fits it stops and says what it found, so nothing is misnumbered.
// usage: node tools/splitvoices.mjs <long audio file> <join .json> <out folder>     then: importvoices.mjs <out folder>
import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';
const [src,meta,out]=process.argv.slice(2);if(!out)throw Error('usage: splitvoices.mjs <audio> <join.json> <out folder>');
const J=JSON.parse(fs.readFileSync(meta,'utf8')),want=J.items.length,minGap=Math.max(0.6,J.gap*0.55);
const total=+spawnSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',src]).stdout.toString();
function pieces(db){const r=spawnSync('ffmpeg',['-hide_banner','-i',src,'-af',`silencedetect=n=${db}dB:d=${minGap}`,'-f','null','-']);
  const s=String(r.stderr),sil=[];let a=null;
  for(const m of s.matchAll(/silence_(start|end): ([\d.]+)/g)){if(m[1]==='start')a=+m[2];else{sil.push([a??0,+m[2]]);a=null;}}
  if(a!==null)sil.push([a,total]);
  const p=[];let cur=0;for(const [s0,s1] of sil){if(s0-cur>0.15)p.push([cur,s0]);cur=s1;}if(total-cur>0.15)p.push([cur,total]);return p;}
// when speech has long pauses of its own (a voice reading whole paragraphs), more pieces turn up than expected:
// then cut only at the longest silences, and only if those are clearly longer than every pause left inside a piece
function byLongest(p){if(p.length<want)return null;
  const gaps=p.slice(1).map((x,i)=>({i,len:x[0]-p[i][1]})).sort((a,b)=>b.len-a.len),cut=gaps.slice(0,want-1),rest=gaps.slice(want-1);
  if(rest.length&&cut.at(-1).len<rest[0].len*1.25)return null;
  const at=new Set(cut.map(g=>g.i)),o=[];let s=p[0][0];p.forEach((x,i)=>{if(at.has(i)||i===p.length-1){o.push([s,x[1]]);s=p[i+1]?.[0];}});return o;}
let got=null,tried=[];
for(const db of[-40,-35,-45,-30,-50,-25]){const p=pieces(db);tried.push(`${db}dB→${p.length}`);if(p.length===want){got=p;break;}}
if(!got)for(const db of[-40,-45,-35,-50]){const p=byLongest(pieces(db));if(p){got=p;tried.push(`${db}dB longest gaps`);break;}}
if(!got)throw Error(`expected ${want} pieces, found ${tried.join(', ')}. Send the file back and I will look at it by hand.`);
fs.mkdirSync(out,{recursive:true});
got.forEach(([a,b],i)=>{const n=J.items[i].n,s=Math.max(0,a-0.08),e=Math.min(total,b+0.12);
  const r=spawnSync('ffmpeg',['-v','error','-y','-ss',s.toFixed(3),'-to',e.toFixed(3),'-i',src,'-ac','1','-c:a','pcm_s16le',path.join(out,n+'.wav')]);
  if(r.status)throw Error(String(r.stderr));});
// lengths should follow the originals closely; flag any that drifted a lot
const odd=got.map(([a,b],i)=>({n:J.items[i].n,len:b-a,was:J.items[i].len})).filter(x=>Math.abs(x.len-x.was)>Math.max(1.5,x.was*0.6));
console.log(`${want} files → ${out}  (${tried.at(-1)})`);
if(odd.length)console.log('check these, their length changed a lot: '+odd.map(x=>`${x.n} (${x.was.toFixed(1)}s→${x.len.toFixed(1)}s)`).join(' '));
