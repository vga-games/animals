// A second, stricter look for real recordings of a few animals whose chosen sound turned out to be wrong
// (keyboard, clapping, made-up effects...). Searches Freesound and Commons by common and scientific names,
// drops word pronunciations, imitations and sound design. Writes resnd.json. usage: node tools/resnd.mjs id,id,...
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const key=JSON.parse(fs.readFileSync(path.join(here,'.keys.json'),'utf8')).freesound;
const cat=JSON.parse(fs.readFileSync(path.join(here,'catalog.json'),'utf8'));
const C=JSON.parse(fs.readFileSync(path.join(here,'candidates.json'),'utf8'));
const UA={'User-Agent':'animal-edu-game-builder/1.0 (educational project)'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const strip=s=>String(s||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const Q={kangaroo:{fs:['kangaroo','wallaby','kangaroo grunt'],w:['kangaroo','wallaby','macropus','osphranter'],c:['kangaroo','Macropus','Osphranter rufus']},
  walrus:{fs:['walrus','walrus bellow','walrus colony'],w:['walrus','odobenus'],c:['walrus','Odobenus rosmarus']},
  crocodile:{fs:['crocodile','crocodile hiss','alligator bellow','alligator hiss','caiman'],w:['crocodile','alligator','caiman','crocodylus'],c:['crocodile','Crocodylus','alligator mississippiensis']},
  turtle:{fs:['tortoise','turtle','tortoise mating','turtle hiss'],w:['turtle','tortoise','testudo','chelonia'],c:['tortoise','Testudo','turtle hiss']},
  penguin:{fs:['penguin','king penguin','african penguin','penguin colony','gentoo penguin'],w:['penguin','spheniscus','aptenodytes','pygoscelis','eudyptula'],c:['penguin','Spheniscus','Aptenodytes','Pygoscelis']},
  gorilla:{fs:['gorilla','silverback','gorilla zoo'],w:['gorilla'],c:['Gorilla gorilla','gorilla']},
  chimp:{fs:['chimpanzee','chimp','chimpanzees zoo','pant hoot'],w:['chimpanzee','chimp','pan troglodytes','pant-hoot','pant hoot'],c:['chimpanzee','Pan troglodytes']},
  parrot:{fs:['african grey parrot','parrot squawk','macaw','parrot','grey parrot'],w:['parrot','macaw','psittacus','amazona','ara ','cockatoo','papagei'],c:['Psittacus erithacus','parrot','Ara macao','Amazona']},
  ostrich:{fs:['ostrich','ostrich boom','ostrich hiss'],w:['ostrich','struthio','strauss','strauß'],c:['Struthio camelus','ostrich']},
  koala:{fs:['koala','koala bellow','koala grunt'],w:['koala','phascolarctos'],c:['Phascolarctos cinereus','koala']},
  buffalo:{fs:['water buffalo','buffalo','bison grunt','cape buffalo','buffalo moo'],w:['buffalo','bubalus','syncerus','bison','büffel'],c:['Bubalus bubalis','water buffalo','Syncerus caffer','buffalo']},
  hummingbird:{fs:['hummingbird','hummingbird chirp','hummingbird call','hummingbird wings'],w:['hummingbird','colibri','kolibri','archilochus','calypte','selasphorus','trochil'],c:['hummingbird','Archilochus colubris','Calypte anna','Trochilidae']}};
const BAD=/\b(alien|imitat\w*|impression|keyboard|switch(es)?|typing|clap\w*|toy|cartoon|monster|synth\w*|human|voice ?over|vocal effect|kids?|dinosaur|music\w*|song|game|robot\w*|processed|creature|fantasy|zombie|orc|horror|scary|ghost|beat|loop|guitar|drum|plush|costume|doll|mascot|meme|funny|lol|plane|aircraft|car|tank|ninja|movie|film|trailer|whoosh|glitch)\b/i;
// Commons word-pronunciation files: "De-Walross.ogg", "En-us-walrus.ogg", "LL-Q1860 (eng)-...", "Nl-...", "Kcg-..."
const PRON=/^(LL-Q\d+|[A-Z][a-z]{1,2}(-[a-z]{2,4})?-)|pronunciation|aussprache|\bspoken\b|wikipedia|audiobook|librivox|story|tale|chapter|lecture|podcast|hop\b|by .* \(19\d\d\)/i;
const ids=(process.argv[2]||Object.keys(Q).join(',')).split(',');const out={};
for(const id of ids){const q=Q[id],a=cat.animals.find(x=>x.id===id),seen=new Map();
  const named=t=>q.w.some(w=>t.includes(w));
  for(const term of q.fs){await sleep(1100);
    const u='https://freesound.org/apiv2/search/text/?'+new URLSearchParams({query:term,filter:'duration:[1 TO 120] license:("Creative Commons 0" OR "Attribution")',sort:'score',page_size:'40',
      fields:'id,name,license,username,previews,duration,url,num_downloads,avg_rating,tags,description',token:key});
    const r=await fetch(u,{headers:UA});if(!r.ok){console.error(' fs http',r.status);continue;}
    for(const s of (await r.json()).results||[]){if(seen.has('fs'+s.id))continue;
      const head=(s.name+' '+s.tags.join(' ')).toLowerCase(),all=head+' '+s.description.toLowerCase();
      if(!named(head)||BAD.test(all))continue;
      seen.set('fs'+s.id,{f:'freesound:'+s.id+' '+s.name,u:s.previews['preview-hq-mp3'],p:s.url,l:/Creative Commons 0|zero/i.test(s.license)?'CC0':'CC BY 4.0',b:s.username,d:Math.round(s.duration),
        fs:1,score:s.num_downloads+(s.avg_rating||0)*200,why:s.description.replace(/\s+/g,' ').slice(0,140)});}}
  for(const term of q.c){await sleep(1500);
    const r=await fetch('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',formatversion:'2',generator:'search',gsrsearch:'filetype:audio '+term,gsrnamespace:'6',gsrlimit:'40',
      prop:'imageinfo',iiprop:'url|extmetadata|metadata'}),{headers:UA});if(!r.ok){console.error(' commons http',r.status);continue;}
    for(const pg of (await r.json()).query?.pages||[]){const t=pg.title.replace(/^File:/,''),ii=pg.imageinfo?.[0];if(!ii||seen.has(t))continue;const m=ii.extmetadata||{};
      const desc=strip(m.ImageDescription?.value).toLowerCase(),head=(t+' '+desc).toLowerCase();
      if(PRON.test(t)||!named(head)||BAD.test(head))continue;const lic=strip(m.LicenseShortName?.value);if(/fair use|non-free/i.test(lic))continue;
      const len=+(ii.metadata||[]).find(x=>x.name==='length'||x.name==='playtime_seconds')?.value||0;if(len&&len>300)continue;
      seen.set(t,{f:t,u:ii.url,p:ii.descriptionurl,l:lic,b:strip(m.Artist?.value).slice(0,60),d:Math.round(len),score:/xeno-canto|XC\d/i.test(t+desc)?5000:1500,why:desc.slice(0,140)});}}
  // the earlier Commons candidates that are real recordings, not the name being read out
  for(const x of C[id]?.snd||[])if(!seen.has(x.file)&&!PRON.test(x.file)&&!BAD.test(x.file))seen.set(x.file,{f:x.file,u:x.url,p:x.page,l:x.lic,b:x.by,d:x.dur,score:1000,why:''});
  out[id]=[...seen.values()].sort((x,y)=>y.score-x.score).slice(0,24);
  console.log(id.padEnd(10),out[id].length,'|',out[id].slice(0,5).map(x=>x.f.slice(0,34)).join(' ; '));}
fs.writeFileSync(path.join(here,'resnd.json'),JSON.stringify(out,null,1));
