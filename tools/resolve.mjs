// Resolves every catalog entry to Commons files + licence info.
// usage: node resolve.mjs  -> writes sources.json next to this file
import fs from 'node:fs';
const here=new URL('.',import.meta.url);
const cat=JSON.parse(fs.readFileSync(new URL('catalog.json',here)));
const UA={'User-Agent':'animal-edu-game-builder/1.0 (educational project)'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function get(u,opt={}){for(let i=0;i<8;i++){try{const r=await fetch(u,{headers:{...UA,...opt}});if(r.ok)return r.json();console.error("  http",r.status);}catch(e){console.error("  neterr",e.cause?.code||e.message);}await sleep(2500*(i+1));}throw Error('fetch fail '+u);}
const api=p=>get('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({...p,format:'json',formatversion:'2'}));

/* 1. images from Wikidata P18 by scientific name */
const names=[...new Set(cat.animals.map(a=>a.sci))];
const q=`SELECT ?name ?img WHERE { VALUES ?name { ${names.map(n=>JSON.stringify(n)).join(' ')} } ?item wdt:P225 ?name . ?item wdt:P18 ?img }`;
const wd=await get('https://query.wikidata.org/sparql?format=json&query='+encodeURIComponent(q),{Accept:'application/sparql-results+json'});
const imgBy={};for(const b of wd.results.bindings){(imgBy[b.name.value]??=[]).push(decodeURIComponent(b.img.value.split('/').pop()));}

const strip=s=>String(s||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
async function info(file,kind){
  const p={action:'query',titles:'File:'+file,prop:'imageinfo',iiprop:'url|mime|size|extmetadata|mediatype'};
  if(kind==='img')p.iiurlwidth=800;
  const d=await api(p);const pg=d.query.pages[0];
  if(pg.missing||!pg.imageinfo)return null;
  const ii=pg.imageinfo[0],m=ii.extmetadata||{};
  const o={file,page:ii.descriptionurl,url:kind==='img'?(ii.thumburl||ii.url):ii.url,mime:ii.mime,size:ii.size,
    license:strip(m.LicenseShortName?.value),artist:strip(m.Artist?.value).slice(0,120),credit:strip(m.Credit?.value).slice(0,160)};
  if(kind==='vid'){const v=await api({action:'query',titles:'File:'+file,prop:'videoinfo',viprop:'derivatives'});
    const ds=(v.query.pages[0].videoinfo?.[0]?.derivatives||[]).filter(x=>/webm|mp4/.test(x.type)&&x.height);
    ds.sort((a,b)=>Math.abs(a.height-480)-Math.abs(b.height-480));o.url=ds[0]?.src||ii.url;}
  return o;
}
const outF=new URL("sources.json",here);const out=fs.existsSync(outF)?JSON.parse(fs.readFileSync(outF)):{};
for(const a of cat.animals){if(out[a.id]&&out[a.id].img&&(!a.snd||out[a.id].snd)&&(!a.vid||out[a.id].vid))continue;
  const r={};const cand=a.img?[a.img]:(imgBy[a.sci]||[]);
  for(const f of cand){await sleep(250);r.img=await info(f,'img');if(r.img)break;}
  if(a.snd){await sleep(250);r.snd=await info(a.snd,'snd');}
  if(a.vid){await sleep(250);r.vid=await info(a.vid,'vid');}
  out[a.id]=r;fs.writeFileSync(outF,JSON.stringify(out,null,1));
  console.log(a.id.padEnd(13),r.img?'img '+r.img.license:'NO IMG',a.snd?(r.snd?'| snd '+r.snd.license:'| SND MISSING'):'',a.vid?(r.vid?'| vid '+r.vid.license:'| VID MISSING'):'');
}
fs.writeFileSync(new URL('sources.json',here),JSON.stringify(out,null,1));
