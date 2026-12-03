// Cuts the round face pictures for the start screen from the FACES lines copied on faces.html.
// Each line: face <id> = <Commons file> | at x,y | zoom z      (x,y = face centre as a fraction; "= -" removes it)
// Makes media/face/<id>.jpg (320x320) and records the source in sources.json under "face".
// usage: node tools/applyfaces.mjs <faces.txt> <ffmpegDir>
import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'..');
const FF=path.join(process.argv[3]||'','ffmpeg');const UA={'User-Agent':'animal-edu-game-builder/1.0 (educational project)'};
const srcF=path.join(here,'sources.json'),src=JSON.parse(fs.readFileSync(srcF,'utf8'));
const strip=s=>String(s||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const dir=path.join(root,'media/face');fs.mkdirSync(dir,{recursive:true});const tmp=path.join(root,'extras/facetmp');fs.mkdirSync(tmp,{recursive:true});
const lines=fs.readFileSync(process.argv[2],'utf8').split(/\r?\n/).map(l=>l.trim()).filter(l=>l.startsWith('face '));
for(const l of lines){const m=l.match(/^face\s+(\w+)\s*=\s*(.+)$/);if(!m){console.warn('?',l);continue;}const [,id,rest]=m;
  const out=path.join(dir,id+'.jpg');
  if(rest.trim()==='-'){fs.rmSync(out,{force:true});if(src[id])delete src[id].face;console.log(id,'removed');continue;}
  const parts=rest.split('|').map(s=>s.trim()),file=parts[0];const at=(parts.find(p=>p.startsWith('at '))||'at .5,.45').slice(3).split(',').map(Number);
  const z=Number((parts.find(p=>p.startsWith('zoom '))||'zoom 1.6').slice(5));
  const d=await (await fetch('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',titles:'File:'+file,prop:'imageinfo',iiprop:'url|size|extmetadata',iiurlwidth:'1600',format:'json',formatversion:'2'}),{headers:UA})).json();
  const ii=d.query?.pages?.[0]?.imageinfo?.[0];if(!ii){console.warn(id,'not found',file);continue;}
  const url=ii.thumburl||ii.url,raw=path.join(tmp,id+path.extname(new URL(url).pathname));
  fs.writeFileSync(raw,Buffer.from(await (await fetch(url,{headers:UA})).arrayBuffer()));
  // measure the downloaded picture itself; the size the site reports can differ
  const [W,H]=String(spawnSync(path.join(path.dirname(FF),'ffprobe'),['-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','csv=p=0',raw]).stdout).trim().split(',').map(Number);const side=Math.round(Math.min(W,H)/z);
  const cx=Math.min(Math.max(at[0]*W,side/2),W-side/2),cy=Math.min(Math.max(at[1]*H,side/2),H-side/2);
  const r=spawnSync(FF,['-v','error','-y','-i',raw,'-vf',`crop=${side}:${side}:${Math.round(cx-side/2)}:${Math.round(cy-side/2)},scale=320:320`,'-q:v','4',out]);
  if(r.status){console.warn(id,'ffmpeg',String(r.stderr));continue;}
  const md=ii.extmetadata||{};(src[id]||(src[id]={})).face={file,page:ii.descriptionurl,url:ii.url,license:strip(md.LicenseShortName?.value),artist:strip(md.Artist?.value).slice(0,120),at,zoom:z};
  console.log(id.padEnd(12),side+'px →',path.relative(root,out));await new Promise(r=>setTimeout(r,800));}
fs.writeFileSync(srcF,JSON.stringify(src,null,1));
