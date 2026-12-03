// Looks for short Commons videos (with sound) of each animal and writes the candidates to vidcands.json.
// usage: node tools/findvid.mjs [id,id,...]
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const cat=JSON.parse(fs.readFileSync(path.join(here,'catalog.json'),'utf8'));
const UA={'User-Agent':'animal-edu-game-builder/1.0 (educational project)'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function api(p){for(let i=0;i<6;i++){try{const r=await fetch('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({...p,format:'json',formatversion:'2'}),{headers:UA});if(r.ok)return r.json();console.error('  http',r.status);}catch(e){console.error('  neterr',e.message);}await sleep(3000*(i+1));}return {};}
const M=(arr,k)=>{for(const x of arr||[]){if(x.name===k)return x.value;if(Array.isArray(x.value)){const v=M(x.value,k);if(v!==undefined)return v;}}};
const strip=s=>String(s||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const VERB={lion:'roar',wolf:'howl',horse:'neigh',cow:'moo',sheep:'bleat',goat:'bleat',donkey:'bray',pig:'grunt',rooster:'crow',duck:'quack',goose:'honk',dog:'bark',cat:'meow',owl:'hoot',tiger:'roar',hippo:'hippo',elk:'bugle',camel:'camel',penguin:'calling',gull:'calling',frog:'croak'};
const only=process.argv[2]?.split(',');const outF=path.join(here,'vidcands.json');
const out=fs.existsSync(outF)?JSON.parse(fs.readFileSync(outF,'utf8')):{};
for(const a of cat.animals){
  if(only?!only.includes(a.id):out[a.id])continue;
  const qs=[`filetype:video "${a.sci}"`,`filetype:video intitle:"${a.en}"`,`filetype:video ${a.en} ${VERB[a.id]||'sound'}`];
  const seen=new Map();
  for(const q of qs){await sleep(400);
    const d=await api({action:'query',generator:'search',gsrsearch:q,gsrnamespace:'6',gsrlimit:'25',prop:'videoinfo',viprop:'size|mime|metadata|extmetadata|url'});
    for(const pg of d.query?.pages||[]){const v=pg.videoinfo?.[0];if(!v||seen.has(pg.title))continue;
      const md=v.metadata||[],dur=+(M(md,'playtime_seconds')||M(md,'length')||0),audio=!!(M(md,'audio')||(M(md,'streams')&&JSON.stringify(md).match(/vorbis|opus/i)));
      const lic=strip(v.extmetadata?.LicenseShortName?.value),desc=strip(v.extmetadata?.ImageDescription?.value).slice(0,140);
      const txt=(pg.title+' '+desc+' '+strip(v.extmetadata?.Categories?.value)).toLowerCase();
      const rel=txt.includes(a.sci.toLowerCase())||txt.includes(a.en.toLowerCase())||txt.includes(a.sci.split(' ')[0].toLowerCase());
      seen.set(pg.title,{t:pg.title.slice(5),dur:Math.round(dur),audio,size:v.size,lic,rel,desc,w:M(md,'resolution_x')||M(md,'width')});}}
  const c=[...seen.values()].filter(x=>x.audio&&x.rel&&x.dur>=2&&x.dur<=900&&!/^(|.*NC.*|.*ND.*)$/.test(x.lic)).sort((x,y)=>x.dur-y.dur);
  out[a.id]=c.slice(0,12);fs.writeFileSync(outF,JSON.stringify(out,null,1));
  console.log(a.id.padEnd(13),c.length,'|',c.slice(0,4).map(x=>`${x.t.slice(0,50)} (${x.dur}s)`).join(' ; '));
}
