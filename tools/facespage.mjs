// Builds faces.html: for each animal, the face pictures found by faces.mjs. Pick one, click the face to center
// it, set the zoom, and see the round picture as it will look on the start screen. Copies FACES lines for
// applyfaces.mjs. usage: node tools/facespage.mjs
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'..');
const cat=JSON.parse(fs.readFileSync(path.join(here,'catalog.json'),'utf8'));
const faces=JSON.parse(fs.readFileSync(path.join(here,'faces.json'),'utf8'));
const data=cat.animals.filter(a=>faces[a.id]?.length).map(a=>({id:a.id,ar:a.ar,c:faces[a.id].map(x=>({f:x.f,t:x.t,p:x.p,l:x.l,b:x.b,w:x.w,h:x.h,s:x.s}))}));
const html=`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>اختيار وجوه الحيوانات</title>
<style>
body{font-family:Cairo,Tahoma,sans-serif;background:#f6efe0;color:#2a1d14;margin:0;padding:16px 16px 90px}
h1{margin:0 0 4px}.help{margin:0 0 16px;line-height:1.8}
.an{background:#fffaf0;border-radius:12px;padding:12px;margin:0 0 16px;box-shadow:0 2px 8px #0002}
.an h2{margin:0 0 8px;font-size:20px;display:flex;gap:10px;align-items:center}
.an h2 label{font-size:14px;font-weight:400}
.row{display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start}
.thumbs{display:flex;flex-wrap:wrap;gap:6px;flex:1;min-width:300px}
.thumbs img{width:92px;height:92px;object-fit:cover;border-radius:8px;cursor:pointer;outline:3px solid transparent}
.thumbs img.on{outline-color:#c0392b}
.big{position:relative;width:340px;max-width:100%;cursor:crosshair;user-select:none}
.big img{width:100%;display:block;border-radius:6px}
.big .box{position:absolute;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 2000px #0006;pointer-events:none}
.side{display:flex;flex-direction:column;gap:8px;align-items:center;width:170px}
.circ{width:150px;height:150px;border-radius:50%;background:#ccc no-repeat;box-shadow:0 0 0 4px #8a3b1c}
.side small{font-size:12px;text-align:center;word-break:break-all}
.skip .row{display:none}.skip{padding:8px 12px}
#bar{position:fixed;inset:auto 0 0 0;background:#8a3b1c;color:#fff;padding:12px 16px;display:flex;gap:12px;align-items:center}
#bar button{font:inherit;font-weight:700;padding:8px 18px;border-radius:8px;border:0;cursor:pointer}
</style>
<h1>وشوش الحيوانات للصفحة الرئيسية</h1>
<p class="help">لكل حيوان: <b>١-</b> اختار صورة من الصور الصغيرة. <b>٢-</b> دوس على وش الحيوان في الصورة الكبيرة عشان يبقى في النص. <b>٣-</b> حرّك شريط التكبير لحد ما الوش يملا الدايرة.
الدايرة اللي على الشمال هي شكله في اللعبة. لو مفيش صورة كويسة علّم «مش عايزه». في الآخر دوس «انسخ الاختيارات» وابعتهالي.</p>
<div id="list"></div>
<div id="bar"><button id="copy">انسخ الاختيارات</button><span id="count"></span></div>
<script>
const D=${JSON.stringify(data)};
const st=JSON.parse(localStorage.faces2||'{}');const save=()=>{localStorage.faces2=JSON.stringify(st);count();};
const list=document.getElementById('list');
const count=()=>{document.getElementById('count').textContent='اخترت '+Object.values(st).filter(x=>!x.skip).length+' حيوان (على الأقل ٦، وأحسن حوالي ١٢)';};
for(const a of D){const s=st[a.id]||(st[a.id]={i:0,x:.5,y:.45,z:1.6,skip:true});
  const el=document.createElement('div');el.className='an';
  el.innerHTML='<h2>'+a.ar+' <small>('+a.id+')</small> <label><input type="checkbox" class="sk"> عايزه في الصفحة الرئيسية</label></h2><div class="row"><div class="thumbs">'+a.c.map((c,i)=>'<img loading="lazy" src="'+c.t+'" data-i="'+i+'" title="'+c.f.replace(/"/g,'')+'">').join('')+
    '</div><div class="big"><img><div class="box"></div></div><div class="side"><div class="circ"></div><label>تكبير <input type="range" min="1" max="5" step="0.1" class="z"></label><small class="cr"></small></div></div>';
  list.append(el);
  const big=el.querySelector('.big img'),box=el.querySelector('.box'),circ=el.querySelector('.circ'),z=el.querySelector('.z'),sk=el.querySelector('.sk');
  const draw=()=>{const c=a.c[s.i];s.f=c.f;el.classList.toggle('skip',!!s.skip);sk.checked=!s.skip;z.value=s.z;
    el.querySelectorAll('.thumbs img').forEach(t=>t.classList.toggle('on',+t.dataset.i===s.i));
    if(big.dataset.src!==c.t){big.src=c.t;big.dataset.src=c.t;}
    // the square to cut: side = shorter edge / zoom, centred on the clicked point, kept inside the picture
    const side=Math.min(c.w,c.h)/s.z,cx=Math.min(Math.max(s.x*c.w,side/2),c.w-side/2),cy=Math.min(Math.max(s.y*c.h,side/2),c.h-side/2);
    const W=big.clientWidth||340,k=W/c.w;box.style.cssText='width:'+side*k+'px;height:'+side*k+'px;left:'+(cx-side/2)*k+'px;top:'+(cy-side/2)*k+'px';
    const D2=150,q=D2/side;circ.style.backgroundImage='url("'+c.t+'")';circ.style.backgroundSize=c.w*q+'px '+c.h*q+'px';circ.style.backgroundPosition=-(cx-side/2)*q+'px '+-(cy-side/2)*q+'px';
    el.querySelector('.cr').textContent=c.b+' · '+c.l;save();};
  el.querySelectorAll('.thumbs img').forEach(t=>t.onclick=()=>{s.i=+t.dataset.i;s.x=.5;s.y=.45;draw();});
  big.onclick=e=>{const r=big.getBoundingClientRect();s.x=(e.clientX-r.left)/r.width;s.y=(e.clientY-r.top)/r.height;draw();};
  big.onload=draw;z.oninput=()=>{s.z=+z.value;draw();};sk.onchange=()=>{s.skip=!sk.checked;draw();};
  draw();}
document.getElementById('copy').onclick=()=>{const pickd=D.filter(a=>!st[a.id].skip);if(pickd.length<6){alert('اختار ٦ حيوانات على الأقل');return;}
  const t='FACES\\n'+pickd.map(a=>{const s=st[a.id];return 'face '+a.id+' = '+a.c[s.i].f+' | at '+s.x.toFixed(3)+','+s.y.toFixed(3)+' | zoom '+s.z;}).join('\\n');
  navigator.clipboard.writeText(t).then(()=>alert('اتنسخ! الصقه في الشات'),()=>prompt('انسخ من هنا',t));};
count();
</script></html>`;
fs.writeFileSync(path.join(root,'faces.html'),html);console.log('faces.html',data.length,'animals');
