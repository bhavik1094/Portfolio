// Optional artwork regeneration. The production build uses the checked-in JPEGs and icons.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { copies, photo } from './seo-pages.mjs';

const requireTool = createRequire(join(resolve(process.env.PORTFOLIO_BENCH_MODULES), 'resolve.cjs'));
const browser = await requireTool('puppeteer-core').launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:true});
const data = (file,type) => 'data:'+type+';base64,'+readFileSync(file).toString('base64');
const webp = file => data('public/'+file,'image/webp');
const font = data('src/assets/fonts/manrope-latin.woff2','font/woff2');
const mark = data('public/brand.svg','image/svg+xml');
const cardCss = `
@font-face{font-family:Manrope;src:url(${font});font-weight:200 800}
*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:#121315;color:#f0ebe3;font-family:Manrope,sans-serif;position:relative;overflow:hidden}
body:before{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#101113f5,#121315cc 58%,#10111340),url(${webp('media/hero-poster.webp')}) center/cover}
header,footer,.copy,.visual{position:absolute}header,footer{left:58px;right:58px;display:flex;align-items:center;justify-content:space-between}
header{top:36px;font-size:20px;color:#d8d3c9}header span{display:flex;align-items:center;gap:14px}header img{width:43px;height:43px}
.copy{z-index:1;left:58px;width:570px;top:50%;transform:translateY(-48%)}h1{margin:15px 0 22px;font-size:70px;font-weight:750;letter-spacing:-.064em;line-height:.99;text-wrap:balance}
.home h1{font-size:100px;line-height:.88;letter-spacing:-.07em;background:linear-gradient(155deg,#fffffc 15%,#cccbc9 42%,#eee9e0 55%,#a7a4a2);-webkit-background-clip:text;color:transparent}
.eyebrow{color:#d3b385;font-size:18px;font-weight:650;letter-spacing:.12em;text-transform:uppercase}p{margin:0;color:#dbd5cc;font-size:26px}
.visual{right:58px;width:472px;top:135px;bottom:102px;display:grid;align-content:center;justify-items:center}
.visual img{width:100%;max-height:370px;object-fit:contain;filter:drop-shadow(0 18px 26px #0009)}.home .visual img{height:382px;width:298px;object-fit:cover;object-position:center 22%;border:1px solid #a9a09366}
footer{bottom:34px;padding-top:18px;border-top:1px solid #b5b0a244;color:#c4bfb6;font-size:19px}
`;
try {
  const page=await browser.newPage();
  mkdirSync('public/social',{recursive:true});
  await page.setViewport({width:1200,height:630,deviceScaleFactor:1});
  for (const p of [null,...copies.en.projects.items]) {
    const id=p?.id || 'bhavik-patel';
    if (process.argv[2] && process.argv[2] !== id) continue;
    const image=p?photo(id):'media/bhavik-patel-800.webp';
    const title=p?p.title.replace('E-commerce','<span style="white-space:nowrap">E-commerce</span>'):'BHAVIK<br>PATEL';
    const tech=p?p.technologies.slice(0,3).join(' · '):'React &amp; ASP.NET Core';
    await page.setContent(`<style>${cardCss}</style><body class="${p?'project':'home'}"><header><span><img src="${mark}">Bhavik Patel</span><span>${p?'Selected work':'Engineering portfolio'}</span></header>
    <div class="copy"><div class="eyebrow">${p?p.scope:'Senior Software Engineer'}</div><h1>${title}</h1><p>${tech}</p></div>
    <div class="visual"><img src="${webp(image)}"></div><footer><span>${p?'Bhavik Patel · Software Engineering':'SaaS dashboards · E-commerce · Partner APIs'}</span><span>${p?'Project case study':'Selected work'}</span></footer></body>`);
    await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()));});
    await page.screenshot({path:'public/social/'+id+'.jpg',type:'jpeg',quality:88});
  }
  if (!process.argv[2]) await renderIcons(page);
} finally { await browser.close(); }

async function renderIcons(page) {
  const icons = [];
  for (const size of [16,32,48,180,192,512]) {
    await page.setViewport({width:size,height:size,deviceScaleFactor:1});
    await page.setContent(`<body style="margin:0;background:#121416"><img width="${size}" height="${size}" src="${mark}"></body>`);
    await page.evaluate(()=>document.images[0].decode());
    const png=Buffer.from(await page.screenshot({type:'png'}));
    if (size < 100) icons.push({size,png});
    else writeFileSync('public/'+(size===180?'apple-touch-icon':'logo'+size)+'.png',png);
  }
  const header=Buffer.alloc(6+16*icons.length);
  header.writeUInt16LE(1,2); header.writeUInt16LE(icons.length,4);
  let offset=header.length;
  icons.forEach(({size,png},i)=>{
    const pos=6+16*i;
    header[pos]=header[pos+1]=size;
    header.writeUInt16LE(1,pos+4);header.writeUInt16LE(32,pos+6);
    header.writeUInt32LE(png.length,pos+8);header.writeUInt32LE(offset,pos+12);
    offset+=png.length;
  });
  writeFileSync('public/favicon.ico',Buffer.concat([header,...icons.map(icon=>icon.png)]));
}
