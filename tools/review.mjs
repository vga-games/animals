// Writes review.html: every animal with its picture, sound and clip, so a person can flag what to replace.
// usage: node tools/review.mjs   then open review.html in a browser (not published)
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'..');
const cat=JSON.parse(fs.readFileSync(path.join(here,'catalog.json'),'utf8'));
const src=JSON.parse(fs.readFileSync(path.join(here,'sources.json'),'utf8'));
const ex=f=>fs.existsSync(path.join(root,f));const t=f=>ex(f)?fs.statSync(path.join(root,f)).mtimeMs|0:0;
const items=cat.animals.map((a,i)=>({n:i+1,id:a.id,ar:a.ar,en:a.en,hab:cat.habitats[a.hab]?.ar||a.hab,
  img:ex(`media/img/${a.id}.jpg`)?`media/img/${a.id}.jpg?${t(`media/img/${a.id}.jpg`)}`:'',
  snd:ex(`media/snd/${a.id}.mp3`)?`media/snd/${a.id}.mp3?${t(`media/snd/${a.id}.mp3`)}`:'',
  vid:ex(`media/vid/${a.id}.mp4`)?`media/vid/${a.id}.mp4?${t(`media/vid/${a.id}.mp4`)}`:'',
  sndFromVid:!src[a.id]?.snd&&ex(`media/vid/${a.id}.mp4`),
  page:{img:src[a.id]?.img?.page,vid:src[a.id]?.vid?.page,snd:src[a.id]?.snd?.page}}));
const html=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>مراجعة الصور والفيديوهات</title><style>
:root{--bg:#f4efe6;--card:#fff;--ink:#2a1d14;--mute:#7a6a5a;--line:#e2d8c8;--bad:#c0392b;--ok:#1e8449;--acc:#0f6e6a}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,"Segoe UI",Tahoma,sans-serif}
header{position:sticky;top:0;z-index:5;background:#2a1d14;color:#f6e7c8;padding:10px 16px;display:flex;flex-wrap:wrap;gap:10px;align-items:center}
header h1{font-size:18px;margin:0 0 0 auto}header .c{font-size:13px;opacity:.85}
button{font:inherit;border:0;border-radius:8px;padding:8px 14px;cursor:pointer;background:#e9c46a;color:#2a1d14;font-weight:700}
button.sec{background:#5a4636;color:#f6e7c8}
select{font:inherit;border-radius:8px;padding:6px}
.help{max-width:1200px;margin:12px auto;padding:0 16px;color:var(--mute);font-size:14px}
.grid{max-width:1200px;margin:0 auto;padding:0 16px 80px;display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:14px}
.card{background:var(--card);border:2px solid var(--line);border-radius:12px;overflow:hidden;display:flex;flex-direction:column}
.card.flag{border-color:var(--bad)}.card.okd{border-color:var(--ok)}
.m{display:grid;grid-template-columns:1fr 1fr;gap:2px;background:#000}
.m img,.m video{width:100%;aspect-ratio:4/3;object-fit:cover;display:block;background:#222}
.m .none{aspect-ratio:4/3;display:grid;place-items:center;color:#aaa;font-size:13px;background:#333;text-align:center;padding:6px}
.b{padding:10px 12px;display:flex;flex-direction:column;gap:6px}
.t{display:flex;align-items:baseline;gap:8px}.t b{font-size:17px}.t span{color:var(--mute);font-size:13px}.t .n{margin-inline-start:auto;font-size:12px}
audio{width:100%;height:34px}
.chk{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:14px}.chk label{display:flex;gap:4px;align-items:center;cursor:pointer}
.chk label.good{color:var(--ok);font-weight:700}
textarea{font:inherit;font-size:14px;width:100%;min-height:38px;border:1px solid var(--line);border-radius:8px;padding:6px;resize:vertical}
.src{font-size:12px}.src a{color:var(--acc);margin-inline-end:8px}
.tag{font-size:12px;color:var(--mute)}
#out{position:fixed;inset:auto 16px 16px 16px;max-width:700px;margin:auto;background:#fff;border:2px solid #2a1d14;border-radius:12px;padding:12px;display:none;z-index:9}
#out textarea{min-height:200px;direction:rtl}
</style></head><body>
<header><h1>مراجعة صور وأصوات وفيديوهات «وادي الحيوانات»</h1>
<span class="c" id="count"></span>
<select id="filter"><option value="all">الكل</option><option value="flag">اللي عليها ملاحظات</option><option value="todo">لسه ماتراجعتش</option><option value="novid">من غير فيديو</option></select>
<button id="copy">انسخ الملاحظات</button><button class="sec" id="clear">امسح كل الملاحظات</button></header>
<p class="help">علّم على أي صورة أو فيديو أو صوت مش عاجبك، واكتب ملاحظة لو حابب (مثلاً: «عايز صورة الأسد وهو بيزأر»). أو اضغط «تمام» لو الحيوان كله كويس. ملاحظاتك بتتحفظ في المتصفح ده. لما تخلص اضغط «انسخ الملاحظات» والصقها لي في الشات. المربع الشمال هو الفيديو (اضغط عليه يشتغل)، واليمين هو الصورة.</p>
<main class="grid" id="grid"></main>
<div id="out"><p style="margin:0 0 6px"><b>الملاحظات اتنسخت.</b> الصقها في الشات. ولو النسخ ماشتغلش، انسخ النص ده بإيدك:</p><textarea id="outT" readonly></textarea><button id="close" style="margin-top:6px">قفل</button></div>
<script>
const A=${JSON.stringify(items)};
const KEY='wadi-review-v1';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const F=[['img','الصورة محتاجة تتغير'],['vid','الفيديو محتاج يتغير'],['addvid','عايز فيديو للحيوان ده'],['snd','الصوت مش مظبوط'],['ok','تمام']];
const g=document.getElementById('grid');
function card(a){const s=S[a.id]||{};const d=document.createElement('article');d.className='card';d.dataset.id=a.id;
 d.innerHTML=\`<div class="m">\${a.img?\`<img loading="lazy" src="\${a.img}" alt="\${a.ar}">\`:'<div class="none">مفيش صورة</div>'}\${a.vid?\`<video preload="none" controls playsinline poster="\${a.img}" src="\${a.vid}"></video>\`:'<div class="none">مفيش فيديو</div>'}</div>
 <div class="b"><div class="t"><b>\${a.ar}</b><span>\${a.en} · \${a.hab}</span><span class="n">#\${a.n}</span></div>
 \${a.snd?\`<audio preload="none" controls src="\${a.snd}"></audio>\${a.sndFromVid?'<span class="tag">الصوت ده متاخد من الفيديو</span>':''}\`:'<span class="tag">مفيش صوت للحيوان ده</span>'}
 <div class="chk">\${F.filter(([k])=>!(k==='vid'&&!a.vid)&&!(k==='addvid'&&a.vid)&&!(k==='snd'&&!a.snd)).map(([k,l])=>\`<label class="\${k==='ok'?'good':''}"><input type="checkbox" data-k="\${k}" \${s[k]?'checked':''}>\${l}</label>\`).join('')}</div>
 <textarea placeholder="ملاحظة (اختياري)">\${s.note||''}</textarea>
 <div class="src">المصدر: \${a.page.img?\`<a href="\${a.page.img}" target="_blank" rel="noopener">الصورة</a>\`:''}\${a.page.snd?\`<a href="\${a.page.snd}" target="_blank" rel="noopener">الصوت</a>\`:''}\${a.page.vid?\`<a href="\${a.page.vid}" target="_blank" rel="noopener">الفيديو</a>\`:''}</div></div>\`;
 d.querySelectorAll('input').forEach(i=>i.onchange=()=>{const o=S[a.id]??={};o[i.dataset.k]=i.checked;if(i.dataset.k==='ok'&&i.checked)F.forEach(([k])=>{if(k!=='ok'){o[k]=false;const x=d.querySelector('[data-k='+k+']');if(x)x.checked=false}});else if(i.checked){o.ok=false;const x=d.querySelector('[data-k=ok]');if(x)x.checked=false}save();paint(d,a)});
 d.querySelector('textarea').oninput=e=>{(S[a.id]??={}).note=e.target.value;save();paint(d,a)};
 d.querySelectorAll('video,audio').forEach(m=>m.onplay=()=>document.querySelectorAll('video,audio').forEach(o=>o!==m&&o.pause()));
 paint(d,a);return d}
const flagged=s=>s&&(s.img||s.vid||s.addvid||s.snd||(s.note||'').trim());
function paint(d,a){const s=S[a.id];d.classList.toggle('flag',!!flagged(s));d.classList.toggle('okd',!!(s&&s.ok&&!flagged(s)));count()}
function count(){const f=A.filter(a=>flagged(S[a.id])).length,o=A.filter(a=>S[a.id]?.ok&&!flagged(S[a.id])).length;document.getElementById('count').textContent=\`\${A.length} حيوان · \${o} تمام · \${f} عليها ملاحظات · \${A.length-o-f} لسه\`}
A.forEach(a=>g.appendChild(card(a)));
document.getElementById('filter').onchange=e=>{const v=e.target.value;g.querySelectorAll('.card').forEach(d=>{const a=A.find(x=>x.id===d.dataset.id),s=S[a.id];
 d.style.display=v==='all'||(v==='flag'&&flagged(s))||(v==='todo'&&!flagged(s)&&!s?.ok)||(v==='novid'&&!a.vid)?'':'none'})};
document.getElementById('copy').onclick=async()=>{const L=['ملاحظات مراجعة وادي الحيوانات:'];
 for(const a of A){const s=S[a.id];if(!flagged(s))continue;const w=F.filter(([k])=>k!=='ok'&&s[k]).map(([,l])=>l);L.push(\`- \${a.ar} (\${a.id}): \${w.join('، ')}\${(s.note||'').trim()?(w.length?' — ':'')+s.note.trim():''}\`)}
 const ok=A.filter(a=>S[a.id]?.ok&&!flagged(S[a.id])).length;L.push(\`(\${ok} حيوان تمام، \${A.length-ok-(L.length-1)} ماتراجعوش)\`);
 const txt=L.length>2?L.join('\\n'):'مفيش ملاحظات، كله تمام.';document.getElementById('outT').value=txt;document.getElementById('out').style.display='block';
 try{await navigator.clipboard.writeText(txt)}catch(e){document.getElementById('outT').select()}};
document.getElementById('close').onclick=()=>document.getElementById('out').style.display='none';
document.getElementById('clear').onclick=()=>{if(confirm('تمسح كل الملاحظات؟')){S={};save();location.reload()}};
</script></body></html>`;
fs.writeFileSync(path.join(root,'review.html'),html);console.log('review.html',items.length,'animals,',items.filter(a=>a.vid).length,'clips');
