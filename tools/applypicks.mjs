// Applies the "PICKS wadi" text copied from picker.html (or "FIX wadi" text from final.html) to sources.json,
// and clears the old game media so process.mjs makes it again from the new source.
// The replaced game files are kept in extras/old/ with their source info, for the extras library.
// usage: node tools/applypicks.mjs <picks.txt> <cacheDir>
//   PICKS lines:  img|snd|vid <id> = <Commons file title | freesound:<id> name | - | DELETE> [| start N] [| note ...]
//   FIX lines:    snd <id> = 3.2-7.5      (seconds in the source sound)   vid <id> = 12 | 12-15.5   (start, or start-end)
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'..');
const [pf,cache]=process.argv.slice(2);if(!pf||!cache)throw Error('usage: applypicks.mjs <picks.txt> <cacheDir>');
const F=path.join(here,'sources.json'),src=JSON.parse(fs.readFileSync(F,'utf8'));
const FS=JSON.parse(fs.readFileSync(path.join(here,'fscands.json'),'utf8'));
const KEY=JSON.parse(fs.readFileSync(path.join(here,'.keys.json'),'utf8')).freesound;
const UA={'User-Agent':'animal-edu-game-builder/1.0 (educational project)'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const strip=s=>String(s||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const api=async p=>{for(let i=0;i<8;i++){await sleep(1500);const r=await fetch('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({...p,format:'json',formatversion:'2'}),{headers:UA});
  if(r.ok){try{return await r.json();}catch{}}console.error('  retry',r.status);await sleep(20000*(i+1));}throw Error('api');};
const OUT={img:'media/img/{}.jpg',snd:'media/snd/{}.mp3',vid:'media/vid/{}.mp4'};
const oldDir=path.join(root,'extras/old'),oldIdx=path.join(oldDir,'index.json');fs.mkdirSync(oldDir,{recursive:true});
const old=fs.existsSync(oldIdx)?JSON.parse(fs.readFileSync(oldIdx,'utf8')):[];
const stamp=new Date().toISOString().slice(0,10);

// keep the game file that is about to be replaced, then remove it and its cached source download
function retire(id,k,why){const f=path.join(root,OUT[k].replace('{}',id));
  if(fs.existsSync(f)){const tag=(src[id]?.[k]?.file||'clip-sound').replace(/[^\w\u00C0-\u024F]+/g,'_').slice(0,50);
    const to=path.join(oldDir,k,`${id}--${tag}${path.extname(f)}`);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(f,to);fs.unlinkSync(f);
    old.push({id,kind:k,file:path.relative(root,to).replace(/\\/g,'/'),source:src[id]?.[k]||null,why,date:stamp});}
  for(const c of fs.readdirSync(cache))if(c.startsWith(`${id}.${k}.`))fs.unlinkSync(path.join(cache,c));}

const lines=fs.readFileSync(pf,'utf8').split(/\r?\n/).map(s=>s.trim()).filter(s=>/^(img|snd|vid) /.test(s));
const isFix=/^FIX/m.test(fs.readFileSync(pf,'utf8'));
const picks=lines.map(s=>{const [head,...rest]=s.split(' | ');const m=head.match(/^(img|snd|vid) (\S+) = ?(.*)$/);
  const o={k:m[1],id:m[2],v:m[3].trim()};for(const r of rest){const [a,...b]=r.split(' ');o[a]=b.join(' ');}return o;});

// look up all the Commons titles in batches
const titles=[...new Set(picks.filter(p=>!isFix&&p.v&&p.v!=='-'&&p.v!=='DELETE'&&p.v!=='CLIP'&&!p.v.startsWith('freesound:')).map(p=>p.v))];
const info={};
for(let i=0;i<titles.length;i+=20){const d=await api({action:'query',titles:titles.slice(i,i+20).map(t=>'File:'+t).join('|'),
    prop:'imageinfo|videoinfo',iiprop:'url|mime|size|extmetadata',iiurlwidth:'1280',viprop:'derivatives'});
  const norm=Object.fromEntries((d.query.normalized||[]).map(n=>[n.to,n.from]));
  for(const pg of d.query.pages){const t=(norm[pg.title]||pg.title).replace(/^File:/,'');if(pg.missing||!pg.imageinfo){console.error('  missing',t);continue;}info[t]=pg;}}

const fsInfo=async n=>{for(const id in FS){const x=FS[id].find(y=>y.fsid===n);if(x)return x;}
  await sleep(1100);const r=await fetch(`https://freesound.org/apiv2/sounds/${n}/?fields=id,name,license,username,previews,duration,url&token=${KEY}`,{headers:UA});const s=await r.json();
  return {fsid:s.id,f:s.name,u:s.previews['preview-hq-mp3'],p:s.url,l:/Creative Commons 0|zero/i.test(s.license)?'CC0':'CC BY 4.0',b:s.username,d:Math.round(s.duration)};};

const touched=new Set(),notes={};
for(const p of picks){const {k,id}=p;touched.add(id);if(p.note)(notes[id]??=[]).push(k+': '+p.note);
  if(isFix){ // seconds inside the source the game media is cut from
    const m=p.v.match(/^([\d.]+)(?:\s*-\s*([\d.]+))?$/);if(!m||!src[id]?.[k]){console.error('  ?',k,id,p.v);continue;}
    src[id][k].at=[+m[1],m[2]!=null?+m[2]:null];retire(id,k,'fix');delete src[id][k].clip;
    if(k==='vid'&&!src[id].snd)retire(id,'snd','fix');console.log(k,id,'at',src[id][k].at);continue;}
  if(p.v==='-'){if(id==='cat'&&k==='snd'&&src.cat?.snd){src.cat.snd.repeat=2;retire(id,k,'repeat');delete src.cat.snd.clip;console.log('snd cat repeat x2');}continue;}
  // CLIP: the animal's sound is cut from its chosen clip; clearing vid.clip makes process.mjs cut the clip
  // again (from the cached source) and take the sound from it
  if(p.v==='CLIP'&&k==='snd'){if(!src[id]?.vid){console.error('  no clip for',id);continue;}retire(id,'snd','clip-sound');delete src[id].snd;delete src[id].vid.clip;
    const v=path.join(root,OUT.vid.replace('{}',id));if(fs.existsSync(v))fs.unlinkSync(v);console.log('snd',id,'from clip');continue;}
  if(p.v==='DELETE'){retire(id,k,'deleted');if(src[id])delete src[id][k];if(k==='vid'&&!src[id]?.snd)retire(id,'snd','deleted');console.log(k,id,'deleted');continue;}
  let e;
  if(p.v.startsWith('freesound:')){const x=await fsInfo(+p.v.match(/^freesound:(\d+)/)[1]);
    e={file:x.f,page:x.p,url:x.u,mime:'audio/mpeg',license:x.l,artist:x.b,credit:'Freesound',fs:x.fsid};}
  else{const pg=info[p.v];if(!pg){console.error('  not found',k,id,p.v);continue;}const ii=pg.imageinfo[0],m=ii.extmetadata||{};
    let url=ii.url;
    if(k==='img'&&ii.thumburl&&ii.width>1280)url=ii.thumburl;
    if(k==='vid'){const ds=(pg.videoinfo?.[0]?.derivatives||[]).filter(x=>/webm|mp4/.test(x.type)&&x.height);ds.sort((a,b)=>Math.abs(a.height-360)-Math.abs(b.height-360));if(ds[0])url=ds[0].src;}
    e={file:p.v,page:ii.descriptionurl,url,mime:ii.mime,size:ii.size,license:strip(m.LicenseShortName?.value),artist:strip(m.Artist?.value).slice(0,120),credit:strip(m.Credit?.value).slice(0,160)};}
  if(k==='vid'&&p.start!=null)e.at=[+p.start,null];
  if(k==='vid'&&src[id]?.vid?.cropx!=null&&src[id].vid.file===e.file)e.cropx=src[id].vid.cropx;
  retire(id,k,'replaced');if(k==='vid'&&!src[id]?.snd)retire(id,'snd','replaced');
  (src[id]??={})[k]=e;console.log(k.padEnd(3),id.padEnd(12),'->',e.file.slice(0,50),'|',e.license);}
fs.writeFileSync(F,JSON.stringify(src,null,1));fs.writeFileSync(oldIdx,JSON.stringify(old,null,1));
fs.writeFileSync(path.join(here,'picknotes.json'),JSON.stringify(notes,null,1));
console.log('\nanimals touched:',touched.size,'| old files kept:',old.length,'\nONLY='+[...touched].join(','));
