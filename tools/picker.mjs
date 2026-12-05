// Writes picker.html from candidates.json: for each flagged animal, the current media next to replacements to choose from.
// Candidates play straight from Wikimedia, so the page needs the internet. usage: node tools/picker.mjs
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'..');
const cat=JSON.parse(fs.readFileSync(path.join(here,'catalog.json'),'utf8'));
const C=JSON.parse(fs.readFileSync(path.join(here,'candidates.json'),'utf8'));
const FS=fs.existsSync(path.join(here,'fscands.json'))?JSON.parse(fs.readFileSync(path.join(here,'fscands.json'),'utf8')):{};
const flags=JSON.parse(fs.readFileSync(path.join(here,'flags.json'),'utf8'));
const ex=f=>fs.existsSync(path.join(root,f));
const ONLY=process.env.ONLY?.split(',');
const A=cat.animals.map(a=>a.id).filter(id=>!ONLY||ONLY.includes(id)).map(id=>{const a=cat.animals.find(x=>x.id===id);C[id]??={};return {id,ar:a.ar,en:a.en,silent:!!a.silent,note:flags.notes[id]||'',
  want:{img:flags.img.includes(id),snd:flags.snd.includes(id),vid:flags.vid.includes(id)},
  cur:{img:ex(`media/img/${id}.jpg`)&&`media/img/${id}.jpg`,snd:ex(`media/snd/${id}.mp3`)&&`media/snd/${id}.mp3`,vid:ex(`media/vid/${id}.mp4`)&&`media/vid/${id}.mp4`},
  c:{img:(C[id].img||[]).map(x=>({f:x.file,t:x.thumb,p:x.page,l:x.lic,b:x.by,q:x.q,w:x.w,h:x.h})),
     snd:[...(FS[id]||[]).map(x=>({f:'freesound:'+x.fsid+' '+x.f,u:x.u,p:x.p,l:x.l,b:x.b,d:x.d,fs:1})),...(C[id].snd||[]).map(x=>({f:x.file,u:x.url,p:x.page,l:x.lic,b:x.by,d:x.dur}))],
     vid:(C[id].vid||[]).map(x=>({f:x.file,u:x.play,t:x.thumb,p:x.page,l:x.lic,b:x.by,d:x.dur,a:x.audio,np:x.noplay}))}};});
const html=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>اختيار البدائل</title><style>
:root{--bg:#f4efe6;--card:#fff;--ink:#2a1d14;--mute:#7a6a5a;--line:#e2d8c8;--sel:#0f6e6a;--acc:#e9c46a}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,"Segoe UI",Tahoma,sans-serif}
header{position:sticky;top:0;z-index:5;background:#2a1d14;color:#f6e7c8;padding:10px 16px;display:flex;flex-wrap:wrap;gap:10px;align-items:center}
header h1{font-size:18px;margin:0 0 0 auto}#count{font-size:13px;opacity:.85}
button{font:inherit;border:0;border-radius:8px;padding:8px 14px;cursor:pointer;background:var(--acc);color:#2a1d14;font-weight:700}
nav{max-width:1240px;margin:10px auto;padding:0 16px;display:flex;flex-wrap:wrap;gap:6px}
nav a{font-size:13px;background:#fff;border:1px solid var(--line);border-radius:20px;padding:2px 10px;color:var(--ink);text-decoration:none}nav a.done{background:#d7efe9;border-color:var(--sel)}
.help{max-width:1240px;margin:8px auto;padding:0 16px;color:var(--mute);font-size:14px}
section.an{max-width:1240px;margin:14px auto;padding:12px 16px;background:var(--card);border:1px solid var(--line);border-radius:12px}
section.an h2{margin:0 0 4px;font-size:20px;display:flex;align-items:center;gap:12px}section.an h2 .face{width:200px;aspect-ratio:4/3;object-fit:cover;border-radius:10px}section.an h2 small{color:var(--mute);font-size:14px;font-weight:400}
.note{color:#a04000;font-size:14px}
h3{font-size:15px;margin:14px 0 6px;display:flex;gap:8px;align-items:center}h3 .k{font-weight:400;color:var(--mute);font-size:13px}
.row{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px}
.row.s{grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}.row.v{grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}
.opt{border:3px solid transparent;border-radius:10px;background:#faf6ee;padding:4px;cursor:pointer;position:relative;display:flex;flex-direction:column;gap:3px}
.opt.cur{background:#eee;cursor:default}.opt.del{background:#fbeeee;justify-content:center}.opt.del.on{border-color:#c0392b;background:#f6d5d1}.opt.del .tick{background:#c0392b}
.pick{margin-top:auto;padding:6px;font-size:14px}.opt.on .pick{background:var(--sel);color:#fff}
.trash{font-size:40px;text-align:center;line-height:1.2}.opt.on{border-color:var(--sel);background:#e3f3ef}
.opt img,.opt video{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:6px;background:#222;display:block}
.opt audio{width:100%;height:32px}
.opt .m{font-size:11.5px;color:var(--mute);line-height:1.35;word-break:break-word}.opt .m a{color:var(--sel)}
.opt .tick{position:absolute;top:8px;inset-inline-start:8px;background:var(--sel);color:#fff;border-radius:50%;width:26px;height:26px;display:none;place-items:center;font-weight:700}
.opt.on .tick{display:grid}.badge{background:var(--acc);border-radius:4px;padding:0 4px;color:#2a1d14;font-size:11px}
.mute{background:#c0392b;color:#fff;border-radius:4px;padding:0 4px;font-size:11px}
.extra{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:6px;font-size:13px}
.extra input[type=text]{flex:1;min-width:220px;font:inherit;font-size:13px;padding:5px;border:1px solid var(--line);border-radius:6px}
.extra input[type=number]{width:70px;font:inherit;padding:4px;border:1px solid var(--line);border-radius:6px}
.none{color:var(--mute);font-size:13px}
#out{position:fixed;inset:auto 16px 16px 16px;max-width:760px;margin:auto;background:#fff;border:2px solid #2a1d14;border-radius:12px;padding:12px;display:none;z-index:9}
#out textarea{width:100%;min-height:220px;font:13px/1.4 monospace;direction:ltr}
</style></head><body>
<header><h1>اختار البدائل · وادي الحيوانات</h1><span id="count"></span><button id="copy">انسخ اختياراتي</button></header>
<p class="help">لكل حيوان علّمت عليه: الحالي (رمادي) وجنبه بدائل من Wikimedia Commons. اضغط على البديل اللي عاجبك عشان تختاره (تضغط تاني تلغيه). الفيديوهات والأصوات بتشتغل من النت مباشرة. في الفيديو تقدر تكتب الثانية اللي يبدأ منها المقطع (4 ثواني)، ولو سبتها فاضية هختار أعلى جزء صوت. لو الحالي مايصلحش خالص ومفيش بديل، اختار المربع الأحمر «احذف». لو مفيش بديل عاجبك، تقدر كمان تلصق رابط ملف من Commons أو تكتب ملاحظة. اختياراتك بتتحفظ في المتصفح. لما تخلص اضغط «انسخ اختياراتي» والصقها لي.</p>
<nav id="nav"></nav><main id="main"></main>
<div id="out"><p style="margin:0 0 6px"><b>اتنسخت.</b> الصقها في الشات. ولو النسخ ماشتغلش، انسخ النص ده بإيدك:</p><textarea id="outT" readonly></textarea><button id="close" style="margin-top:6px">قفل</button></div>
<script>
const A=${JSON.stringify(A)},SKIP=${JSON.stringify((process.env.SKIP||'').split(','))};
const KEY='wadi-picker-v1'+(${JSON.stringify(process.env.OUT||'')}||'');let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const meta=x=>\`<div class="m">\${x.fs?'<span class="badge">Freesound</span> ':''}\${x.q?'<span class="badge">صورة مميّزة</span> ':''}\${x.d!=null?x.d+' ث · ':''}\${x.w?x.w+'×'+x.h+' · ':''}\${E(x.l)} · \${E((x.b||'').slice(0,40))} · <a href="\${x.p}" target="_blank" rel="noopener">المصدر</a></div>\`;
const LBL={img:'الصورة',snd:'الصوت',vid:'الفيديو'};
function sec(a){const s=S[a.id]??={};let h=\`<section class="an" id="a-\${a.id}"><h2>\${a.cur.img?\`<img class="face" src="\${a.cur.img}" alt="">\`:''}\${E(a.ar)} <small>\${E(a.en)}</small></h2>\${a.note?\`<div class="note">ملاحظتك: \${E(a.note)}</div>\`:''}\`;
 for(const k of ['img','snd','vid']){const list=a.c[k]||[];if(SKIP.includes(k)||(k==='snd'&&a.silent))continue;if(!a.want[k]&&!a.cur[k]&&!list.length)continue;
  h+=\`<h3>\${LBL[k]} <span class="k">\${list.length?list.length+' بديل':''}</span></h3><div class="row \${k==='snd'?'s':k==='vid'?'v':''}">\`;
  if(a.cur[k])h+=\`<div class="opt cur">\${k==='img'?\`<img src="\${a.cur.img}">\`:k==='snd'?\`<audio controls preload="none" src="\${a.cur.snd}"></audio>\`:\`<video controls preload="none" poster="\${a.cur.img||''}" src="\${a.cur.vid}"></video>\`}<div class="m">الحالي</div></div>\`;
  if(a.cur[k])h+=\`<div class="opt del \${s[k]==='DELETE'?'on':''}" data-k="\${k}" data-f="DELETE"><span class="tick">✓</span><div class="trash">🗑</div><div class="m"><b>احذف \${LBL[k]} الحالي</b><br>لو مايصلحش خالص ومفيش بديل عاجبك. الحيوان هيفضل في اللعبة من غيره.</div></div>\`;
  list.forEach((x,i)=>{h+=\`<div class="opt \${s[k]===x.f?'on':''}" data-k="\${k}" data-f="\${E(x.f)}"><span class="tick">✓</span>\${k==='img'?\`<img loading="lazy" src="\${x.t}">\`:k==='snd'?\`<div class="m"><b>\${E(x.f.slice(0,70))}</b></div><audio controls preload="none" src="\${x.u}"></audio>\`:\`<video controls preload="none" poster="\${x.t||''}" src="\${x.u}"></video><div class="m"><b>\${E(x.f.slice(0,60))}</b> \${x.np?'<span class="mute">ممكن مايشتغلش هنا، افتحه من «المصدر»</span>':''}</div>\`}\${meta(x)}<button type="button" class="pick">\${s[k]===x.f?'✓ مختار':'اختار ده'}</button></div>\`;});
  if(!list.length)h+=a.want[k]?\`<div class="none">ملقتش بديل مناسب.</div>\`:\`<div class="none">ماعلّمتش عليه في المراجعة، فمادوّرتش على بدائل. لو عايز بدائل اكتب ملاحظة تحت.</div>\`;
  h+=\`</div><div class="extra">\${k==='vid'?\`<label>يبدأ من الثانية <input type="number" min="0" step="0.5" data-x="\${k}.start" value="\${E(s[k+'.start'])}"></label>\`:''}<input type="text" placeholder="رابط بديل من Commons أو ملاحظة (اختياري)" data-x="\${k}.note" value="\${E(s[k+'.note'])}"></div>\`;}
 return h+'</section>';}
const main=document.getElementById('main');main.innerHTML=A.map(sec).join('');
document.getElementById('nav').innerHTML=A.map(a=>\`<a href="#a-\${a.id}" data-id="\${a.id}">\${E(a.ar)}</a>\`).join('');
main.addEventListener('click',e=>{const o=e.target.closest('.opt[data-k]');if(!o||(!e.target.closest('.pick')&&e.target.closest('audio,video,a')))return;const id=o.closest('section').id.slice(2),k=o.dataset.k,s=S[id]??={};
 s[k]=s[k]===o.dataset.f?'':o.dataset.f;o.parentNode.querySelectorAll('.opt[data-k]').forEach(x=>{x.classList.toggle('on',x.dataset.f===s[k]);const b=x.querySelector('.pick');if(b)b.textContent=x.dataset.f===s[k]?'✓ مختار':'اختار ده';});save();count();});
main.addEventListener('input',e=>{const x=e.target.dataset.x;if(!x)return;const id=e.target.closest('section').id.slice(2);(S[id]??={})[x]=e.target.value;save();count();});
main.addEventListener('error',e=>{const v=e.target;if(v.tagName==='VIDEO'||v.tagName==='AUDIO'){const m=v.parentNode.querySelector('.m');if(m&&!m.dataset.err){m.dataset.err=1;m.insertAdjacentHTML('afterbegin','<span class="mute">مش بيشتغل هنا، افتحه من «المصدر»</span> ');}}},true);
main.addEventListener('play',e=>main.querySelectorAll('audio,video').forEach(m=>m!==e.target&&m.pause()),true);
const has=id=>{const s=S[id]||{};return ['img','snd','vid','img.note','snd.note','vid.note'].some(k=>(s[k]||'').trim())};
function count(){const n=A.filter(a=>has(a.id)).length;document.getElementById('count').textContent=n+' من '+A.length+' حيوان اخترت لهم';document.querySelectorAll('nav a').forEach(x=>x.classList.toggle('done',has(x.dataset.id)));}
count();
document.getElementById('copy').onclick=async()=>{const L=['PICKS wadi'];for(const a of A){const s=S[a.id]||{};for(const k of ['img','snd','vid']){
  const f=(s[k]||'').trim(),n=(s[k+'.note']||'').trim(),st=(s[k+'.start']||'').toString().trim();if(f||n)L.push(\`\${k} \${a.id} = \${f||'-'}\${k==='vid'&&st?' | start '+st:''}\${n?' | note '+n:''}\`);}}
 const t=L.length>1?L.join('\\n'):'مااخترتش حاجة';document.getElementById('outT').value=t;document.getElementById('out').style.display='block';try{await navigator.clipboard.writeText(t)}catch(e){document.getElementById('outT').select()}};
document.getElementById('close').onclick=()=>document.getElementById('out').style.display='none';
</script></body></html>`;
fs.writeFileSync(path.join(root,process.env.OUT||'picker.html'),html);
console.log('picker.html',A.length,'animals ·',A.reduce((n,a)=>n+a.c.img.length,0),'pictures ·',A.reduce((n,a)=>n+a.c.snd.length,0),'sounds ·',A.reduce((n,a)=>n+a.c.vid.length,0),'clips');
