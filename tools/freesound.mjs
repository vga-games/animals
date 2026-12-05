// Looks for animal sounds on Freesound (CC0 and CC BY only) for the animals flagged in flags.json -> fscands.json.
// needs tools/.keys.json = {"freesound":"<api key>"}. usage: node tools/freesound.mjs [id,id]
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const key=JSON.parse(fs.readFileSync(path.join(here,'.keys.json'),'utf8')).freesound;
const cat=JSON.parse(fs.readFileSync(path.join(here,'catalog.json'),'utf8'));
const flags=JSON.parse(fs.readFileSync(path.join(here,'flags.json'),'utf8'));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const TERM={lion:['lion roar'],cow:['cow moo'],sheep:['sheep bleat'],goat:['goat bleat'],donkey:['donkey bray'],pig:['pig grunt'],rooster:['rooster crow'],goose:['goose honk'],dog:['dog bark'],cat:['cat meow'],elephant:['elephant trumpet'],tiger:['tiger roar'],hippo:['hippo'],elephantseal:['elephant seal'],penguin:['penguin colony','penguin'],crane:['crane bird call','common crane'],stork:['stork clatter','white stork'],cricket:['cricket chirp'],bee:['bee buzz','bees hive'],cicada:['cicada'],nightingale:['nightingale'],cuckoo:['cuckoo'],peacock:['peacock call'],pigeon:['pigeon coo','dove coo'],canary:['canary singing'],eagle:['eagle call','bald eagle'],swan:['swan call','whooper swan'],elk:['elk bugle'],rattlesnake:['rattlesnake rattle'],koala:['koala'],hedgehog:['hedgehog'],walrus:['walrus'],ostrich:['ostrich'],wolf:['wolf howl'],horse:['horse neigh','horse whinny'],duck:['duck quack'],turkey:['turkey gobble'],owl:['owl hoot','tawny owl'],
  raven:['raven call','raven croak'],parrot:['parrot squawk','african grey parrot'],loon:['common loon','loon call'],kookaburra:['kookaburra'],frog:['frog croak','marsh frog'],
  mosquito:['mosquito buzz'],dolphin:['dolphin'],whale:['humpback whale song'],chimp:['chimpanzee'],howler:['howler monkey'],hyena:['hyena','hyena laugh'],
  gull:['seagull','herring gull'],fox:['fox bark','red fox scream'],giraffe:['giraffe'],squirrel:['squirrel chatter','squirrel'],zebra:['zebra'],rhino:['rhino','rhinoceros'],
  camel:['camel','camel growl'],fennec:['fennec','fox'],gorilla:['gorilla'],bear:['bear growl','bear roar'],polarbear:['polar bear','bear growl'],
  llama:['llama','alpaca'],seal:['harbor seal','seal bark','grey seal'],buffalo:['water buffalo','buffalo'],bat:['fruit bats','bat squeak','bats colony'],
  mallard:['mallard duck','duck quack'],emperorpenguin:['emperor penguin','penguin colony'],bulbul:['bulbul'],grasshopper:['grasshopper'],hoopoe:['hoopoe'],woodpecker:['woodpecker drumming','woodpecker'],falcon:['peregrine falcon','falcon call'],toucan:['toucan'],flamingo:['flamingo'],meerkat:['meerkat'],lynx:['lynx'],raccoon:['raccoon'],hummingbird:['hummingbird'],rabbit:['rabbit'],hamster:['hamster'],ibis:['ibis'],vulture:['vulture'],beaver:['beaver'],gazelle:['gazelle'],skunk:['skunk'],sloth:['sloth'],tortoise:['tortoise'],chameleon:['chameleon'],anteater:['anteater'],octopus:['octopus'],shark:['shark'],seahorse:['seahorse'],ladybug:['ladybug'],butterfly:['butterfly'],spider:['spider']};
const only=process.argv[2]?.split(',');const outF=path.join(here,'fscands.json');
const out=fs.existsSync(outF)?JSON.parse(fs.readFileSync(outF,'utf8')):{};
const ids=only||[...new Set([...flags.snd,...Object.keys(TERM)])];
for(const id of ids){const a=cat.animals.find(x=>x.id===id);if(!a)continue;const seen=new Map();
  for(const q of TERM[id]||[a.en]){await sleep(1100);
    const u='https://freesound.org/apiv2/search/text/?'+new URLSearchParams({query:q,filter:'duration:[1 TO 90] license:("Creative Commons 0" OR "Attribution")',
      sort:'score',page_size:'15',fields:'id,name,license,username,previews,duration,url,num_downloads,avg_rating,tags,description',token:key});
    const r=await fetch(u,{headers:{'User-Agent':'animal-edu-game-builder/1.0 (educational project)'}});if(!r.ok){console.error(' http',r.status);continue;}
    for(const s of (await r.json()).results||[]){if(seen.has(s.id))continue;
      const txt=(s.name+' '+s.tags.join(' ')+' '+s.description).toLowerCase();
      // must name the animal, and must not be music, a game effect or a spooky sound design
      const W=[a.en.toLowerCase().split(' ').pop(),...(TERM[id]||[]).map(t=>t.split(' ')[0]),a.sci.split(' ')[0].toLowerCase()];
      if(!W.some(w=>txt.includes(w))||/\b(synth|guitar|music|musical|drum|beat|loop|game|ghost|scary|spooky|horror|creepy|lmao)\b/.test(txt))continue;
      if(/\b(imitat|impression|human|voice ?over|toy|cartoon|synth|kids? voice|vocal effect|monster|dinosaur)\b/.test(txt))continue;
      seen.set(s.id,{fsid:s.id,f:s.name,u:s.previews['preview-hq-mp3'],p:s.url,l:/Creative Commons 0|zero/i.test(s.license)?'CC0':'CC BY 4.0',
        b:s.username,d:Math.round(s.duration),dl:s.num_downloads,r:+(s.avg_rating||0).toFixed(1)});}}
  out[id]=[...seen.values()].sort((x,y)=>(y.dl+y.r*200)-(x.dl+x.r*200)).slice(0,10);
  fs.writeFileSync(outF,JSON.stringify(out,null,1));console.log(id.padEnd(12),out[id].length,'|',out[id].slice(0,3).map(x=>x.f.slice(0,30)).join(' ; '));}
