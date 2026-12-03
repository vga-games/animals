// Writes mute.html: every clip with its own sound, so the reviewer chooses per animal whether the game
// plays the clip with its sound or muted. Copies "MUTE wadi" text for applymute.mjs. usage: node tools/mutepage.mjs
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'..');
const cat=JSON.parse(fs.readFileSync(path.join(here,'catalog.json'),'utf8'));
const src=JSON.parse(fs.readFileSync(path.join(here,'sources.json'),'utf8'));
const A=cat.animals.filter(a=>src[a.id]?.vid&&fs.existsSync(path.join(root,'media/vid',a.id+'.mp4'))).map(a=>{const v=src[a.id].vid;
  // a clip that is already muted: show the copy that still has its sound, kept when it was muted
  const loud=`extras/old/vid/${a.id}--with-sound.mp4`;
  return {id:a.id,ar:a.ar,en:a.en,mute:!!v.mute,v:v.mute&&fs.existsSync(path.join(root,loud))?loud:`media/vid/${a.id}.mp4`,
    snd:fs.existsSync(path.join(root,'media/snd',a.id+'.mp3'))?`media/snd/${a.id}.mp3`:'',fromClip:!src[a.id].snd};});
const html=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>صوت الفيديوهات: يفضل ولا يتكتم</title><style>
:root{--bg:#f4efe6;--card:#fff;--ink:#2a1d14;--mute:#7a6a5a;--line:#e2d8c8;--sel:#0f6e6a;--acc:#e9c46a;--bad:#b3261e}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,"Segoe UI",Tahoma,sans-serif}
header{position:sticky;top:0;z-index:5;background:#2a1d14;color:#f6e7c8;padding:10px 16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
header h1{font-size:18px;margin:0 0 0 auto}#count{font-size:13px;opacity:.85}
button{font:inherit;border:0;border-radius:8px;padding:6px 12px;cursor:pointer;background:var(--acc);color:#2a1d14;font-weight:700}
.help{max-width:1240px;margin:10px auto;padding:0 16px;color:var(--mute);font-size:14px}.help b{color:var(--ink)}
main{max-width:1240px;margin:0 auto;padding:0 16px 40px;display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px}
.c{background:var(--card);border:2px solid var(--line);border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:6px}
.c.m{border-color:var(--bad)}.c h2{margin:0;font-size:17px}.c h2 small{color:var(--mute);font-weight:400;font-size:13px}
.c video{width:100%;border-radius:8px;background:#000}.c audio{width:100%;height:32px}
.k{font-size:12px;color:var(--mute)}.tag{font-size:12px;background:#fde7c2;border-radius:6px;padding:0 6px}
.opt{display:flex;gap:6px}.opt label{flex:1;text-align:center;border:1px solid var(--line);border-radius:8px;padding:5px;cursor:pointer;font-weight:600}
.opt input{display:none}.opt label:has(input:checked){background:var(--sel);color:#fff;border-color:var(--sel)}
.opt label.off:has(input:checked){background:var(--bad);border-color:var(--bad)}
#out{position:fixed;inset:12% 12%;background:#fff;border:2px solid #2a1d14;border-radius:12px;padding:14px;display:none;z-index:9;flex-direction:column;gap:8px}
#out textarea{flex:1;font-family:Consolas,monospace;direction:ltr;text-align:left}
</style></head><body>
<header><h1>صوت الفيديوهات: يفضل ولا يتكتم؟</h1><span id="count"></span><button id="copy">انسخ اختياراتي</button></header>
<div class="help">شغّل كل فيديو واسمع صوته، واختار <b>«يفضل بصوته»</b> أو <b>«يتكتم»</b>. الاختيار المعلَّم دلوقتي هو الوضع الحالي في اللعبة.
تحت كل فيديو فيه صوت الحيوان المنفصل اللي بيشتغل لما تدوس «اسمع»، وده مش بيتأثر بالكتم.
الحيوانات اللي عليها علامة «صوتها من الفيديو» لو كتمت فيديوهها، صوتها المنفصل هيفضل زي ما هو.
في الآخر دوس «انسخ اختياراتي» وابعتلي النص (بيطلع فيه اللي اتغيّر بس).</div>
<main id="main"></main>
<div id="out"><b>انسخ النص ده وابعتهولي:</b><textarea id="outT" readonly></textarea><div><button id="sel">انسخ</button> <button id="cls">اقفل</button></div></div>
<script>
const A=${JSON.stringify(A)};const K='wadi-mute-v1',S=JSON.parse(localStorage.getItem(K)||'{}');
const cur=a=>a.id in S?S[a.id]:a.mute;
document.getElementById('main').innerHTML=A.map(a=>\`<div class="c" id="\${a.id}"><h2>\${a.ar} <small>\${a.en}</small> \${a.fromClip?'<span class="tag">صوتها من الفيديو</span>':''}</h2>
 <video controls preload="none" src="\${a.v}"></video>
 <div class="opt"><label><input type="radio" name="m-\${a.id}" value="0" \${cur(a)?'':'checked'}>🔊 يفضل بصوته</label><label class="off"><input type="radio" name="m-\${a.id}" value="1" \${cur(a)?'checked':''}>🔇 يتكتم</label></div>
 \${a.snd?\`<div class="k">صوت الحيوان المنفصل:</div><audio controls preload="none" src="\${a.snd}"></audio>\`:''}</div>\`).join('');
const paint=()=>{let n=0;for(const a of A){const m=cur(a);document.getElementById(a.id).classList.toggle('m',m);if(m!==a.mute)n++;}
  document.getElementById('count').textContent=n?n+' تغيير':'مفيش تغيير لسه';localStorage.setItem(K,JSON.stringify(S));};
document.addEventListener('change',ev=>{const t=ev.target;if(t.name?.startsWith('m-')){const id=t.name.slice(2),a=A.find(x=>x.id===id),m=t.value==='1';if(m===a.mute)delete S[id];else S[id]=m;paint();}});
document.addEventListener('play',ev=>{document.querySelectorAll('audio,video').forEach(x=>x!==ev.target&&x.pause());},true);
document.getElementById('copy').onclick=()=>{const L=['MUTE wadi'];for(const a of A){const m=cur(a);if(m!==a.mute)L.push((m?'mute ':'unmute ')+a.id);}
  const t=document.getElementById('outT');t.value=L.join('\\n');document.getElementById('out').style.display='flex';t.select();};
document.getElementById('sel').onclick=()=>{const t=document.getElementById('outT');t.select();navigator.clipboard?.writeText(t.value);document.execCommand('copy');};
document.getElementById('cls').onclick=()=>document.getElementById('out').style.display='none';
paint();
</script></body></html>`;
fs.writeFileSync(path.join(root,'mute.html'),html);
console.log('mute.html',A.length,'clips ·',A.filter(a=>a.mute).length,'muted now');
