// Makes the nature soundscapes the game can play instead of its tune: one seamless loop per place
// (media/amb/<scene>.mp3): a soft bed (breeze, wind, waves, a stream...) made here from noise, with the game's own
// animal sounds scattered over it, quiet, far away and spread left/right.
// usage: node tools/ambience.mjs [scene...]      then: node tools/build.mjs
import fs from 'node:fs';import {spawnSync} from 'node:child_process';
const L=45,F=4,SR=44100;   // loop length and the crossfade that joins its end to its start
const BED={ // ffmpeg sources; each is mono, they get mixed
  breeze:`anoisesrc=c=pink:r=${SR}:seed=11:a=0.5,highpass=f=250,lowpass=f=2200,volume='0.07*(0.65+0.35*sin(2*PI*t/11))':eval=frame`,
  leaves:`anoisesrc=c=white:r=${SR}:seed=12:a=0.4,highpass=f=1800,lowpass=f=6000,volume='0.025*(0.5+0.5*sin(2*PI*t/7)*sin(2*PI*t/13))':eval=frame`,
  wind:`anoisesrc=c=brown:r=${SR}:seed=13:a=0.8,lowpass=f=700,volume='0.22*(0.45+0.55*pow(sin(PI*t/9),2))':eval=frame`,
  gale:`anoisesrc=c=pink:r=${SR}:seed=14:a=0.6,bandpass=f=520:width_type=q:w=2.5,volume='0.18*(0.35+0.65*pow(sin(PI*t/6.5),2))':eval=frame`,
  waves:`anoisesrc=c=pink:r=${SR}:seed=15:a=0.7,highpass=f=70,lowpass=f=1100,volume='0.03+0.2*pow(abs(sin(PI*t/7.5)),3)':eval=frame`,
  surf:`anoisesrc=c=white:r=${SR}:seed=16:a=0.4,highpass=f=2500,lowpass=f=7000,volume='0.012+0.05*pow(abs(sin(PI*(t-0.6)/7.5)),6)':eval=frame`,
  stream:`anoisesrc=c=white:r=${SR}:seed=17:a=0.4,bandpass=f=2600:width_type=q:w=0.7,volume='0.045*(0.8+0.2*sin(2*PI*t/3.1))':eval=frame`,
  hum:`anoisesrc=c=brown:r=${SR}:seed=18:a=0.6,lowpass=f=260,volume=0.08`};
const SCENES={ // bed layers, animals that may call, and how often (seconds between calls)
  mix:{bed:['breeze','leaves','stream'],calls:['nightingale','canary','bulbul','cuckoo','frog','cricket','rooster','duck','sheep','parrot','dolphin'],gap:[2.2,4.2]},
  farm:{bed:['breeze','leaves'],calls:['rooster','cow','sheep','goat','duck','pig','turkey','goose','pigeon','donkey','horse'],gap:[2.4,4.2]},
  garden:{bed:['breeze','leaves'],calls:['bulbul','canary','pigeon','hoopoe','bee','cricket','grasshopper','nightingale','cat','dog'],gap:[2.2,4]},
  forest:{bed:['breeze','leaves','stream'],calls:['cuckoo','woodpecker','owl','raven','nightingale','wolf','squirrel','bear','elk','fox'],gap:[2.6,4.6]},
  jungle:{bed:['hum','leaves'],calls:['parrot','toucan','howler','gibbon','chimp','cicada','frog','kookaburra','gorilla','peacock'],gap:[1.8,3.4]},
  savanna:{bed:['wind','leaves'],calls:['lion','elephant','hyena','zebra','buffalo','cheetah','vulture','rhino','giraffe','hippo'],gap:[2.8,4.8]},
  desert:{bed:['wind','gale'],calls:['camel','falcon','vulture','fennec','rattlesnake','eagle'],gap:[3.4,5.6]},
  polar:{bed:['gale','wind'],calls:['penguin','walrus','emperorpenguin','seal','polarbear','elephantseal','gull'],gap:[3,5]},
  ocean:{bed:['waves','surf'],calls:['gull','dolphin','whale','seal','gull','whale'],gap:[3,5.2]},
  water:{bed:['stream','breeze'],calls:['duck','mallard','frog','swan','goose','crane','loon','stork','ibis','flamingo'],gap:[2.4,4.2]}};
const want=process.argv.slice(2).length?process.argv.slice(2):Object.keys(SCENES);
fs.mkdirSync('media/amb',{recursive:true});
let seed=7;const rnd=()=>((seed=(seed*16807)%2147483647)/2147483647);
for(const name of want){const S=SCENES[name];if(!S)throw Error('no scene '+name);
  const calls=S.calls.filter(id=>fs.existsSync(`media/snd/${id}.mp3`));
  const ev=[];let k=0;for(let t=F+0.6+rnd()*1.5;t<L-6;t+=S.gap[0]+rnd()*(S.gap[1]-S.gap[0])){const id=calls[(k++*7+Math.floor(rnd()*calls.length))%calls.length];
    ev.push({id,t,len:2.2+rnd()*2,vol:0.2+rnd()*0.22,pan:0.15+rnd()*0.7,far:rnd()<0.45});}
  const inp=[],g=[];let n=0;
  S.bed.forEach(b=>{g.push(`${BED[b]},atrim=0:${L+F},aformat=channel_layouts=stereo[b${n}]`);n++;});
  const beds=n;
  ev.forEach((e,i)=>{inp.push('-i',`media/snd/${e.id}.mp3`);const j=i;
    g.push(`[${j}:a]aformat=sample_rates=${SR}:channel_layouts=mono,atrim=0:${e.len.toFixed(2)},afade=t=in:d=0.15,afade=t=out:st=${(e.len-0.7).toFixed(2)}:d=0.7${e.far?',lowpass=f=2600':''},volume=${e.vol.toFixed(2)},pan=stereo|c0=${(1-e.pan).toFixed(2)}*c0|c1=${e.pan.toFixed(2)}*c0,adelay=${Math.round(e.t*1000)}:all=1[c${j}]`);});
  const all=[...Array(beds).keys()].map(i=>`[b${i}]`).join('')+ev.map((_,i)=>`[c${i}]`).join('');
  g.push(`${all}amix=inputs=${beds+ev.length}:normalize=0:duration=first,atrim=0:${L+F},asplit[p][q]`,
    `[p]atrim=0:${L},asetpts=N/SR/TB,afade=t=in:st=0:d=${F}:curve=tri[main]`,`[q]atrim=${L}:${L+F},asetpts=N/SR/TB,afade=t=out:st=0:d=${F}:curve=tri[tail]`,
    `[main][tail]amix=inputs=2:normalize=0:duration=first`);
  fs.writeFileSync('media/amb/.graph.txt',g.join(';\n'));
  // render, measure, then set one fixed gain (a gain that moves would break the seam of the loop)
  const wav='media/amb/.raw.wav',r=spawnSync('ffmpeg',['-v','error','-y',...inp,'-/filter_complex','media/amb/.graph.txt','-c:a','pcm_s16le',wav]);
  if(r.status)throw Error(name+': '+String(r.stderr).slice(-1500));
  const ms=[...String(spawnSync('ffmpeg',['-hide_banner','-i',wav,'-af','ebur128','-f','null','-']).stderr).matchAll(/I:\s+(-?[\d.]+) LUFS/g)];
  const lufs=ms.length?+ms.at(-1)[1]:-23,gain=Math.min(12,-23-lufs);
  const e=spawnSync('ffmpeg',['-v','error','-y','-i',wav,'-af',`volume=${gain.toFixed(2)}dB,alimiter=limit=0.7:level=false`,'-b:a','64k',`media/amb/${name}.mp3`]);
  if(e.status)throw Error(String(e.stderr));fs.rmSync(wav);
  console.log(`${name}: ${ev.length} calls (${[...new Set(ev.map(e=>e.id))].join(' ')}) · ${(fs.statSync(`media/amb/${name}.mp3`).size>>10)}k`);}
fs.rmSync('media/amb/.graph.txt',{force:true});
