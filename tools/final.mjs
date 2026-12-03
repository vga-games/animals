// Writes final.html: for every animal, exactly what the game will use (picture, sound, clip) next to the
// original source file with the seconds that were cut from it, so the reviewer can move the window by hand.
// The page copies "FIX wadi" text for applypicks.mjs. usage: node tools/final.mjs <cacheDir> <ffmpegDir>
import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';import {fileURLToPath,pathToFileURL} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'..');
const cache=fs.realpathSync.native(process.argv[2]),ffdir=process.argv[3]||'';
const FF=path.join(ffdir,'ffmpeg'),FP=path.join(ffdir,'ffprobe');
const cat=JSON.parse(fs.readFileSync(path.join(here,'catalog.json'),'utf8'));
const src=JSON.parse(fs.readFileSync(path.join(here,'sources.json'),'utf8'));
const notes=fs.existsSync(path.join(here,'picknotes.json'))?JSON.parse(fs.readFileSync(path.join(here,'picknotes.json'),'utf8')):{};
const waveDir=path.join(root,'extras/wave');fs.mkdirSync(waveDir,{recursive:true});
const dur=f=>+spawnSync(FP,['-v','error','-show_entries','format=duration','-of','csv=p=0',f]).stdout.toString().trim()||0;
const ex=f=>fs.existsSync(path.join(root,f));
// names that suggest the sound is not really this animal
const WARN={
  
};
const raw=(id,k)=>{const f=fs.readdirSync(cache).find(c=>c.startsWith(`${id}.${k}.`));return f&&path.join(cache,f);};
function wave(f,name){const o=path.join(waveDir,name+'.png');
  if(!fs.existsSync(o))spawnSync(FF,['-v','error','-y','-i',f,'-filter_complex','aformat=channel_layouts=mono,showwavespic=s=900x70:colors=0x0f6e6a','-frames:v','1',o]);
  return fs.existsSync(o)?'extras/wave/'+name+'.png':'';}
const A=cat.animals.filter(a=>src[a.id]).map(a=>{const r=src[a.id]||{},o={id:a.id,ar:a.ar,en:a.en,warn:WARN[a.id]||'',notes:notes[a.id]||[],
    img:ex(`media/img/${a.id}.jpg`)&&`media/img/${a.id}.jpg`,snd:ex(`media/snd/${a.id}.mp3`)&&`media/snd/${a.id}.mp3`,vid:ex(`media/vid/${a.id}.mp4`)&&`media/vid/${a.id}.mp4`,
    imgSrc:r.img&&{f:r.img.file,p:r.img.page,l:r.img.license}};
  for(const k of ['snd','vid']){const e=r[k];if(!e)continue;const f=raw(a.id,k);
    o[k+'Src']={f:e.file,p:e.page,l:e.license,b:e.artist,fs:!!e.fs,clip:e.clip||null,rep:e.repeat||0,
      u:f?pathToFileURL(f).href:e.url,d:f?+dur(f).toFixed(1):0,w:f?wave(f,`${a.id}.${k}`):''};}
  o.fromClip=!r.snd&&!!r.vid&&!r.vid.mute;o.mute=!!r.vid?.mute;return o;});
const html=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>المراجعة النهائية: اللي هيطلع في اللعبة</title><style>
:root{--bg:#f4efe6;--card:#fff;--ink:#2a1d14;--mute:#7a6a5a;--line:#e2d8c8;--sel:#0f6e6a;--acc:#e9c46a;--bad:#b3261e}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,"Segoe UI",Tahoma,sans-serif}
header{position:sticky;top:0;z-index:5;background:#2a1d14;color:#f6e7c8;padding:10px 16px;display:flex;flex-wrap:wrap;gap:10px;align-items:center}
header h1{font-size:18px;margin:0 0 0 auto}#count{font-size:13px;opacity:.85}
button{font:inherit;border:0;border-radius:8px;padding:6px 12px;cursor:pointer;background:var(--acc);color:#2a1d14;font-weight:700}
button.sm{padding:3px 10px;font-size:13px;font-weight:600;background:#efe6d6}
nav{max-width:1240px;margin:10px auto;padding:0 16px;display:flex;flex-wrap:wrap;gap:6px}
nav a{font-size:13px;background:#fff;border:1px solid var(--line);border-radius:20px;padding:2px 10px;color:var(--ink);text-decoration:none}
nav a.warn{border-color:var(--bad);color:var(--bad)}nav a.ch{background:#fde7c2}
.help{max-width:1240px;margin:8px auto;padding:0 16px;color:var(--mute);font-size:14px}.help b{color:var(--ink)}
section.an{max-width:1240px;margin:14px auto;padding:12px 16px;background:var(--card);border:1px solid var(--line);border-radius:12px}
section.an h2{margin:0 0 6px;font-size:20px}section.an h2 small{color:var(--mute);font-size:14px;font-weight:400}
.warn{color:var(--bad);font-weight:700;font-size:14px;margin:2px 0}.pn{color:#a04000;font-size:14px}
.grid{display:grid;grid-template-columns:260px 1fr;gap:14px;align-items:start}@media(max-width:800px){.grid{grid-template-columns:1fr}}
.pic img{width:100%;border-radius:8px;display:block}.meta{font-size:12px;color:var(--mute);word-break:break-word}.meta a{color:var(--sel)}
.blk{border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin-bottom:10px}
.blk h3{margin:0 0 6px;font-size:15px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.game{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.game audio{height:34px}.game video{width:240px;border-radius:6px;background:#000}
.tag{font-size:12px;background:#d7efe9;color:var(--sel);border-radius:6px;padding:0 6px;font-weight:600}
.orig{margin-top:8px;padding-top:8px;border-top:1px dashed var(--line)}
.wv{position:relative;cursor:crosshair;max-width:900px;background:#f7f3ec;border-radius:6px;overflow:hidden}.wv img{width:100%;height:60px;display:block}
.win{position:absolute;top:0;bottom:0;background:rgba(233,196,106,.45);border-inline:2px solid #c99a1e;pointer-events:none}
.ph{position:absolute;top:0;bottom:0;width:2px;background:var(--bad);pointer-events:none;display:none}
.ctl{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:6px;font-size:14px}
.ctl input[type=number]{width:72px;font:inherit;padding:2px 4px;border:1px solid var(--line);border-radius:6px}
.ctl .ch{color:#a04000;font-weight:700;display:none}.changed .ctl .ch{display:inline}
.orig audio,.orig video{display:none}.orig video.show{display:block;width:320px;margin-top:6px;border-radius:6px;background:#000}
label.bad{font-size:13px;color:var(--bad);display:inline-flex;gap:4px;align-items:center;margin-inline-start:auto}
textarea{width:100%;font:inherit;font-size:14px;border:1px solid var(--line);border-radius:8px;padding:6px;min-height:36px}
#out{position:fixed;inset:10% 10%;background:#fff;border:2px solid #2a1d14;border-radius:12px;padding:14px;display:none;z-index:9;flex-direction:column;gap:8px}
#out textarea{flex:1;font-family:Consolas,monospace;direction:ltr;text-align:left}
</style></head><body>
<header><h1>المراجعة النهائية: الصورة والصوت والفيديو اللي هيطلعوا في اللعبة</h1><span id="count"></span><button id="copy">انسخ التصحيحات</button></header>
<div class="help"><b>إزاي تستخدم الصفحة:</b> لكل حيوان فيه <b>الصورة</b> و<b>صوت اللعبة</b> و<b>فيديو اللعبة</b> بالظبط زي ما هيطلعوا.
تحت كل صوت وفيديو فيه <b>الملف الأصلي</b> كله على شكل موجة، والجزء الأصفر هو الثواني اللي اتقصّت منه.
لو الجزء غلط: <b>دوس على الموجة</b> عند المكان اللي عايزه يبدأ منه، أو اكتب «من» و«إلى» بالثواني، ودوس «▶ اسمع الجزء ده» عشان تجرّبه قبل ما تبعته.
الصوت أقصى حاجة حوالي ٥ ثواني والفيديو ٤ ثواني (تقدر تطوّل لو محتاج). لو حاجة مش نافعة خالص علّم «مش نافع» واكتب ملاحظة.
في الآخر دوس «انسخ التصحيحات» وابعتلي النص. الحيوانات اللي عليها علامة حمرا في القايمة اسم الصوت بتاعها مريب، راجعها كويس.</div>
<nav id="nav"></nav><main id="main"></main>
<div id="out"><b>انسخ النص ده وابعتهولي:</b><textarea id="outT" readonly></textarea><div><button id="sel">انسخ</button> <button id="cls" class="sm">اقفل</button></div></div>
<script>
const A=${JSON.stringify(A)};
const K='wadi-final-v1',S=JSON.parse(localStorage.getItem(K)||'{}');const save=()=>{localStorage.setItem(K,JSON.stringify(S));count();};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const N={snd:'الصوت',vid:'الفيديو',img:'الصورة'};
function orig(a,k){const o=a[k+'Src'];if(!o)return '';const c=o.clip||[0,0],st=S[a.id]?.[k]||{};
  const s=st.s??c[0],e=st.e??+(c[0]+c[1]).toFixed(1);
  return \`<div class="orig" data-k="\${k}" data-d="\${o.d}" data-s0="\${c[0]}" data-e0="\${+(c[0]+c[1]).toFixed(1)}">
   <div class="meta">الأصل: <a href="\${esc(o.p)}" target="_blank">\${esc(o.f)}</a> · \${esc(o.l)}\${o.b?' · '+esc(o.b):''}\${o.fs?' · Freesound':''} · طوله \${o.d} ث
   · اتقصّ من <b>\${c[0]}</b> لـ <b>\${+(c[0]+c[1]).toFixed(1)}</b> ث\${o.rep?' · <b>بيتكرر '+o.rep+' مرات</b>':''}</div>
   \${o.w?\`<div class="wv"><img src="\${o.w}" alt=""><div class="win"></div><div class="ph"></div></div>\`:''}
   <div class="ctl">من <input type="number" step="0.1" min="0" class="s" value="\${s}"> إلى <input type="number" step="0.1" min="0" class="e" value="\${e}"> ث
    <button class="sm play">▶ اسمع الجزء ده</button><button class="sm stop">■</button><button class="sm all">اسمع الأصل كله</button><button class="sm rst">رجّع زي ما كان</button>
    <span class="ch">← اتغيّر</span></div>
   \${k==='vid'?\`<video class="o" preload="none" src="\${esc(o.u)}"></video>\`:\`<audio class="o" preload="none" src="\${esc(o.u)}"></audio>\`}</div>\`;}
function bad(a,k){return \`<label class="bad"><input type="checkbox" data-bad="\${k}" \${S[a.id]?.bad?.[k]?'checked':''}> \${N[k]} مش نافع</label>\`;}
document.getElementById('nav').innerHTML=A.map(a=>\`<a href="#\${a.id}" id="n-\${a.id}" class="\${a.warn?'warn':''}">\${a.ar}</a>\`).join('');
document.getElementById('main').innerHTML=A.map(a=>\`<section class="an" id="\${a.id}"><h2>\${a.ar} <small>\${a.en}</small></h2>
 \${a.warn?\`<div class="warn">⚠ \${a.warn}</div>\`:''}\${a.notes.map(n=>\`<div class="pn">ملاحظتك: \${esc(n)}</div>\`).join('')}
 <div class="grid"><div class="pic">\${a.img?\`<img src="\${a.img}" alt="">\`:'<i>مفيش صورة</i>'}
   <div class="meta">\${a.imgSrc?\`<a href="\${esc(a.imgSrc.p)}" target="_blank">\${esc(a.imgSrc.f)}</a> · \${esc(a.imgSrc.l)}\`:''}</div>\${bad(a,'img')}</div>
  <div><div class="blk"><h3>🔊 صوت اللعبة \${a.fromClip?'<span class="tag">جاي من الفيديو</span>':''} \${bad(a,'snd')}</h3>
    <div class="game">\${a.snd?\`<audio controls preload="none" src="\${a.snd}"></audio>\`:(a.mute?'<i>مفيش صوت: اتشال لأن مفيش تسجيل حقيقي، والفيديو اتكتم</i>':'<i>مفيش صوت</i>')}</div>\${a.fromClip?'<div class="meta">لتغيير الصوت غيّر ثواني الفيديو تحت.</div>':orig(a,'snd')}</div>
   <div class="blk"><h3>🎬 فيديو اللعبة \${bad(a,'vid')}</h3>
    <div class="game">\${a.vid?\`<video controls preload="none" src="\${a.vid}"></video>\`:'<i>مفيش فيديو</i>'}</div>\${orig(a,'vid')}</div>
   <textarea data-note placeholder="ملاحظة (اختياري)">\${esc(S[a.id]?.note||'')}</textarea></div></div></section>\`).join('');
for(const sec of document.querySelectorAll('section.an')){const id=sec.id;
  sec.addEventListener('change',ev=>{const t=ev.target;if(t.dataset.bad){((S[id]??={}).bad??={})[t.dataset.bad]=t.checked;save();}});
  sec.querySelector('[data-note]').addEventListener('input',ev=>{(S[id]??={}).note=ev.target.value;save();});
  for(const b of sec.querySelectorAll('.orig')){const k=b.dataset.k,d=+b.dataset.d,s0=+b.dataset.s0,e0=+b.dataset.e0;
    const si=b.querySelector('.s'),ei=b.querySelector('.e'),o=b.querySelector('.o'),win=b.querySelector('.win'),ph=b.querySelector('.ph'),wv=b.querySelector('.wv');
    // the waveform picture runs left to right even on this right-to-left page
    if(wv)wv.style.direction='ltr';
    const redraw=()=>{const s=+si.value,e=+ei.value;if(win&&d){win.style.left=(s/d*100)+'%';win.style.width=(Math.max(0,e-s)/d*100)+'%';}
      const ch=Math.abs(s-s0)>.05||Math.abs(e-e0)>.05;b.classList.toggle('changed',ch);
      if(ch){const st=((S[id]??={})[k]={});st.s=s;st.e=e;}else if(S[id])delete S[id][k];save();};
    si.oninput=ei.oninput=redraw;
    if(wv)wv.onclick=ev=>{const r=wv.getBoundingClientRect(),len=Math.max(.5,+ei.value-+si.value),s=Math.max(0,Math.min(d-.3,(ev.clientX-r.left)/r.width*d));
      si.value=s.toFixed(1);ei.value=Math.min(d,s+len).toFixed(1);redraw();};
    let stopAt=null;
    o.addEventListener('timeupdate',()=>{if(ph&&d){ph.style.display='block';ph.style.left=(o.currentTime/d*100)+'%';}if(stopAt!=null&&o.currentTime>=stopAt){o.pause();stopAt=null;}});
    o.addEventListener('pause',()=>{if(ph)ph.style.display='none';});
    const go=(from,to)=>{document.querySelectorAll('audio,video').forEach(x=>x!==o&&x.pause());if(k==='vid')o.classList.add('show');
      const run=()=>{o.currentTime=from;stopAt=to;o.play();};if(o.readyState<1){o.preload='auto';o.addEventListener('loadedmetadata',run,{once:true});o.load();}else run();};
    b.querySelector('.play').onclick=()=>go(+si.value,+ei.value);b.querySelector('.all').onclick=()=>go(0,null);
    b.querySelector('.stop').onclick=()=>o.pause();b.querySelector('.rst').onclick=()=>{si.value=s0;ei.value=e0;redraw();};
    redraw();}}
document.addEventListener('play',ev=>{document.querySelectorAll('audio,video').forEach(x=>x!==ev.target&&x.pause());},true);
function lines(){const L=['FIX wadi'];for(const a of A){const st=S[a.id];if(!st)continue;
  for(const k of ['snd','vid'])if(st[k])L.push(k+' '+a.id+' = '+st[k].s+'-'+st[k].e);
  for(const k of ['img','snd','vid'])if(st.bad?.[k])L.push(k+' '+a.id+' = BAD');
  if(st.note)L.push('note '+a.id+' = '+st.note.replace(/\\n/g,' / '));}return L;}
function count(){const n=lines().length-1;document.getElementById('count').textContent=n?n+' تصحيح':'مفيش تصحيحات لسه';
  for(const a of A){const st=S[a.id];document.getElementById('n-'+a.id).classList.toggle('ch',!!st&&(st.snd||st.vid||st.note||Object.values(st.bad||{}).some(Boolean)));}}
document.getElementById('copy').onclick=()=>{const t=document.getElementById('outT');t.value=lines().join('\\n');document.getElementById('out').style.display='flex';t.select();};
document.getElementById('sel').onclick=()=>{const t=document.getElementById('outT');t.select();navigator.clipboard?.writeText(t.value);document.execCommand('copy');};
document.getElementById('cls').onclick=()=>document.getElementById('out').style.display='none';
count();
</script></body></html>`;
fs.writeFileSync(path.join(root,'final.html'),html);
console.log('final.html',A.length,'animals ·',A.filter(a=>a.snd).length,'sounds ·',A.filter(a=>a.vid).length,'clips ·',A.filter(a=>a.warn).length,'warnings');
