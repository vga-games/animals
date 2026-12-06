/* حيوانات فرحة — the Google account: sign-in through Supabase Auth, the free week, and the paid access set from the Mishkat admin panel.
   Plain fetch calls (no library), so the game stays small and works offline with the last known state. Tables: supabase/animals.sql */
window.ACCT=(()=>{
'use strict';
const SB='https://uakmtakkctlkjvuityug.supabase.co';
const KEY='sb_publishable_qHWTZdtAJgTlYMmYuGq2mA_6nE8nX-J'; // publishable by nature; the database functions do the guarding
const SK='wadi.auth',CK='wadi.acct',PK='wadi.price';
const get=k=>{try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}};
const put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const H=t=>({apikey:KEY,Authorization:'Bearer '+(t||KEY),'Content-Type':'application/json'});
let ses=get(SK),lastErr='';

// back from Google: the tokens come after '#' in the address
(()=>{const h=new URLSearchParams(location.hash.slice(1));
  if(h.get('access_token')){ses={at:h.get('access_token'),rt:h.get('refresh_token'),exp:Date.now()+(+h.get('expires_in')||3600)*1000};put(SK,ses);put(CK,null);}
  else if(h.get('error'))lastErr=h.get('error_description')||h.get('error');
  if(h.get('access_token')||h.get('error'))history.replaceState(null,'',location.pathname+location.search);})();

async function token(){
  if(!ses)return null;
  if(Date.now()<ses.exp-60000)return ses.at;
  const r=await fetch(SB+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:H(),body:JSON.stringify({refresh_token:ses.rt})});
  if(!r.ok){if(r.status>=400&&r.status<500){ses=null;put(SK,null);put(CK,null);return null;}throw new Error('net');}
  const j=await r.json();ses={at:j.access_token,rt:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1000};put(SK,ses);return ses.at;
}
// state from saved dates, for when there is no internet
function fromCache(c){if(!c)return {state:'none'};const now=Date.now();
  const state=c.state==='blocked'?'blocked':c.paid_until&&Date.parse(c.paid_until)>now?'paid':c.trial_ends_at&&Date.parse(c.trial_ends_at)>now?'trial':'expired';
  return {...c,state,offline:true};}

async function status(){
  if(!ses)return {state:'none',error:lastErr};
  try{
    const t=await token();if(!t)return {state:'none'};
    const r=await fetch(SB+'/rest/v1/rpc/animals_status',{method:'POST',headers:H(t),body:'{}'});
    if(r.status===401){ses=null;put(SK,null);put(CK,null);return {state:'none'};}
    if(!r.ok){const c=get(CK);return c?fromCache(c):{state:'none',error:(await r.json().catch(()=>({}))).message||String(r.status)};}
    const j=await r.json();put(CK,j);return j;
  }catch(e){return fromCache(get(CK));}
}
async function pricing(){
  try{const r=await fetch(SB+'/rest/v1/animals_pricing?select=*',{headers:H()});if(r.ok){const j=(await r.json())[0]||null;put(PK,j);return j;}}catch(e){}
  return get(PK);
}
function signIn(){location.href=SB+'/auth/v1/authorize?provider=google&redirect_to='+encodeURIComponent(location.origin+location.pathname);}
function signOut(){const t=ses?.at;if(t)fetch(SB+'/auth/v1/logout',{method:'POST',headers:H(t)}).catch(()=>{});ses=null;put(SK,null);put(CK,null);}
// messages to the Mishkat admin, with a photo of the payment receipt (supabase/animals-messages.sql)
const rpc=async(name,body={})=>{const t=await token();if(!t)throw new Error('signin');
  const r=await fetch(SB+'/rest/v1/rpc/'+name,{method:'POST',headers:H(t),body:JSON.stringify(body)});
  const j=await r.json().catch(()=>null);if(!r.ok)throw new Error(j?.message||String(r.status));return j;};
const uid=t=>{try{return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub;}catch(e){return null;}};
// the photo is made smaller first (longest side 1600px, JPEG), so it uploads fast on a phone
async function shrink(file){const bmp=await createImageBitmap(file).catch(()=>null);if(!bmp)return file;
  const k=Math.min(1,1600/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);
  c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);return await new Promise(r=>c.toBlob(b=>r(b||file),'image/jpeg',.82));}
async function sendMessage(body,plan,file){
  let path=null;
  if(file){const t=await token();if(!t)throw new Error('signin');const blob=await shrink(file);
    path=`${uid(t)}/${Date.now()}.jpg`;
    const r=await fetch(`${SB}/storage/v1/object/animals-receipts/${path}`,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+t,'Content-Type':'image/jpeg'},body:blob});
    if(!r.ok)throw new Error((await r.json().catch(()=>({}))).message||'upload '+r.status);}
  return rpc('animals_send_message',{p_body:body,p_plan:plan,p_receipt:path});
}
const myMessages=()=>rpc('animals_my_messages');
return {status,pricing,signIn,signOut,signedIn:()=>!!ses,sendMessage,myMessages};
})();
