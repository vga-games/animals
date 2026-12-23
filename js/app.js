/* وادي / Wadi — game logic */
(()=>{
'use strict';
const D=window.WADI,S=window.STR,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const app=$('#app');
let ALL=D.animals,SOUNDED=ALL.filter(a=>a.snd);const BY=Object.fromEntries(D.animals.map(a=>[a.id,a]));
// without an active Google account (a guest), the game shows only this small free set
const FREE=new Set(['horse','cow','sheep','goat','donkey','pig','rooster','llama','buffalo','cat','dog','lion']);
let full=true,acct={state:'none'};
function setAccess(on){full=on;ALL=on?D.animals:D.animals.filter(a=>FREE.has(a.id));SOUNDED=ALL.filter(a=>a.snd);}
const shuffle=(l,n=l.length)=>{const o=[...l];for(let i=o.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]];}return o.slice(0,n);};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const img=id=>`media/img/${id}.jpg?v=${D.mv[id]||1}`;
// a player's round picture: the animal's smiling face when it has one (media/face), else its normal photo
const face=id=>D.animals.some(a=>a.id===id&&a.face)?`media/face/${id}.jpg?v=${D.mv[id]||1}`:img(id);

/* ---------------- storage: players live on this device for good ---------------- */
const KEY='wadi.v1';
const store={load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}},save(){try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}}};
const db=Object.assign({players:[],current:null,device:{lang:'ar',voice:'girl'}},store.load());
const defSettings=()=>({lang:db.device.lang||'ar',voice:db.device.voice||'girl',vol:{voice:.9,animal:.9,fx:.6,music:.25},bg:db.device.bg||'nature'});
let guest=null;
const me=()=>guest||db.players.find(p=>p.id===db.current)||null;
const set=()=>(me()?.settings)||defSettings();
const L=()=>S[set().lang];
function persist(){store.save();if(navigator.storage?.persist)navigator.storage.persist().catch(()=>{});}
function newPlayer(name,avatar){const p={id:'p'+Date.now().toString(36),name,avatar,created:Date.now(),settings:defSettings(),seen:[],games:{}};db.players.push(p);db.current=p.id;persist();return p;}
function record(game,stars,extra){const p=me();if(!p)return;const g=p.games[game]??={played:0,best:0,stars:0};g.played++;g.best=Math.max(g.best,stars);g.stars+=stars;Object.assign(g,extra||{});if(!guest)persist();}

/* ---------------- sound: effects + music (WebAudio), animals + narration (files) ---------------- */
let AC=null,musicGain=null,musicOn=false,musicTimer=0;
function ac(){if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(C)AC=new C();}if(AC&&AC.state==='suspended')AC.resume();return AC;}
function blip(f,d=.08,type='square',v=1,at=0,slide=0){const a=ac();if(!a)return;const vol=set().vol.fx*v*.18;if(!vol)return;const t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.02);}
const fx={click:()=>blip(1400,.03,'square',.6),
  good:()=>{[784,988,1319].forEach((f,i)=>blip(f,.12,'triangle',1,i*.07));},
  bad:()=>blip(180,.22,'sawtooth',.9,0,110),
  win:()=>{[523,659,784,1047,784,1047].forEach((f,i)=>blip(f,.16,'square',.8,i*.11));},
  open:()=>{blip(660,.05,'triangle');blip(990,.07,'triangle',1,.05);},
  // a short victory fanfare: ta-ta-ta-taaa, then a rising run
  fanfare:()=>{[[523,0,.12],[523,.13,.12],[523,.26,.12],[659,.39,.45],[587,.9,.14],[659,1.05,.14],[784,1.2,.6]].forEach(([f,at,d])=>blip(f,d,'square',.9,at));
    [262,330,392].forEach((f,i)=>blip(f,.5,'triangle',.7,.39+i*.02));[392,494,587].forEach(f=>blip(f,.7,'triangle',.7,1.2));}};
/* a gentle General-MIDI-ish loop, the kind CD-ROM menus hummed in 1996 */
const SONG=[[67,72,76,72],[69,72,77,72],[67,71,74,71],[67,72,76,79],[76,74,72,74],[77,76,74,72],[71,74,79,74],[72,76,72,0]];
const midiF=m=>440*Math.pow(2,(m-69)/12);
function startMusic(){const a=ac();if(!a||musicOn)return;musicOn=true;musicGain=a.createGain();musicGain.gain.value=set().vol.music*.35;musicGain.connect(a.destination);
  let step=0,next=a.currentTime+.1;const beat=.32;
  const tick=()=>{if(!musicOn)return;while(next<a.currentTime+.6){const bar=SONG[(step>>2)%SONG.length],n=bar[step&3];
      if(n){const o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.value=midiF(n);g.gain.setValueAtTime(.0001,next);g.gain.exponentialRampToValueAtTime(.5,next+.01);g.gain.exponentialRampToValueAtTime(.0001,next+beat*.95);o.connect(g).connect(musicGain);o.start(next);o.stop(next+beat);}
      if((step&3)===0){const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=midiF(bar[0]-24);g.gain.setValueAtTime(.35,next);g.gain.exponentialRampToValueAtTime(.0001,next+beat*3.6);o.connect(g).connect(musicGain);o.start(next);o.stop(next+beat*3.8);}
      step++;next+=beat;}musicTimer=setTimeout(tick,120);};tick();}
function stopMusic(){musicOn=false;clearTimeout(musicTimer);if(musicGain){musicGain.disconnect();musicGain=null;}}
// the background is nature sounds (default), the tune, or nothing; the "music" slider sets its level for both
const bgMode=()=>set().bg||'nature';
function syncMusic(){const s=set(),go=s.vol.music>0&&!document.hidden,m=bgMode();
  if(go&&m==='music')startMusic();else stopMusic();
  if(go&&m==='nature')startAmb();else stopAmb();
  if(musicGain)musicGain.gain.value=s.vol.music*.35;if(ambGain)ambGain.gain.value=s.vol.music*AMB_K;}
/* nature soundscapes (media/amb, made by tools/ambience.mjs): one seamless loop per place, crossfading when the place changes */
const HAB_SCENE={farm:'farm',home:'garden',garden:'garden',forest:'forest',jungle:'jungle',savanna:'savanna',desert:'desert',polar:'polar',ocean:'ocean',water:'water'};
const AMB_K=1.4,ambUrl=s=>`media/amb/${s}.mp3?v=${D.av?.[s]||1}`,ambBufs={};
let ambScene='mix',ambNow=null,ambGain=null;
const ambBuf=s=>ambBufs[s]||=fetch(ambUrl(s)).then(r=>r.arrayBuffer()).then(b=>AC.decodeAudioData(b)).catch(()=>{ambBufs[s]=null;return null;});
async function startAmb(){const a=ac();if(!a||!D.av?.[ambScene])return;
  if(!ambGain){ambGain=a.createGain();ambGain.gain.value=set().vol.music*AMB_K;ambGain.connect(a.destination);}
  const want=ambScene;if(ambNow?.scene===want)return;const buf=await ambBuf(want);
  if(!buf||!ambGain||want!==ambScene||ambNow?.scene===want)return;
  const src=a.createBufferSource(),g=a.createGain();src.buffer=buf;src.loop=true;
  g.gain.setValueAtTime(0,a.currentTime);g.gain.linearRampToValueAtTime(1,a.currentTime+1.5);src.connect(g).connect(ambGain);src.start(0,Math.random()*buf.duration);
  const old=ambNow;ambNow={scene:want,src,g};
  if(old){old.g.gain.setTargetAtTime(0,a.currentTime,.4);setTimeout(()=>{try{old.src.stop();}catch(e){}},2500);}}
function stopAmb(){if(ambNow){try{ambNow.src.stop();}catch(e){}ambNow=null;}if(ambGain){ambGain.disconnect();ambGain=null;}}
function setScene(sc){ambScene=sc;if(!sc&&ambNow&&AC){const old=ambNow;ambNow=null;old.g.gain.setTargetAtTime(0,AC.currentTime,.3);setTimeout(()=>{try{old.src.stop();}catch(e){}},2000);}if(ambGain&&sc)startAmb();}
// one button cycles nature sounds, then the tune, then silence
const BG_ICON={nature:'leaf',music:'note',off:'mute'},bgTip=()=>{const t=L(),m=bgMode();return `${t.bgT}: ${t['bg'+m[0].toUpperCase()+m.slice(1)]}`;};
function cycleBg(){const s=set(),m=bgMode();s.bg=m==='nature'?'music':m==='music'?'off':'nature';db.device.bg=s.bg;if(!guest)persist();syncMusic();
  const b=$('#tBg');if(b){b.innerHTML=I[BG_ICON[s.bg]];b.dataset.tip=bgTip();b.setAttribute('aria-label',bgTip());}}

let animalAudio=null,videoEl=null;
function stopAnimal(){if(animalAudio){animalAudio.pause();animalAudio=null;hushAmb(false);}}
function playAnimal(a){stopAnimal();stopTalk();if(!a.snd)return Promise.resolve();const au=new Audio(`media/snd/${a.id}.mp3?v=${D.mv[a.id]||1}`);au.volume=set().vol.animal;animalAudio=au;
  hushAmb(true);return new Promise(r=>{const end=()=>{if(animalAudio===au)hushAmb(false);r();};au.onended=au.onerror=end;au.play().catch(end);});}
let hush=false;
function hushAmb(on){hush=on;duckMusic(on);}
function duckMusic(on){if(!AC)return;const v=set().vol.music;if(musicGain)musicGain.gain.setTargetAtTime(on?v*.08:v*.35,AC.currentTime,.1);if(ambGain)ambGain.gain.setTargetAtTime(hush?0:on?v*AMB_K*.35:v*AMB_K,AC.currentTime,hush?.08:.25);}

/* narration: recorded file if we have it, device voice otherwise */
let talkId=0,talkAudio=null;
function stopTalk(){talkId++;if(talkAudio){talkAudio.pause();talkAudio=null;}try{speechSynthesis.cancel();}catch(e){}}
const hasRec=(voice,lang,key)=>!!D.voices?.[voice]?.[lang]?.includes(key);
// the chosen narrator if it has this line recorded, else any recorded narrator (the girl first), so a recording always beats device speech
const recVoice=(voice,lang,key)=>[voice,'girl',...Object.keys(D.voices||{})].find(v=>hasRec(v,lang,key));
function ttsVoice(lang,kind){const vs=(window.speechSynthesis?.getVoices()||[]).filter(v=>v.lang.toLowerCase().startsWith(lang));if(!vs.length)return null;
  const fem=/female|woman|zira|hoda|salma|zariyah|samantha|karen|victoria|susan|hazel|amira|laila|mariam|aria|jenny|sara|fiona|moira|tessa|amina|noura/i,male=/\bmale|david|mark|naayf|hamed|shakir|daniel|alex|fred|george|james|tarik|maged|guy|ryan|bassel|omar/i;
  const want=kind==='man'||kind==='boy'?male:fem;const eg=vs.filter(v=>/eg/i.test(v.lang)),nat=v=>/natural|online|neural/i.test(v.name)&&want.test(v.name);
  return (eg.find(nat)||vs.find(nat)||eg.find(v=>want.test(v.name))||vs.find(v=>want.test(v.name))||eg[0]||vs[0]);}
function sayPiece(p,my){const s={...set(),voice:'girl'},lang=s.lang,vol=s.vol.voice;if(!vol)return Promise.resolve();
  const rv=p.key&&recVoice(s.voice,lang,p.key);
  if(rv)return new Promise(r=>{const au=new Audio(`voices/${rv}/${lang}/${p.key}.mp3?v=${D.vv||1}`);au.volume=vol;talkAudio=au;au.onended=au.onerror=r;au.play().catch(r);});
  if(!window.speechSynthesis||!p.text)return Promise.resolve();
  return new Promise(r=>{const u=new SpeechSynthesisUtterance(p.text.replace(/<[^>]+>/g,''));u.lang=lang==='ar'?'ar-EG':'en-US';const v=ttsVoice(lang,s.voice);if(v)u.voice=v;
    u.pitch={boy:1.45,girl:1.7,man:.85,woman:1.1}[s.voice];u.rate=s.voice==='boy'||s.voice==='girl'?1.05:.98;u.volume=vol;u.onend=u.onerror=r;setTimeout(r,9000);if(my===talkId)speechSynthesis.speak(u);});}
let pendingIntro=null;
async function say(...parts){if(pendingIntro){const k=pendingIntro;pendingIntro=null;if(L().say[k])parts.unshift(line(k));}stopTalk();const my=talkId;duckMusic(true);for(const p of parts){if(my!==talkId)return;await sayPiece(p,my);}if(my===talkId)duckMusic(false);}
// Arabic pausal reading (sukun before a stop) when WADI.waqf is on
const wq=s=>D.waqf&&set().lang==='ar'&&window.WAQF?WAQF(s):s;
const line=k=>({key:k,text:wq(L().say[k])});
const nameLine=a=>({key:'animal.'+a.id,text:set().lang==='ar'?a.sar||a.ar:a.en});
const factLine=a=>({key:'fact.'+a.id,text:wq(a['f'+set().lang])});
// one of several spoken variants of a line: wrong, wrong2, wrong3...
const anyLine=k=>{const ks=Object.keys(L().say).filter(x=>x===k||(x.startsWith(k)&&/^\d+$/.test(x.slice(k.length))));return line(ks[Math.random()*ks.length|0]);};
const cheer=()=>anyLine('right');
// the bar under the board writes exactly what the narrator says (the animal's name in bold)
const lineH=parts=>parts.map(p=>p.key?.startsWith('animal.')?`<b>${esc(p.text)}</b>`:esc(p.text)).join(' ');
const talk=(pre,...parts)=>{status((pre||'')+lineH(parts));return say(...parts);};

/* ---------------- icons ---------------- */
const P={stroke:'#1c3f18','stroke-width':2.4,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'};
const svg=(body,extra='')=>`<svg viewBox="0 0 32 32" aria-hidden="true" ${extra}><g stroke="${P.stroke}" stroke-width="${P['stroke-width']}" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
const I={
  leaf:svg('<path d="M7 25C6 13 13 7 26 6c0 13-6 20-19 19z"/><path d="M7 25c5-6 9-10 14-13"/>'),
  note:svg('<path d="M12 23V8l13-3v15"/><circle cx="9.5" cy="23" r="2.8"/><circle cx="22.5" cy="20" r="2.8"/>'),
  mute:svg('<path d="M5 13h5l6-5v16l-6-5H5z"/><path d="M21 12l7 8M28 12l-7 8"/>'),
  home:svg('<path d="M5 15 16 6l11 9"/><path d="M8 13v13h16V13"/><path d="M13 26v-7h6v7" fill="#f2c14e"/>'),
  back:svg('<path d="M20 7l-9 9 9 9"/>'),
  fwd:svg('<path d="M12 7l9 9-9 9"/>'),
  ear:svg('<path d="M10 13a7 7 0 1 1 13 4c-2 3-4 3-4 6a3 3 0 0 1-6 0"/><path d="M14 13a3 3 0 0 1 5 1"/>'),
  speak:svg('<path d="M5 12h5l7-6v20l-7-6H5z" fill="#f2c14e"/><path d="M21 11c2 3 2 7 0 10M24 8c4 5 4 11 0 16"/>'),
  play:svg('<path d="M11 7v18l15-9z" fill="#f2c14e"/>'),
  film:svg('<rect x="4" y="8" width="24" height="16" rx="2"/><path d="M14 12v8l6-4z" fill="#f2c14e"/>'),
  renew:svg('<path d="M25 11a10 10 0 1 0 1 8"/><path d="M26 5v7h-7"/>'),
  help:svg('<circle cx="16" cy="16" r="11"/><path d="M12.5 12.5a3.5 3.5 0 1 1 5 3c-1.2.7-1.5 1.4-1.5 2.5"/><circle cx="16" cy="22.5" r=".8" fill="#1c3f18"/>'),
  bulb:svg('<path d="M11 19a7 7 0 1 1 10 0c-1 1-1.5 2-1.5 3h-7c0-1-.5-2-1.5-3z" fill="#f2c14e"/><path d="M13 26h6"/>'),
  grid:svg('<rect x="5" y="5" width="9" height="9"/><rect x="18" y="5" width="9" height="9"/><rect x="5" y="18" width="9" height="9"/><rect x="18" y="18" width="9" height="9" fill="#f2c14e"/>'),
  book:svg('<path d="M5 7c4-1 8 0 11 2 3-2 7-3 11-2v18c-4-1-8 0-11 2-3-2-7-3-11-2z"/><path d="M16 9v18"/>'),
  gear:svg('<circle cx="16" cy="16" r="4" fill="#f2c14e"/><path d="M16 4v4M16 24v4M4 16h4M24 16h4M7.5 7.5l2.8 2.8M21.7 21.7l2.8 2.8M7.5 24.5l2.8-2.8M21.7 10.3l2.8-2.8"/>'),
  exit:svg('<path d="M7 4h13v24H7z" fill="#b5651d"/><path d="M7 4l9 3v24l-9-3z" fill="#7a3f12"/><circle cx="13.5" cy="17" r="1.3" fill="#f2c14e"/><path d="M22 16h8M27 12l4 4-4 4" stroke="#c0392b"/>'),
  user:svg('<circle cx="16" cy="11" r="5"/><path d="M6 27c1-6 5-9 10-9s9 3 10 9"/>'),
  star:svg('<path d="M16 4l3.6 7.6 8.4 1-6.2 5.8 1.6 8.3L16 22.6 8.6 26.7l1.6-8.3L4 12.6l8.4-1z" fill="#f2c14e"/>'),
  starOff:svg('<path d="M16 4l3.6 7.6 8.4 1-6.2 5.8 1.6 8.3L16 22.6 8.6 26.7l1.6-8.3L4 12.6l8.4-1z" fill="#e6dcc2"/>'),
  light:svg('<rect x="11" y="3" width="10" height="26" rx="4"/><circle cx="16" cy="9" r="2.5" fill="#d8342c"/><circle cx="16" cy="16" r="2.5" fill="#f2c14e"/><circle cx="16" cy="23" r="2.5" fill="#2f8a3e"/>'),
  trophy:svg('<path d="M10 5h12v6a6 6 0 0 1-12 0z" fill="#f2c14e"/><path d="M10 7H6c0 4 2 6 4 6M22 7h4c0 4-2 6-4 6M16 17v5M11 27h10M13 22h6v5h-6z"/>'),
  globe:svg('<circle cx="16" cy="16" r="11"/><path d="M5 16h22M16 5c4 4 4 18 0 22M16 5c-4 4-4 18 0 22"/>'),
  boy:svg('<circle cx="16" cy="17" r="9" fill="#f6d2a8"/><path d="M8 14c1-6 15-7 16 0-4-2-12-2-16 0z" fill="#5a3a1a"/><circle cx="13" cy="17" r="1" fill="#3a2a1a"/><circle cx="19" cy="17" r="1" fill="#3a2a1a"/><path d="M13 21c2 1.5 4 1.5 6 0"/>'),
  girl:svg('<path d="M6 26c-1-9 1-19 10-19s11 10 10 19" fill="#7a3a1a"/><circle cx="16" cy="17" r="8" fill="#f6d2a8"/><path d="M8 15c2-5 14-6 16 0-5-3-11-3-16 0z" fill="#7a3a1a"/><circle cx="13" cy="17" r="1" fill="#3a2a1a"/><circle cx="19" cy="17" r="1" fill="#3a2a1a"/><path d="M13 21c2 1.5 4 1.5 6 0"/>'),
  man:svg('<circle cx="16" cy="15" r="9" fill="#e8bb8a"/><path d="M7 12c2-6 16-6 18 0-5-2-13-2-18 0z" fill="#2a1a10"/><path d="M9 19c2 7 12 7 14 0-2 2-12 2-14 0z" fill="#2a1a10"/><circle cx="13" cy="15" r="1" fill="#3a2a1a"/><circle cx="19" cy="15" r="1" fill="#3a2a1a"/>'),
  woman:svg('<path d="M6 27c0-10 2-20 10-20s10 10 10 20" fill="#1f5560"/><circle cx="16" cy="16" r="8" fill="#e8bb8a"/><circle cx="13" cy="16" r="1" fill="#3a2a1a"/><circle cx="19" cy="16" r="1" fill="#3a2a1a"/><path d="M13 20c2 1.5 4 1.5 6 0"/>'),
  x:'<svg class="xom" viewBox="0 0 32 32" aria-label="X"><path d="M8 8l16 16M24 8L8 24" stroke="#c0392b" stroke-width="5" stroke-linecap="round"/></svg>',o:'<svg class="xom" viewBox="0 0 32 32" aria-label="O"><circle cx="16" cy="16" r="9" fill="none" stroke="#1f6fb2" stroke-width="5"/></svg>'};

/* ---------------- frame + small helpers ---------------- */
let view=null;const cleanup=[];
function frame({plates,body,tools,status,result,scene='mix'}){
  cleanup.splice(0).forEach(f=>f());stopAnimal();view=null;setScene(scene);
  const t=L();document.documentElement.lang=set().lang;document.documentElement.dir=t.dir;document.title=t.name;
  app.innerHTML=`<div class="win"><div class="inner">
    ${plates?`<div class="plates">${plates.map((p,i)=>`<div class="plate ${i?'sub':''}">${p}</div>`).join('')}</div>`:''}
    <div class="body" ${tools?'':'style="grid-template-columns:1fr"'}><div class="board" id="board">${body}${result||''}</div>${tools?`<div class="tools" id="tools">${tools}</div>`:''}</div>
    ${status!==undefined?`<div class="status" id="status" role="status" aria-live="polite">${status}</div>`:''}
  </div></div>`;
  on('#tBg',cycleBg);
}
const tb=(id,icon,tip,dis)=>`<button class="tb" id="${id}" data-tip="${esc(tip)}" aria-label="${esc(tip)}" ${dis?'disabled':''}>${I[icon]}</button>`;
const on=(sel,fn)=>{const e=$(sel);if(e)e.addEventListener('click',ev=>{fx.click();fn(ev);});};
const status=h=>{const e=$('#status');if(e)e.innerHTML=h;};
function homeTools(){return tb('tBg',BG_ICON[bgMode()],bgTip())+tb('tHome','home',L().home);}
/* ---------------- leaving the game: ask first, then close the tab if the browser lets us, else say goodbye ---------------- */
function exitGame(back){
  const t=L();document.querySelector('.askbox')?.remove();stopTalk();
  const o=document.createElement('div');o.className='askbox';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  o.innerHTML=`<div class="dlg"><h3>${t.exit}</h3><div class="pad"><p style="margin:0;font-size:20px;text-align:center">${t.exitAsk}</p>
    <div class="row" style="justify-content:center"><button class="btn primary" id="exYes">${t.yes}</button><button class="btn" id="exNo">${t.no}</button></div></div></div>`;
  document.body.append(o);const close=()=>o.remove();o.addEventListener('click',e=>{if(e.target===o)close();});
  o.querySelector('#exNo').onclick=()=>{fx.click();close();};o.querySelector('#exYes').onclick=()=>{fx.click();close();
    stopTalk();stopAnimal();stopMusic();persist();try{window.close();}catch(e){}
    // still here: the browser keeps tabs it did not open by script, so show a goodbye page instead
    setTimeout(()=>{frame({plates:[t.name],body:`<div class="dlg" style="margin-top:8vh"><h3>${t.exit}</h3><div class="pad" style="text-align:center">
      <p style="font-size:24px;margin:6px 0">${t.bye}</p><p class="note" style="margin:0">${t.byeHint}</p>
      <div class="row" style="justify-content:center"><button class="btn primary" id="exBack">${t.backGame}</button></div></div></div>`});
      on('#exBack',()=>{syncMusic();back();});},250);};
  o.querySelector('#exNo').focus();
}

/* ---------------- celebration when a player wins ---------------- */
/* a right answer: the animal's laughing face pops up over the picture for a moment */
function popFace(a,el){if(!a?.face||!el)return;const r=el.getBoundingClientRect(),s=Math.min(150,Math.max(90,r.width*.9)),o=document.createElement('img');
  o.className='popface';o.alt='';o.src=face(a.id);Object.assign(o.style,{width:s+'px',height:s+'px',left:(r.left+r.width/2-s/2)+'px',top:(r.top+r.height/2-s/2)+'px'});
  document.body.append(o);setTimeout(()=>o.remove(),1300);}
function celebrate(title,sub){
  document.querySelector('.party')?.remove();
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const o=document.createElement('div');o.className='party';o.setAttribute('role','status');
  o.innerHTML=`<canvas aria-hidden="true"></canvas><div class="cup"><div class="trophy" aria-hidden="true">🏆</div><div class="laughs" aria-hidden="true">${shuffle(D.animals.filter(a=>a.face),3).map(a=>`<img src="${face(a.id)}" alt="">`).join('')}</div><h3>${title}</h3>${sub?`<p>${sub}</p>`:''}</div>`;
  document.body.append(o);fx.fanfare();
  const cv=o.querySelector('canvas'),g=cv.getContext('2d'),W=cv.width=innerWidth,H=cv.height=innerHeight;
  const COL=['#e9c46a','#e76f51','#2a9d8f','#f4a261','#8ab17d','#e63946','#457b9d','#ffffff'];
  // confetti: paper bits falling and turning
  const P=Array.from({length:still?0:170},()=>({x:Math.random()*W,y:-20-Math.random()*H*.7,vx:(Math.random()-.5)*3,vy:2+Math.random()*3,r:4+Math.random()*5,a:Math.random()*6,va:(Math.random()-.5)*.3,c:COL[Math.random()*COL.length|0]}));
  let raf=0;const step=()=>{g.clearRect(0,0,W,H);for(const p of P){p.x+=p.vx+Math.sin(p.a)*.6;p.y+=p.vy;p.a+=p.va;
      g.save();g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle=p.c;g.fillRect(-p.r,-p.r/2,p.r*2,p.r*Math.abs(Math.cos(p.a))+1);g.restore();}raf=requestAnimationFrame(step);};
  if(P.length)step();
  const close=()=>{cancelAnimationFrame(raf);o.remove();};o.onclick=close;setTimeout(close,5000);
}
/* ---------------- Mishkat, who makes the game ---------------- */
const MK={mail:'mishkatapps@gmail.com',site:'https://mishkatapps.github.io/'};
const brandH=()=>`<a class="mkbrand" href="${MK.site}" target="_blank" rel="noopener"><img src="icons/mishkat.svg" alt=""><span><b>${L().brand}</b><small>${L().brandSub}</small></span></a>`;
// the payment mail, ready with the account email and the chosen plan
/* ---------------- a message to the Mishkat admin, with a photo of the payment receipt ---------------- */
async function messageScreen(back){
  const t=L();stopTalk();
  const backBtn=`<button class="btn" id="mBack">${t.back}</button>`;
  if(!acct.email){
    frame({plates:[t.name,t.msgT],body:`<div class="dlg acct"><h3>${t.msgT}</h3><div class="pad"><p style="margin:0;font-size:19px">${t.needSign}</p>
      <div class="row" style="justify-content:center"><button class="btn primary" id="gIn">${I.user} ${t.gIn}</button>${backBtn}</div>
      ${brandH()}</div></div>`});
    on('#gIn',ACCT.signIn);on('#mBack',back);return;}
  frame({plates:[t.name,t.msgT],body:`<div class="dlg acct"><h3>${t.msgT}</h3><div class="pad">
    <p style="margin:0">${t.acctAs} <b dir="ltr">${esc(acct.email)}</b></p>
    <label class="field">${t.msgPlan}<select id="mPlan">${Array.from({length:12},(_,i)=>`<option value="${S.ar.months(i+1)}"${i+1===payN?' selected':''}>${t.months(i+1)}</option>`).join('')}<option value="">${t.msgOther}</option></select></label>
    <label class="field">${t.msgBody}<textarea id="mBody" rows="4" maxlength="2000" placeholder="${t.msgPh}"></textarea></label>
    <label class="field">${t.receipt}<input type="file" id="mFile" accept="image/*"></label><img id="mPrev" class="rprev" alt="" hidden>
    <div class="row" style="justify-content:center"><button class="btn primary" id="mSend">${t.send}</button>${backBtn}</div>
    <p id="mStat" class="note" style="margin:0;text-align:center" role="status"></p>
    <div id="mList"></div>${brandH()}</div></div>`});
  on('#mBack',back);
  $('#mFile').onchange=e=>{const f=e.target.files[0],im=$('#mPrev');if(!f){im.hidden=true;return;}
    if(!f.type.startsWith('image/')){$('#mStat').textContent=t.notImage;e.target.value='';im.hidden=true;return;}
    im.src=URL.createObjectURL(f);im.hidden=false;};
  const list=async()=>{try{const ms=await ACCT.myMessages();const box=$('#mList');if(!box||!ms?.length)return;
    box.innerHTML=`<h4>${t.myMsgs}</h4>`+ms.map(m=>`<div class="mymsg"><small>${dateStr(m.created_at)}${m.plan?' · '+esc(m.plan):''}${m.has_receipt?' · 📎':''} · <b>${m.seen?t.mSeen:t.mNew}</b></small>
      ${m.body?`<p>${esc(m.body)}</p>`:''}${m.reply?`<p class="reply"><b>${t.mReply}:</b> ${esc(m.reply)}</p>`:''}</div>`).join('');}catch(e){}};
  on('#mSend',async()=>{const b=$('#mSend'),st=$('#mStat'),body=$('#mBody').value.trim(),file=$('#mFile').files[0];
    if(!body&&!file){st.textContent=t.msgEmpty;fx.bad();return;}
    b.disabled=true;st.textContent=t.sending;
    try{await ACCT.sendMessage(body,$('#mPlan').value,file);fx.good();st.textContent=t.sent;$('#mBody').value='';$('#mFile').value='';$('#mPrev').hidden=true;list();}
    catch(e){fx.bad();st.textContent=e.message==='signin'?t.needSign:t.sendErr+e.message;}
    finally{if(b.isConnected)b.disabled=false;}});
  list();
}
/* ---------------- splash ---------------- */
function splash(){
  const t=L();
  // round smiling faces cut for the start screen (media/face); an animal without one shows its normal picture
  const faced=ALL.filter(a=>a.face),pick=shuffle(faced.length>=6?faced:ALL,6);
  app.innerHTML=`<div class="win"><div class="inner"><div class="board splash" id="board" style="min-height:min(80svh,600px)">
    <img class="glogo" src="icons/logo.svg" alt=""><div class="logo"><img class="wordmark" src="media/wadi-logo${t.dir==='rtl'?'':'-en'}.webp" alt="${t.name}"><small>${t.tag}</small></div>
    <div class="parade">${pick.map(a=>`<img src="${a.face?`media/face/${a.id}.jpg?v=${D.mv[a.id]||1}`:img(a.id)}" alt="">`).join('')}</div>
    <div class="bar" aria-hidden="true"><i id="bar"></i></div><div id="msg" style="font-weight:700">${t.loading}</div>
    <button class="btn" id="lang">${I.globe} ${t.lang}</button>${brandH()}</div></div></div>`;
  $('.mkbrand').onclick=e=>e.stopPropagation();
  document.documentElement.dir=t.dir;document.documentElement.lang=set().lang;document.title=t.name;
  $('#lang').onclick=e=>{e.stopPropagation();db.device.lang=set().lang==='ar'?'en':'ar';if(me())me().settings.lang=db.device.lang;persist();splash();};
  warmCache(p=>{$('#bar')&&($('#bar').style.width=Math.round(p*100)+'%');}).then(()=>{const m=$('#msg');if(!m)return;m.textContent=t.start;$('#bar').style.width='100%';
    $('#board').style.cursor='pointer';$('#board').onclick=()=>{ac();fx.open();syncMusic();gate();};});
}
/* ---------------- the Google account: free week, then paid access set from the Mishkat admin panel (js/account.js) ---------------- */
const dateStr=s=>new Date(s).toLocaleDateString(set().lang==='ar'?'ar-EG-u-nu-latn':'en-GB',{day:'numeric',month:'long',year:'numeric'});
const daysLeft=s=>Math.max(1,Math.ceil((Date.parse(s)-Date.now())/864e5));
function acctNote(){const t=L();if(acct.state==='trial')return t.trialLeft(daysLeft(acct.trial_ends_at));if(acct.state==='paid')return t.paidTill(dateStr(acct.paid_until));return '';}
async function gate(){
  status(L().checking);acct=await ACCT.status();
  if(acct.state==='trial'||acct.state==='paid'){setAccess(true);if(guest?.id==='guest')guest=null;me()&&!guest?mainMenu(true):signIn();}
  else{setAccess(false);accountScreen();}
}
// prices from animals_pricing, with the discount when today is inside its days
function priceBox(pr){
  const t=L();if(!pr||(pr.month_price==null&&pr.year_price==null))return `<p class="note">${t.noPrice}</p>`;
  const today=new Date().toISOString().slice(0,10),gOn=pr.discount_percent>0&&pr.discount_from&&pr.discount_to&&today>=pr.discount_from&&today<=pr.discount_to;
  // the account's own discount (set by the Mishkat admin) or the general one running now, whichever is bigger
  const gp=gOn?+pr.discount_percent:0,mp=+acct.discount||0,pct=Math.max(gp,mp),on=pct>0;
  const cur=esc(pr.currency||''),fin=v=>Math.round(on?v*(1-pct/100):v);
  // each plan is a button: picking one puts its amount on the InstaPay card
  const row=(v,lbl,sel,k)=>v==null?'':`<button class="price ${sel?'sel':''}" data-k="${k}" data-amt="${fin(v)}" aria-pressed="${!!sel}"><span>${lbl}</span><b>${on?`<s>${(+v).toLocaleString('en')}</s> `:''}${fin(v).toLocaleString('en')} ${cur}</b></button>`;
  const first=pr.month_price??pr.year_price;
  return `${on?`<div class="pdisc">${mp>=gp?t.myDisc(mp):t.disc(gp,dateStr(pr.discount_to+'T12:00:00'))}</div>`:''}${row(pr.month_price,t.pMonth,pr.month_price!=null,'m')}${pr.month_price!=null?`<div class="mcount"><span>${t.mCount}</span><button class="btn" id="mMinus" aria-label="-">−</button><b id="mN">${t.months(1)}</b><button class="btn" id="mPlus" aria-label="+">+</button></div>`:''}${row(pr.year_price,t.pYear,pr.month_price==null,'y')}
    ${pr.payment_info?`<p class="payinfo">${esc(pr.payment_info)}</p>`:''}
    <div class="instapay"><div class="ip-via">${t.ipVia}</div><div class="ip-name">InstaPay</div>
      <div class="ip-amount">${t.ipAmount}: <b id="ipAmt">${fin(first).toLocaleString('en')}</b> ${cur}</div>
      <div class="ip-qr"><img src="icons/instapay-qr.svg" alt="QR InstaPay"></div>
      <div class="ip-addr" dir="ltr">${IP_ADDR}</div>
      <div class="ip-btns"><a class="btn primary" href="${IP_URL}" target="_blank" rel="noopener noreferrer">${t.ipPay} ↗</a><button class="btn" id="ipCopy">${t.ipCopy}</button></div>
      <small>${t.ipScan}</small></div>
    <p class="note" style="margin:0">${t.payAfter}</p>
    <button class="btn primary msgbtn" id="gMsg">✉️ ${t.msgBtn}</button>`;
}
// the same InstaPay account as «ميزانية البيت» and the Mishkat support page
const IP_ADDR='moshen2026@instapay',IP_URL='https://ipn.eg/C/Q/moshen2026/instapay?ISIGN=23052603MEUCIQCB/caVkAj879K/uDiPj2rXI0mT+feDQupgvva37LHEvgIgfxEdjo/IOCdGlkMOQJPYHdv1MvuhF2Zzip2uxgTTn94=';
// how many months the player is paying for (12 = the yearly plan); the message form starts from it
let payN=1;
function bindPay(back){
  const t=L(),mb=$('.dlg.acct .price[data-k="m"]'),yb=$('.dlg.acct .price[data-k="y"]');payN=mb?1:12;
  on('#gMsg',()=>messageScreen(back));
  const pick=b=>{$$('.dlg.acct .price').forEach(x=>{x.classList.toggle('sel',x===b);x.setAttribute('aria-pressed',x===b);});
    const y=b.dataset.k==='y',n=y?12:payN,amt=y?+b.dataset.amt:+b.dataset.amt*n;if(y)payN=12;
    $('#ipAmt').textContent=amt.toLocaleString('en');};
  $$('.dlg.acct .price').forEach(b=>b.onclick=()=>{fx.click();if(b===mb&&payN>=12)payN=1;if(b===mb)$('#mN').textContent=t.months(payN);pick(b);});
  // the month stepper: up to 11 months, or 12 when there is no yearly price
  const step=d=>{fx.click();const top=yb?11:12;payN=Math.max(1,Math.min(top,(payN>=12&&yb?1:payN)+d));$('#mN').textContent=t.months(payN);pick(mb);};
  on('#mMinus',()=>step(-1));on('#mPlus',()=>step(1));
  on('#ipCopy',()=>{const t=L(),b=$('#ipCopy'),done=()=>{b.textContent=t.ipCopied;setTimeout(()=>{if(b.isConnected)b.textContent=t.ipCopy;},1800);};
    (navigator.clipboard?.writeText(IP_ADDR)||Promise.reject()).then(done,()=>{const x=Object.assign(document.createElement('textarea'),{value:IP_ADDR});document.body.append(x);x.select();try{document.execCommand('copy');}catch(e){}x.remove();done();});});
}
// during the free week (or near the end of a subscription): the prices and the InstaPay card, then back to the game
async function subscribeScreen(){
  const t=L(),pr=await ACCT.pricing();
  frame({plates:[t.name,t.subT],body:`<div class="dlg acct"><h3>${t.subT}</h3><div class="pad"><p style="margin:0">${t.acctAs} <b dir="ltr">${esc(acct.email||'')}</b> · ${acctNote()}</p>${priceBox(pr)}
    <div class="row" style="justify-content:center"><button class="btn primary" id="gBack">${t.backGame}</button></div>${brandH()}</div></div>`,tools:homeTools()});
  bindPay(subscribeScreen);on('#gBack',()=>mainMenu());on('#tHome',()=>mainMenu());
}
const subBtn=()=>{const t=L();if(acct.state==='trial')return t.subNow;if(acct.state==='paid'&&acct.paid_until&&daysLeft(acct.paid_until)<=14)return t.renew;return '';};
async function accountScreen(){
  const t=L(),st=acct.state,pr=await ACCT.pricing();
  const goGuest=()=>{setAccess(false);guest={id:'guest',name:t.guestName,avatar:'lion',settings:defSettings(),seen:[],games:{}};mainMenu(true);};
  const head=st==='expired'?t.expiredT:st==='blocked'?t.blockedT:t.acctT;
  const msg=st==='expired'?`<p style="margin:0">${t.expired(`<b dir="ltr">${esc(acct.email)}</b>`)}</p>${priceBox(pr)}`
    :st==='blocked'?`<p style="margin:0">${t.blocked(`<b dir="ltr">${esc(acct.email)}</b>`)}</p><button class="btn primary msgbtn" id="gMsg">✉️ ${t.msgBtn}</button>`
    :`<p style="margin:0;font-size:19px">${t.gWhy(pr?.trial_days??7)}</p>${acct.error?`<p class="note" style="color:#b42626;margin:0">${t.signErr}${esc(acct.error)}</p>`:''}
      <details class="prices"><summary>${t.pricesT}</summary>${priceBox(pr)}</details><button class="btn msgbtn" id="gContact">✉️ ${t.contact}</button>`;
  frame({plates:[t.name,head],body:`<div class="dlg acct"><h3>${head}</h3><div class="pad">${msg}
    <div class="row" style="justify-content:center">${st==='none'?`<button class="btn primary" id="gIn">${I.user} ${t.gIn}</button>`:`<button class="btn primary" id="gRe">${t.recheck}</button><button class="btn" id="gOther">${t.otherAcct}</button>`}
      <button class="btn" id="guest">${t.guestLim(D.animals.filter(a=>FREE.has(a.id)).length)}</button></div>
    <div class="row" style="justify-content:center"><button class="btn" id="lang">${I.globe} ${t.lang}</button><button class="btn" id="exit">${I.exit} ${t.exit}</button></div>${brandH()}</div></div>`});
  bindPay(accountScreen);on('#gIn',ACCT.signIn);on('#gRe',gate);on('#gOther',()=>{ACCT.signOut();ACCT.signIn();});on('#guest',goGuest);on('#gContact',()=>messageScreen(accountScreen));
  on('#lang',()=>{db.device.lang=set().lang==='ar'?'en':'ar';persist();accountScreen();});on('#exit',()=>exitGame(accountScreen));
}

/* download every picture/sound/clip once so the game works offline */
async function warmCache(progress){
  const A=D.animals,urls=[...(D.cf||[]).map(f=>`media/chess/${f}?v=${D.cv||1}`),...A.map(a=>img(a.id)),...A.filter(a=>a.face).map(a=>face(a.id)),...Object.keys(D.av||{}).map(ambUrl),...A.filter(a=>a.snd).map(a=>`media/snd/${a.id}.mp3?v=${D.mv[a.id]||1}`),...A.filter(a=>a.vid).map(a=>`media/vid/${a.id}.mp4?v=${D.mv[a.id]||1}`)];
  if(!('caches' in window)){progress(1);return;}
  let c;try{c=await caches.open('wadi-media');}catch(e){progress(1);return;}
  const have=new Set((await c.keys()).map(r=>new URL(r.url).pathname+new URL(r.url).search));
  const need=urls.filter(u=>!have.has(new URL(u,location.href).pathname+new URL(u,location.href).search));
  let done=urls.length-need.length;progress(done/urls.length);
  const quick=need.length===0;let i=0;
  const worker=async()=>{while(i<need.length){const u=need[i++];try{const r=await fetch(u);if(r.ok)await c.put(u,r);}catch(e){}done++;progress(done/urls.length);}};
  const all=Promise.all([worker(),worker(),worker(),worker()]);
  // the first visit needs pictures on screen soon; let sounds and clips finish in the background after 4 s
  await Promise.race([all,new Promise(r=>setTimeout(r,quick?0:4000))]);
  all.then(()=>{const keep=new Set(urls.map(u=>new URL(u,location.href).href));c.keys().then(ks=>ks.forEach(k=>{if(!keep.has(k.url))c.delete(k);}));});
}

/* ---------------- sign-in (a classic dialog) ---------------- */
function signIn(){
  if(!full)return accountScreen();
  const t=L();let sel=db.current&&db.players.some(p=>p.id===db.current)?db.current:db.players[0]?.id;
  const render=()=>{
    frame({plates:[t.name,t.who],body:`<div class="dlg"><h3><span>${t.who}</span>${I.user.replace('<svg','<svg style="width:22px;height:22px;filter:invert(1)"')}</h3><div class="pad">
      <div style="font-weight:700">${t.players}</div>
      <div class="list" id="plist">${db.players.length?db.players.map(p=>`<button data-id="${p.id}" class="${p.id===sel?'sel':''}"><img src="${face(p.avatar)}" alt=""><span>${esc(p.name)}<small>${starsOf(p)} ★</small></span></button>`).join(''):`<p class="note" style="padding:8px">${t.noPlayers}</p>`}</div>
      <div class="row"><button class="btn primary" id="go" ${sel?'':'disabled'}>${t.enter}</button><button class="btn" id="new">${t.newp}</button><button class="btn" id="guest">${t.guest}</button><button class="btn" id="del" ${sel?'':'disabled'}>${t.del}</button></div>
      <div class="row"><button class="btn" id="lang">${I.globe} ${t.lang}</button><button class="btn" id="exit">${I.exit} ${t.exit}</button></div>
      ${acct.email?`<p class="note" style="margin:0">${t.acctAs} <b dir="ltr">${esc(acct.email)}</b> · ${acctNote()}${acct.offline?' '+t.offline:''} <button class="btn" id="gOut">${t.gOut}</button></p>`:''}</div></div>`});
    on('#gOut',()=>{ACCT.signOut();acct={state:'none'};guest=null;setAccess(false);accountScreen();});
    $$('#plist button').forEach(b=>{b.onclick=()=>{fx.click();sel=b.dataset.id;render();};b.ondblclick=()=>enter(b.dataset.id);});
    on('#go',()=>enter(sel));on('#new',newForm);on('#guest',()=>{guest={id:'guest',name:t.guestName,avatar:'lion',settings:defSettings(),seen:[],games:{}};mainMenu(true);});
    on('#del',()=>{const p=db.players.find(x=>x.id===sel);if(p&&confirm(t.delAsk(p.name))){db.players=db.players.filter(x=>x!==p);if(db.current===p.id)db.current=null;persist();sel=db.players[0]?.id;render();}});
    on('#lang',()=>{db.device.lang=set().lang==='ar'?'en':'ar';persist();signIn();});on('#exit',()=>exitGame(signIn));
  };
  render();
}
const enter=id=>{if(!id)return;guest=null;db.current=id;persist();syncMusic();mainMenu(true);};
const starsOf=p=>Object.values(p.games||{}).reduce((s,g)=>s+(g.stars||0),0);
function newForm(){
  const t=L();const faced=ALL.filter(a=>a.face),choices=faced.length>=8?shuffle(faced):shuffle(ALL,16);let av=choices[0].id;
  frame({plates:[t.name,t.newp],body:`<div class="dlg"><h3>${t.newp}</h3><div class="pad">
    <label class="field">${t.pname}<input id="nm" maxlength="20" autocomplete="off" enterkeyhint="done"></label>
    <div style="font-weight:700">${t.pick}</div><div class="avatars">${choices.map(a=>`<button data-a="${a.id}" class="${a.id===av?'sel':''}" aria-label="${esc(a[set().lang])}"><img src="${face(a.id)}" alt=""></button>`).join('')}</div>
    <div class="row"><button class="btn primary" id="ok">${t.save}</button><button class="btn" id="cancel">${t.cancel}</button></div></div></div>`});
  talk('',line('newPlayer'));
  $$('.avatars button').forEach(b=>b.onclick=()=>{fx.click();av=b.dataset.a;$$('.avatars button').forEach(x=>x.classList.toggle('sel',x===b));});
  const ok=()=>{const n=$('#nm').value.trim();if(!n){$('#nm').focus();fx.bad();return;}newPlayer(n,av);guest=null;mainMenu(true);};
  on('#ok',ok);$('#nm').addEventListener('keydown',e=>{if(e.key==='Enter')ok();});on('#cancel',signIn);setTimeout(()=>$('#nm')?.focus(),50);
}

/* ---------------- main menu ---------------- */
function mainMenu(greet){
  const t=L(),p=me();const f=shuffle(ALL,4),g=shuffle(ALL,3);
  frame({plates:[t.name],body:`<div class="menu">
      <button class="big" id="mFacts"><span class="art">${f.map(a=>`<img src="${img(a.id)}" alt="">`).join('')}</span>${t.facts}</button>
      <button class="big" id="mGames"><span class="art xo"><span>${I.x}</span><span><img src="${img(g[0].id)}" alt=""></span><span>${I.o}</span><span><img src="${img(g[1].id)}" alt=""></span><span>${I.x}</span><span>${I.o}</span><span>${I.o}</span><span><img src="${img(g[2].id)}" alt=""></span><span>${I.x}</span></span>${t.games}</button>
    </div>`,
    tools:tb('tStats','trophy',t.stats)+tb('tSet','gear',t.settings)+tb('tLang','globe',t.lang)+tb('tBg',BG_ICON[bgMode()],bgTip())+'<span class="grow"></span>'+tb('tUser','user',t.switchp)+tb('tExit','exit',t.exit),
    status:`<span class="who"><img src="${face(p.avatar)}" alt="">${esc(p.name)}</span>${full?(acctNote()?` · <small>${acctNote()}</small>`:'')+(subBtn()?` <button class="btn" id="tSub">${subBtn()}</button>`:''):` · ${t.guestNote} <button class="btn" id="tAll">${t.openAll}</button>`}`});
  on('#tAll',()=>{stopTalk();accountScreen();});on('#tSub',()=>{stopTalk();subscribeScreen();});
  on('#mFacts',()=>catalog());on('#mGames',()=>gamesMenu());on('#tSet',settings);on('#tStats',stats);on('#tUser',()=>{stopTalk();signIn();});on('#tExit',()=>exitGame(()=>mainMenu()));
  on('#tLang',()=>{const s=set();s.lang=s.lang==='ar'?'en':'ar';db.device.lang=s.lang;persist();mainMenu();});
  if(greet)say(line('welcome'),line('choose'));
}

/* ---------------- facts: catalog + detail ---------------- */
let catQ='',catH='';
function catalog(){
  const t=L(),lang=set().lang,habs=Object.entries(D.habitats);
  frame({plates:[t.factsT],body:`<div class="cat-tools"><input id="q" type="search" placeholder="${t.search}" aria-label="${t.search}" value="${esc(catQ)}">
      <select id="h" aria-label="${t.habitat}"><option value="">${t.allHab}</option>${habs.map(([k,h])=>`<option value="${k}" ${k===catH?'selected':''}>${h[lang]}</option>`).join('')}</select></div>
      <div class="catalog" id="cat"></div>`,
    tools:homeTools()+tb('tGames','grid',t.gamesMenu),status:''});
  const seen=new Set(me().seen);
  const draw=()=>{catQ=$('#q').value;catH=$('#h').value;const q=catQ.trim().toLowerCase();
    const list=ALL.filter(a=>(!catH||a.hab===catH)&&(!q||a.ar.includes(q)||a.en.toLowerCase().includes(q)));
    $('#cat').innerHTML=list.map(a=>`<button data-id="${a.id}" class="${seen.has(a.id)?'seen':''}"><img src="${img(a.id)}" alt="" loading="lazy">${esc(a[lang])}${a.snd?`<span class="snd">♪</span>`:''}</button>`).join('');
    $$('#cat button').forEach(b=>b.onclick=()=>{fx.click();detail(b.dataset.id,list.map(a=>a.id));});status(lineH([line('factsIntro')])+' — '+t.count(list.length));};
  $('#q').oninput=draw;$('#h').onchange=()=>{fx.click();draw();};draw();
  on('#tHome',()=>mainMenu());on('#tGames',()=>gamesMenu());
  say(line('factsIntro'));
}
function detail(id,list){
  const t=L(),lang=set().lang,a=BY[id],i=list.indexOf(id),h=D.habitats[a.hab][lang];
  const p=me();if(!p.seen.includes(id)){p.seen.push(id);if(!guest)persist();}
  frame({plates:[t.factsT,esc(a[lang])],
    body:`<div class="detail"><div class="media" id="media">${a.vid?`<video id="vid" playsinline preload="metadata" poster="${img(id)}" src="media/vid/${id}.mp4?v=${D.mv[id]||1}"></video><button class="play" id="vplay" aria-label="${t.video}">${I.play.replace(/#1c3f18/g,'#fff')}</button>`:`<img src="${img(id)}" alt="${esc(a[lang])}">`}
        ${a.cr.img?`<div class="cr">${esc(a.cr.img)}</div>`:''}</div>
      <div class="txt"><h4>${esc(a[lang])}</h4><span class="hab">${t.habitat}: ${h}</span><p style="margin:.3em 0">${esc(wq(a['f'+lang]))}</p>${a.snd||a.vid?'':`<p class="note">${a.silent?t.silent:t.noSound}</p>`}</div></div>`,
    tools:tb('tPrev',set().lang==='ar'?'fwd':'back',t.prev,i<=0)+tb('tNext',set().lang==='ar'?'back':'fwd',t.next,i>=list.length-1)+tb('tListen','ear',t.listen,!a.snd&&!a.vid)+tb('tRead','speak',t.readFact)+'<span class="grow"></span>'+tb('tCat','book',t.backCat)+homeTools(),
    status:t.habitat+': <b>'+h+'</b>',scene:HAB_SCENE[a.hab]||'mix'});
  const v=$('#vid');
  const playVid=()=>{if(!v)return;stopTalk();stopAnimal();v.currentTime=0;v.volume=set().vol.animal;v.muted=false;$('#vplay').hidden=true;hushAmb(true);v.play().catch(()=>{$('#vplay').hidden=false;});};
  if(v){v.onended=()=>{v.load();$('#vplay').hidden=false;hushAmb(false);};on('#vplay',playVid);cleanup.push(()=>{v.pause();hushAmb(false);});}
  on('#tPrev',()=>detail(list[i-1],list));on('#tNext',()=>detail(list[i+1],list));
  on('#tListen',()=>a.snd?playAnimal(a):playVid());on('#tRead',()=>say(nameLine(a),factLine(a)));
  on('#tCat',()=>{stopTalk();catalog();});on('#tHome',()=>{stopTalk();mainMenu();});
  (async()=>{await say(nameLine(a));if(view!==id)return;if(a.snd)playAnimal(a);})();view=id;
}

/* ---------------- games menu ---------------- */
const GAMES=[{id:'chess',t:'gChess'},{id:'match',t:'gMatch'},{id:'mnames',t:'gMatchN'},{id:'puzzle',t:'gPuzzle'},{id:'homes',t:'gHomes'},{id:'catch',t:'gCatch'},{id:'spell',t:'gSpell'},{id:'reveal',t:'gReveal'},{id:'odd',t:'gOdd'},{id:'simon',t:'gSimon'},{id:'count',t:'gCount'},{id:'tf',t:'gTF'},{id:'memory',t:'gMemory'},{id:'sounds',t:'gSounds'},{id:'names',t:'gNames'},{id:'xmemory',t:'xMemory'},{id:'xsounds',t:'xSounds'},{id:'xnames',t:'xNames'}];
function gamesMenu(){
  const t=L(),p=me(),size=p.size||9;
  const mini=(g)=>{if(g.id==='chess'){const pc=['br','bk','bq','bp','','bp','wp','wn','wk'];
      return `<button class="tile" data-g="chess"><span class="mini chessmini">${pc.map((x,i)=>`<span class="${i%2?'d':'l'}">${x?`<img src="media/chess/${x}_n.webp?v=${D.cv||1}" alt="">`:''}</span>`).join('')}${full?'':'<span class="badge">🔒</span>'}</span>${t[g.t]}<small>${p.games.chess?.best?'★'.repeat(p.games.chess.best):'&nbsp;'}</small></button>`;}
    if(['spell','reveal','odd','simon','count','tf'].includes(g.id)){const ps=shuffle(ALL.filter(a=>a.face),3),ln=set().lang,B={spell:'✏️',reveal:'🔍',odd:'🤔',simon:'🎵',count:'🔢',tf:'✅'}[g.id];
      const body={spell:()=>`<span class="big1"><img src="${img(ps[0].id)}" alt=""></span>${[...(ln==='ar'?ps[0].ar.replace(/^ال/,''):ps[0].en.toUpperCase())].slice(0,4).map(c=>`<span class="ltr">${c}</span>`).join('')}`,
        reveal:()=>`<span class="big1 cov"><img src="${img(ps[0].id)}" alt=""><i></i></span>`,
        odd:()=>[0,1,2,3].map(i=>`<span class="${i===2?'oddx':''}"><img src="${img(i===2?ps[1].id:ps[0].id)}" alt=""></span>`).join(''),
        simon:()=>ps.concat(ps[0]).map((a,i)=>`<span class="${i===1?'lit':''}"><img src="${face(a.id)}" alt=""></span>`).join(''),
        count:()=>`<span class="big1 cnt">${[0,1,2].map(()=>`<img src="${face(ps[0].id)}" alt="">`).join('')}<b>3</b></span>`,
        tf:()=>`<span class="big1"><img src="${img(ps[0].id)}" alt=""></span><span class="tfm y">✔</span><span class="tfm n">✘</span>`}[g.id]();
      return `<button class="tile" data-g="${g.id}"><span class="mini newmini m-${g.id}">${body}<span class="badge">${B}</span></span>${t[g.t]}<small>${p.games[g.id]?.best?'★'.repeat(p.games[g.id].best):'&nbsp;'}</small></button>`;}
    if(g.id==='catch'){const fs=shuffle(ALL.filter(a=>a.face),3);return `<button class="tile" data-g="catch"><span class="mini catchmini">${[0,1,2,3,4,5].map(i=>`<span class="${[1,3,5].includes(i)?'pop':''}">${[1,3,5].includes(i)?`<img src="${face(fs[(i-1)/2].id)}" alt="">`:''}</span>`).join('')}<span class="badge">🎯</span></span>${t[g.t]}<small>${p.games.catch?.best?'★'.repeat(p.games.catch.best):'&nbsp;'}</small></button>`;}
    if(g.id==='homes'){const hs=['farm','ocean','desert'],an=hs.map(h=>shuffle(ALL.filter(a=>a.hab===h),1)[0]).filter(Boolean);return `<button class="tile" data-g="homes"><span class="mini homesmini">${hs.map(h=>`<span class="z-${h}"><i>${HOMES[h]}</i></span>`).join('')}${an.map(a=>`<span><img src="${img(a.id)}" alt=""></span>`).join('')}<span class="badge">🏡</span></span>${t[g.t]}<small>${p.games.homes?.best?'★'.repeat(p.games.homes.best):'&nbsp;'}</small></button>`;}
    if(g.id==='puzzle'){const a=shuffle(ALL,1)[0];return `<button class="tile" data-g="puzzle"><span class="mini pzmini">${[0,1,2,3,4,5,6,7,8].map(i=>`<span style="background-image:url('${img(a.id)}');background-position:${(i%3)*50}% ${(i/3|0)*50}%" class="${i===4?'out':''}"></span>`).join('')}<span class="badge">🧩</span></span>${t[g.t]}<small>${p.games.puzzle?.best?'★'.repeat(p.games.puzzle.best):'&nbsp;'}</small></button>`;}
    if(g.id==='mnames'){const ps=shuffle(ALL,3),ln=set().lang;return `<button class="tile" data-g="mnames"><span class="mini matchmini"><span class="r">${ps.map(a=>`<img src="${img(a.id)}" alt="">`).join('')}</span><svg viewBox="0 0 90 30" preserveAspectRatio="none"><path d="M15,0 C15,15 45,15 45,30" stroke="#8e44ad"/><path d="M75,0 C75,15 15,15 15,30" stroke="#1f6fb2"/></svg><span class="r s">${shuffle(ps).map(a=>`<i class="w">${esc(a[ln])}</i>`).join('')}</span><span class="badge">${I.book}</span></span>${t[g.t]}<small>${p.games.mnames?.best?'★'.repeat(p.games.mnames.best):'&nbsp;'}</small></button>`;}
    if(g.id==='match'){const ps=shuffle(SOUNDED,3);return `<button class="tile" data-g="match"><span class="mini matchmini"><span class="r">${ps.map(a=>`<img src="${img(a.id)}" alt="">`).join('')}</span><svg viewBox="0 0 90 30" preserveAspectRatio="none"><path d="M15,0 C15,15 75,15 75,30" stroke="#e76f51"/><path d="M45,0 C45,15 15,15 15,30" stroke="#2a9d8f"/></svg><span class="r s">${[1,2,3].map(()=>`<i>${I.ear}</i>`).join('')}</span><span class="badge">${I.ear}</span></span>${t[g.t]}<small>${p.games.match?.best?'★'.repeat(p.games.match.best):'&nbsp;'}</small></button>`;}
    const xo=g.id[0]==='x',kind=xo?g.id.slice(1):g.id,pics=shuffle(ALL,9);
    const cells=pics.map((a,i)=>{if(xo&&[0,4,8].includes(i))return `<span>${I.x}</span>`;if(xo&&[2,6].includes(i))return `<span>${I.o}</span>`;
      if(kind==='memory'&&![0,4,7].includes(i))return '<span></span>';return `<span class="${[1,5].includes(i)?'f':''}"><img src="${img(a.id)}" alt=""></span>`;}).join('');
    const badge={memory:I.light,sounds:I.ear,names:I.book}[kind];
    const best=p.games[g.id]?.best||0;
    return `<button class="tile" data-g="${g.id}"><span class="mini">${cells}<span class="badge">${badge}</span></span>${t[g.t]}<small>${best?'★'.repeat(best):'&nbsp;'}</small></button>`;};
  // the games in four groups, so the list stays easy to scan
  const SECS=[['🎵','secSounds',['sounds','match','simon','xsounds']],['📖','secNames',['names','mnames','spell','tf','xnames']],['🧠','secThink',['memory','reveal','odd','count','homes','xmemory']],['🎯','secAction',['chess','catch','puzzle']]];
  frame({plates:[t.gamesT],body:`<div class="gsecs">${SECS.map(([ic,k,ids])=>`<h3 class="gsec"><span>${ic}</span>${esc(t[k])}</h3><div class="tiles">${ids.map(id=>GAMES.find(g=>g.id===id)).filter(Boolean).map(mini).join('')}</div>`).join('')}</div>`,
    tools:homeTools()+tb('tFacts','book',t.facts),
    status:`${lineH([line('gamesIntro')])} ${full?`${t.size}: <span class="seg" role="group"><button aria-pressed="${size===9}" data-s="9">${t.easy}</button><button aria-pressed="${size===16}" data-s="16">${t.hard}</button></span>`:''}`});
  $$('.tile').forEach(b=>b.onclick=()=>{fx.open();play(b.dataset.g);});
  $$('.seg button').forEach(b=>b.onclick=()=>{fx.click();p.size=+b.dataset.s;if(!guest)persist();gamesMenu();});
  on('#tHome',()=>mainMenu());on('#tFacts',()=>catalog());
  say(line('gamesIntro'));
}
const INTRO={chess:'chessIntro',match:'matchIntro',mnames:'matchNIntro',puzzle:'puzzleIntro',homes:'homesIntro',catch:'catchIntro',spell:'spellIntro',reveal:'revealIntro',odd:'oddIntro',simon:'simonIntro',count:'countIntro',tf:'tfIntro'};
function play(id){if(INTRO[id]){pendingIntro=INTRO[id];setTimeout(()=>{if(pendingIntro===INTRO[id])say();},700);}if(id==='chess')return window.WadiChess(KIT);if(id==='match')return match();if(id==='mnames')return match('names');if(id==='puzzle')return puzzle();if(id==='homes')return homes();if(id==='catch')return catcher();const NG={spell,reveal,odd:oddOne,simon,count:counting,tf:trueFalse};if(NG[id])return NG[id]();if(id[0]==='x')xo(id.slice(1));else solo(id);}

/* ---------------- solo games: names, sounds, memory ---------------- */
function solo(kind){
  const t=L(),lang=set().lang,n=full?(me().size||9):9,cols=n===16?4:3;
  const pool=kind==='sounds'?SOUNDED:ALL,pics=shuffle(pool,n),order=shuffle(pics);
  let k=0,tries=0,hints=0,found=new Set(),phase=kind==='memory'?'study':'play',busy=false,promptH='';
  const title={names:'gNames',sounds:'gSounds',memory:'gMemory'}[kind];
  const cell=(a,i)=>{const show=phase==='study'||kind!=='memory'||found.has(a.id);
    return `<button class="cell ${found.has(a.id)?'found':''} ${show?'':'cover'}" data-i="${i}" aria-label="${show?esc(a[lang]):String(i+1)}" ${phase==='study'||found.has(a.id)?'disabled':''}>${show?`<img src="${img(a.id)}" alt="">`:`<span class="num">${i+1}</span>`}</button>`;};
  const draw=()=>{frame({scene:kind==='sounds'?null:'mix',plates:[t.gamesT,t[title]],body:`<div class="grid g${cols}" id="grid">${pics.map(cell).join('')}</div>`,
      tools:(phase==='study'?tb('tReady','light',t.readyBtn):'')+tb('tRepeat','ear',t.repeat,phase==='study')+tb('tHint','bulb',t.hint,phase==='study')+tb('tHelp','help',t.help)+'<span class="grow"></span>'+tb('tNew','renew',t.newGame)+tb('tGames','grid',t.gamesMenu)+homeTools(),status:''});
    $$('#grid .cell').forEach(b=>b.onclick=()=>pick(+b.dataset.i,b));
    on('#tReady',()=>{phase='play';draw();ask();});on('#tRepeat',()=>ask(true));on('#tHint',hint);on('#tHelp',()=>talk('',{text:t[kind==='names'?'helpNames':kind==='sounds'?'helpSounds':'helpMemory']}));
    on('#tNew',()=>solo(kind));on('#tGames',()=>{stopTalk();gamesMenu();});on('#tHome',()=>{stopTalk();mainMenu();});};
  const target=()=>order[k];
  function ask(again){const a=target();if(!a)return;
    if(kind==='sounds'){promptH=lineH([line('soundsPrompt')]);if(again){status(promptH);playAnimal(a);}else talk('',line('soundsPrompt')).then(()=>playAnimal(a));}
    else if(kind==='names'){promptH=lineH([line('namesPrompt'),nameLine(a)]);talk('',line('namesPrompt'),nameLine(a));}
    else{promptH=lineH([line('memPrompt'),nameLine(a)]);talk('',line('memPrompt'),nameLine(a));}}
  function hint(){const a=target();if(!a)return;hints++;const i=pics.indexOf(a),b=$(`#grid [data-i="${i}"]`);b.classList.remove('hint');void b.offsetWidth;b.classList.add('hint');
    if(kind==='memory'){b.innerHTML=`<img src="${img(a.id)}" alt="">`;setTimeout(()=>{if(!found.has(a.id))b.innerHTML=`<span class="num">${i+1}</span>`;},1200);}}
  function pick(i,b){if(phase!=='play'||busy)return;const a=pics[i];tries++;
    if(a!==target()){fx.bad();b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');const w=anyLine('wrong');status(`<span style="color:var(--found)">${lineH([w])}</span> — ${promptH}`);say(w);return;}
    found.add(a.id);fx.good();popFace(a,b);b.classList.add('found');b.disabled=true;if(kind==='memory')b.innerHTML=`<img src="${img(a.id)}" alt="">`;b.classList.remove('cover');
    k++;const c=cheer();status(lineH([c]));busy=true;
    if(k===n){finish();return;}
    say(c).then(()=>{busy=false;ask();});}
  function finish(){const extra=tries-n+hints*2,stars=extra<=0?3:extra<=Math.ceil(n/3)?2:1;record(kind,stars);celebrate(t.congrats,`${esc(me()?.name||'')} ${'⭐'.repeat(stars)}`);
    const r=document.createElement('div');r.className='result';r.innerHTML=`<div class="card"><h4>${t.done}</h4><div class="stars">${[1,2,3].map(s=>s<=stars?I.star:I.starOff).join('')}</div><p style="font-weight:700;margin:0">${t.tries(tries,n)}</p>
      <div class="row"><button class="btn primary" id="rAgain">${I.renew} ${t.again}</button><button class="btn" id="rGames">${I.grid} ${t.gamesMenu}</button></div></div>`;
    $('#board').append(r);on('#rAgain',()=>solo(kind));on('#rGames',()=>gamesMenu());talk('',anyLine('done'));}
  draw();
  if(kind==='memory')talk('',line('memStudy'));else ask();
}

/* ---------------- X-O: two players, one device ---------------- */
const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let xoScore={x:0,o:0};
function xo(kind){
  // Tic-tac-toe with animals: the player picks the square (their strategy), then answers a question about the animal in it.
  // Right answer: the mark goes there. Wrong answer: the square stays empty and the turn passes.
  const t=L(),lang=set().lang,p=me();const names={x:p.name,o:t.friend};
  const pool=kind==='sounds'?SOUNDED:ALL,pics=shuffle(pool,9),cells=Array(9).fill('');
  let turn='x',sel=-1,opts=[],phase=kind==='memory'?'study':'play',over=false,busy=false;
  const title={names:'xNames',sounds:'xSounds',memory:'xMemory'}[kind];
  const sym=s=>`<span class="turn ${s}">${I[s]}</span>`;
  const cellH=(a,i)=>{const m=cells[i];const show=phase==='study'||kind!=='memory'||m;
    return `<button class="cell ${show?'':'cover'} ${i===sel?'sel':''}" data-i="${i}" aria-label="${show?esc(a[lang]):String(i+1)}" ${phase==='study'||m||over?'disabled':''}>${show?`<img src="${img(a.id)}" alt="">`:`<span class="num">${i+1}</span>`}${m?`<span class="mark ${m}">${I[m]}</span>`:''}</button>`;};
  const scoreH=()=>`${sym('x')} ${esc(names.x)} <b style="color:var(--ink)">${xoScore.x} : ${xoScore.o}</b> ${esc(names.o)} ${sym('o')}`;
  // the question about the chosen square: three names, three sounds, or three pictures (memory)
  const qH=()=>{if(sel<0||over)return '';const a=pics[sel];
    // names and sounds show which animal is asked about; memory shows only the square number, since the picture is the answer
    const top=kind==='memory'?`<div class="xonum">${sel+1}</div>`:`<img class="xoimg" src="${img(a.id)}" alt="">`;
    const back=`<button class="btn xoback">${t.xoOther}</button>`;
    if(kind==='names')return `<div class="xoq">${top}<b>${esc(L().say.xoWhatName&&wq(L().say.xoWhatName))}</b><div class="xoopts">${opts.map((a,k)=>`<button class="btn xoa" data-k="${k}">${esc(a[lang])}</button>`).join('')}</div>${back}</div>`;
    if(kind==='sounds')return `<div class="xoq">${top}<b>${esc(wq(L().say.xoWhichSound))}</b><div class="xoopts">${opts.map((a,k)=>`<span class="xosnd"><button class="btn xop" data-k="${k}" aria-label="${k+1}">${I.ear} ${k+1}</button><button class="btn primary xoa" data-k="${k}">${t.xoThisOne}</button></span>`).join('')}</div>${back}</div>`;
    return `<div class="xoq">${top}<b>${esc(wq(L().say.xoWhoWasHere))}</b><div class="xoopts">${opts.map((a,k)=>`<button class="btn xoa xopic" data-k="${k}"><img src="${img(a.id)}" alt=""><span>${esc(a[lang])}</span></button>`).join('')}</div>${back}</div>`;};
  const draw=()=>{frame({scene:kind==='sounds'?null:'mix',plates:[t.gamesT,t[title]],body:`<div style="display:flex;justify-content:center;gap:8px;align-items:center;font-weight:700;margin-bottom:8px">${scoreH()}</div><div class="grid g3" id="grid">${pics.map(cellH).join('')}</div><div id="xoq">${qH()}</div>`,
      tools:(phase==='study'?tb('tReady','light',t.readyBtn):'')+tb('tRepeat','ear',t.repeat,phase==='study'||over||sel<0)+tb('tHelp','help',t.help)+'<span class="grow"></span>'+tb('tNew','renew',t.newGame)+tb('tGames','grid',t.gamesMenu)+homeTools(),status:''});
    $$('#grid .cell').forEach(b=>b.onclick=()=>choose(+b.dataset.i));
    $$('#xoq .xop').forEach(b=>b.onclick=()=>playAnimal(opts[+b.dataset.k]));
    $$('#xoq .xoa').forEach(b=>b.onclick=()=>answer(+b.dataset.k,b));
    on('#xoq .xoback',()=>{if(busy)return;sel=-1;opts=[];draw();status(head()+lineH([turnL(),line('xoPickCell')]));});
    on('#tReady',()=>{phase='play';draw();prompt();});on('#tRepeat',()=>ask());on('#tHelp',()=>talk('',{text:t.helpXO}));
    on('#tNew',()=>xo(kind));on('#tGames',()=>{stopTalk();gamesMenu();});on('#tHome',()=>{stopTalk();xoScore={x:0,o:0};mainMenu();});};
  const head=()=>`${sym(turn)} `,turnL=()=>line(turn==='x'?'xoTurnX':'xoTurnO');
  function prompt(){sel=-1;opts=[];draw();talk(head(),turnL(),line('xoPickCell'));}
  function choose(i){if(phase!=='play'||over||busy||cells[i])return;fx.click();sel=i;
    const a=pics[i];opts=shuffle([a,...shuffle(pool.filter(x=>x.id!==a.id),2)]);draw();ask();}
  function ask(){if(sel<0||over)return;
    talk(head(),line(kind==='names'?'xoWhatName':kind==='sounds'?'xoWhichSound':'xoWhoWasHere'));}
  function answer(k,b){if(busy||sel<0||over)return;const a=pics[sel];
    if(opts[k].id!==a.id){busy=true;fx.bad();b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');
      turn=turn==='x'?'o':'x';
      talk(head(),anyLine('xoLost')).then(()=>{busy=false;if(!over)prompt();});return;}
    popFace(a,$(`#grid [data-i="${sel}"]`));cells[sel]=turn;fx.good();sel=-1;opts=[];
    const win=LINES.find(l=>l.every(j=>cells[j]===turn));
    if(win||cells.every(Boolean)){over=true;if(win)xoScore[turn]++;draw();if(win)win.forEach(j=>$(`#grid [data-i="${j}"]`).classList.add('win'));
      if(win)celebrate(t.congrats,`${sym(turn)} ${t.xoWin(esc(names[turn]))}`);else fx.win();
      if(win&&turn==='x')record('x'+kind,3);else record('x'+kind,win?1:2);
      const wl=line(win?(turn==='x'?'xoWinX':'xoWinO'):'xoDraw');status((win?head():'')+lineH([wl])+` <button class="btn primary" id="rAgain" style="min-height:40px">${I.renew} ${t.again}</button>`);say(wl);on('#rAgain',()=>xo(kind));return;}
    // say the animal's name, then hand the turn over
    busy=true;draw();talk('',nameLine(a)).then(()=>{busy=false;turn=turn==='x'?'o':'x';prompt();});}
  draw();
  if(kind==='memory')talk('',line('memStudy'));else prompt();
}

/* ---------------- match the sound: pictures in one row, sounds in the other; tap a sound, then its animal ---------------- */
function match(kind='sounds'){
  const t=L(),lang=set().lang,n=full&&(me().size||9)===16?6:4,nm=kind==='names',gid=nm?'mnames':'match';
  const pics=shuffle(nm?ALL:SOUNDED,n),snds=shuffle(pics),done=[];let sel=-1,miss=0,busy=false;
  const COL=['#e76f51','#2a9d8f','#d4a017','#8e44ad','#1f6fb2','#d6336c'];
  frame({scene:nm?'mix':null,plates:[t.gamesT,nm?t.gMatchN:t.gMatch],body:`<div class="mt n${n} ${nm?'names':''}" id="mt"><svg class="mtl" id="mtl" aria-hidden="true"></svg>
      <div class="mtrow pics">${pics.map((a,i)=>`<button class="mtp" data-i="${i}" aria-label="${esc(a[lang])}"><img src="${img(a.id)}" alt=""></button>`).join('')}</div>
      <div class="mtrow snds">${snds.map((a,k)=>nm?`<button class="mts nm" data-k="${k}">${esc(a[lang])}</button>`:`<button class="mts" data-k="${k}" aria-label="${t.matchSound(k+1)}"><span class="ico">${I.ear}</span><b>${k+1}</b></button>`).join('')}</div></div>`,
    tools:tb('tHelp','help',t.help)+'<span class="grow"></span>'+tb('tNew','renew',t.newGame)+tb('tGames','grid',t.gamesMenu)+homeTools(),status:esc(t.matchIntro)});
  const mt=$('#mt'),svg=$('#mtl');
  // the lines between each sound and its animal, redrawn whenever the screen changes size
  function lines(animateLast){const r=mt.getBoundingClientRect();svg.setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);
    const side=getComputedStyle(mt).flexDirection==='row';
    svg.innerHTML=done.map(([i,k,c],j)=>{const p=$(`.mtp[data-i="${i}"]`).getBoundingClientRect(),s=$(`.mts[data-k="${k}"]`).getBoundingClientRect();
      let x1,y1,x2,y2;if(side){const pl=p.left<s.left;x1=(pl?p.right:p.left)-r.left;y1=p.top+p.height/2-r.top;x2=(pl?s.left:s.right)-r.left;y2=s.top+s.height/2-r.top;}
      else{x1=p.left+p.width/2-r.left;y1=p.bottom-r.top;x2=s.left+s.width/2-r.left;y2=s.top-r.top;}
      const mx=(x1+x2)/2,my=(y1+y2)/2,d=side?`M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`:`M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}`;
      return `<path d="${d}" stroke="${c}" class="${animateLast&&j===done.length-1?'new':''}"/><circle cx="${x1}" cy="${y1}" r="7" fill="${c}"/><circle cx="${x2}" cy="${y2}" r="7" fill="${c}"/>`;}).join('');
    const nw=svg.querySelector('path.new');if(nw){const L2=nw.getTotalLength();nw.style.strokeDasharray=L2;nw.style.strokeDashoffset=L2;nw.getBoundingClientRect();nw.style.transition='stroke-dashoffset .6s ease-out';nw.style.strokeDashoffset=0;}}
  const ro=new ResizeObserver(()=>lines());ro.observe(mt);cleanup.push(()=>ro.disconnect());
  $$('.mts').forEach(b=>b.onclick=()=>{if(busy)return;const k=+b.dataset.k;fx.click();
    $$('.mts.on').forEach(x=>x.classList.remove('on'));
    const hear=()=>nm?say(nameLine(snds[k])):(stopTalk(),playAnimal(snds[k]));
    if(done.some(d=>d[1]===k)){hear();return;}
    sel=k;b.classList.add('on');hear();status(esc(nm?t.matchNowN:t.matchNow));});
  $$('.mtp').forEach(b=>b.onclick=()=>{if(busy)return;const i=+b.dataset.i;
    if(done.some(d=>d[0]===i))return;
    if(sel<0){fx.bad();status(`<span style="color:var(--found)">${esc(nm?t.matchFirstN:t.matchFirst)}</span>`);$$('.mts').forEach(x=>{if(!done.some(d=>d[1]===+x.dataset.k)){x.classList.remove('nudge');void x.offsetWidth;x.classList.add('nudge');}});return;}
    const a=pics[i];
    if(a.id!==snds[sel].id){miss++;fx.bad();b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');const w=anyLine('wrong');status(`<span style="color:var(--found)">${lineH([w])}</span> — ${esc(nm?t.matchNowN:t.matchNow)}`);say(w);return;}
    const c=COL[done.length%COL.length];done.push([i,sel,c]);
    const sb=$(`.mts[data-k="${sel}"]`);sb.classList.remove('on');sb.classList.add('ok');b.classList.add('ok');sb.style.setProperty('--c',c);b.style.setProperty('--c',c);
    sel=-1;fx.good();popFace(a,b);lines(true);busy=true;
    if(done.length===n){finish();return;}
    (nm?say(cheer()):talk('',nameLine(a))).then(()=>{busy=false;status(esc(nm?t.matchIntroN:t.matchIntro));});});
  on('#tHelp',()=>talk('',{text:nm?t.helpMatchN:t.helpMatch}));on('#tNew',()=>match(kind));on('#tGames',()=>{stopTalk();gamesMenu();});on('#tHome',()=>{stopTalk();mainMenu();});
  function finish(){const stars=miss===0?3:miss<=Math.ceil(n/2)?2:1;record(gid,stars);
    setTimeout(()=>{celebrate(t.congrats,`${esc(me()?.name||'')} ${'⭐'.repeat(stars)}`);
      const r=document.createElement('div');r.className='result';r.innerHTML=`<div class="card"><h4>${t.done}</h4><div class="stars">${[1,2,3].map(s=>s<=stars?I.star:I.starOff).join('')}</div><p style="font-weight:700;margin:0">${t.tries(n+miss,n)}</p>
        <div class="row"><button class="btn primary" id="rAgain">${I.renew} ${t.again}</button><button class="btn" id="rGames">${I.grid} ${t.gamesMenu}</button></div></div>`;
      $('#board').append(r);on('#rAgain',()=>match(kind));on('#rGames',()=>gamesMenu());talk('',anyLine('done'));},900);}
  status(esc(nm?t.matchIntroN:t.matchIntro));
}

/* ---------------- puzzle: an animal photo cut into 4, 9, 16, 25 or 49 pieces; drag each piece to its place ---------------- */
const PZ=[2,3,4,5,7];
function puzzle(level){
  const t=L(),lang=set().lang,p=me();
  if(level===undefined){const cur=p.puzzle??1;
    frame({plates:[t.gamesT,t.gPuzzle],body:`<div class="pzset"><h3>${t.pzChoose}</h3><div class="pzlv">${PZ.map((n,i)=>`<button class="btn ${i===cur?'primary':''}" data-l="${i}"><span class="pzico" style="--n:${n}">${'<i></i>'.repeat(n*n)}</span><b>${n*n} ${t.pzPieces}</b><small>${t.pzAge[i]}</small></button>`).join('')}</div></div>`,
      tools:tb('tHelp','help',t.help)+'<span class="grow"></span>'+tb('tGames','grid',t.gamesMenu)+homeTools(),status:esc(t.pzIntro)});
    $$('[data-l]').forEach(b=>b.onclick=()=>{fx.open();p.puzzle=+b.dataset.l;if(!guest)persist();puzzle(+b.dataset.l);});
    on('#tHelp',()=>talk('',{text:t.helpPuzzle}));on('#tGames',()=>gamesMenu());on('#tHome',()=>mainMenu());return;}
  const N=PZ[level],a=shuffle(ALL,1)[0],src=img(a.id);let placed=0,hints=0,ghost=false,t0=Date.now();
  frame({scene:'mix',plates:[t.gamesT,`${t.gPuzzle} · ${N*N}`],body:`<div class="pz" id="pz"><div class="pzb" id="pzb"><div class="pzg" style="background-image:url('${src}')"></div><div class="pzgrid" style="--n:${N}">${'<i></i>'.repeat(N*N)}</div></div></div>`,
    tools:tb('tHint','bulb',t.pzGhost)+tb('tHelp','help',t.help)+'<span class="grow"></span>'+tb('tNew','renew',t.pzNext)+tb('tLevel','grid',t.pzLevel)+homeTools(),status:esc(t.pzDrag)});
  const pz=$('#pz'),bd=$('#pzb');const pieces=[];
  // lay the board and scatter the pieces around it; called again when the screen changes size
  function layout(first){const R=pz.getBoundingClientRect(),port=R.height>R.width*1.05;
    let bw=port?R.width*.94:Math.min(R.width*.58,R.height*.92*4/3),bh=bw*3/4;if(port&&bh>R.height*.5){bh=R.height*.5;bw=bh*4/3;}
    const bx=port?(R.width-bw)/2:R.width*.02,by=port?R.height*.02:(R.height-bh)/2;Object.assign(bd.style,{left:bx+'px',top:by+'px',width:bw+'px',height:bh+'px'});
    const pw=bw/N,ph=bh/N;
    // the free area for loose pieces: right of the board (landscape) or below it (portrait)
    const fx0=port?0:bx+bw+12,fy0=port?by+bh+12:0,fw=port?R.width:R.width-fx0,fh=port?R.height-fy0:R.height;
    // room around each piece for its knobs: a knob is 20% of its edge, and the long edge sets the size
    const m=Math.ceil(Math.max(pw,ph)*.22)+2;
    pieces.forEach((q,k)=>{Object.assign(q.el.style,{width:pw+2*m+'px',height:ph+2*m+'px'});
      Object.assign(q.in.style,{backgroundSize:`${N*pw}px ${N*ph}px`,backgroundPosition:`${-(q.c*pw-m)}px ${-(q.r*ph-m)}px`,clipPath:`path('${shape(q,pw,ph,m)}')`});
      q.tx=bx+q.c*pw;q.ty=by+q.r*ph;
      if(q.done){q.x=q.tx;q.y=q.ty;}
      else if(first||q.x==null||q.x+pw>R.width||q.y+ph>R.height){q.x=fx0+m+Math.random()*Math.max(4,fw-pw-2*m-4);q.y=fy0+m+Math.random()*Math.max(4,fh-ph-2*m-4);}
      q.el.style.left=q.x-m+'px';q.el.style.top=q.y-m+'px';});
    return {pw,ph,m};}
  // jigsaw edges: each inner edge gets a knob on one side and a matching hole on the other
  const H=[...Array(N+1)].map(()=>[...Array(N)].map(()=>Math.random()<.5?1:-1)),V=[...Array(N)].map(()=>[...Array(N+1)].map(()=>Math.random()<.5?1:-1));
  const CUR=[[.34,0],[.40,0,.31,.20,.5,.20],[.69,.20,.60,0,.66,0],[1,0]];
  function edge(ax,ay,bx2,by2,nx,ny,sg){const dx=bx2-ax,dy=by2-ay,L2=Math.hypot(dx,dy),P=(u,v)=>`${(ax+dx*u+nx*v*L2*sg).toFixed(1)} ${(ay+dy*u+ny*v*L2*sg).toFixed(1)}`;
    if(!sg)return ` L${P(1,0)}`;return ` L${P(.34,0)} C${P(.40,0)} ${P(.31,.20)} ${P(.5,.20)} C${P(.69,.20)} ${P(.60,0)} ${P(.66,0)} L${P(1,0)}`;}
  function shape(q,pw,ph,m){const {r,c}=q,t=r?-H[r][c]:0,b=r<N-1?H[r+1][c]:0,l=c?-V[r][c]:0,rt=c<N-1?V[r][c+1]:0;
    return `M${m} ${m}`+edge(m,m,m+pw,m,0,-1,t)+edge(m+pw,m,m+pw,m+ph,1,0,rt)+edge(m+pw,m+ph,m,m+ph,0,1,b)+edge(m,m+ph,m,m,-1,0,l)+' Z';}
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const el=document.createElement('div');el.className='pzp';el.dataset.r=r;el.dataset.c=c;const inn=document.createElement('div');inn.className='pzi';inn.style.backgroundImage=`url('${src}')`;
    el.append(inn);pz.append(el);pieces.push({el,in:inn,r,c,done:false});}
  shuffle(pieces).forEach((q,k)=>q.el.style.zIndex=10+k);
  let geo=layout(true),zTop=200;
  const ro=new ResizeObserver(()=>{geo=layout(false);});ro.observe(pz);cleanup.push(()=>ro.disconnect());
  pieces.forEach(q=>{const el=q.el,hit=q.in;
    hit.addEventListener('pointerdown',e=>{if(q.done)return;e.preventDefault();hit.setPointerCapture(e.pointerId);el.classList.add('drag');el.style.zIndex=++zTop;fx.click();
      const R=pz.getBoundingClientRect(),ox=e.clientX-R.left-q.x,oy=e.clientY-R.top-q.y;
      const move=ev=>{q.x=Math.max(-geo.pw*.3,Math.min(R.width-geo.pw*.7,ev.clientX-R.left-ox));q.y=Math.max(-geo.ph*.3,Math.min(R.height-geo.ph*.7,ev.clientY-R.top-oy));el.style.left=q.x-geo.m+'px';el.style.top=q.y-geo.m+'px';};
      const up=()=>{hit.removeEventListener('pointermove',move);hit.removeEventListener('pointerup',up);hit.removeEventListener('pointercancel',up);el.classList.remove('drag');
        // close enough to its own place: it snaps in
        if(Math.abs(q.x-q.tx)<geo.pw*.38&&Math.abs(q.y-q.ty)<geo.ph*.38){q.done=true;q.x=q.tx;q.y=q.ty;el.classList.add('done');el.style.left=q.tx-geo.m+'px';el.style.top=q.ty-geo.m+'px';el.style.zIndex=5;placed++;fx.good();
          if(placed===N*N)finish();else if(placed%Math.max(2,Math.ceil(N*N/4))===0)status(`${esc(t.pzGood)} ${placed} / ${N*N}`);}};
      hit.addEventListener('pointermove',move);hit.addEventListener('pointerup',up);hit.addEventListener('pointercancel',up);});});
  on('#tHint',()=>{ghost=!ghost;if(ghost)hints++;bd.classList.toggle('ghost',ghost);$('#tHint').classList.toggle('on',ghost);});
  on('#tHelp',()=>talk('',{text:t.helpPuzzle}));on('#tNew',()=>puzzle(level));on('#tLevel',()=>puzzle());on('#tHome',()=>{stopTalk();mainMenu();});
  function finish(){bd.classList.add('whole');const secs=Math.round((Date.now()-t0)/1000),stars=hints?2:3;record('puzzle',stars,{['lv'+N*N]:Math.min(p.games.puzzle?.['lv'+N*N]||1e9,secs)});
    setTimeout(()=>{playAnimal(a);popFace(a,bd);},300);
    setTimeout(()=>{celebrate(t.congrats,`${esc(a[lang])} ${'⭐'.repeat(stars)}`);
      const r=document.createElement('div');r.className='result';r.innerHTML=`<div class="card"><h4>${t.done}</h4><div class="stars">${[1,2,3].map(s=>s<=stars?I.star:I.starOff).join('')}</div><p style="font-weight:700;margin:0">${t.pzTime(secs)}</p>
        <div class="row"><button class="btn primary" id="rAgain">${I.renew} ${t.pzNext}</button><button class="btn" id="rLv">${t.pzLevel}</button><button class="btn" id="rGames">${I.grid} ${t.gamesMenu}</button></div></div>`;
      $('#board').append(r);on('#rAgain',()=>puzzle(level));on('#rLv',()=>puzzle());on('#rGames',()=>gamesMenu());talk('',nameLine(a));},1800);}
}

/* ---------------- every animal home: drag (or tap, then tap) each animal into the place where it lives ---------------- */
const HOMES={farm:'🐄🌾',home:'🛋️',garden:'🌻',forest:'🌲🍄',jungle:'🌴🌺',savanna:'🌳☀️',desert:'🏜️🌵',polar:'❄️🧊',ocean:'🌊🐚',water:'🏞️🪷'};
const HOMEGROUPS=[['farm','home','garden'],['forest','jungle'],['savanna','desert'],['ocean','water'],['polar']];
function homes(){
  const t=L(),lang=set().lang,hard=full&&(me().size||9)===16,k=hard?4:3,per=hard?3:2;
  // places from different groups, so two homes on screen are never easy to mix up
  const pick=shuffle(HOMEGROUPS).map(g=>shuffle(g.filter(h=>ALL.filter(a=>a.hab===h).length>=per))[0]).filter(Boolean).slice(0,k);
  const cards=shuffle(pick.flatMap(h=>shuffle(ALL.filter(a=>a.hab===h),per)));
  let sel=-1,miss=0,left=cards.length,busy=false;const done=new Set();
  frame({scene:'mix',plates:[t.gamesT,t.gHomes],body:`<div class="hm" id="hm"><div class="hmz k${k}">${pick.map(h=>`<div class="zone z-${h}" data-h="${h}"><div class="zh"><span class="ze">${HOMES[h]}</span><b>${esc(D.habitats[h][lang])}</b><button class="zs" data-h="${h}" aria-label="${esc(t.homesHear)}">${I.ear}</button></div><div class="zl"></div></div>`).join('')}</div>
      <div class="hmt">${cards.map((a,i)=>`<button class="hc" data-i="${i}" aria-label="${esc(a[lang])}"><img src="${img(a.id)}" alt="" draggable="false"><span>${esc(a[lang])}</span></button>`).join('')}</div></div>`,
    tools:tb('tHelp','help',t.help)+'<span class="grow"></span>'+tb('tNew','renew',t.newGame)+tb('tGames','grid',t.gamesMenu)+homeTools(),status:esc(t.homesIntro)});
  // a few seconds of each place's sounds
  let ambA=null;const hearHome=h=>{if(ambA){ambA.pause();ambA=null;}if(!D.av?.[h])return;const au=new Audio(ambUrl(h));au.volume=Math.min(1,set().vol.music*2+.3);ambA=au;au.play().catch(()=>{});
    setTimeout(()=>{if(ambA===au){const f=setInterval(()=>{au.volume=Math.max(0,au.volume-.08);if(au.volume<=0){clearInterval(f);au.pause();}},80);}},2600);};
  cleanup.push(()=>{if(ambA)ambA.pause();});
  const choose=i=>{if(done.has(i)||busy)return;sel=i;$$('.hc').forEach(b=>b.classList.toggle('on',+b.dataset.i===i));fx.click();const a=cards[i];stopTalk();if(a.snd)playAnimal(a);status(esc(t.homesWhere(a[lang])));};
  function drop(i,h){const a=cards[i],b=$(`.hc[data-i="${i}"]`),z=$(`.zone[data-h="${h}"]`);if(!a||!z)return;
    if(a.hab!==h){miss++;fx.bad();b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');z.classList.remove('no');void z.offsetWidth;z.classList.add('no');
      status(`<span style="color:var(--found)">${esc(t.homesNo(a[lang],D.habitats[h][lang]))}</span>`);return;}
    done.add(i);left--;sel=-1;fx.good();popFace(a,z);
    const s=document.createElement('img');s.src=img(a.id);s.alt=a[lang];s.className='zin';z.querySelector('.zl').append(s);
    b.classList.add('gone');b.classList.remove('on');z.classList.remove('yes');void z.offsetWidth;z.classList.add('yes');hearHome(h);
    busy=true;talk('',nameLine(a)).then(()=>{busy=false;if(left)status(esc(t.homesIntro));});
    if(!left)finish();}
  $$('.zs').forEach(b=>b.onclick=e=>{e.stopPropagation();fx.click();hearHome(b.dataset.h);});
  $$('.zone').forEach(z=>z.onclick=()=>{if(sel>=0&&!busy)drop(sel,z.dataset.h);else if(sel<0)status(esc(t.homesFirst));});
  // drag a card with a finger or the mouse; a short tap just selects it
  $$('.hc').forEach(b=>{b.addEventListener('pointerdown',e=>{const i=+b.dataset.i;if(done.has(i)||busy)return;e.preventDefault();b.setPointerCapture(e.pointerId);
    const r=b.getBoundingClientRect(),sx=e.clientX,sy=e.clientY;let ghost=null,moved=false;
    const mv=ev=>{if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)<8)return;
      if(!moved){moved=true;choose(i);ghost=b.cloneNode(true);ghost.className='hc ghost';Object.assign(ghost.style,{width:r.width+'px',height:r.height+'px'});document.body.append(ghost);b.classList.add('lift');}
      ghost.style.left=ev.clientX-r.width/2+'px';ghost.style.top=ev.clientY-r.height/2+'px';
      const z=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.zone');$$('.zone').forEach(x=>x.classList.toggle('over',x===z));};
    const up=ev=>{b.removeEventListener('pointermove',mv);b.removeEventListener('pointerup',up);b.removeEventListener('pointercancel',up);b.classList.remove('lift');$$('.zone').forEach(x=>x.classList.remove('over'));
      if(ghost){ghost.remove();const z=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.zone');if(z)drop(i,z.dataset.h);}else choose(i);};
    b.addEventListener('pointermove',mv);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);});});
  on('#tHelp',()=>talk('',{text:t.helpHomes}));on('#tNew',()=>homes());on('#tGames',()=>{stopTalk();gamesMenu();});on('#tHome',()=>{stopTalk();mainMenu();});
  function finish(){const n=cards.length,stars=miss===0?3:miss<=Math.ceil(n/3)?2:1;record('homes',stars);
    setTimeout(()=>{celebrate(t.congrats,`${esc(me()?.name||'')} ${'⭐'.repeat(stars)}`);
      const r=document.createElement('div');r.className='result';r.innerHTML=`<div class="card"><h4>${t.done}</h4><div class="stars">${[1,2,3].map(s=>s<=stars?I.star:I.starOff).join('')}</div><p style="font-weight:700;margin:0">${t.tries(n+miss,n)}</p>
        <div class="row"><button class="btn primary" id="rAgain">${I.renew} ${t.again}</button><button class="btn" id="rGames">${I.grid} ${t.gamesMenu}</button></div></div>`;
      $('#board').append(r);on('#rAgain',()=>homes());on('#rGames',()=>gamesMenu());talk('',anyLine('done'));},1500);}
}

/* ---------------- catch the animal: animals pop up from the bushes; catch the one on the "wanted" sign ---------------- */
function catcher(){
  const t=L(),lang=set().lang,hard=full&&(me().size||9)===16,H=hard?9:6,GOAL=10;
  const pool=(hard?SOUNDED:ALL).filter(a=>a.face).length>=8?(hard?SOUNDED:ALL).filter(a=>a.face):(hard?SOUNDED:ALL);
  let target=null,caught=0,miss=0,since=0,over=false,timer=0;const up=new Map();
  frame({scene:'savanna',plates:[t.gamesT,t.gCatch],body:`<div class="ct ${hard?'h9':'h6'}" id="ct"><div class="wanted" id="wanted"></div><div class="field">${[...Array(H)].map((_,i)=>`<div class="hole" data-h="${i}"><div class="pit"><img class="popa" alt=""></div><span class="bush"></span></div>`).join('')}</div><div class="score" id="score"></div></div>`,
    tools:tb('tRepeat','ear',t.repeat)+tb('tHelp','help',t.help)+'<span class="grow"></span>'+tb('tNew','renew',t.newGame)+tb('tGames','grid',t.gamesMenu)+homeTools(),status:''});
  const score=()=>{$('#score').innerHTML=[...Array(GOAL)].map((_,i)=>`<i class="${i<caught?'on':''}">⭐</i>`).join('');};
  function announce(){const a=target;
    $('#wanted').innerHTML=`<b>${t.catchWanted}</b>${hard?`<button class="btn wsnd" id="wsnd">${I.ear}</button>`:`<img src="${face(a.id)}" alt=""><span>${esc(a[lang])}</span>`}`;
    on('#wsnd',()=>playAnimal(a));
    if(hard){status(esc(t.catchBySound));playAnimal(a);}else{status(`${esc(t.catchThis)} <b>${esc(a[lang])}</b>!`);say(nameLine(a));}}
  function newTarget(){let a;do{a=shuffle(pool,1)[0];}while(pool.length>1&&a===target);target=a;since=0;announce();}
  function pop(){if(over||!$('#ct'))return;
    const free=[...Array(H).keys()].filter(i=>!up.has(i));if(free.length){const i=shuffle(free,1)[0];
      const showing=[...up.values()].map(u=>u.a.id),wantT=since>=2||Math.random()<.35;
      let a=wantT&&!showing.includes(target.id)?target:shuffle(pool.filter(x=>x.id!==target.id&&!showing.includes(x.id)),1)[0];
      if(a===target)since=0;else since++;
      const h=$(`.hole[data-h="${i}"]`),im=h.querySelector('.popa');im.src=face(a.id);h.classList.add('up');
      const stay=Math.max(1100,2100-caught*90),u={a,tm:setTimeout(()=>{h.classList.remove('up');up.delete(i);},stay)};up.set(i,u);}
    timer=setTimeout(pop,Math.max(450,950-caught*45)+Math.random()*250);}
  $$('.hole').forEach(h=>h.addEventListener('pointerdown',e=>{if(over)return;const i=+h.dataset.h,u=up.get(i);if(!u)return;e.preventDefault();
    if(u.a.id===target.id){clearTimeout(u.tm);up.delete(i);caught++;fx.good();h.classList.add('got');popFace(u.a,h);
      const s=document.createElement('i');s.className='boom';s.textContent=['⭐','✨','🎉'][caught%3];h.append(s);setTimeout(()=>s.remove(),700);
      setTimeout(()=>{h.classList.remove('up','got');},450);score();
      if(caught>=GOAL)return finish();if(caught%3===0)levelUp(t.catchFaster,`${caught} / ${GOAL}`,{block:false,voice:'catchFaster'});newTarget();}
    else{miss++;fx.bad();h.classList.remove('nope');void h.offsetWidth;h.classList.add('nope');status(`<span style="color:var(--found)">${esc(t.catchNo(u.a[lang]))}</span>`);}}));
  on('#tRepeat',announce);on('#tHelp',()=>talk('',{text:hard?t.helpCatchHard:t.helpCatch}));on('#tNew',()=>{over=true;clearTimeout(timer);catcher();});
  on('#tGames',()=>{over=true;stopTalk();gamesMenu();});on('#tHome',()=>{over=true;stopTalk();mainMenu();});
  cleanup.push(()=>{over=true;clearTimeout(timer);up.forEach(u=>clearTimeout(u.tm));});
  function finish(){over=true;clearTimeout(timer);up.forEach(u=>clearTimeout(u.tm));$$('.hole').forEach(h=>h.classList.remove('up'));
    const stars=miss===0?3:miss<=3?2:1;record('catch',stars);
    setTimeout(()=>{celebrate(t.congrats,`${esc(me()?.name||'')} ${'⭐'.repeat(stars)}`);
      const r=document.createElement('div');r.className='result';r.innerHTML=`<div class="card"><h4>${t.done}</h4><div class="stars">${[1,2,3].map(s=>s<=stars?I.star:I.starOff).join('')}</div><p style="font-weight:700;margin:0">${t.catchScore(GOAL,miss)}</p>
        <div class="row"><button class="btn primary" id="rAgain">${I.renew} ${t.again}</button><button class="btn" id="rGames">${I.grid} ${t.gamesMenu}</button></div></div>`;
      $('#board').append(r);on('#rAgain',()=>catcher());on('#rGames',()=>gamesMenu());talk('',anyLine('done'));},700);}
  score();newTarget();timer=setTimeout(pop,1200);
}

/* ---------------- a short celebration between one round or level and the next ---------------- */
function levelUp(title,sub,{block=true,voice}={}){const t=L(),still=matchMedia('(prefers-reduced-motion: reduce)').matches;const spoken=say(voice?line(voice):anyLine('level'));
  sub=sub??t.cheers[Math.random()*t.cheers.length|0];
  [523,659,784,1047].forEach((f,i)=>blip(f,.12,'triangle',1.2,i*.09));
  const o=document.createElement('div');o.className='lvup'+(block?' block':'');o.setAttribute('role','status');
  o.innerHTML=`<div class="lvb"><div class="lvs">${['⭐','🎉','✨','🌟','🎈'].map((c,i)=>`<i style="--i:${i}">${c}</i>`).join('')}</div><b>${esc(title)}</b>${sub?`<span>${esc(sub)}</span>`:''}</div>`;
  document.body.append(o);
  if(!still){const cv=document.createElement('canvas');o.prepend(cv);const g=cv.getContext('2d'),W=cv.width=innerWidth,H=cv.height=innerHeight,COL=['#e9c46a','#e76f51','#2a9d8f','#f4a261','#8ab17d','#e63946','#457b9d'];
    const P=Array.from({length:90},()=>({x:W/2,y:H*.45,vx:(Math.random()-.5)*16,vy:-4-Math.random()*10,r:4+Math.random()*4,a:Math.random()*6,c:COL[Math.random()*7|0]}));
    const t0=performance.now();const step=now=>{if(!o.isConnected)return;g.clearRect(0,0,W,H);for(const q of P){q.x+=q.vx;q.y+=q.vy;q.vy+=.35;q.vx*=.985;q.a+=.2;g.save();g.translate(q.x,q.y);g.rotate(q.a);g.fillStyle=q.c;g.fillRect(-q.r,-q.r/2,q.r*2,q.r);g.restore();}
      if(now-t0<1600)requestAnimationFrame(step);};requestAnimationFrame(step);}
  const shown=new Promise(res=>setTimeout(()=>{o.classList.add('out');setTimeout(()=>{o.remove();res();},250);},still?700:block?1500:1200));
  return block?Promise.all([shown,spoken]).then(()=>{}):shown;}

/* ---------------- shared end of a round of the newer games ---------------- */
function endCard(gid,stars,msg,again){record(gid,stars);
  setTimeout(()=>{const t=L();celebrate(t.congrats,`${esc(me()?.name||'')} ${'⭐'.repeat(stars)}`);
    const r=document.createElement('div');r.className='result';r.innerHTML=`<div class="card"><h4>${t.done}</h4><div class="stars">${[1,2,3].map(s=>s<=stars?I.star:I.starOff).join('')}</div><p style="font-weight:700;margin:0">${msg}</p>
      <div class="row"><button class="btn primary" id="rAgain">${I.renew} ${t.again}</button><button class="btn" id="rGames">${I.grid} ${t.gamesMenu}</button></div></div>`;
    $('#board').append(r);on('#rAgain',again);on('#rGames',()=>gamesMenu());talk('',anyLine('done'));},900);}
const bar=(i,n)=>`<div class="gbar">${[...Array(n)].map((_,k)=>`<i class="${k<i?'on':k===i?'cur':''}"></i>`).join('')}</div>`;
const hard=()=>full&&(me().size||9)===16;
const toolsStd=(extra='')=>extra+tb('tHelp','help',L().help)+'<span class="grow"></span>'+tb('tNew','renew',L().newGame)+tb('tGames','grid',L().gamesMenu)+homeTools();
function bindStd(help,again){on('#tHelp',()=>talk('',{text:help}));on('#tNew',again);on('#tGames',()=>{stopTalk();gamesMenu();});on('#tHome',()=>{stopTalk();mainMenu();});}
// a short bite of an animal's sound, for games that play many in a row
let biteAu=null;
function bite(a,sec=1.1){if(biteAu){biteAu.pause();biteAu=null;}if(!a.snd)return Promise.resolve();const au=new Audio(`media/snd/${a.id}.mp3?v=${D.mv[a.id]||1}`);au.volume=set().vol.animal;biteAu=au;
  return new Promise(res=>{let done=false;const end=()=>{if(done)return;done=true;try{au.pause();}catch(e){}res();};au.play().catch(end);setTimeout(end,sec*1000);au.onended=end;});}
// numbers are always written 1 2 3
const num=n=>String(n);

/* ---------------- spell my name: put the letters of the animal's name in order ---------------- */
function spell(){
  const t=L(),lang=set().lang,ROUNDS=5,H=hard();
  const word=a=>lang==='ar'?a.ar.replace(/^ال/,''):a.en.toUpperCase();
  const ok=a=>{const w=word(a);return lang==='ar'?/^[\u0621-\u064A]+$/.test(w)&&w.length>=2&&w.length<=(H?7:5):/^[A-Z]+$/.test(w)&&w.length<=(H?8:5);};
  const list=shuffle(ALL.filter(ok),ROUNDS);let r=0,miss=0;
  const ABC=lang==='ar'?'ابتثجحخدذرزسشصضطظعغفقكلمنهوي':'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function round(){const a=list[r],w=[...word(a)],extra=H?shuffle([...ABC].filter(c=>!w.includes(c)),2):[];
    const tiles=shuffle([...w,...extra].map((c,i)=>({c,i})));const slots=Array(w.length).fill(null);
    frame({scene:'mix',plates:[t.gamesT,t.gSpell],body:`${bar(r,ROUNDS)}<div class="sp"><div class="spimg"><img src="${img(a.id)}" alt=""><button class="btn" id="spSay">${I.speak}</button>${a.snd?`<button class="btn" id="spSnd">${I.ear}</button>`:''}</div>
        <div class="spslots" dir="${t.dir}">${w.map((_,k)=>`<button class="slot" data-k="${k}"></button>`).join('')}</div><div class="sptiles" dir="${t.dir}">${tiles.map((x,k)=>`<button class="tile2" data-k="${k}">${x.c}</button>`).join('')}</div><div class="spword" id="spWord"></div></div>`,
      tools:toolsStd(),status:esc(t.spellIntro)});
    on('#spSay',()=>say(nameLine(a)));on('#spSnd',()=>playAnimal(a));bindStd(t.helpSpell,spell);
    const draw=()=>{$$('.slot').forEach((s,k)=>{const x=slots[k];s.textContent=x===null?'':tiles[x].c;s.classList.toggle('full',x!==null);});
      $$('.tile2').forEach((b,k)=>b.classList.toggle('used',slots.includes(k)));};
    $$('.tile2').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;if(slots.includes(k))return;const e=slots.indexOf(null);if(e<0)return;fx.click();slots[e]=k;draw();
      if(!slots.includes(null))check();});
    $$('.slot').forEach(s=>s.onclick=()=>{const k=+s.dataset.k;if(slots[k]===null||s.classList.contains('good'))return;fx.click();slots[k]=null;draw();});
    function check(){const got=slots.map(x=>tiles[x].c).join('');
      if(got===w.join('')){fx.good();$$('.slot').forEach(s=>s.classList.add('good'));$('#spWord').textContent=lang==='ar'?a.ar:a.en;popFace(a,$('.spimg img'));
        talk('',nameLine(a)).then(()=>{r++;if(r<ROUNDS)levelUp(L().roundUp(num(r),num(ROUNDS))).then(round);else endCard('spell',miss===0?3:miss<=2?2:1,t.spellDone(ROUNDS,miss),spell);});return;}
      miss++;fx.bad();
      // letters in the right place stay; the others go back
      $$('.slot').forEach((s,k)=>{if(tiles[slots[k]].c===w[k])s.classList.add('good');else{s.classList.remove('wrong');void s.offsetWidth;s.classList.add('wrong');}});
      setTimeout(()=>{slots.forEach((x,k)=>{if(tiles[x].c!==w[k])slots[k]=null;});$$('.slot').forEach(s=>s.classList.remove('wrong'));draw();},600);
      status(`<span style="color:var(--found)">${esc(t.spellAgain)}</span>`);}
    draw();say(nameLine(a));}
  round();
}

/* ---------------- who is hiding? the picture uncovers bit by bit; name the animal early for more stars ---------------- */
function reveal(){
  const t=L(),lang=set().lang,ROUNDS=5,G=hard()?5:4;const list=shuffle(ALL,ROUNDS);let r=0,score=0,timer=0;
  cleanup.push(()=>clearTimeout(timer));
  function round(){const a=list[r],opts=shuffle([a,...shuffle(ALL.filter(x=>x.id!==a.id),3)]);let open=0,over=false;const order=shuffle([...Array(G*G).keys()]);
    frame({scene:'mix',plates:[t.gamesT,t.gReveal],body:`${bar(r,ROUNDS)}<div class="rv"><div class="rvpic"><img src="${img(a.id)}" alt=""><div class="rvcov" style="--g:${G}">${order.map((_,k)=>`<i data-k="${k}" style="--h:${(k*47)%360}"></i>`).join('')}</div></div>
        <div class="rvopts">${opts.map((o,k)=>`<span class="rvo"><button class="btn rva" data-k="${k}">${esc(o[lang])}</button><button class="btn rvs" data-k="${k}" aria-label="${esc(t.hearName)}">${I.speak}</button></span>`).join('')}</div></div>`,
      tools:toolsStd(),status:esc(t.revealIntro)});bindStd(t.helpReveal,()=>{clearTimeout(timer);reveal();});
    const step=()=>{if(over||!$('.rvcov'))return;if(open<order.length){$(`.rvcov i[data-k="${order[open]}"]`).classList.add('off');open++;timer=setTimeout(step,open<3?900:1300);}};
    timer=setTimeout(step,700);
    $$('.rvs').forEach(b=>b.onclick=()=>say(nameLine(opts[+b.dataset.k])));
    $$('.rva').forEach(b=>b.onclick=()=>{if(over)return;const o=opts[+b.dataset.k];
      if(o.id!==a.id){fx.bad();b.disabled=true;b.classList.add('wrong');status(`<span style="color:var(--found)">${esc(t.revealNo)}</span>`);return;}
      over=true;clearTimeout(timer);const left=order.length-open,pts=left>=order.length*.6?3:left>=order.length*.3?2:1;score+=pts;fx.good();b.classList.add('right');
      $$('.rvcov i').forEach(i=>i.classList.add('off'));popFace(a,$('.rvpic'));status(`${'⭐'.repeat(pts)} — ${esc(a[lang])}`);
      Promise.all([say(nameLine(a)),new Promise(r2=>setTimeout(r2,1400))]).then(()=>{r++;if(r<ROUNDS)levelUp(L().roundUp(num(r),num(ROUNDS))).then(round);else{const avg=score/ROUNDS;endCard('reveal',avg>=2.4?3:avg>=1.6?2:1,t.revealDone(score,ROUNDS*3),reveal);}});});}
  round();
}

/* ---------------- odd one out: three live in the same kind of place, one does not ---------------- */
function oddOne(){
  const t=L(),lang=set().lang,ROUNDS=6,n=hard()?6:4;let r=0,miss=0;
  const grp=h=>HOMEGROUPS.findIndex(g=>g.includes(h)),habsOf=gi=>HOMEGROUPS[gi];
  function round(){let gs=shuffle(HOMEGROUPS.map((_,i)=>i).filter(i=>ALL.filter(a=>grp(a.hab)===i).length>=n-1));if(gs.length<2)gs=[0,3];
    const same=gs[0],diff=gs[1],main=shuffle(ALL.filter(a=>grp(a.hab)===same),n-1),odd=shuffle(ALL.filter(a=>grp(a.hab)===diff),1)[0],pics=shuffle([...main,odd]);let done=false;
    frame({scene:'mix',plates:[t.gamesT,t.gOdd],body:`${bar(r,ROUNDS)}<div class="od n${n}">${pics.map((a,k)=>`<button class="odc" data-k="${k}"><img src="${img(a.id)}" alt=""><span>${esc(a[lang])}</span></button>`).join('')}</div><div class="odwhy" id="odWhy"></div>`,
      tools:toolsStd(),status:esc(t.oddIntro)});bindStd(t.helpOdd,oddOne);
    $$('.odc').forEach(b=>b.onclick=()=>{if(done)return;const a=pics[+b.dataset.k];
      if(a!==odd){miss++;fx.bad();b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');status(`<span style="color:var(--found)">${esc(t.oddNo(a[lang],D.habitats[a.hab][lang]))}</span>`);return;}
      done=true;fx.good();b.classList.add('right');popFace(a,b);$$('.odc').forEach(x=>{if(x!==b)x.classList.add('same');});
      const why=t.oddWhy(a[lang],D.habitats[a.hab][lang],[...new Set(main.map(m=>D.habitats[m.hab][lang]))].join(lang==='ar'?' و':' & '));$('#odWhy').textContent=why;status(esc(why));
      Promise.all([say(nameLine(a)),new Promise(r2=>setTimeout(r2,2600))]).then(()=>{r++;if(r<ROUNDS)levelUp(L().roundUp(num(r),num(ROUNDS))).then(round);else endCard('odd',miss===0?3:miss<=2?2:1,t.tries(ROUNDS+miss,ROUNDS),oddOne);});});}
  round();
}

/* ---------------- repeat the sounds: the animals call in order, the child repeats the order ---------------- */
function simon(){
  const t=L(),lang=set().lang,n=hard()?6:4,pool=SOUNDED.filter(a=>a.face).length>=n?SOUNDED.filter(a=>a.face):SOUNDED,an=shuffle(pool,n);
  const seq=[];let pos=0,lives=2,busy=true,best=0;
  frame({scene:null,plates:[t.gamesT,t.gSimon],body:`<div class="sm n${n}"><div class="smhead"><span id="smLv"></span><span id="smLife"></span></div><div class="smgrid">${an.map((a,k)=>`<button class="smb" data-k="${k}" style="--h:${k*60}"><img src="${face(a.id)}" alt=""><span>${esc(a[lang])}</span></button>`).join('')}</div></div>`,
    tools:toolsStd(tb('tStart','play',t.simonStart)),status:esc(t.simonIntro)});bindStd(t.helpSimon,simon);
  const head=()=>{$('#smLv').textContent=t.simonLevel(num(seq.length));$('#smLife').textContent='❤️'.repeat(lives)+'🤍'.repeat(2-lives);};
  const lit=async k=>{const b=$(`.smb[data-k="${k}"]`);if(!b)return;b.classList.add('lit');await bite(an[k],.9);b.classList.remove('lit');};
  async function show(){busy=true;head();status(esc(t.simonListen));await new Promise(r=>setTimeout(r,600));
    for(const k of seq){if(!$('.sm'))return;await lit(k);await new Promise(r=>setTimeout(r,Math.max(150,350-seq.length*20)));}
    pos=0;busy=false;status(esc(t.simonYour));say(line('simonYour'));}
  function next(){seq.push(Math.random()*n|0);show();}
  $$('.smb').forEach(b=>b.onclick=async()=>{if(busy)return;const k=+b.dataset.k;b.classList.add('lit');bite(an[k],.6).then(()=>b.classList.remove('lit'));
    if(k!==seq[pos]){busy=true;fx.bad();b.classList.add('wrong');setTimeout(()=>b.classList.remove('wrong'),500);lives--;head();
      if(lives<=0){const lv=best;endCard('simon',lv>=7?3:lv>=4?2:1,t.simonDone(num(lv)),simon);return;}
      status(`<span style="color:var(--found)">${esc(t.simonOops)}</span>`);say(line('simonOops')).then(()=>setTimeout(show,400));return;}
    pos++;if(pos===seq.length){busy=true;best=seq.length;fx.good();popFace(an[k],b);status(esc(t.simonGood));setTimeout(()=>levelUp(t.simonUp(num(seq.length+1)),'⭐'.repeat(Math.min(5,seq.length))).then(next),500);}});
  on('#tStart',()=>{if(seq.length)return;$('#tStart').disabled=true;next();});
  head();
}

/* ---------------- count the animals ---------------- */
function counting(){
  const t=L(),lang=set().lang,ROUNDS=6,MAX=hard()?10:5;let r=0,miss=0;
  function round(){const fp=ALL.filter(a=>a.face).length>=6?ALL.filter(a=>a.face):ALL,gi=h=>HOMEGROUPS.findIndex(g=>g.includes(h)),a0=shuffle(fp,1)[0],
      // the other animals come from other kinds of places, so they never look like the one being counted
      oth=shuffle(fp.filter(x=>gi(x.hab)!==gi(a0.hab)),2),pick=[a0,...(oth.length===2?oth:shuffle(fp.filter(x=>x!==a0),2))],a=pick[0],k=1+Math.random()*MAX|0,others=Math.min(MAX,1+Math.random()*4|0);
    const items=shuffle([...Array(k)].map(()=>a).concat([...Array(others)].map((_,i)=>pick[1+i%2])));
    // places on a loose grid with a little jitter, so animals never cover each other
    const cells=shuffle([...Array(20).keys()]).slice(0,items.length);let done=false,tapped=0;
    frame({scene:'mix',plates:[t.gamesT,t.gCount],body:`${bar(r,ROUNDS)}<div class="cn"><div class="cnq"><img src="${face(a.id)}" alt=""><b>${esc(t.countQ(a[lang]))}</b></div>
        <div class="cnfield">${items.map((x,i)=>{const c=cells[i],fx=((c%5)+Math.random()*.5)/4.5,fy=((c/5|0)+Math.random()*.5)/3.5;return `<button class="cni" data-i="${i}" style="left:calc(${fx.toFixed(3)} * (100% - var(--s)));top:calc(${fy.toFixed(3)} * (100% - var(--s)));animation-delay:${-Math.random()*2}s"><img src="${face(x.id)}" alt=""></button>`;}).join('')}</div>
        <div class="cnn">${[...Array(MAX)].map((_,i)=>`<button class="btn cnb" data-n="${i+1}">${num(i+1)}</button>`).join('')}</div></div>`,
      tools:toolsStd(),status:esc(t.countIntro)});bindStd(t.helpCount,counting);
    // tapping an animal of the asked kind numbers it, to help counting
    $$('.cni').forEach(b=>b.onclick=()=>{const x=items[+b.dataset.i];if(x!==a){fx.bad();b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');return;}
      if(b.dataset.n)return;tapped++;b.dataset.n=num(tapped);b.classList.add('counted');fx.click();});
    $$('.cnb').forEach(b=>b.onclick=()=>{if(done)return;const v=+b.dataset.n;
      if(v!==k){miss++;fx.bad();b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');status(`<span style="color:var(--found)">${esc(t.countNo)}</span>`);return;}
      done=true;fx.good();b.classList.add('right');$$('.cni').forEach(x=>{if(items[+x.dataset.i]===a)x.classList.add('glow');else x.classList.add('dim');});
      status(esc(t.countYes(num(k),a[lang])));
      Promise.all([say(nameLine(a)),new Promise(r2=>setTimeout(r2,1800))]).then(()=>{r++;if(r<ROUNDS)levelUp(L().roundUp(num(r),num(ROUNDS))).then(round);else endCard('count',miss===0?3:miss<=2?2:1,t.tries(ROUNDS+miss,ROUNDS),counting);});});}
  round();
}

/* ---------------- true or false: about where an animal lives, its sound, or its picture ---------------- */
function trueFalse(){
  const t=L(),lang=set().lang,ROUNDS=8;let r=0,miss=0;
  const first=s=>{const m=s.split(/[.!؟?]/)[0];return m.length>170?m.slice(0,170)+'…':m+'.';};
  function makeQ(){const a=shuffle(ALL,1)[0],truth=Math.random()<.5,kind=shuffle(a.snd?['home','sound','pic']:['home','pic'],1)[0];
    if(kind==='home'){const h=truth?a.hab:shuffle(Object.keys(D.habitats).filter(x=>HOMEGROUPS.findIndex(g=>g.includes(x))!==HOMEGROUPS.findIndex(g=>g.includes(a.hab))),1)[0];
      return {a,truth,kind,show:img(a.id),text:t.tfHome(a[lang],D.habitats[h][lang])};}
    if(kind==='sound'){const b=truth?a:shuffle(SOUNDED.filter(x=>x.id!==a.id),1)[0];return {a,truth,kind,show:img(a.id),snd:b,text:t.tfSound(a[lang])};}
    const b=truth?a:shuffle(ALL.filter(x=>x.id!==a.id),1)[0];return {a,truth,kind,show:img(b.id),text:t.tfPic(a[lang])};}
  function round(){const q=makeQ();let done=false;
    frame({scene:'mix',plates:[t.gamesT,t.gTF],body:`${bar(r,ROUNDS)}<div class="tf"><div class="tfpic"><img src="${q.show}" alt="">${q.snd?`<button class="btn tfsnd" id="tfSnd">${I.ear}</button>`:''}</div>
        <div class="tfq">${esc(q.text)}</div><div class="tfbtns"><button class="btn tfy" data-v="1">✔ ${t.tfYes}</button><button class="btn tfn" data-v="0">✘ ${t.tfNo}</button></div><div class="tffact" id="tfFact"></div></div>`,
      tools:toolsStd(),status:esc(t.tfIntro)});bindStd(t.helpTF,trueFalse);
    if(q.snd){on('#tfSnd',()=>playAnimal(q.snd));setTimeout(()=>playAnimal(q.snd),400);}
    $$('.tfbtns .btn').forEach(b=>b.onclick=()=>{if(done)return;done=true;const right=(b.dataset.v==='1')===q.truth;
      if(right){fx.good();b.classList.add('right');popFace(q.a,$('.tfpic'));}else{miss++;fx.bad();b.classList.add('wrong');$(`.tfbtns [data-v="${q.truth?1:0}"]`).classList.add('right');}
      // after each answer: the true fact, and the right picture
      $('.tfpic img').src=img(q.a.id);$('#tfFact').innerHTML=`<b>${esc(q.a[lang])}:</b> ${esc(first(lang==='ar'?q.a.far:q.a.fen))}`;
      status(right?esc(t.tfRight):`<span style="color:var(--found)">${esc(q.truth?t.tfWasTrue:t.tfWasFalse)}</span>`);
      const nx=document.createElement('button');nx.className='btn primary tfnext';nx.innerHTML=`${I.fwd} ${t.next}`;$('.tf').append(nx);
      nx.onclick=()=>{fx.click();r++;if(r<ROUNDS)levelUp(L().roundUp(num(r),num(ROUNDS))).then(round);else endCard('tf',miss===0?3:miss<=2?2:1,t.tfDone(ROUNDS-miss,ROUNDS),trueFalse);};});}
  round();
}

/* ---------------- settings, results, credits ---------------- */
function settings(){
  const t=L(),s=set();
  const sl=(k,lab)=>`<label class="line">${lab}<input type="range" min="0" max="1" step="0.05" value="${s.vol[k]}" data-v="${k}"></label>`;
  frame({plates:[t.setT],body:`<div class="form">
      <div class="line">${s.lang==='ar'?'اللغة':'Language'}<span class="seg"><button data-l="ar" aria-pressed="${s.lang==='ar'}">العربية</button><button data-l="en" aria-pressed="${s.lang==='en'}">English</button></span></div>
      <div class="line">${t.bgT}<span class="seg">${['nature','music','off'].map(m=>`<button data-bg="${m}" aria-pressed="${bgMode()===m}">${t['bg'+m[0].toUpperCase()+m.slice(1)]}</button>`).join('')}</span></div>
      ${sl('voice',t.vVoice)}${sl('animal',t.vAnimal)}${sl('fx',t.vFx)}${sl('music',t.vMusic)}
      <button class="btn msgbtn" id="gMsg">✉️ ${t.msgBtn}</button>
      <div class="row"><button class="btn" id="cr">${t.about}</button><button class="btn" id="upd">${I.renew} ${t.checkUpd}</button></div>
      <p class="note" style="text-align:center">${t.version} ${D.version}</p>${brandH()}</div>`,
    tools:homeTools()});
  const save=()=>{if(!guest)persist();};
  $$('[data-l]').forEach(b=>b.onclick=()=>{fx.click();s.lang=b.dataset.l;db.device.lang=s.lang;save();settings();});
  $$('[data-v]').forEach(r=>{r.oninput=()=>{s.vol[r.dataset.v]=+r.value;save();if(r.dataset.v==='music')syncMusic();};
    r.onchange=()=>{const k=r.dataset.v;if(k==='fx')fx.good();else if(k==='animal')playAnimal(BY.lion);else if(k==='voice')say(line('voiceTest'));};});
  $$('[data-bg]').forEach(b=>b.onclick=()=>{fx.click();s.bg=b.dataset.bg;db.device.bg=s.bg;save();syncMusic();$$('[data-bg]').forEach(x=>x.setAttribute('aria-pressed',x===b));});
  on('#gMsg',()=>messageScreen(settings));on('#cr',credits);on('#upd',()=>checkUpdate(true));on('#tHome',()=>mainMenu());
}
function stats(){
  const t=L(),p=me();const rows=GAMES.map(g=>{const r=p.games[g.id]||{};return `<tr><td>${t[g.t]}</td><td>${r.played||0}</td><td>${r.best?'★'.repeat(r.best):'—'}</td></tr>`;}).join('');
  frame({plates:[t.statsT,esc(p.name)],body:`<div class="form"><div class="who" style="font-size:20px"><img src="${face(p.avatar)}" alt="" style="width:56px;height:56px">${esc(p.name)}</div>
    <table class="stats"><tr><th>${t.game}</th><th>${t.played}</th><th>${t.best}</th></tr>${rows}</table>
    <p style="font-weight:700;text-align:center">${t.discovered}: ${p.seen.length} / ${ALL.length} · ${t.totalStars}: ${starsOf(p)} ★</p></div>`,tools:homeTools()});
  on('#tHome',()=>mainMenu());
}
function credits(){
  const t=L();frame({plates:[t.about],body:`<div class="credits"><div class="aboutg" dir="${t.dir}"><img src="icons/logo.svg" alt=""><div><h3>${t.name}</h3><p>${t.aboutTxt}</p>
      <p>${brandH()}</p><p><a href="${MK.site}" target="_blank" rel="noopener">🌐 ${t.mkSite}</a></p><p><button class="btn msgbtn" id="gContact">✉️ ${t.contact}</button></p></div></div>
    <h3>${t.creditsH}</h3>${D.animals.map(a=>`<p><b>${esc(a.en)}</b> — ${['img','face','snd','vid'].filter(k=>a.src[k]).map(k=>`${({img:'Photo',face:'Face photo',snd:'Sound',vid:'Video'})[k]}: ${a.src[k].page?`<a href="${a.src[k].page}" target="_blank" rel="noopener">${esc(a.src[k].by)}</a>, ${esc(a.src[k].lic)}`:esc(a.src[k].by)}`).join(' · ')}</p>`).join('')}
    <p><b>Wadi Chess</b> — Piece faces and full-body figures: AI-generated with Google Gemini. Opening film: characters AI-generated with Google Gemini, animated with Claude; computer-made music and effects, with recorded and computer-generated voices.</p>
    <p>Media from Wikimedia Commons, Freesound and YouTube (Creative Commons and public-domain works). Pictures, sounds and clips were resized and trimmed for the game.</p></div>`,tools:homeTools()+tb('tSet','gear',t.settings)});
  on('#tHome',()=>mainMenu());on('#tSet',settings);on('#gContact',()=>messageScreen(credits));
}

/* ---------------- updates arrive by themselves ---------------- */
let swReg=null;
function toast(html,btn,fn){$('.toast')?.remove();const d=document.createElement('div');d.className='toast';d.innerHTML=`<span>${html}</span>${btn?`<button class="btn" style="min-height:38px">${btn}</button>`:''}`;
  document.body.append(d);if(btn)d.querySelector('button').onclick=fn;else setTimeout(()=>d.remove(),3500);}
function offerUpdate(w){toast(L().update,L().updateBtn,()=>{w.postMessage('skip');});}
async function checkUpdate(manual){if(!swReg)return;try{await swReg.update();}catch(e){}if(manual&&!swReg.waiting&&!swReg.installing)toast(L().upToDate);}
if('serviceWorker' in navigator&&location.protocol!=='file:'){
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{swReg=reg;
    if(reg.waiting&&navigator.serviceWorker.controller)offerUpdate(reg.waiting);
    reg.addEventListener('updatefound',()=>{const w=reg.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)offerUpdate(w);});});
    setInterval(()=>checkUpdate(),30*60*1000);}).catch(()=>{});
  let reloading=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!reloading){reloading=true;location.reload();}});
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopMusic();stopTalk();stopAnimal();}else{syncMusic();checkUpdate();}});
if(window.speechSynthesis)speechSynthesis.onvoiceschanged=()=>{};

const KIT={say,line,D,frame,tb,on,status,L,set,me,fx,ac,blip,record,persist,gamesMenu,mainMenu,homeTools,accountScreen,isFull:()=>full,hush:on=>{if(on)stopTalk();hushAmb(on);}};
window.__wadi={db,me,solo,xo,detail,catalog,mainMenu,gamesMenu,signIn,settings,KIT};
splash();
})();
