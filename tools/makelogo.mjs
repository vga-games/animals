// The game's logo: the Mishkat star (its colours and gold frame) with a laughing animal face in the middle.
// Writes icons/logo.svg (the face inside it, so it stands alone) and the PNG icons, drawn by headless Edge.
// usage: node tools/makelogo.mjs [animal id, default lion]        then: node tools/build.mjs
import fs from 'node:fs';import {browser} from '../extras/trailer/cdp.mjs';
const id=process.argv[2]||'lion',Z=+(process.argv[3]||1.4); // Z: zoom, so the soft frame around the face picture stays outside the circle
const face='data:image/jpeg;base64,'+fs.readFileSync(`media/face/${id}.jpg`).toString('base64');
const STAR='500,76 624.4,199.7 799.8,200.2 800.3,375.6 924,500 800.3,624.4 799.8,799.8 624.4,800.3 500,924 375.6,800.3 200.2,799.8 199.7,624.4 76,500 199.7,375.6 200.2,200.2 375.6,199.7';
// pad: room around the star (0 for the plain logo; more for icons that systems cut round)
const svg=(bg,pad=0)=>{const v=40-pad,s=920+2*pad;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v} ${v} ${s} ${s}" role="img" aria-label="حيوانات فرحة · مشكاة">
${bg?`<rect x="${v}" y="${v}" width="${s}" height="${s}" fill="${bg}"/>`:''}<clipPath id="f"><circle cx="500" cy="500" r="262"/></clipPath>
<polygon points="${STAR}" fill="#0a4a50" stroke="#D9B15C" stroke-width="18" stroke-linejoin="round"/>
<image href="${face}" x="${500-Z*262}" y="${500-Z*262}" width="${Z*524}" height="${Z*524}" clip-path="url(#f)" preserveAspectRatio="xMidYMid slice"/>
<circle cx="500" cy="500" r="262" fill="none" stroke="#D9B15C" stroke-width="16"/></svg>`;};
fs.writeFileSync('icons/logo.svg',svg(''));
const b=await browser();
for(const [file,size,bg,pad] of[['icon-512.png',512,'#eef5d9',40],['icon-192.png',192,'#eef5d9',40],['icon-180.png',180,'#eef5d9',40],['icon-maskable-512.png',512,'#eef5d9',100]]){
  await b.size(size,size,!bg);
  await b.go('data:text/html;base64,'+Buffer.from(`<body style="margin:0">${svg(bg,pad).replace('<svg ',`<svg width="${size}" height="${size}" `)}</body>`).toString('base64'),600);
  await b.shot('icons/'+file);console.log('icons/'+file);}
await b.close();
