// Writes extras/voice-review.html: every numbered line with its text, the cleaned recording the game uses,
// and the original file next to it, so each one can be heard and marked "redo".
// usage: node tools/voicereview.mjs <recordings folder> [voice=girl] [only]   (only = just the lines that have a file in that folder, or a range like 34-133)
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'..');
const [dir,voice='girl',only]=process.argv.slice(2);if(!dir)throw Error('usage: voicereview.mjs <folder> [voice]');
const map=JSON.parse(fs.readFileSync(path.join(here,'voice-map.json'),'utf8'));
const T=JSON.parse(fs.readFileSync(path.join(here,'voice-tashkeel.json'),'utf8'));
const facts=JSON.parse(fs.readFileSync(path.join(here,'facts.json'),'utf8'));
const files=fs.readdirSync(dir),orig=n=>files.find(f=>new RegExp(`^0*${n}\\.[a-z0-9]+$`,'i').test(f));
const url=p=>encodeURI('file:///'+p.split(path.sep).join('/'));
const text=k=>k.startsWith('animal.')?T.animal[k.slice(7)]:k.startsWith('fact.')?facts[k.slice(5)].ar:T.say[k];
const rows=map.map(({n,key})=>{const done=path.join(root,'voices',voice,'ar',key+'.mp3'),o=orig(n);
  return {n,key,t:text(key),done:fs.existsSync(done)?url(done):'',orig:o?url(path.join(dir,o)):'',img:key.includes('.')?url(path.join(root,'media/img',key.split('.')[1]+'.jpg')):''};}).filter(r=>{const m=/^(\d+)-(\d+)$/.exec(only||'');return m?r.n>=+m[1]&&r.n<=+m[2]:only?r.orig:r.done||r.orig;});
const html=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>مراجعة التسجيلات</title><style>
body{margin:0;background:#f4efe6;color:#2a1d14;font:18px/1.6 "Segoe UI",Tahoma,sans-serif}
header{position:sticky;top:0;z-index:5;background:#2a1d14;color:#f6e7c8;padding:10px 16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
header h1{font-size:19px;margin:0 0 0 auto}button{font:inherit;border:0;border-radius:8px;padding:6px 12px;cursor:pointer;background:#e9c46a;color:#2a1d14;font-weight:700}
main{max-width:1000px;margin:auto;padding:10px 16px 60px}.r{display:flex;gap:12px;align-items:center;background:#fff;border:2px solid #e2d8c8;border-radius:12px;padding:8px 10px;margin:8px 0}
.r.bad{border-color:#c0392b;background:#fdf0ee}.n{flex:none;width:52px;text-align:center;font-weight:700;font-size:22px;color:#fff;background:#b5651d;border-radius:10px}
.r img{flex:none;width:72px;aspect-ratio:4/3;object-fit:cover;border-radius:6px}.t{flex:1;font:24px/1.8 "Traditional Arabic","Segoe UI",sans-serif}
.p{flex:none;display:flex;flex-direction:column;gap:4px;font-size:13px;color:#6a5a4a}audio{height:34px;width:230px}.miss{color:#c0392b;font-weight:700}
label{flex:none;font-size:15px;cursor:pointer}#out{width:100%;font:15px monospace;direction:ltr}
</style></head><body><header><h1>مراجعة تسجيلات الراوي (${rows.length})</h1><span id="c"></span><button id="all">شغّل الكل ورا بعض</button><button id="copy">انسخ الأرقام اللي محتاجة تتعاد</button></header>
<main><p>كل سطر فيه التسجيل بعد التنضيف (اللي في اللعبة) والتسجيل الأصلي. علّم «تتعاد» على أي تسجيل مش عاجبك، وبعدين دوس «انسخ».</p><div id="m"></div><textarea id="out" rows="2" hidden></textarea></main>
<script>const R=${JSON.stringify(rows)},K='wadi-voice-review-${path.basename(dir)}',B=new Set(JSON.parse(localStorage.getItem(K)||'[]'));
const m=document.getElementById('m'),cnt=()=>document.getElementById('c').textContent='تتعاد: '+B.size;
for(const r of R){const d=document.createElement('div');d.className='r'+(B.has(r.n)?' bad':'');
  d.innerHTML='<div class=n>'+r.n+'</div>'+(r.img?'<img src="'+r.img+'">':'')+'<div class=t>'+r.t+'</div><div class=p>'+(r.done?'بعد التنضيف<audio controls preload=none src="'+r.done+'"></audio>':'<span class=miss>الملف ما اتقراش</span>')+(r.orig?'الأصلي<audio controls preload=none src="'+r.orig+'"></audio>':'')+'</div><label><input type=checkbox '+(B.has(r.n)?'checked':'')+'> تتعاد</label>';
  d.querySelector('input').onchange=e=>{e.target.checked?B.add(r.n):B.delete(r.n);d.classList.toggle('bad',e.target.checked);localStorage.setItem(K,JSON.stringify([...B]));cnt();};m.appendChild(d);}
cnt();
document.getElementById('all').onclick=async()=>{for(const a of document.querySelectorAll('.p audio:first-of-type')){a.scrollIntoView({block:'center'});a.play();await new Promise(r=>{a.onended=a.onerror=r;});await new Promise(r=>setTimeout(r,400));}};
document.getElementById('copy').onclick=()=>{const t='REDO wadi '+[...B].sort((a,b)=>a-b).join(' ');const o=document.getElementById('out');o.hidden=false;o.value=t;o.select();navigator.clipboard?.writeText(t);};
</script></body></html>`;
fs.mkdirSync(path.join(root,'extras'),{recursive:true});fs.writeFileSync(path.join(root,'extras/voice-review.html'),html);
console.log('extras/voice-review.html · '+rows.length+' lines');
