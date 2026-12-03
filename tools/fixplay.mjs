// Points every candidate clip at a copy Chrome/Safari can play: Commons' VP9 WebM transcode (360p if there is one).
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));const F=path.join(here,'candidates.json');const C=JSON.parse(fs.readFileSync(F,'utf8'));
const UA={'User-Agent':'animal-edu-game-builder/1.0 (educational project)'};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const all=Object.values(C).flatMap(o=>o.vid||[]);const titles=[...new Set(all.map(v=>v.file))];const best={};
for(let i=0;i<titles.length;i+=40){const batch=titles.slice(i,i+40);let d;
  for(let t=0;t<8;t++){await sleep(1500);const r=await fetch('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',formatversion:'2',prop:'videoinfo',viprop:'derivatives',titles:batch.map(x=>'File:'+x).join('|')}),{headers:UA});
    try{d=await r.json();break;}catch{await sleep(15000*(t+1));}}
  const norm=Object.fromEntries((d.query.normalized||[]).map(n=>[n.to,n.from]));
  for(const pg of d.query.pages||[]){const ds=(pg.videoinfo?.[0]?.derivatives||[]).filter(x=>/webm/.test(x.type)&&x.height);
    const score=x=>(/vp9/.test(x.type)?0:1000)+Math.abs(x.height-360);ds.sort((a,b)=>score(a)-score(b));
    const t=(norm['File:'+pg.title.slice(5)]||pg.title).slice(5);if(ds[0])best[t]=ds[0].src,best[pg.title.slice(5)]=ds[0].src;}
  console.log(Math.min(i+40,titles.length),'/',titles.length);}
let n=0;for(const v of all){const u=best[v.file]||best[v.file.replace(/_/g,' ')];if(u){v.play=u;n++;}else if(/\.(ogv|mov)(\?|$)/.test(v.play))v.noplay=1;}
fs.writeFileSync(F,JSON.stringify(C,null,1));console.log('webm for',n,'of',all.length);
