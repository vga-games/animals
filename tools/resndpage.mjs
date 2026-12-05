// Writes resnd.html: replacements for a few wrong sounds, plus the sound of the clip already chosen for the animal.
// Copies "PICKS wadi" lines for applypicks.mjs (CLIP = take the sound from the clip). usage: node tools/resndpage.mjs <ffmpegDir>
import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'..');const FF=path.join(process.argv[2]||'','ffmpeg');
const cat=JSON.parse(fs.readFileSync(path.join(here,'catalog.json'),'utf8'));
const src=JSON.parse(fs.readFileSync(path.join(here,'sources.json'),'utf8'));
const R=JSON.parse(fs.readFileSync(path.join(here,'resnd.json'),'utf8'));
const JUNK=/^K is for|Attenborough|Irwin|\bRag\b|Turtle-ar|Enyinnunu|Damar|Yonga|Maloo|Tortoise-mbe/i;
const cd=path.join(root,'extras/clipsnd');fs.mkdirSync(cd,{recursive:true});
const A=Object.keys(R).map(id=>{const a=cat.animals.find(x=>x.id===id),r=src[id]||{};
  let clip='';const v=path.join(root,'media/vid',id+'.mp4');
  // a muted clip: take the sound from the copy kept with its sound
  const loud=path.join(root,'extras/old/vid',id+'--with-sound.mp4');
  if(fs.existsSync(v)){const o=path.join(cd,id+'.mp3');spawnSync(FF,['-v','error','-y','-i',fs.existsSync(loud)?loud:v,'-vn','-ac','1','-b:a','96k',o]);if(fs.existsSync(o)&&fs.statSync(o).size>2000)clip='extras/clipsnd/'+id+'.mp3';}
  return {id,ar:a.ar,en:a.en,cur:fs.existsSync(path.join(root,'media/snd',id+'.mp3'))?'media/snd/'+id+'.mp3':'',curF:r.snd?.file||'',
    clip,clipF:r.vid?.file||'',vid:fs.existsSync(v)?'media/vid/'+id+'.mp4':'',
    c:R[id].filter(x=>!JUNK.test(x.f.replace(/^freesound:\d+ /,''))&&!(r.snd&&x.f.endsWith(r.snd.file)))};});
const html=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>بدائل الأصوات المريبة</title><style>
:root{--bg:#f4efe6;--card:#fff;--ink:#2a1d14;--mute:#7a6a5a;--line:#e2d8c8;--sel:#0f6e6a;--acc:#e9c46a;--bad:#b3261e}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,"Segoe UI",Tahoma,sans-serif}
header{position:sticky;top:0;z-index:5;background:#2a1d14;color:#f6e7c8;padding:10px 16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
header h1{font-size:18px;margin:0 0 0 auto}#count{font-size:13px;opacity:.85}
button{font:inherit;border:0;border-radius:8px;padding:6px 12px;cursor:pointer;background:var(--acc);color:#2a1d14;font-weight:700}
.help{max-width:1240px;margin:10px auto;padding:0 16px;color:var(--mute);font-size:14px}.help b{color:var(--ink)}
nav{max-width:1240px;margin:6px auto;padding:0 16px;display:flex;gap:6px;flex-wrap:wrap}nav a{font-size:13px;background:#fff;border:1px solid var(--line);border-radius:20px;padding:2px 10px;color:var(--ink);text-decoration:none}nav a.done{background:#d7efe9;border-color:var(--sel)}
section{max-width:1240px;margin:14px auto;padding:12px 16px;background:var(--card);border:1px solid var(--line);border-radius:12px}
h2{margin:0 0 8px;font-size:20px}h2 small{color:var(--mute);font-size:14px;font-weight:400}
.row{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:8px}
.c{border:2px solid var(--line);border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:4px;font-size:13px}
.c.cur{background:#f3f0ea;border-style:dashed}.c.clip{background:#eef7f5}.c.on{border-color:var(--sel);box-shadow:0 0 0 2px var(--sel) inset;background:#e7f4f1}
.c b{font-size:14px;word-break:break-word}.c audio{width:100%;height:34px}.c video{width:100%;border-radius:6px}.m{color:var(--mute);word-break:break-word}.m a{color:var(--sel)}
.c button.pick{align-self:flex-start;font-size:13px;padding:3px 12px;background:#efe6d6}.c.on button.pick{background:var(--sel);color:#fff}
.tag{display:inline-block;font-size:11px;border-radius:6px;padding:0 6px;background:#fde7c2;margin-inline-end:4px}
textarea{width:100%;font:inherit;font-size:14px;border:1px solid var(--line);border-radius:8px;padding:6px;margin-top:8px}
#out{position:fixed;inset:12% 12%;background:#fff;border:2px solid #2a1d14;border-radius:12px;padding:14px;display:none;z-index:9;flex-direction:column;gap:8px}
#out textarea{flex:1;font-family:Consolas,monospace;direction:ltr;text-align:left}
</style></head><body>
<header><h1>بدائل الأصوات المريبة</h1><span id="count"></span><button id="copy">انسخ اختياراتي</button></header>
<div class="help">لكل حيوان: <b>الصوت الحالي</b> (المريب) بخلفية رمادي، وبعده <b>صوت الفيديو اللي اخترته</b> بخلفية خضرا لو فيه صوت، وبعدين البدائل الجديدة.
اسمع ودوس «اختار ده». لو ولا حاجة نافعة سيب الحيوان من غير اختيار واكتب ملاحظة. في الآخر «انسخ اختياراتي» وابعتلي النص.
ملحوظة: تسجيلات حقيقية لأصوات الكنغر والنعامة والسلحفاة قليلة جدًا لأن الحيوانات دي نادرًا ما بتصدر صوت.</div>
<nav>${A.map(a=>`<a href="#${a.id}" id="n-${a.id}">${a.ar}</a>`).join('')}</nav><main id="main"></main>
<div id="out"><b>انسخ النص ده وابعتهولي:</b><textarea id="outT" readonly></textarea><div><button id="sel">انسخ</button> <button id="cls">اقفل</button></div></div>
<script>
const A=${JSON.stringify(A)};const K='wadi-resnd-v1';const S=JSON.parse(localStorage.getItem(K)||'{}');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const card=(id,v,cls,title,body,meta)=>\`<div class="c \${cls}" data-id="\${id}" data-v="\${esc(v)}">\${title}\${body}\${meta}\${v?'<button class="pick">اختار ده</button>':''}</div>\`;
document.getElementById('main').innerHTML=A.map(a=>\`<section id="\${a.id}"><h2>\${a.ar} <small>\${a.en}</small></h2><div class="row">
 \${card(a.id,'','cur','<b>الصوت الحالي (المريب)</b>',a.cur?\`<audio controls preload="none" src="\${a.cur}"></audio>\`:'<i>مفيش</i>',\`<div class="m">\${esc(a.curF)}</div>\`)}
 \${a.clip?card(a.id,'CLIP','clip','<b>🎬 صوت الفيديو اللي اخترته</b>',\`<audio controls preload="none" src="\${a.clip}"></audio>\`,\`<div class="m">\${esc(a.clipF)}</div>\`):''}
 \${a.c.map(x=>card(a.id,x.f,'',\`<b>\${x.fs?'<span class="tag">Freesound</span>':'<span class="tag">ويكيميديا</span>'}\${esc(x.f.replace(/^freesound:\\d+ /,''))}</b>\`,
   \`<audio controls preload="none" src="\${esc(x.u)}"></audio>\`,\`<div class="m">\${x.d?x.d+' ث · ':''}\${esc(x.l)} · \${esc(x.b)} · <a href="\${esc(x.p)}" target="_blank">المصدر</a>\${x.why?'<br>'+esc(x.why):''}</div>\`)).join('')}
 </div><textarea data-note="\${a.id}" placeholder="ملاحظة (اختياري)">\${esc(S[a.id+'.note']||'')}</textarea></section>\`).join('');
const paint=()=>{for(const c of document.querySelectorAll('.c[data-v]'))c.classList.toggle('on',!!c.dataset.v&&S[c.dataset.id]===c.dataset.v);
  let n=0;for(const a of A){const d=!!S[a.id];n+=d;document.getElementById('n-'+a.id).classList.toggle('done',d);}
  document.getElementById('count').textContent=n+' من '+A.length;localStorage.setItem(K,JSON.stringify(S));};
document.addEventListener('click',ev=>{const b=ev.target.closest('button.pick');if(!b)return;const c=b.closest('.c');
  S[c.dataset.id]=S[c.dataset.id]===c.dataset.v?undefined:c.dataset.v;if(!S[c.dataset.id])delete S[c.dataset.id];paint();});
document.addEventListener('input',ev=>{const t=ev.target;if(t.dataset.note){S[t.dataset.note+'.note']=t.value;localStorage.setItem(K,JSON.stringify(S));}});
document.addEventListener('play',ev=>{document.querySelectorAll('audio,video').forEach(x=>x!==ev.target&&x.pause());},true);
document.getElementById('copy').onclick=()=>{const L=['PICKS wadi'];for(const a of A){const v=S[a.id],n=(S[a.id+'.note']||'').trim();
  if(v)L.push('snd '+a.id+' = '+v+(n?' | note '+n.replace(/\\n/g,' / '):''));else if(n)L.push('snd '+a.id+' = - | note '+n.replace(/\\n/g,' / '));}
  const t=document.getElementById('outT');t.value=L.join('\\n');document.getElementById('out').style.display='flex';t.select();};
document.getElementById('sel').onclick=()=>{const t=document.getElementById('outT');t.select();navigator.clipboard?.writeText(t.value);document.execCommand('copy');};
document.getElementById('cls').onclick=()=>document.getElementById('out').style.display='none';
paint();
</script></body></html>`;
fs.writeFileSync(path.join(root,'resnd.html'),html);
console.log(A.map(a=>a.id+':'+a.c.length+(a.clip?'+clip':'')).join(' '));
