/* شطرنج الوادي / Wadi Chess — full chess rules, a small computer opponent, and animal pieces that hop, charge and pounce */
(()=>{
'use strict';
/* ---------------- rules ---------------- */
// squares 0..63, row 0 is rank 8 (black's back rank) and column 0 is file a
const RC=i=>[i>>3,i&7],SQ=(r,c)=>r*8+c,IN=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
const KN=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],KG=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const DI=[[-1,-1],[-1,1],[1,-1],[1,1]],OR=[[-1,0],[1,0],[0,-1],[0,1]];
const VAL={p:100,n:320,b:330,r:500,q:900,k:0};
let uid=0;
function initial(){const b=Array(64).fill(null),back='rnbqkbnr';
  for(let c=0;c<8;c++){b[SQ(0,c)]={c:'b',t:back[c],id:++uid};b[SQ(1,c)]={c:'b',t:'p',id:++uid};b[SQ(6,c)]={c:'w',t:'p',id:++uid};b[SQ(7,c)]={c:'w',t:back[c],id:++uid};}
  return {b,turn:'w',cr:{wK:1,wQ:1,bK:1,bQ:1},ep:-1,half:0};}
const other=c=>c==='w'?'b':'w';
function attacked(b,sq,by){const [r,c]=RC(sq);
  const pr=by==='w'?r+1:r-1;for(const dc of[-1,1])if(IN(pr,c+dc)){const p=b[SQ(pr,c+dc)];if(p&&p.c===by&&p.t==='p')return true;}
  for(const [dr,dc] of KN)if(IN(r+dr,c+dc)){const p=b[SQ(r+dr,c+dc)];if(p&&p.c===by&&p.t==='n')return true;}
  for(const [dr,dc] of KG)if(IN(r+dr,c+dc)){const p=b[SQ(r+dr,c+dc)];if(p&&p.c===by&&p.t==='k')return true;}
  for(const [ds,ts] of[[DI,'bq'],[OR,'rq']])for(const [dr,dc] of ds){let rr=r+dr,cc=c+dc;
    while(IN(rr,cc)){const p=b[SQ(rr,cc)];if(p){if(p.c===by&&ts.includes(p.t))return true;break;}rr+=dr;cc+=dc;}}
  return false;}
const kingSq=(b,c)=>b.findIndex(p=>p&&p.c===c&&p.t==='k');
const inCheck=(st,c)=>attacked(st.b,kingSq(st.b,c),other(c));
function pseudo(st){const b=st.b,me=st.turn,out=[];
  const add=(f,t,extra)=>out.push(Object.assign({f,t,p:b[f],x:b[t],xs:t},extra));
  for(let f=0;f<64;f++){const p=b[f];if(!p||p.c!==me)continue;const [r,c]=RC(f);
    if(p.t==='p'){const d=me==='w'?-1:1,last=me==='w'?0:7,start=me==='w'?6:1;
      const push=(t,extra)=>{if(RC(t)[0]===last)for(const pr of'qrbn')add(f,t,{...extra,pr});else add(f,t,extra);};
      if(IN(r+d,c)&&!b[SQ(r+d,c)]){push(SQ(r+d,c));if(r===start&&!b[SQ(r+2*d,c)])add(f,SQ(r+2*d,c),{dbl:1});}
      for(const dc of[-1,1])if(IN(r+d,c+dc)){const t=SQ(r+d,c+dc),q=b[t];
        if(q&&q.c!==me)push(t);else if(t===st.ep){const xs=SQ(r,c+dc);out.push({f,t,p,x:b[xs],xs,ep:1});}}}
    else if(p.t==='n'||p.t==='k'){for(const [dr,dc] of p.t==='n'?KN:KG)if(IN(r+dr,c+dc)){const t=SQ(r+dr,c+dc);if(!b[t]||b[t].c!==me)add(f,t);}
      if(p.t==='k'){const row=me==='w'?7:0;if(f===SQ(row,4)&&!attacked(b,f,other(me))){
        if(st.cr[me+'K']&&!b[SQ(row,5)]&&!b[SQ(row,6)]&&b[SQ(row,7)]?.t==='r'&&!attacked(b,SQ(row,5),other(me))&&!attacked(b,SQ(row,6),other(me)))add(f,SQ(row,6),{cs:'K'});
        if(st.cr[me+'Q']&&!b[SQ(row,3)]&&!b[SQ(row,2)]&&!b[SQ(row,1)]&&b[SQ(row,0)]?.t==='r'&&!attacked(b,SQ(row,3),other(me))&&!attacked(b,SQ(row,2),other(me)))add(f,SQ(row,2),{cs:'Q'});}}}
    else for(const [dr,dc] of p.t==='b'?DI:p.t==='r'?OR:[...DI,...OR]){let rr=r+dr,cc=c+dc;
      while(IN(rr,cc)){const t=SQ(rr,cc);if(b[t]){if(b[t].c!==me)add(f,t);break;}add(f,t);rr+=dr;cc+=dc;}}}
  return out;}
function apply(st,m){const b=st.b.slice(),me=st.turn,cr={...st.cr};
  b[m.xs]=null;b[m.f]=null;b[m.t]=m.pr?{...m.p,t:m.pr}:m.p;
  if(m.cs){const row=me==='w'?7:0,[rf,rt]=m.cs==='K'?[7,5]:[0,3];b[SQ(row,rt)]=b[SQ(row,rf)];b[SQ(row,rf)]=null;}
  if(m.p.t==='k'){cr[me+'K']=0;cr[me+'Q']=0;}
  for(const [s,k] of[[63,'wK'],[56,'wQ'],[7,'bK'],[0,'bQ']])if(m.f===s||m.t===s)cr[k]=0;
  return {b,turn:other(me),cr,ep:m.dbl?(m.f+m.t)/2:-1,half:(m.p.t==='p'||m.x)?0:st.half+1};}
const legal=st=>pseudo(st).filter(m=>{const n=apply(st,m);return !attacked(n.b,kingSq(n.b,st.turn),n.turn);});
const keyOf=st=>st.b.map(p=>p?(p.c==='w'?p.t.toUpperCase():p.t):'.').join('')+st.turn+Object.values(st.cr).join('')+st.ep;
function insufficient(b){const ps=b.filter(p=>p&&p.t!=='k');if(!ps.length)return true;if(ps.length===1&&'bn'.includes(ps[0].t))return true;return false;}

/* ---------------- the computer opponent: a small alpha-beta search ---------------- */
function evaluate(st){let s=0;for(let i=0;i<64;i++){const p=st.b[i];if(!p)continue;const [r,c]=RC(i);
  let v=VAL[p.t];const cen=(3.5-Math.abs(c-3.5))+(3.5-Math.abs(r-3.5));
  if(p.t==='p')v+=(p.c==='w'?6-r:r-1)*9+(c>1&&c<6?6:0);else if(p.t==='n'||p.t==='b')v+=cen*7;else if(p.t==='q')v+=cen*2;
  else if(p.t==='k')v+=(p.c==='w'?r===7:r===0)?12:-8;
  s+=p.c==='w'?v:-v;}return st.turn==='w'?s:-s;}
function order(ms){return ms.sort((a,b)=>((b.x?VAL[b.x.t]*10-VAL[b.p.t]:0)+(b.pr?800:0))-((a.x?VAL[a.x.t]*10-VAL[a.p.t]:0)+(a.pr?800:0)));}
function search(st,d,al,be,ply){const ms=legal(st);if(!ms.length)return inCheck(st,st.turn)?-100000+ply:0;
  if(d===0)return evaluate(st);
  let best=-1e9;for(const m of order(ms)){const v=-search(apply(st,m),d-1,-be,-al,ply+1);if(v>best)best=v;if(v>al)al=v;if(al>=be)break;}return best;}
function think(st,level){const ms=order(legal(st));if(!ms.length)return null;
  const depth=level===0?1:level===1?2:3;const scored=ms.map(m=>({m,v:-search(apply(st,m),depth-1,-1e9,1e9,1)}));
  scored.sort((a,b)=>b.v-a.v);
  // the easy level makes friendly mistakes: any move within a pawn and a half of the best one
  if(level===0){const ok=scored.filter(s=>s.v>=scored[0].v-150);return ok[Math.random()*ok.length|0].m;}
  const top=scored.filter(s=>s.v>=scored[0].v-(level===1?25:5));return top[Math.random()*top.length|0].m;}

/* ---------------- words ---------------- */
const W={ar:{title:'شطرنج الوادي',day:'فريق النهار',night:'فريق الليل',two:'لاعبَين على نفس الجهاز',cpu:'ضد الكمبيوتر',online:'أونلاين مع صاحبك',soon:'قريباً',
    level:'المستوى',lv:['سهل','متوسط','صعب'],side:'تلعب بـ',start:'يلّا نلعب',turn:t=>`دور ${t}`,check:t=>`كش! ملك ${t} في خطر`,thinking:'الكمبيوتر بيفكّر…',
    mate:t=>`كش مات! فاز ${t}`,stale:'تعادل: مفيش حركة تنفع والملك مش في خطر',draw50:'تعادل: خمسين حركة من غير أكل',draw3:'تعادل: نفس الوضع اتكرر 3 مرات',drawMat:'تعادل: مفيش قطع تكفي للكش مات',
    undo:'رجوع خطوة',flip:'اقلب اللوحة',newG:'لعبة جديدة',promo:'السرقاط وصل للآخر! يتحوّل لإيه؟',youWin:'برافو! كسبت الكمبيوتر',youLose:'الكمبيوتر كسب المرة دي… جرّب تاني',
    again:'العب تاني',setup:'اختيار اللعبة',skip:'اضغط للتخطي',
    names:{k:'الملك: أسد',q:'الوزير: لبؤة',b:'الفيل: فيل',n:'الحصان: حصان',r:'الطابية: وحيد القرن',p:'العسكري: سرقاط'},
    help:'كل فريق عنده 16 حيوان. الأسد هو الملك: خطوة واحدة في أي اتجاه، ولازم تحميه. اللبؤة (الوزير) تجري في أي خط مستقيم أو مايل. الفيل يمشي مايل بس. وحيد القرن (الطابية) يندفع في خط مستقيم. الحصان يقفز على شكل حرف L ويعدّي فوق الحيوانات. السرقاط (العسكري) يمشي لقدّام خطوة (أو خطوتين أول مرة) وياكل مايل، ولو وصل للآخر يتحوّل لحيوان أكبر. اضغط على حيوانك تشوف النقط اللي يقدر يروحها، وبعدين اضغط على المربع. لو الأسد بتاع خصمك اتحاصر ومالوش مهرب: كش مات وتكسب!',
    locked:'شطرنج الوادي ضمن الاشتراك. سجّل دخولك بجوجل وافتح كل اللعبة.'},
  en:{title:'Wadi Chess',day:'Team Day',night:'Team Night',two:'Two players, one device',cpu:'Against the computer',online:'Online with a friend',soon:'Coming soon',
    level:'Level',lv:['Easy','Medium','Hard'],side:'You play',start:"Let's play",turn:t=>`${t} to move`,check:t=>`Check! ${t}'s king is in danger`,thinking:'The computer is thinking…',
    mate:t=>`Checkmate! ${t} wins`,stale:'Draw: no legal move, and the king is not in check',draw50:'Draw: fifty moves without a capture',draw3:'Draw: the same position three times',drawMat:'Draw: not enough pieces to checkmate',
    undo:'Undo',flip:'Flip board',newG:'New game',promo:'The meerkat reached the end! What will it become?',youWin:'Well done! You beat the computer',youLose:'The computer won this time… try again',
    again:'Play again',setup:'Choose a game',skip:'Tap to skip',
    names:{k:'King: lion',q:'Queen: lioness',b:'Bishop: elephant',n:'Knight: horse',r:'Rook: rhino',p:'Pawn: meerkat'},
    help:'Each team has 16 animals. The lion is the king: one step any way, and you must keep it safe. The lioness (queen) runs any distance straight or diagonally. The elephant (bishop) walks diagonally. The rhino (rook) charges in straight lines. The horse (knight) jumps in an L and hops over animals. The meerkat (pawn) walks forward one square (two on its first move) and captures diagonally; at the far end it becomes a bigger animal. Tap your animal to see where it can go, then tap the square. Trap the other lion with no escape: checkmate, you win!',
    locked:'Wadi Chess is part of the subscription. Sign in with Google to open the whole game.'}};

/* ---------------- the game screen ---------------- */
window.WadiChess=function(K){
  const lang=K.set().lang,T=W[lang],D=K.D,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv=D.cv||'1',art=(c,t,e)=>`media/chess/${c}${t}_${e}.webp?v=${cv}`;
  const team=c=>c==='w'?T.day:T.night;
  if(!K.isFull()){K.frame({plates:[K.L().gamesT,T.title],body:`<div class="dlg" style="margin:8vh auto 0;max-width:520px"><h3>${T.title}</h3><div class="pad" style="text-align:center"><p style="font-size:20px">${T.locked}</p><div class="row" style="justify-content:center"><button class="btn primary" id="cOpen">${K.L().openAll}</button><button class="btn" id="cBack">${K.L().gamesMenu}</button></div></div></div>`,tools:K.homeTools()});
    K.on('#cOpen',()=>K.accountScreen());K.on('#cBack',()=>K.gamesMenu());K.on('#tHome',()=>K.mainMenu());return;}
  const cfg=Object.assign({mode:'cpu',level:0,side:'w'},K.me().chess||{});

  /* sounds: a short bite of each animal's real recording; the meerkat chirps */
  const SRC={k:'lion',q:'lion',b:'elephant',n:'horse',r:'rhino'},bufs={};
  async function buf(id){if(bufs[id]!==undefined)return bufs[id];const a=K.ac();if(!a)return null;bufs[id]=null;
    try{const r=await fetch(`media/snd/${id}.mp3?v=${D.mv[id]||1}`);const b=await a.decodeAudioData(await r.arrayBuffer());
      const ch=b.getChannelData(0);let mx=0;for(let i=0;i<ch.length;i+=64)mx=Math.max(mx,Math.abs(ch[i]));let on=0;for(let i=0;i<ch.length;i+=64)if(Math.abs(ch[i])>mx*.25){on=i/b.sampleRate;break;}
      bufs[id]={b,on:Math.max(0,on-.03)};}catch(e){}return bufs[id];}
  Object.values(SRC).forEach(buf);
  async function voice(p,{dur=1.1,loud=1}={}){const v=K.set().vol.animal*loud;if(!v)return;
    if(p.t==='p'){[2100,2600,2300].forEach((f,i)=>K.blip(f*(p.c==='b'?.85:1),.05,'sine',1.4*loud,i*.07,f*.2));return;}
    const s=await buf(SRC[p.t]),a=K.ac();if(!s||!a)return;const src=a.createBufferSource(),g=a.createGain();src.buffer=s.b;
    src.playbackRate.value=(p.t==='q'?1.28:1)*(p.c==='b'?.9:1);const t=a.currentTime;g.gain.setValueAtTime(v,t);g.gain.setTargetAtTime(0,t+dur-.25,.08);
    src.connect(g).connect(a.destination);src.start(t,s.on,dur+.4);}
  const thud=()=>{K.blip(90,.18,'sine',2,0,40);K.blip(140,.08,'square',.6);};

  /* state */
  let st,hist,keys,over,sel,moves,busy,flip,lastMv,capt,els,timer;
  function reset(){uid=0;st=initial();hist=[];keys=[keyOf(st)];over=null;sel=-1;moves=[];busy=false;lastMv=null;capt={w:[],b:[]};
    flip=cfg.mode==='cpu'&&cfg.side==='b';}
  const human=c=>cfg.mode==='two'||c===cfg.side;

  /* setup screen */
  function setup(){clearTimeout(timer);
    const seg=(name,opts,cur)=>`<span class="seg" role="group">${opts.map(([v,l])=>`<button aria-pressed="${cur===v}" data-${name}="${v}">${l}</button>`).join('')}</span>`;
    K.frame({plates:[K.L().gamesT,T.title],body:`<div class="chset">
      <div class="armies"><img src="${art('w','k','body')}" alt=""><img src="${art('w','q','body')}" alt=""><span>⚔</span><img src="${art('b','q','body')}" alt=""><img src="${art('b','k','body')}" alt=""></div>
      <div class="modes"><button class="btn ${cfg.mode==='two'?'primary':''}" data-mode="two">👥 ${T.two}</button><button class="btn ${cfg.mode==='cpu'?'primary':''}" data-mode="cpu">💻 ${T.cpu}</button><button class="btn" disabled>🌐 ${T.online} · ${T.soon}</button></div>
      ${cfg.mode==='cpu'?`<div class="opts"><span>${T.level}: ${seg('lv',T.lv.map((l,i)=>[i,l]),cfg.level)}</span><span>${T.side}: ${seg('sd',[['w','☀ '+T.day],['b','☾ '+T.night]],cfg.side)}</span></div>`:''}
      <button class="btn primary big1" id="cGo">${T.start}</button>
      <div class="legend">${'kqbnrp'.split('').map(t=>`<span><img src="${art('w',t,'n')}" alt="">${T.names[t]}</span>`).join('')}</div></div>`,
      tools:K.tb('tHelp','help',K.L().help)+'<span class="grow"></span>'+K.tb('tGames','grid',K.L().gamesMenu)+K.homeTools(),status:T.title});
    const save=()=>{K.me().chess={...cfg};K.persist();};
    $$('[data-mode]').forEach(b=>b.onclick=()=>{K.fx.click();cfg.mode=b.dataset.mode;save();setup();});
    $$('[data-lv]').forEach(b=>b.onclick=()=>{K.fx.click();cfg.level=+b.dataset.lv;save();setup();});
    $$('[data-sd]').forEach(b=>b.onclick=()=>{K.fx.click();cfg.side=b.dataset.sd;save();setup();});
    K.on('#cGo',()=>{save();reset();draw();introVideo().then(fb=>fb?royal():null).then(()=>opening(true));});K.on('#tHelp',()=>K.status(T.help));
    K.on('#tGames',()=>K.gamesMenu());K.on('#tHome',()=>K.mainMenu());}

  /* board drawing */
  const xy=i=>{let [r,c]=RC(i);if(flip){r=7-r;c=7-c;}return [c,r];};
  const place=(el,i)=>{const [x,y]=xy(i);el.style.left=x*12.5+'%';el.style.top=y*12.5+'%';};
  const face=(el,e)=>{const p=el._p;el.src=art(p.c,p.t,e);};
  function draw(){
    K.frame({scene:null,plates:[K.L().gamesT,T.title],body:`<div class="chess" dir="ltr">
        <div class="tray" id="trT"></div>
        <div class="cbw" id="cbw"><div class="cb" id="cb">${Array.from({length:64},(_,k)=>{const r=k>>3,c=k&7;return `<button class="sq ${(r+c)%2?'d':'l'}" data-k="${k}" aria-label="${'abcdefgh'[c]}${8-r}"></button>`;}).join('')}</div><div class="stars"></div><div class="pcs" id="pcs"></div></div>
        <div class="tray" id="trB"></div></div>`,
      tools:K.tb('tUndo','renew',T.undo)+K.tb('tFlip','globe',T.flip)+K.tb('tHelp','help',K.L().help)+'<span class="grow"></span>'+K.tb('tNew','grid',T.newG)+K.homeTools(),status:''});
    $('#tUndo').innerHTML='↶';$('#tFlip').innerHTML='⇅';$('#tNew').innerHTML='♞';
    els={};const pcs=$('#pcs');
    st.b.forEach((p,i)=>{if(!p)return;const el=document.createElement('img');el.className='pc '+p.c;el.alt='';el._p=p;el.style.animationDelay=(-Math.random()*3).toFixed(2)+'s';face(el,'n');place(el,i);pcs.append(el);els[p.id]=el;});
    $$('#cb .sq').forEach(s=>s.onclick=()=>tap(sqAt(+s.dataset.k)));
    K.on('#tUndo',undo);K.on('#tFlip',()=>{if(busy)return;flip=!flip;relayout();});K.on('#tHelp',()=>K.status(T.help));
    K.on('#tNew',()=>setup());K.on('#tHome',()=>{clearTimeout(timer);K.mainMenu();});
    relayout();sky();worries();life();}
  // the k-th button on screen is a square on the board, which depends on whether the board is flipped
  const sqAt=k=>{let r=k>>3,c=k&7;if(flip){r=7-r;c=7-c;}return SQ(r,c);};
  function relayout(){st.b.forEach((p,i)=>{if(p&&els[p.id])place(els[p.id],i);});
    $$('#cb .sq').forEach(s=>{const i=sqAt(+s.dataset.k),[r,c]=RC(i);s.setAttribute('aria-label','abcdefgh'[c]+(8-r));});
    marks();trays();}
  function trays(){const h=c=>capt[c].map(p=>`<img src="${art(p.c,p.t,'a')}" alt="">`).join('');
    // each tray shows what that side has captured
    const top=flip?'w':'b',bot=flip?'b':'w';$('#trT').innerHTML=`<span class="tw ${top}">${team(top)}</span>${h(top)}`;$('#trB').innerHTML=`<span class="tw ${bot}">${team(bot)}</span>${h(bot)}`;}
  function marks(){const k=i=>$(`#cb .sq[data-k="${(()=>{const [x,y]=xy(i);return y*8+x;})()}"]`);
    $$('#cb .sq').forEach(s=>s.className=s.className.replace(/ (sel|dot|cap|last|chk)/g,''));
    if(lastMv){k(lastMv.f).classList.add('last');k(lastMv.t).classList.add('last');}
    if(sel>=0){k(sel).classList.add('sel');moves.filter(m=>m.f===sel).forEach(m=>k(m.t).classList.add(m.x?'cap':'dot'));}
    if(!over&&inCheck(st,st.turn))k(kingSq(st.b,st.turn)).classList.add('chk');}
  function say(){if(over){K.status(over.text);return;}
    const chk=inCheck(st,st.turn);K.status(`<span class="tdot ${st.turn}"></span> ${chk?T.check(team(st.turn)):(!human(st.turn)?T.thinking:T.turn(team(st.turn)))}`);}

  /* taps */
  function tap(i){if(busy||over||!human(st.turn))return;const p=st.b[i];
    if(sel>=0){const ms=moves.filter(m=>m.f===sel&&m.t===i);if(ms.length){if(ms[0].pr)return promote(ms);return go(ms[0]);}}
    const unsel=()=>{if(sel>=0&&st.b[sel]){const e=els[st.b[sel].id];e.classList.remove('selp');face(e,e.classList.contains('worried')?'a':'n');}};
    if(p&&p.c===st.turn){unsel();sel=i;moves=legal(st);K.fx.click();face(els[p.id],'h');els[p.id].classList.add('selp');}
    else{unsel();sel=-1;}
    marks();}
  function promote(ms){const c=st.turn;document.querySelector('.askbox')?.remove();const o=document.createElement('div');o.className='askbox';
    o.innerHTML=`<div class="dlg"><h3>${T.promo}</h3><div class="pad promo">${'qrbn'.split('').map(t=>`<button class="btn" data-t="${t}"><img src="${art(c,t,'h')}" alt=""><span>${T.names[t]}</span></button>`).join('')}</div></div>`;
    document.body.append(o);o.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{K.fx.click();o.remove();go(ms.find(m=>m.pr===b.dataset.t));});}

  /* one move, animated by the kind of animal */
  async function go(m){busy=true;sel=-1;$$('.pc.selp,.pc.worried').forEach(e=>{e.classList.remove('selp','worried');face(e,'n');});hist.push({st,capt:{w:[...capt.w],b:[...capt.b]},lastMv});
    const before=st;st=apply(st,m);keys.push(keyOf(st));lastMv=m;marks();
    await animateMove(before,m);
    if(m.x){capt[m.p.c].push(m.x);trays();}
    // the new position: check, mate, draws
    const ms=legal(st),chk=inCheck(st,st.turn);
    if(!ms.length)over=chk?{win:other(st.turn),text:T.mate(team(other(st.turn)))}:{text:T.stale};
    else if(st.half>=100)over={text:T.draw50};else if(keys.filter(k=>k===keys[keys.length-1]).length>=3)over={text:T.draw3};else if(insufficient(st.b))over={text:T.drawMat};
    marks();say();sky();
    if(chk&&!over){bubble(kingSq(st.b,st.turn),lang==='ar'?'كش!':'Check!','chkb');await roar(st.turn);}
    worries();
    busy=false;
    if(over)return finish();
    if(!human(st.turn))timer=setTimeout(cpu,350);}
  function cpu(){if(over)return;say();setTimeout(()=>{const m=think(st,cfg.level);if(m)go(m);},60);}
  function undo(){if(busy||!hist.length)return;clearTimeout(timer);
    const back=()=>{const h=hist.pop();st=h.st;capt=h.capt;lastMv=h.lastMv;keys.pop();};
    // against the computer, take back the computer's reply too, so it is your turn again
    back();if(cfg.mode==='cpu')while(hist.length&&!human(st.turn))back();
    over=null;sel=-1;K.fx.click();document.querySelector('.chwin')?.remove();draw();say();if(!human(st.turn))timer=setTimeout(cpu,350);}
  const sz=()=>$('#cbw').getBoundingClientRect().width/8;
  /* ---------------- more life for the little ones ---------------- */
  const bubble=(i,txt,cls='')=>{if(still)return;const [x,y]=xy(i),b=document.createElement('div');b.className='bub '+cls;b.textContent=txt;
    Object.assign(b.style,{left:(x+.5)*12.5+'%',top:y*12.5+'%'});$('#cbw').append(b);
    b.animate([{transform:'translate(-50%,-60%) scale(0)',opacity:0},{transform:'translate(-50%,-110%) scale(1.15)',opacity:1,offset:.25},{transform:'translate(-50%,-100%) scale(1)',opacity:1,offset:.8},{transform:'translate(-50%,-130%) scale(.9)',opacity:0}],{duration:cls?1600:1200,easing:'ease-out'}).onfinish=()=>b.remove();};
  const BOOM={ar:['بوم!','هوب!','طاخ!','واو!'],en:['POW!','BAM!','WHAM!','BOOM!']};
  function burst(i){if(still)return;const [x,y]=xy(i),d=document.createElement('div');d.className='burst';
    d.innerHTML=`<svg viewBox="-50 -50 100 100"><polygon points="${Array.from({length:24},(_,k)=>{const r=k%2?24:48,a=k*Math.PI/12;return (Math.cos(a)*r).toFixed(1)+','+(Math.sin(a)*r).toFixed(1);}).join(' ')}" fill="#ffd23f" stroke="#e63946" stroke-width="4"/></svg><b>${BOOM[lang][Math.random()*4|0]}</b>`;
    Object.assign(d.style,{left:(x+.5)*12.5+'%',top:(y+.5)*12.5+'%'});$('#cbw').append(d);
    d.animate([{transform:'translate(-50%,-50%) scale(0) rotate(-30deg)'},{transform:'translate(-50%,-50%) scale(1.25) rotate(8deg)',offset:.3},{transform:'translate(-50%,-50%) scale(1) rotate(0)',offset:.7,opacity:1},{transform:'translate(-50%,-50%) scale(1.1)',opacity:0}],{duration:950}).onfinish=()=>d.remove();}
  // footprints along the way: paws for the cats and meerkats, round pads for the elephant and the rhino
  function prints(m){if(still||m.p.t==='n')return;const [a,b]=xy(m.f),[c,d]=xy(m.t),n=Math.max(Math.abs(c-a),Math.abs(d-b)),ang=Math.atan2(d-b,c-a),deg=ang*180/Math.PI+90;
    for(let k=0;k<n;k++){const f=(k+.5)/n,side=(k%2?1:-1)*.13,e=document.createElement('i');e.className='print '+m.p.t;e.textContent=m.p.t==='b'||m.p.t==='r'?'●':'🐾';
      Object.assign(e.style,{left:(a+(c-a)*f+.5-side*Math.sin(ang))*12.5+'%',top:(b+(d-b)*f+.5+side*Math.cos(ang))*12.5+'%',transform:`translate(-50%,-50%) rotate(${deg}deg)`});
      setTimeout(()=>{const w=$('#cbw');if(!w)return;w.append(e);e.animate([{opacity:0},{opacity:.6,offset:.12},{opacity:0}],{duration:2800}).onfinish=()=>e.remove();},k*110+80);}}
  // your animals that can be taken get a worried face and tremble, so the child sees the danger
  function worries(){$$('.pc.worried').forEach(e=>{e.classList.remove('worried');if(!e.classList.contains('moving'))face(e,'n');});
    if(over||!human(st.turn))return;const me=st.turn,op=other(me);
    st.b.forEach((p,i)=>{if(!p||p.c!==me||p.t==='k')return;if(attacked(st.b,i,op)&&(!attacked(st.b,i,me)||VAL[p.t]>=500)){const e=els[p.id];if(e){e.classList.add('worried');face(e,'a');}}});}
  // the sky over the board: warm sun on Team Day's turn, moon and stars on Team Night's
  function sky(){const w=$('#cbw');if(!w)return;w.classList.toggle('night',st.turn==='b');w.classList.toggle('day',st.turn==='w');}
  let lifeT=0;
  function life(){clearInterval(lifeT);if(still)return;let n=0;
    lifeT=setInterval(()=>{if(!$('#cbw')){clearInterval(lifeT);return;}n++;
      if(!busy){const idle=Object.values(els).filter(e=>e.isConnected&&!/worried|selp|moving/.test(e.className));
        const e=idle[Math.random()*idle.length|0];
        if(e){face(e,'h');e.animate([{translate:'0 0'},{translate:'0 -18%'},{translate:'0 0'},{translate:'0 -9%'},{translate:'0 0'}],{duration:700,easing:'ease-out'});
          setTimeout(()=>{if(!/worried|selp|moving/.test(e.className))face(e,'n');},1100);}}
      if(n%5===0)visitor();},2000);}
  // now and then a butterfly or a bird crosses the board
  function visitor(){const w=$('#cbw');if(!w)return;const b=document.createElement('i');b.className='bfly';b.textContent=['🦋','🐦','🐝','🦋'][Math.random()*4|0];
    const W=w.clientWidth,H=w.clientHeight,y0=Math.random()*H*.8,dir=Math.random()<.5?1:-1,kf=[];
    for(let k=0;k<=12;k++){const f=k/12;kf.push({transform:`translate(${dir>0?-40+f*(W+80):W+40-f*(W+80)}px,${y0+Math.sin(f*Math.PI*3)*H*.07}px) scaleX(${dir>0?-1:1})`});}
    w.append(b);b.animate(kf,{duration:5500,easing:'linear'}).onfinish=()=>b.remove();}
  function confetti(host){if(still)return ()=>{};const cv=document.createElement('canvas');cv.className='conf';host.prepend(cv);const g=cv.getContext('2d'),W=cv.width=innerWidth,H=cv.height=innerHeight;
    const COL=['#e9c46a','#e76f51','#2a9d8f','#f4a261','#8ab17d','#e63946','#457b9d','#ffffff'];
    const P=Array.from({length:180},()=>({x:Math.random()*W,y:-20-Math.random()*H*.8,vx:(Math.random()-.5)*3,vy:2+Math.random()*3,r:4+Math.random()*5,a:Math.random()*6,va:(Math.random()-.5)*.3,c:COL[Math.random()*COL.length|0]}));
    let raf=0;const step=()=>{g.clearRect(0,0,W,H);for(const p of P){p.x+=p.vx+Math.sin(p.a)*.6;p.y+=p.vy;p.a+=p.va;if(p.y>H+20){p.y=-20;p.x=Math.random()*W;}
      g.save();g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle=p.c;g.fillRect(-p.r,-p.r/2,p.r*2,p.r*Math.abs(Math.cos(p.a))+1);g.restore();}raf=requestAnimationFrame(step);};step();
    return ()=>cancelAnimationFrame(raf);}

  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  function dust(i,n=6,big=1){if(still)return;const [x,y]=xy(i),s=sz(),L=$('#cbw');
    for(let k=0;k<n;k++){const d=document.createElement('i');d.className='dust';const a=Math.random()*Math.PI*2,r=s*(.25+Math.random()*.35)*big;
      Object.assign(d.style,{left:(x+.5)*12.5+'%',top:(y+.8)*12.5+'%',width:s*.32*big+'px',height:s*.32*big+'px'});L.append(d);
      d.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:.9},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(-50% + ${Math.sin(a)*r*.5-s*.1}px)) scale(1.4)`,opacity:0}],{duration:600+Math.random()*300,easing:'ease-out'}).onfinish=()=>d.remove();}}
  function shake(k=1){if(still)return;$('#cbw').animate([0,1,2,3,4,5].map(j=>({transform:`translate(${(j%2?1:-1)*3*k}px,${(j%3-1)*2*k}px)`})).concat([{transform:'none'}]),{duration:380});}
  async function knock(el,vx,vy,how,by){face(el,'a');if(still){el.remove();return;}const s=sz();
    const tray=$((by===(flip?'w':'b'))?'#trT':'#trB');
    if(how==='stomp'){await el.animate([{transform:'none'},{transform:'scale(1.15,.25) translateY(40%)',opacity:1},{transform:'scale(1.2,.1) translateY(60%)',opacity:0}],{duration:500,easing:'ease-in'}).finished;}
    else if(how==='bite'){await el.animate([{transform:'rotate(0)'},{transform:'rotate(-12deg)'},{transform:'rotate(12deg)'},{transform:'rotate(-8deg)'},{transform:'translateY(30%) rotate(80deg)',opacity:0}],{duration:600}).finished;}
    else{const a=el.getBoundingClientRect(),t=tray.getBoundingClientRect(),last=tray.lastElementChild?.getBoundingClientRect(),tx=(last?last.right+4:t.left+80)-a.left-a.width*.3,ty=t.top+t.height/2-a.top-a.height/2,up=s*(how==='charge'?2.6:1.8);
      await el.animate([{transform:'none'},{transform:`translate(${vx>=0?s*.4:-s*.4}px,${-s*.4}px) rotate(${vx>=0?40:-40}deg) scale(1.1)`,offset:.15},{transform:`translate(${tx*.5}px,${Math.min(ty,0)*.5-up}px) rotate(400deg) scale(.8)`,offset:.55},{transform:`translate(${tx}px,${ty}px) rotate(720deg) scale(.38)`}],{duration:950,easing:'cubic-bezier(.25,.6,.4,1)'}).finished;}
    el.remove();}
  const dur0=m=>({p:300,n:700,b:260,r:150,q:520,k:650}[m.p.t])*(['p','b','r'].includes(m.p.t)?Math.max(1,Math.abs((m.t>>3)-(m.f>>3)),Math.abs((m.t&7)-(m.f&7))):1);
  async function animateMove(before,m){const el=els[m.p.id],[fx0,fy0]=xy(m.f),[tx,ty]=xy(m.t),s=sz(),dx=(tx-fx0)*s,dy=(ty-fy0)*s,dist=Math.max(Math.abs(tx-fx0),Math.abs(ty-fy0));
    const victim=m.x&&els[m.x.id];face(el,'h');el.classList.add('moving');place(el,m.t);prints(m);
    if(victim){face(victim,'a');setTimeout(()=>bubble(m.xs,'😱'),Math.max(0,dur0(m)*.35));}
    voice(m.p,{dur:m.p.t==='p'?.4:1});
    const from=`translate(${-dx}px,${-dy}px)`;let kf,dur,how='fly';
    const t=m.p.t;
    if(still){kf=[{transform:from},{transform:'none'}];dur=200;}
    else if(t==='p'){dur=300*dist+150;kf=[];const hops=dist;for(let h=0;h<=hops*2;h++){const f=h/(hops*2);kf.push({transform:`translate(${-dx*(1-f)}px,${-dy*(1-f)+(h%2?-s*.28:0)}px)`});}how=m.x?'bite':'fly';}
    else if(t==='n'){dur=700;kf=[{transform:from},{transform:`translate(${-dx*.5}px,${-dy*.5-s*1.1}px) scale(1.3) rotate(${dx>0?-12:12}deg)`},{transform:'none'}];how='fly';}
    else if(t==='b'){dur=260*dist+200;kf=[];for(let h=0;h<=dist*2;h++){const f=h/(dist*2);kf.push({transform:`translate(${-dx*(1-f)}px,${-dy*(1-f)+(h%2?-s*.08:0)}px) rotate(${h%2?3:-3}deg)`});}how='stomp';}
    else if(t==='r'){dur=150*dist+420;kf=[{transform:from},{transform:`translate(${-dx*1.08}px,${-dy*1.08}px) scaleX(.9)`,offset:.3},{transform:'translate(0,0) scale(1.05)',offset:.92,easing:'ease-in'},{transform:'none'}];how='charge';}
    else if(t==='q'){dur=520;kf=[{transform:from},{transform:`${from} scale(1.1,.8)`,offset:.25},{transform:`translate(${-dx*.45}px,${-dy*.45-s*.6}px) scale(1.15)`,offset:.6},{transform:'none'}];how='fly';}
    else{dur=650;kf=[{transform:from},{transform:`translate(${-dx*.5}px,${-dy*.5}px) rotate(-5deg)`},{transform:'none'}];how='fly';}
    if(t==='r'&&!still){const n=Math.max(2,dist);for(let k=0;k<n;k++)setTimeout(()=>dust(m.f+((m.t-m.f)/Math.max(1,dist))*Math.min(k,dist),3,.8),130+k*120);}
    const anim=el.animate(kf,{duration:dur,easing:t==='r'?'linear':'ease-in-out'});
    let castle=null;if(m.cs){const row=m.p.c==='w'?7:0,[rf,rt]=m.cs==='K'?[7,5]:[0,3],rk=before.b[SQ(row,rf)],re=els[rk.id];
      castle=wait(250).then(()=>{const [a]=xy(SQ(row,rf)),[b]=xy(SQ(row,rt)),ddx=(b-a)*s;place(re,SQ(row,rt));face(re,'h');voice(rk,{dur:.8});
        return re.animate([{transform:`translateX(${-ddx}px)`},{transform:`translateX(${-ddx*1.1}px)`,offset:.25},{transform:'none'}],{duration:still?150:520,easing:'ease-in'}).finished.then(()=>{face(re,'n');dust(SQ(row,rt),5);});});}
    if(victim){await wait(dur*.78);thud();burst(m.xs);setTimeout(()=>bubble(m.t,['😋','💪','😎','🎉'][Math.random()*4|0]),500);const k=knock(victim,dx,dy,how,m.p.c);if(how==='charge')shake(1.2);await Promise.all([anim.finished,k]);}
    else await anim.finished;
    if(t==='b'){shake(.8);dust(m.t,6);thud();}else if(t==='n'||t==='q')dust(m.t,5);
    if(castle)await castle;
    if(m.pr){await morph(el,m);}
    el.classList.remove('moving');await wait(250);face(el,'n');}
  async function morph(el,m){K.fx.good();if(!still){dust(m.t,10,1.2);await el.animate([{transform:'rotate(0) scale(1)'},{transform:'rotate(360deg) scale(.6)'},{transform:'rotate(720deg) scale(1.2)'},{transform:'none'}],{duration:900}).finished;}
    el._p=st.b[m.t];face(el,'h');voice(el._p,{dur:1});await wait(500);}
  async function roar(c){const k=st.b[kingSq(st.b,c)],el=els[k.id];face(el,'a');voice(k,{dur:1.8,loud:1.3});shake(1.5);
    if(!still){const [x,y]=xy(kingSq(st.b,c)),r=document.createElement('i');r.className='ring';Object.assign(r.style,{left:(x+.5)*12.5+'%',top:(y+.5)*12.5+'%'});$('#cbw').append(r);
      r.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:1},{transform:'translate(-50%,-50%) scale(3)',opacity:0}],{duration:900}).onfinish=()=>r.remove();
      await el.animate([{transform:'scale(1)'},{transform:'scale(1.35)'},{transform:'scale(1.2) rotate(-4deg)'},{transform:'scale(1.3) rotate(4deg)'},{transform:'none'}],{duration:900}).finished;}
    await wait(300);face(el,'n');}


  /* ---------------- the opening film (Gemini characters animated with Claude); the light copy goes to phones and slow links, the 720p copy to big screens; if it cannot play, the drawn inspection below runs instead ---------------- */
  function introVideo(){if(still)return Promise.resolve(false);return new Promise(res=>{
    const o=document.createElement('div');o.className='intro';const nc=navigator.connection||{},hd=Math.min(screen.width,screen.height)>=700&&!nc.saveData&&!/2g|3g/.test(nc.effectiveType||'');
    o.innerHTML=`<video playsinline preload="auto" src="media/chess/intro${hd?'-hd':''}.mp4?v=${cv}"></video><div class="ailabel">${lang==='ar'?'مشهد معمول بالذكاء الاصطناعي':'AI-generated scene'}</div><button class="btn skipb">${lang==='ar'?'تخطّي ⏭':'Skip ⏭'}</button>`;
    document.body.append(o);K.hush(true);const v=o.querySelector('video');v.volume=Math.min(1,Math.max(.2,K.set().vol.animal));
    let ok=false,fin=false;
    const end=fb=>{if(fin)return;fin=true;clearTimeout(to);v.pause();K.hush(false);o.animate([{opacity:1},{opacity:0}],{duration:450}).onfinish=()=>{o.remove();res(fb);};};
    const to=setTimeout(()=>{if(!ok)end(true);},9000);
    v.addEventListener('playing',()=>{ok=true;},{once:true});v.addEventListener('ended',()=>end(false));v.addEventListener('error',()=>end(true));
    o.querySelector('.skipb').onclick=e=>{e.stopPropagation();K.fx.click();end(false);};
    v.play().catch(()=>{v.muted=true;v.play().catch(()=>end(true));});});}

  /* ---------------- the royal inspection: the army lines up, the lion and the lioness walk past, the lion roars, everyone runs to the board ---------------- */
  function royal(){if(still)return Promise.resolve();
    const armies=cfg.mode==='cpu'?[cfg.side]:['b','w'],W=innerWidth,H=innerHeight,o=document.createElement('div');o.className='royal';
    o.innerHTML=`<div class="rtitle">${lang==='ar'?'الاستعراض الملكي':'The Royal Inspection'}</div><div class="skiphint">${T.skip}</div>`;document.body.append(o);
    let skip=false;o.addEventListener('click',()=>{skip=true;});
    const bandH=H/armies.length,u=Math.min(bandH*.9,W*(W<H?.85:.62)),actors=[],kings=[],timers=[],later=(ms,f)=>timers.push(setTimeout(()=>{if(!skip)f();},ms));
    const put=(c,t,x,base,h,z)=>{const d=document.createElement('div');d.className='actor';Object.assign(d.style,{left:x+'px',top:base+'px',zIndex:z});
      const im=document.createElement('img');im.src=art(c,t,'body');im.alt='';im.style.height=h+'px';d.append(im);o.append(d);const a={d,im,c,t,x,base,h};actors.push(a);return a;};
    armies.forEach((c,bi)=>{const top=bi*bandH,band=document.createElement('div');band.className='band '+(c==='w'?'day':'night');Object.assign(band.style,{top:top+'px',height:bandH+'px'});o.append(band);
      const slot=i=>W*(.08+.84*(i+.5)/8),back=top+bandH-u*.40,front=top+bandH-u*.03,mid=top+bandH-u*.19;band.style.setProperty('--g',((back-top)/bandH*100).toFixed(1)+'%');
      ['r','n','b','','','b','n','r'].forEach((t,i)=>{if(t)put(c,t,slot(i),back,u*{r:.30,n:.36,b:.38}[t],2);});
      for(let i=0;i<8;i++)put(c,'p',slot(i),front,u*.27,5);
      const kx=W+u*.3;kings.push({k:put(c,'k',kx,mid,u*.46,4),q:put(c,'q',kx+u*.34,mid,u*.40,3),end:slot(4),endq:slot(3),slot});});
    return new Promise(done=>{
      // 1. the lion and the lioness walk slowly past the line, right to left
      const walk=5200;
      kings.forEach(K2=>{for(const [a,to,dl] of[[K2.k,K2.end,0],[K2.q,K2.endq,250]]){const dx=to-a.x,steps=14,kf=[];
          for(let k=0;k<=steps;k++)kf.push({transform:`translate(${dx*k/steps}px,${k%2?-a.h*.025:0}px) rotate(${k%2?-1.5:1.5}deg)`});
          a.d.animate(kf,{duration:walk,delay:dl,easing:'linear',fill:'forwards'});}
        // as the lion passes each animal, it salutes: the meerkats hop and lean, the big ones nod
        const speed=(K2.end-K2.k.x)/walk;actors.filter(a=>a.c===K2.k.c&&a.t!=='k'&&a.t!=='q').forEach(a=>{const at=(a.x-K2.k.x)/speed;if(at<0||at>walk)return;
          later(at,()=>{if(a.t==='p'){a.im.animate([{translate:'0 0',rotate:'0deg'},{translate:'0 -22%',rotate:'-12deg'},{translate:'0 -10%',rotate:'-12deg',offset:.6},{translate:'0 0',rotate:'0deg'}],{duration:700});if(Math.random()<.5)K.blip(2400,.05,'sine',1,0,500);}
            else{a.im.animate([{rotate:'0deg',scale:'1'},{rotate:'-6deg',scale:'1.06'},{rotate:'0deg',scale:'1'}],{duration:800});voice({c:a.c,t:a.t},{dur:.7,loud:.6});}});});});
      // 2. the lion steps forward and roars
      later(walk+400,()=>{kings.forEach(K2=>{K2.k.im.animate([{scale:'1'},{scale:'1.35'},{scale:'1.25'}],{duration:700,fill:'forwards'});
          const r=document.createElement('i');r.className='rring';Object.assign(r.style,{left:(K2.end-K2.k.h*.18)+'px',top:(K2.k.base-K2.k.h*.95)+'px'});o.append(r);r.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:1},{transform:'translate(-50%,-50%) scale(4)',opacity:0}],{duration:1100}).onfinish=()=>r.remove();});
        voice({c:armies[0],t:'k'},{dur:2,loud:1.4});o.animate([0,1,2,3,4,5,6,7].map(j=>({transform:`translate(${(j%2?1:-1)*6}px,${(j%3-1)*4}px)`})).concat([{transform:'none'}]),{duration:600});
        const sh=document.createElement('div');sh.className='rshout';sh.style.top=armies.length>1?'50%':'22%';sh.textContent=lang==='ar'?'إلى المعركة!':'To battle!';o.append(sh);
        sh.animate([{transform:'translate(-50%,-50%) scale(0)'},{transform:'translate(-50%,-50%) scale(1.2)',offset:.4},{transform:'translate(-50%,-50%) scale(1)'}],{duration:600,fill:'forwards'});});
      // 3. everyone runs to the board (off to the left); the rhinos make the ground shake
      later(walk+2300,()=>{actors.forEach(a=>{const far=-(a.x+a.h*1.2+40),dl=(a.t==='p'?500:a.t==='r'?250:0)+Math.random()*250,dur=a.t==='r'?900:a.t==='p'?1100:1000,kf=[];
          for(let k=0;k<=8;k++)kf.push({transform:`translate(${far*k/8}px,${k%2?-a.h*.07:0}px)`});
          a.d.getAnimations().forEach(x=>x.commitStyles?.());a.d.getAnimations().forEach(x=>x.cancel());
          a.d.animate(kf,{duration:dur,delay:dl,easing:'ease-in',fill:'forwards'});
          if(a.t==='r')setTimeout(()=>{if(!o.isConnected)return;o.animate([0,1,2,3,4,5].map(j=>({transform:`translate(${(j%2?1:-1)*5}px,${(j%3-1)*5}px)`})).concat([{transform:'none'}]),{duration:500});thud();},dl+200);});
        o.querySelector('.rshout')?.remove();});
      const end=()=>{timers.forEach(clearTimeout);o.animate([{opacity:1},{opacity:0}],{duration:450}).onfinish=()=>{o.remove();done();};};
      const t=setTimeout(end,walk+3900);o.addEventListener('click',()=>{clearTimeout(t);end();},{once:true});});}

  /* the opening: the two armies run onto the board, then both lions roar */
  async function opening(after){busy=true;say();let skip=false;const tapSkip=()=>{skip=true;};
    const hint=document.createElement('div');hint.className='skiphint';hint.textContent=T.skip;$('#cbw').append(hint);$('#cbw').addEventListener('click',tapSkip,{once:true,capture:true});
    if(!still){const s=sz(),list=[];st.b.forEach((p,i)=>{if(p)list.push([p,i]);});
      const anims=list.map(([p,i],n)=>{const el=els[p.id],[x,y]=xy(i),fromY=(y<4?-(y+2):(10-y))*s,fromX=(3.5-x)*s*.6;face(el,'h');
        const delay=after?(p.t==='p'?750:0)+(Math.abs(3.5-x)*60)+(Math.random()*100):(p.t==='p'?0:500)+(Math.abs(3.5-x)*80)+(Math.random()*120);
        return el.animate([{transform:`translate(${fromX}px,${fromY}px)`,opacity:0},{transform:`translate(${fromX*.5}px,${fromY*.5-s*.3}px)`,opacity:1,offset:.45},{transform:`translate(${fromX*.2}px,${fromY*.2}px)`,offset:.7},{transform:'translateY(-12%)',offset:.85},{transform:'none'}],{duration:900,delay,easing:'ease-out',fill:'backwards'});});
      await Promise.race([Promise.all(anims.map(a=>a.finished)),new Promise(r=>{const t=setInterval(()=>{if(skip){clearInterval(t);r();}},50);})]);
      if(after&&!skip)list.forEach(([p,i],n)=>{if(p.t==='r')anims[n].finished.then(()=>{shake(1.3);dust(i,7,1.1);thud();});});
      await Promise.race([Promise.all(anims.map(a=>a.finished)),new Promise(r=>{const t=setInterval(()=>{if(skip){clearInterval(t);r();}},50);})]);
      anims.forEach(a=>a.finish());
      if(!skip&&!after){const wave=[];st.b.forEach((p,i)=>{if(p&&p.t==='p'){const [x]=xy(i);wave.push(els[p.id].animate([{translate:'0 0',rotate:'0deg'},{translate:'0 -25%',rotate:'-10deg'},{translate:'0 0',rotate:'0deg'}],{duration:420,delay:x*70}));}});K.fx.good();await Promise.all(wave.map(a=>a.finished));
        for(const c of['w','b']){const k=st.b[kingSq(st.b,c)];face(els[k.id],'a');voice(k,{dur:1.4});els[k.id].animate([{transform:'scale(1)'},{transform:'scale(1.4)'},{transform:'none'}],{duration:700});shake(1);await wait(650);}}
      Object.values(els).forEach(e=>face(e,'n'));}
    hint.remove();busy=false;say();if(!human(st.turn))timer=setTimeout(cpu,300);}

  /* the end: the winning army jumps for joy; the losing lion bows */
  async function finish(){const w=over.win;
    if(w){const lk=st.b[kingSq(st.b,other(w))],le=els[lk.id];face(le,'a');if(!still)le.animate([{transform:'none'},{transform:'rotate(-25deg) translateY(12%) scale(.85)',filter:'grayscale(.8)'}],{duration:900,fill:'forwards'});
      const wk=st.b[kingSq(st.b,w)];voice(wk,{dur:2,loud:1.3});Object.values(els).forEach(e=>{if(e._p.c===w&&e.isConnected){face(e,'h');if(!still)e.animate([{transform:'none'},{transform:'translateY(-22%)'},{transform:'none'}],{duration:450,iterations:4,delay:Math.random()*300});}});
      await wait(1200);}
    const youWon=cfg.mode==='cpu'&&w===cfg.side,youLost=cfg.mode==='cpu'&&w&&w!==cfg.side;
    if(cfg.mode==='cpu')K.record('chess',youWon?cfg.level+1:0);else K.record('chess',w?1:0);
    if(youLost){K.fx.bad();}else if(w)K.fx.fanfare();else K.fx.win();
    if(youWon)K.say?.(K.line('chessWin'));else if(youLost)K.say?.(K.line('chessLose'));
    const o=document.createElement('div');o.className='chwin';o.setAttribute('role','status');
    const army=w||'w';o.innerHTML=`<div class="cup">${w?`<div class="chparade">${'pnbkqbnr'.split('').filter((t,i,a)=>a.indexOf(t)===i).map((t,i)=>`<img src="${art(army,t,'body')}" style="animation-delay:${i*.12}s" class="${t==='k'?'king':''}" alt="">`).join('')}</div>`:''}
      <h3>${youWon?T.youWin:youLost?T.youLose:over.text}</h3>${youWon||youLost?`<p>${over.text}</p>`:''}
      <div class="row" style="justify-content:center"><button class="btn primary" id="cAgain">${T.again}</button><button class="btn" id="cSetup">${T.setup}</button><button class="btn" id="cShut">✕</button></div></div>`;
    document.body.append(o);const stopC=w&&!youLost?confetti(o):()=>{};
    o.querySelectorAll('button').forEach(b=>b.addEventListener('click',stopC));
    o.querySelector('#cAgain').onclick=()=>{K.fx.click();o.remove();reset();draw();opening();};
    o.querySelector('#cSetup').onclick=()=>{K.fx.click();o.remove();setup();};
    o.querySelector('#cShut').onclick=()=>{K.fx.click();o.remove();};}

  setup();
};
window.WadiChess.engine={initial,legal,apply,inCheck,think,keyOf};
})();
