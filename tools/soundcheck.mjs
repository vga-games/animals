// Writes soundcheck.html: one last look at every animal's sound, its clip as the game plays it (with or without
// its own sound), and the animals marked as making no sound. Copies "CHECK wadi" text with what to change.
// usage: node tools/soundcheck.mjs
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'..');
const cat=JSON.parse(fs.readFileSync(path.join(here,'catalog.json'),'utf8'));
const src=JSON.parse(fs.readFileSync(path.join(here,'sources.json'),'utf8'));
const has=f=>fs.existsSync(path.join(root,f));
// full copies of the owner's photos and the crop the game uses now, from the scratch tool srcprev.py
const CROP=has('extras/src-img/_crop.json')?JSON.parse(fs.readFileSync(path.join(root,'extras/src-img/_crop.json'),'utf8')):{};
const A=cat.animals.map(a=>{const s=src[a.id]||{},loud=`extras/old/vid/${a.id}--with-sound.mp4`;
  return {id:a.id,ar:a.ar,en:a.en,silent:!!a.silent,img:`media/img/${a.id}.jpg`,
    snd:!a.silent&&has(`media/snd/${a.id}.mp3`)?`media/snd/${a.id}.mp3`:'',fromClip:!s.snd,
    crop:CROP[a.id]||null,vid:has(`media/vid/${a.id}.mp4`)?`media/vid/${a.id}.mp4`:'',mute:!!s.vid?.mute,loud:s.vid?.mute&&has(loud)?loud:''};});
const html=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>مراجعة الأصوات - حيوانات فرحة</title><style>
:root{--bg:#f4efe6;--card:#fff;--ink:#2a1d14;--mute:#7a6a5a;--line:#e2d8c8;--sel:#0f6e6a;--acc:#e9c46a;--bad:#b3261e}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,"Segoe UI",Tahoma,sans-serif}
header{position:sticky;top:0;z-index:5;background:#2a1d14;color:#f6e7c8;padding:10px 16px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
header h1{font-size:18px;margin:0 0 0 auto}#count{font-size:13px;opacity:.85}
button{font:inherit;border:0;border-radius:8px;padding:6px 12px;cursor:pointer;background:var(--acc);color:#2a1d14;font-weight:700}
button.f{background:#5a4636;color:#f6e7c8}button.f.on{background:var(--acc);color:#2a1d14}
.help{max-width:1240px;margin:10px auto;padding:0 16px;color:var(--mute);font-size:14px}.help b{color:var(--ink)}
main{max-width:1240px;margin:0 auto;padding:0 16px 40px;display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}
.c{background:var(--card);border:2px solid var(--line);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:6px}
.c.done{border-color:var(--sel)}.c.chg{border-color:var(--bad)}
.top{display:flex;gap:10px;align-items:center}.top img{width:110px;aspect-ratio:4/3;object-fit:cover;border-radius:8px}
.c h2{margin:0;font-size:18px}.c h2 small{display:block;color:var(--mute);font-weight:400;font-size:13px}
.c video{width:100%;border-radius:8px;background:#000}.c audio{width:100%;height:34px}
h3{margin:4px 0 0;font-size:14px}.tag{font-size:12px;background:#fde7c2;border-radius:6px;padding:0 6px;margin-inline-start:6px;font-weight:400}
.sil{background:#eef3f2;border-radius:8px;padding:8px;font-weight:600;color:var(--sel)}
.opt{display:flex;gap:5px}.opt label{flex:1;text-align:center;border:1px solid var(--line);border-radius:8px;padding:5px 2px;cursor:pointer;font-weight:600;font-size:14px}
.opt input{display:none}.opt label:has(input:checked){background:var(--sel);color:#fff;border-color:var(--sel)}
.opt label.x:has(input:checked){background:var(--bad);border-color:var(--bad)}
.c input[type=text]{font:inherit;border:1px solid var(--line);border-radius:8px;padding:5px 8px}
h3 .z{font-weight:400}.ed{display:none;flex-direction:column;gap:6px;background:#f8f4ec;border-radius:8px;padding:6px}.ed.on{display:flex}
.full{position:relative;overflow:hidden;border-radius:6px;touch-action:none;user-select:none}.full img{width:100%;display:block;pointer-events:none}
.fr{position:absolute;border:3px solid #ffd54a;box-shadow:0 0 0 2000px rgba(0,0,0,.5);cursor:move;border-radius:3px}
.pv{width:100%;aspect-ratio:4/3;border-radius:8px;background-repeat:no-repeat;border:2px solid var(--sel)}
.zr{display:flex;gap:8px;align-items:center;font-size:13px}.zr input{flex:1}
.c>img.game{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px}
#out{position:fixed;inset:12% 12%;background:#fff;border:2px solid #2a1d14;border-radius:12px;padding:14px;display:none;z-index:9;flex-direction:column;gap:8px}
#out textarea{flex:1;font-family:Consolas,monospace;direction:ltr;text-align:left}
</style></head><body>
<header><h1>مراجعة الأصوات · حيوانات فرحة</h1><span id="count"></span>
<button class="f on" data-f="all">الكل</button><button class="f" data-f="todo">لسه ما اتراجعش</button><button class="f" data-f="sil">الصامتين</button><button class="f" data-f="chg">اللي هيتغير</button>
<button id="copy">انسخ مراجعتي</button></header>
<div class="help">لكل حيوان: اسمع <b>الصوت</b> اللي في لعبة الأصوات، واتفرج على <b>الفيديو</b> زي ما هيظهر في اللعبة، واختار. الحيوانات المكتوب عليها «صامت» مالهاش صوت ومش داخلة لعبة الأصوات، قول لو موافق.
لو <b>الصورة</b> مقصوصة غلط دوس «اضبطها»، واسحب المربع الأصفر على الصورة الكاملة لحد ما المعاينة تعجبك، وكبّر أو صغّر بالشريط. لو الفيديو مكتوم في اللعبة، هتلاقي تحته نسخته بالصوت عشان تحكم. اختياراتك بتتحفظ في المتصفح ده لوحدها. لما تخلص دوس «انسخ مراجعتي» والصق النص في المحادثة.</div>
<main id="m"></main>
<div id="out"><b>انسخ النص ده والصقه في المحادثة</b><textarea id="ta" readonly></textarea><button id="close">قفل</button></div>
<script>
const A=${JSON.stringify(A)};const R4=4/3;
const K='wadi-soundcheck',S=JSON.parse(localStorage.getItem(K)||'{}');const save=()=>localStorage.setItem(K,JSON.stringify(S));
let F='all';
const opts=(id,k,list)=>'<div class="opt">'+list.map(([v,t,x])=>'<label'+(x?' class="x"':'')+'><input type="radio" name="'+k+'-'+id+'" data-id="'+id+'" data-k="'+k+'" value="'+v+'"'+(S[id]?.[k]===v?' checked':'')+'>'+t+'</label>').join('')+'</div>';
function card(a){
  let h='<div class="top"><img src="'+a.img+'" loading="lazy" alt=""><h2>'+a.ar+'<small>'+a.en+'</small></h2></div>';
  if(a.crop){h+='<h3>الصورة في اللعبة</h3><img class="game" src="'+a.img+'" loading="lazy" alt="">'+opts(a.id,'img',[['ok','تمام'],['crop','اضبطها',1]]);
    h+='<div class="ed" id="ed-'+a.id+'"><div class="full" data-id="'+a.id+'"><img src="extras/src-img/'+a.id+'.jpg" loading="lazy" alt=""><div class="fr"></div></div>'
      +'<div class="zr">تكبير<input type="range" min="1" max="2.5" step="0.05" data-z="'+a.id+'"><button type="button" data-reset="'+a.id+'">رجّعها زي ما كانت</button></div>'
      +'<h3>كده هتبقى في اللعبة</h3><div class="pv" style="background-image:url(extras/src-img/'+a.id+'.jpg)"></div></div>';}
  if(a.silent)h+='<h3>الصوت</h3><div class="sil">صامت: مالوش صوت في اللعبة</div>'+opts(a.id,'snd',[['ok','صح، صامت'],['unsilent','لأ، له صوت',1]]);
  else if(a.snd)h+='<h3>الصوت'+(a.fromClip?'<span class="tag">متاخد من الفيديو</span>':'')+'</h3><audio controls preload="none" src="'+a.snd+'"></audio>'+opts(a.id,'snd',[['ok','تمام'],['change','غيّره',1],['silent','خليه صامت',1]]);
  else h+='<h3>الصوت</h3><div class="sil">صوته مش موجود</div>'+opts(a.id,'snd',[['silent','خليه صامت'],['change','دوّر له على صوت',1]]);
  if(a.vid){h+='<h3>الفيديو'+(a.mute?'<span class="tag">مكتوم في اللعبة</span>':'')+'</h3><video controls preload="none" playsinline src="'+a.vid+'" poster="'+a.img+'"></video>';
    if(a.loud)h+='<h3>نفس الفيديو بصوته</h3><video controls preload="none" playsinline src="'+a.loud+'" poster="'+a.img+'"></video>';
    h+=a.mute?opts(a.id,'vid',[['ok','يفضل مكتوم'],['unmute','رجّع صوته',1],['change','غيّر الفيديو',1]])
             :opts(a.id,'vid',[['ok','تمام'],['mute','اكتم صوته',1],['change','غيّر الفيديو',1]]);}
  h+='<input type="text" data-id="'+a.id+'" placeholder="ملاحظة (اختياري)" value="'+(S[a.id]?.note||'').replace(/"/g,'&quot;')+'">';
  return h;}
const cropOf=a=>S[a.id]?.crop||{x:a.crop.x,y:a.crop.y,z:1};
function frame(a){const d=document.getElementById('a-'+a.id);if(!d||!a.crop)return;const ed=d.querySelector('.ed');ed.classList.toggle('on',S[a.id]?.img==='crop');
  const {w,h}=a.crop,c=cropOf(a);let fw=w/h>R4?h*R4:w,fh=fw/R4;fw/=c.z;fh/=c.z;
  const fr=ed.querySelector('.fr');fr.style.left=((w-fw)*c.x/w*100)+'%';fr.style.top=((h-fh)*c.y/h*100)+'%';fr.style.width=(fw/w*100)+'%';fr.style.height=(fh/h*100)+'%';
  const pv=ed.querySelector('.pv');pv.style.backgroundSize=(w/fw*100)+'% auto';pv.style.backgroundPosition=(c.x*100)+'% '+(c.y*100)+'%';
  ed.querySelector('[data-z]').value=c.z;}
function setCrop(a,c){S[a.id]=S[a.id]||{};S[a.id].crop={x:Math.min(1,Math.max(0,c.x)),y:Math.min(1,Math.max(0,c.y)),z:Math.min(2.5,Math.max(1,c.z))};save();frame(a);mark(a);count();}
document.addEventListener('pointerdown',e=>{const box=e.target.closest('.full');if(!box)return;e.preventDefault();const a=A.find(x=>x.id===box.dataset.id);
  const {w,h}=a.crop,r=box.getBoundingClientRect(),sc=r.width/w,c0=cropOf(a);let fw=(w/h>R4?h*R4:w)/c0.z,fh=fw/R4;
  // a click outside the frame moves its centre there; then drag
  let c={...c0};if(!e.target.classList.contains('fr')){const px=(e.clientX-r.left)/sc,py=(e.clientY-r.top)/sc;c.x=w>fw?(px-fw/2)/(w-fw):.5;c.y=h>fh?(py-fh/2)/(h-fh):.5;setCrop(a,c);c=cropOf(a);}
  const sx=e.clientX,sy=e.clientY;box.setPointerCapture(e.pointerId);
  box.onpointermove=m=>{setCrop(a,{x:w>fw?c.x+(m.clientX-sx)/sc/(w-fw):.5,y:h>fh?c.y+(m.clientY-sy)/sc/(h-fh):.5,z:c.z});};
  box.onpointerup=()=>{box.onpointermove=null;count();};});
document.addEventListener('input',e=>{const id=e.target.dataset.z;if(!id)return;const a=A.find(x=>x.id===id);setCrop(a,{...cropOf(a),z:+e.target.value});});
document.addEventListener('click',e=>{const id=e.target.dataset.reset;if(!id)return;const a=A.find(x=>x.id===id);delete S[id].crop;save();frame(a);});
const isDone=a=>S[a.id]?.snd&&(!a.vid||S[a.id]?.vid);
const isChg=a=>{const s=S[a.id]||{};return (s.img==='crop'&&!!s.crop)||(s.snd&&s.snd!=='ok')||(s.vid&&s.vid!=='ok')||!!s.note;};
function paint(){const m=document.getElementById('m');m.innerHTML='';
  for(const a of A){if(F==='todo'&&isDone(a))continue;if(F==='sil'&&!a.silent&&a.snd)continue;if(F==='chg'&&!isChg(a))continue;
    const d=document.createElement('div');d.className='c';d.id='a-'+a.id;d.innerHTML=card(a);m.appendChild(d);mark(a);frame(a);}
  count();}
function mark(a){const d=document.getElementById('a-'+a.id);if(!d)return;d.classList.toggle('done',!!isDone(a)&&!isChg(a));d.classList.toggle('chg',isChg(a));}
function count(){const n=A.filter(isDone).length,c=A.filter(isChg).length;document.getElementById('count').textContent='راجعت '+n+' من '+A.length+' · هيتغير '+c;}
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset.id)return;const id=t.dataset.id;S[id]=S[id]||{};
  if(t.dataset.z)return;if(t.type==='radio')S[id][t.dataset.k]=t.value;else S[id].note=t.value.trim();save();frame(A.find(a=>a.id===id));mark(A.find(a=>a.id===id));count();});
document.addEventListener('play',e=>{for(const x of document.querySelectorAll('audio,video'))if(x!==e.target)x.pause();},true);
for(const b of document.querySelectorAll('button.f'))b.onclick=()=>{F=b.dataset.f;for(const x of document.querySelectorAll('button.f'))x.classList.toggle('on',x===b);paint();scrollTo(0,0);};
document.getElementById('copy').onclick=()=>{const L=['CHECK wadi','reviewed '+A.filter(isDone).length+'/'+A.length];
  for(const a of A){const s=S[a.id]||{};if(s.img==='crop'&&s.crop)L.push('img '+a.id+' = x '+s.crop.x.toFixed(3)+' y '+s.crop.y.toFixed(3)+' z '+s.crop.z.toFixed(2));if(s.snd&&s.snd!=='ok')L.push('snd '+a.id+' = '+s.snd);if(s.vid&&s.vid!=='ok')L.push('vid '+a.id+' = '+s.vid);if(s.note)L.push('note '+a.id+' = '+s.note);}
  const t=L.join('\\n');const ta=document.getElementById('ta');ta.value=t;document.getElementById('out').style.display='flex';ta.select();navigator.clipboard?.writeText(t).catch(()=>{});};
document.getElementById('close').onclick=()=>document.getElementById('out').style.display='none';
paint();
</script></body></html>`;
fs.writeFileSync(path.join(root,process.env.OUT||'soundcheck.html'),html);
console.log(`soundcheck.html · ${A.length} animals · ${A.filter(a=>a.silent).length} silent · ${A.filter(a=>!a.silent&&!a.snd).length} no sound · ${A.filter(a=>a.mute).length} muted clips · ${A.filter(a=>a.loud).length} with loud copy`);
