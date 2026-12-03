// Looks on Commons for close-up face pictures of each animal for the round pictures on the start screen.
// Searches by scientific name only (plain words like "smiling" bring people and old books), skips drawings,
// book scans, skulls and stuffed animals, and puts quality pictures and face/head close-ups first.
// Writes faces.json. usage: node tools/faces.mjs [id,id]
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const cat=JSON.parse(fs.readFileSync(path.join(here,'catalog.json'),'utf8'));
const UA={'User-Agent':'animal-edu-game-builder/1.0 (educational project)'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const strip=s=>String(s||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const outF=path.join(here,'faces.json'),out=fs.existsSync(outF)?JSON.parse(fs.readFileSync(outF,'utf8')):{};
const api=async p=>{for(let i=0;i<6;i++){await sleep(1000);try{const r=await fetch('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({...p,format:'json',formatversion:'2'}),{headers:UA});
  if(r.ok)return await r.json();}catch{}await sleep(10000*(i+1));}return {};};
const FACE=/face|portrait|head|close.?up|closeup|kopf|portr|visage|tête|gesicht/i,FUN=/smil|laugh|happy|grin|yawn|mouth open|open mouth|tongue|funny|playful/i;
const BAD=/identifier:|dpla|illustrat|drawing|engraving|painting|stamp|skull|skeleton|taxiderm|stuffed|specimen|museum|book|poster|logo|map\b|statue|sculpture|coin|toy|costume|mascot|\.svg/i;
const ids=process.argv[2]?.split(',')||cat.animals.map(a=>a.id);
for(const id of ids){if(out[id]&&!process.argv[2])continue;const a=cat.animals.find(x=>x.id===id);const sci=a.sci.toLowerCase(),genus=sci.split(' ')[0];const seen=new Map();
  for(const q of[`"${a.sci}" portrait`,`"${a.sci}" head`,`"${a.sci}" face`,`"${a.sci}" close-up`,`"${a.sci}" yawning`,`"${a.sci}" incategory:Quality_images`]){
    const d=await api({action:'query',generator:'search',gsrsearch:'filetype:bitmap '+q,gsrnamespace:'6',gsrlimit:'30',prop:'imageinfo',iiprop:'url|size|extmetadata',iiurlwidth:'500'});
    for(const pg of d.query?.pages||[]){const t=pg.title.replace(/^File:/,''),ii=pg.imageinfo?.[0];if(!ii||seen.has(t)||!/\.(jpe?g|png)$/i.test(t))continue;
      const m=ii.extmetadata||{},desc=strip(m.ImageDescription?.value),cats=strip(m.Categories?.value),txt=(t+' '+desc+' '+cats).toLowerCase();
      if(!(txt.includes(sci)||txt.includes(genus)))continue;if(BAD.test(t+' '+desc))continue;
      if(ii.width<700||ii.height<700)continue;const lic=strip(m.LicenseShortName?.value);if(!/cc|public domain|pd/i.test(lic)||/fair use|non-free|nc|nd/i.test(lic))continue;
      const td=(t+' '+desc).toLowerCase();
      const score=(/quality|featured|valued/i.test(cats)?50:0)+(FACE.test(td)?40:0)+(FUN.test(td)?30:0)+(Math.abs(ii.width/ii.height-1)<.4?10:0);
      seen.set(t,{f:t,t:ii.thumburl,u:ii.url,p:ii.descriptionurl,l:lic,b:strip(m.Artist?.value).slice(0,60),w:ii.width,h:ii.height,s:score,d:desc.slice(0,120)});}}
  out[id]=[...seen.values()].sort((x,y)=>y.s-x.s).slice(0,12);
  fs.writeFileSync(outF,JSON.stringify(out,null,1));console.log(id.padEnd(12),out[id].length,'face:',out[id].filter(x=>x.s>=40).length);}
console.log('done');
