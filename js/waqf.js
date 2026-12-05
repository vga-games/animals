/* Pausal reading (waqf) for diacritized Arabic: the word right before ، . ! ؟ ? : ؛ ends in sukun
   instead of a short vowel or tanween (صَحِيحَةٌ. → صَحِيحَةْ.), and tanween on a final alif becomes fatha (جِدًّا → جِدَّا).
   The source texts keep their full endings; this runs on top of them. Turn it on or off in tools/waqf.json, then run tools/build.mjs.
   Used by the game (when WADI.waqf is true) and by the tools that write the recording script. */
window.WAQF=(()=>{
  const M='ً-ْٰ',SH='ّ',SK='ْ',FT='َ',TF='ً';
  const word=new RegExp(`([\\u0621-\\u064A${M}]+)([»"')]*)(?=[،.!؟?:؛])`,'g'),
    split=new RegExp(`^(.*?)([\\u0621-\\u064A])([${M}]*)$`),endMarks=new RegExp(`[${M}]*$`);
  function one(w){const t=w.match(split);if(!t)return w;const [,pre,L,mk]=t;
    if((L==='ا'||L==='ى')&&!mk){                       // tanween fath carried on the letter before a final alif
      if(pre.includes(TF)&&endMarks.exec(pre)[0].includes(TF))return pre.replace(endMarks,m=>m.replace(TF,FT))+L;
      return w;}                                       // long vowel ending: فِي، عَلَى
    if(L==='ا'&&mk===TF)return pre.replace(endMarks,m=>m.includes(SH)?SH+FT:FT)+L;
    if('وي'.includes(L)&&!mk)return w;
    return pre+L+(mk.includes(SH)?SH:'')+SK;}
  return s=>typeof s==='string'?s.replace(word,(m,w,q)=>one(w)+q):s;
})();
