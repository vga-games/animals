// Sets (or clears) the clip of an animal in sources.json from a Commons file title.
// usage: node tools/setvid.mjs id="File title.webm" [id=- to drop]...
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));const F=path.join(here,'sources.json');
const src=JSON.parse(fs.readFileSync(F,'utf8'));const UA={'User-Agent':'animal-edu-game-builder/1.0 (educational project)'};
const strip=s=>String(s||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const api=async p=>{for(let i=0;i<8;i++){await sleep(1500);const r=await fetch('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({...p,format:'json',formatversion:'2'}),{headers:UA});if(r.ok){try{return await r.json();}catch{}}console.error('  retry',r.status);await sleep(20000*(i+1));}throw Error('api');};
for(const a of process.argv.slice(2)){const i=a.indexOf('=');const id=a.slice(0,i),file=a.slice(i+1);
  if(file==='-'){if(src[id])delete src[id].vid;const o=path.join(here,'..','media/vid',id+'.mp4');if(fs.existsSync(o))fs.unlinkSync(o);console.log(id,'clip dropped');continue;}
  const d=await api({action:'query',titles:'File:'+file,prop:'imageinfo|videoinfo',iiprop:'url|mime|size|extmetadata',viprop:'derivatives'});
  const pg=d.query.pages[0],ii=pg.imageinfo[0],m=ii.extmetadata||{};
  const ds=(pg.videoinfo?.[0]?.derivatives||[]).filter(x=>/webm|mp4/.test(x.type)&&x.height);ds.sort((a,b)=>Math.abs(a.height-360)-Math.abs(b.height-360));
  (src[id]??={}).vid={file,page:ii.descriptionurl,url:ds[0]?.src||ii.url,mime:ii.mime,size:ii.size,license:strip(m.LicenseShortName?.value),artist:strip(m.Artist?.value).slice(0,120),credit:strip(m.Credit?.value).slice(0,160)};
  console.log(id,'->',file,'|',src[id].vid.license,'|',src[id].vid.artist.slice(0,40));}
fs.writeFileSync(F,JSON.stringify(src,null,1));
// reuse the copy vidscreen.mjs already downloaded (same 360p transcode), so process.mjs needn't fetch it again
if(process.env.CACHE)for(const a of process.argv.slice(2)){const i=a.indexOf('=');const id=a.slice(0,i),file=a.slice(i+1);if(file==='-')continue;
  const tag=id+'-'+file.replace(/[^\w]+/g,'_').slice(0,40);const c=fs.readdirSync(path.join(process.env.CACHE,'cand')).find(f=>f.startsWith(tag+'.'));
  const url=src[id].vid.url,ext=(url.split('?')[0].match(/\.([a-z0-9]+)$/i)||[,'bin'])[1].toLowerCase();const dest=path.join(process.env.CACHE,`${id}.vid.${ext}`);
  if(c&&path.extname(c).slice(1)===ext){fs.copyFileSync(path.join(process.env.CACHE,'cand',c),dest);console.log('  reused',c);}else if(fs.existsSync(dest))fs.unlinkSync(dest);}
