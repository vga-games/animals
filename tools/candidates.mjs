// For every flagged animal, collects replacement candidates (pictures, sounds, clips) from Wikimedia Commons
// into candidates.json, for tools/picker.mjs to show. usage: node tools/candidates.mjs
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const cat=JSON.parse(fs.readFileSync(path.join(here,'catalog.json'),'utf8'));
const src=JSON.parse(fs.readFileSync(path.join(here,'sources.json'),'utf8'));
const flags=JSON.parse(fs.readFileSync(path.join(here,'flags.json'),'utf8'));
const UA={'User-Agent':'animal-edu-game-builder/1.0 (educational project)'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function api(p){for(let i=0;i<8;i++){await sleep(1200);try{const r=await fetch('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({...p,format:'json',formatversion:'2'}),{headers:UA});
  if(r.ok){try{return await r.json();}catch{}}console.error('  retry',r.status);}catch(e){console.error('  neterr',e.message);}await sleep(15000*(i+1));}return {};}
const strip=s=>String(s||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const M=(arr,k)=>{for(const x of arr||[]){if(x.name===k)return x.value;if(Array.isArray(x.value)){const v=M(x.value,k);if(v!==undefined)return v;}}};
const free=l=>l&&!/\bNC\b|\bND\b|fair use|non-free/i.test(l);
const VERB={lion:'roar',wolf:'howl',horse:'neigh',cow:'moo',sheep:'bleat',goat:'bleat',duck:'quack',goose:'honk',turkey:'gobble',cat:'meow',owl:'hoot',
  raven:'call',llama:'hum',seal:'bark',buffalo:'call',bat:'squeak',parrot:'squawk',pigeon:'coo',canary:'song',loon:'call',kookaburra:'laugh',eagle:'call',frog:'croak',mosquito:'buzz',cicada:'song',dolphin:'whistle',
  whale:'song',chimp:'call',howler:'howl',gibbon:'song',hyena:'whoop',tiger:'roar',swan:'call',gull:'call',elk:'bugle',fox:'bark',cheetah:'chirp',giraffe:'',
  zebra:'bark',rhino:'',camel:'grunt',fennec:'',ostrich:'boom',kangaroo:'',panda:'bleat',gorilla:'',bear:'growl',polarbear:'',walrus:'',turtle:'',crocodile:'hiss',squirrel:'chatter',hippo:'grunt',
  ibis:'call',mallard:'quack',emperorpenguin:'call',bulbul:'song',grasshopper:'stridulation',falcon:'call',toucan:'call',flamingo:'call',meerkat:'call',hoopoe:'call',lynx:'call',woodpecker:'drumming'};
const used=new Set(Object.values(src).flatMap(s=>[s.img?.file,s.snd?.file,s.vid?.file]).filter(Boolean));
async function search(q,kind,limit=30){
  const p={action:'query',generator:'search',gsrsearch:q,gsrnamespace:'6',gsrlimit:String(limit),prop:kind==='vid'?'imageinfo|videoinfo':'imageinfo',
    iiprop:'url|size|mime|extmetadata|mediatype',iiurlwidth:kind==='img'?'400':'320'};if(kind==='vid')p.viprop='derivatives|metadata';
  if(kind==='snd')p.iiprop='url|size|mime|extmetadata|mediatype|metadata';
  const d=await api(p);return (d.query?.pages||[]).sort((a,b)=>a.index-b.index);}
function base(pg){const ii=pg.imageinfo?.[0]||{},m=ii.extmetadata||{};return {file:pg.title.slice(5),page:ii.descriptionurl,lic:strip(m.LicenseShortName?.value),by:strip(m.Artist?.value).slice(0,80),
  desc:strip(m.ImageDescription?.value).slice(0,120),w:ii.width,h:ii.height,size:ii.size,thumb:ii.thumburl,url:ii.url,cats:strip(m.Categories?.value).toLowerCase()};}
// ALL=1 looks for every animal and every kind; already-collected lists are kept
const ALL=!!process.env.ALL,outF=path.join(here,"candidates.json"),out=fs.existsSync(outF)?JSON.parse(fs.readFileSync(outF,"utf8")):{};
const want=(k,id)=>(ALL||flags[k].includes(id))&&!out[id]?.[k];
const ids=ALL?cat.animals.map(a=>a.id):[...new Set([...flags.img,...flags.vid,...flags.snd])];
for(const id of ids){const a=cat.animals.find(x=>x.id===id);if(!a)continue;const genus=a.sci.split(' ')[0].toLowerCase();
  const rel=c=>{const t=(c.file+' '+c.desc+' '+c.cats).toLowerCase();return t.includes(a.sci.toLowerCase())||t.includes(genus)||t.includes(a.en.toLowerCase());};
  const o=out[id]??{};
  if(want("img",id)){const seen=new Map();
    for(const q of[`"${a.sci}" incategory:Quality_images`,`"${a.sci}" incategory:Featured_pictures_on_Wikimedia_Commons`,`filetype:bitmap "${a.sci}"`,`filetype:bitmap ${a.en} ${a.sci.split(' ')[0]}`])
      for(const pg of await search(q,'img')){const c=base(pg);if(seen.has(c.file)||used.has(c.file)||!c.thumb||!/jpe?g|png|webp/i.test(c.url))continue;
        if(!free(c.lic)||c.w<1000||c.w<c.h*1.05||c.w>c.h*2.2||!rel(c))continue;c.q=/quality|featured/.test(q)?1:0;seen.set(c.file,c);}
    o.img=[...seen.values()].slice(0,16);}
  if(want("snd",id)){const seen=new Map();
    for(const q of[`filetype:audio "${a.sci}"`,`filetype:audio ${a.en} ${VERB[id]||'sound'}`,`filetype:audio ${a.en}`])
      for(const pg of await search(q,'snd')){const c=base(pg);if(seen.has(c.file)||used.has(c.file)||!free(c.lic)||!rel(c))continue;
        const md=pg.imageinfo?.[0]?.metadata||[];c.dur=Math.round(+(M(md,'length')||M(md,'playtime_seconds')||0));if(c.dur>600)continue;seen.set(c.file,c);}
    o.snd=[...seen.values()].slice(0,10);}
  if(want("vid",id)){const seen=new Map();
    for(const q of[`filetype:video "${a.sci}"`,`filetype:video intitle:"${a.en}"`,`filetype:video ${a.en} ${VERB[id]||'sound'}`,`filetype:video ${a.en}`])
      for(const pg of await search(q,'vid')){const c=base(pg);if(seen.has(c.file)||used.has(c.file)||!free(c.lic)||!rel(c))continue;
        const v=pg.videoinfo?.[0]||{},md=v.metadata||[];c.dur=Math.round(+(M(md,'playtime_seconds')||M(md,'length')||0));
        c.audio=!!(M(md,'audio')||/vorbis|opus/i.test(JSON.stringify(md)));if(c.dur<2||c.dur>400)continue;
        const ds=(v.derivatives||[]).filter(x=>/webm|mp4/.test(x.type)&&x.height);ds.sort((x,y)=>Math.abs(x.height-360)-Math.abs(y.height-360));c.play=ds[0]?.src||c.url;
        c.verb=new RegExp(`\b(${VERB[id]||'zzz'}|call|calling|sound|singing|song|vocal|roar|howl|cry|bark)`,'i').test(c.file+' '+c.desc)?1:0;seen.set(c.file,c);}
    o.vid=[...seen.values()].sort((x,y)=>(y.audio-x.audio)||(y.verb-x.verb)||(x.dur-y.dur)).slice(0,12);}
  out[id]=o;fs.writeFileSync(outF,JSON.stringify(out,null,1));
  console.log(id.padEnd(13),'img',o.img?.length??'-','snd',o.snd?.length??'-','vid',o.vid?o.vid.length+' ('+o.vid.filter(v=>v.audio).length+' with sound)':'-');}
