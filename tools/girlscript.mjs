// Writes the numbered Arabic recording script (with diacritics) for the girl's voice, as a printable page,
// two plain-text copies next to it (numbered and unnumbered), and tools/voice-map.json that ties each line number to its game key for importvoices.mjs.
// usage: node tools/girlscript.mjs <output.html>
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'..');
const out=process.argv[2];if(!out)throw Error('usage: girlscript.mjs <output.html>');
const T=JSON.parse(fs.readFileSync(path.join(here,'voice-tashkeel.json'),'utf8'));
const cat=JSON.parse(fs.readFileSync(path.join(here,'catalog.json'),'utf8'));
const facts=JSON.parse(fs.readFileSync(path.join(here,'facts.json'),'utf8'));
const imp=f=>import('file://'+path.join(root,f).replace(/\\/g,'/'));globalThis.window={};await imp('js/strings.js');await imp('js/waqf.js');const S=globalThis.window.STR;
// pausal reading (sukun before a stop), switched in tools/waqf.json
const W=JSON.parse(fs.readFileSync(path.join(here,'waqf.json'),'utf8')).on?globalThis.window.WAQF:s=>s;
const miss=Object.keys(S.ar.say).filter(k=>!T.say[k]);if(miss.length)throw Error('no diacritized text for '+miss);
const L=[];
for(const k of Object.keys(S.ar.say))L.push({key:k,sec:1,ar:W(T.say[k])});
for(const a of cat.animals)L.push({key:'animal.'+a.id,sec:2,ar:T.animal[a.id],img:a.id});
for(const a of cat.animals)L.push({key:'fact.'+a.id,sec:3,ar:W(facts[a.id].ar),img:a.id,name:T.animal[a.id]});
L.forEach((l,i)=>l.n=i+1);
fs.writeFileSync(path.join(here,'voice-map.json'),JSON.stringify(L.map(({n,key})=>({n,key})),null,0).replace(/\},\{/g,'},\n{')+'\n');
const e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const imgSrc=id=>'file:///'+path.join(root,'media/img',id+'.jpg').replace(/\\/g,'/');
const SEC={1:['الْجُزْءُ الْأَوَّلُ: جُمَلُ اللُّعْبَةِ','بِصَوْتٍ فَرِحٍ وَمُشَجِّعٍ.'],
  2:['الْجُزْءُ الثَّانِي: أَسْمَاءُ الْحَيَوَانَاتِ','كُلُّ اسْمٍ وَحْدَهُ، بِصَوْتٍ وَاضِحٍ.'],
  3:['الْجُزْءُ الثَّالِثُ: مَعْلُومَاتُ الْحَيَوَانَاتِ','بِالْفُصْحَى، عَلَى مَهَلٍ. هَذَا الْجُزْءُ اخْتِيَارِيٌّ، وَيُمْكِنُ تَسْجِيلُهُ عَلَى أَيَّامٍ.']};
let body='',cur=0;
for(const l of L){if(l.sec!==cur){cur=l.sec;body+=`<h2>${SEC[cur][0]}</h2><p class=hint>${SEC[cur][1]}</p>`;}
  body+=`<div class="row s${l.sec}"><div class=n>${l.n}</div>${l.img?`<img src="${imgSrc(l.img)}" alt="">`:''}<div class=t>${l.name?`<b>${e(l.name)}</b><br>`:''}${e(l.ar)}</div></div>`;}
const html=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>نصوص التسجيل - حيوانات فرحة</title><style>
body{margin:0;background:#fbf7ef;color:#2a1d14;font:26px/2.1 "Traditional Arabic","Segoe UI",Tahoma,sans-serif}
main{max-width:980px;margin:auto;padding:16px 20px 60px}
h1{font-size:34px;margin:10px 0}h2{font-size:30px;margin:40px 0 0;padding:8px 14px;background:#0f6e6a;color:#fff;border-radius:10px;page-break-before:always}
h2:first-of-type{page-break-before:auto}.hint{font-size:20px;color:#6a5a4a;margin:6px 0 14px}
.box{background:#fff;border:2px solid #e9c46a;border-radius:12px;padding:10px 20px;font-size:21px;line-height:1.9}
.box li{margin:3px 0}code{direction:ltr;unicode-bidi:embed;background:#f1ebdf;border-radius:5px;padding:0 6px}
.row{display:flex;gap:16px;align-items:flex-start;border-bottom:1px solid #e2d8c8;padding:12px 0;page-break-inside:avoid}
.n{flex:none;min-width:70px;text-align:center;font:700 30px/1.6 "Segoe UI",sans-serif;color:#fff;background:#b5651d;border-radius:10px}
.row img{flex:none;width:110px;aspect-ratio:4/3;object-fit:cover;border-radius:8px}
.s2 .t{font-size:34px;font-weight:700}.s3 .t{font-size:25px}.s3 .t b{font-size:27px;color:#0f6e6a}
</style></head><body><main>
<h1>نُصُوصُ التَّسْجِيلِ: حَيَوَانَاتُ فَرِحَة</h1>
<div class=box><b>طريقة التسجيل وإرسال الملفات:</b><ol>
<li>كل رقم يتسجّل في ملف صوت لوحده، واسم الملف يكون <b>الرقم بس</b>. مثلًا الجملة رقم 5 اسمها <code>5</code>، والامتداد اللي الموبايل بيحطه لوحده يفضل زي ما هو (<code>5.m4a</code> أو <code>5.mp3</code> أو غيرهم).</li>
<li>أي برنامج تسجيل على الموبايل ينفع، وأي نوع ملف ينفع. أنا هحوّلهم وأظبط علوّ الصوت وأشيل السكوت اللي في الأول والآخر.</li>
<li>لو الجملة اتسجلت أكتر من مرة، يتبعت آخر تسجيل بس بنفس الرقم.</li>
<li>كل الملفات تتحط في فولدر واحد، وقولّي مكانه. ممكن تتبعت على دفعات، مثلًا الجزء الأول والتاني الأول، والمعلومات بعدين.</li>
<li>التسجيل يكون في مكان هادي، والموبايل على بعد شبر من البق، وتتساب ثانية سكوت قبل الكلام وبعده.</li>
</ol>عدد الجمل: ${L.filter(l=>l.sec===1).length} جملة للعبة، و${L.filter(l=>l.sec===2).length} اسم، و${L.filter(l=>l.sec===3).length} معلومة (اختياري).</div>
${body}</main></body></html>`;
fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,html);
// plain-text copies next to the page: one unnumbered, one numbered, a blank line between items
const txt=num=>'﻿'+L.map(l=>(num?l.n+'. ':'')+l.ar).join('\n\n')+'\n';
fs.writeFileSync(path.join(path.dirname(out),'النصوص بدون ترقيم.txt'),txt(false));
fs.writeFileSync(path.join(path.dirname(out),'النصوص مع الترقيم.txt'),txt(true));
console.log(`${L.length} lines → ${out}`);
