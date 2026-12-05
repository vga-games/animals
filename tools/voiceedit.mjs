// Writes extras/voice-edit.html: the 33 game lines in editable boxes, each with when the game says it.
// "Copy" gives "VOICE wadi" text: one "key = text" line per sentence, for applyvoicetext.mjs.
// usage: node tools/voiceedit.mjs
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'..');
const T=JSON.parse(fs.readFileSync(path.join(here,'voice-tashkeel.json'),'utf8'));
const WHEN={welcome:'أول ما اللعبة تفتح',choose:'في الصفحة الرئيسية، قبل ما الطفل يختار',factsIntro:'لما يفتح قائمة الحيوانات',gamesIntro:'لما يفتح قائمة الألعاب',
  namesPrompt:'لعبة الأسماء، وبعدها على طول اسم الحيوان',soundsPrompt:'لعبة الأصوات، قبل صوت الحيوان',memStudy:'لعبة الذاكرة، وقت الحفظ',memPrompt:'لعبة الذاكرة، وبعدها على طول اسم الحيوان',
  right1:'إجابة صح',right2:'إجابة صح',right3:'إجابة صح',right4:'إجابة صح',right5:'إجابة صح',right6:'إجابة صح',wrong:'إجابة غلط',wrong2:'إجابة غلط',wrong3:'إجابة غلط',
  done:'آخر اللعبة',done2:'آخر اللعبة',done3:'آخر اللعبة',xoTurnX:'لعبة إكس أو: دور إكس',xoTurnO:'لعبة إكس أو: دور أو',xoWinX:'لعبة إكس أو: إكس كسب',xoWinO:'لعبة إكس أو: أو كسب',
  xoDraw:'لعبة إكس أو: تعادل',xoLost:'لعبة إكس أو: إجابة غلط',xoLost2:'لعبة إكس أو: إجابة غلط',xoPickCell:'لعبة إكس أو: يختار خانة',xoWhatName:'لعبة إكس أو بالأسماء',
  xoWhichSound:'لعبة إكس أو بالأصوات',xoWhoWasHere:'لعبة إكس أو بالذاكرة',newPlayer:'لما يعمل لاعب جديد',voiceTest:'لما يختار صوت الراوي من الإعدادات'};
const A=Object.entries(T.say).map(([k,v],i)=>({n:i+1,k,v,w:WHEN[k]||''}));
const html=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>تعديل جمل اللعبة</title><style>
body{margin:0;background:#f4efe6;color:#2a1d14;font:18px/1.6 "Segoe UI",Tahoma,sans-serif}
header{position:sticky;top:0;z-index:5;background:#2a1d14;color:#f6e7c8;padding:10px 16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
header h1{font-size:19px;margin:0 0 0 auto}#count{font-size:14px;opacity:.85}
button{font:inherit;border:0;border-radius:8px;padding:7px 14px;cursor:pointer;background:#e9c46a;color:#2a1d14;font-weight:700}
button.s{background:#5a4636;color:#f6e7c8;font-size:14px;padding:4px 10px}
.help{max-width:980px;margin:12px auto;padding:0 16px;color:#6a5a4a;font-size:16px}
main{max-width:980px;margin:0 auto;padding:0 16px 60px}
.r{display:flex;gap:12px;background:#fff;border:2px solid #e2d8c8;border-radius:12px;padding:10px;margin:10px 0}.r.ch{border-color:#0f6e6a}
.n{flex:none;width:48px;height:48px;display:grid;place-items:center;font-weight:700;font-size:22px;color:#fff;background:#b5651d;border-radius:10px}
.b{flex:1;display:flex;flex-direction:column;gap:4px}.w{font-size:14px;color:#6a5a4a}.w b{color:#0f6e6a}
textarea{font:26px/1.9 "Traditional Arabic","Segoe UI",Tahoma,sans-serif;border:1px solid #d8ccb8;border-radius:8px;padding:6px 10px;resize:vertical;min-height:2.2em;width:100%;box-sizing:border-box}
.row{display:flex;gap:6px;justify-content:flex-end}
#out{position:fixed;inset:10% 10%;background:#fff;border:2px solid #2a1d14;border-radius:12px;padding:14px;display:none;z-index:9;flex-direction:column;gap:8px}
#out textarea{flex:1;font-size:18px}
</style></head><body>
<header><h1>تعديل جمل اللعبة (٣٣ جملة)</h1><span id="count"></span><button id="copy">انسخ كل الجمل</button></header>
<div class="help">عدّل أي جملة في المربع بتاعها، والتعديل بيتحفظ لوحده في المتصفح. زر «رجّعها» بيرجّع الجملة الأصلية. لما تخلص دوس «انسخ كل الجمل» والصق النص في المحادثة.
لاحظ إن الجملة رقم 5 و8 بيتقال بعدهم اسم الحيوان على طول، فخليهم ينتهوا بكلمة «صُورَةِ» أو ما يشبهها.</div>
<main id="m"></main>
<div id="out"><b>انسخ النص ده والصقه في المحادثة</b><textarea id="ta" readonly></textarea><button id="close">قفل</button></div>
<script>
const A=${JSON.stringify(A)};const K='wadi-voice-edit',S=JSON.parse(localStorage.getItem(K)||'{}');
const val=a=>S[a.k]??a.v,save=()=>localStorage.setItem(K,JSON.stringify(S));
function count(){document.getElementById('count').textContent='اتعدّل '+A.filter(a=>val(a)!==a.v).length+' من '+A.length;}
const m=document.getElementById('m');
for(const a of A){const d=document.createElement('div');d.className='r';d.innerHTML='<div class=n>'+a.n+'</div><div class=b><div class=w>بتتقال: <b>'+a.w+'</b></div><textarea rows=1></textarea><div class=row><button class=s data-c>انسخ الجملة دي</button><button class=s data-r>رجّعها</button></div></div>';
  const ta=d.querySelector('textarea');ta.value=val(a);const fit=()=>{ta.style.height='auto';ta.style.height=ta.scrollHeight+'px';};
  const mark=()=>d.classList.toggle('ch',ta.value!==a.v);
  ta.oninput=()=>{const t=ta.value.replace(/\\s*\\n\\s*/g,' ');if(t===a.v)delete S[a.k];else S[a.k]=t;save();mark();count();fit();};
  d.querySelector('[data-r]').onclick=()=>{ta.value=a.v;delete S[a.k];save();mark();count();fit();};
  d.querySelector('[data-c]').onclick=e=>{navigator.clipboard?.writeText(ta.value).then(()=>{e.target.textContent='اتنسخت ✓';setTimeout(()=>e.target.textContent='انسخ الجملة دي',1200);}).catch(()=>{ta.select();document.execCommand('copy');});};
  m.appendChild(d);mark();requestAnimationFrame(fit);}
count();
document.getElementById('copy').onclick=()=>{const t=['VOICE wadi',...A.map(a=>a.k+' = '+val(a).trim())].join('\\n');const ta=document.getElementById('ta');ta.value=t;
  document.getElementById('out').style.display='flex';ta.select();navigator.clipboard?.writeText(t).catch(()=>{document.execCommand('copy');});};
document.getElementById('close').onclick=()=>document.getElementById('out').style.display='none';
</script></body></html>`;
fs.writeFileSync(path.join(root,'extras/voice-edit.html'),html);console.log('extras/voice-edit.html · '+A.length+' lines');
