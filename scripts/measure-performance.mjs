// Install Lighthouse in an external directory and set PORTFOLIO_BENCH_MODULES to its node_modules.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, relative } from 'node:path';
import { gzipSync } from 'node:zlib';
import { setTimeout as delay } from 'node:timers/promises';
import assert from 'node:assert/strict';

const modules = process.env.PORTFOLIO_BENCH_MODULES;
const requireTool = createRequire(join(resolve(modules), 'resolve.cjs'));
const { default: lighthouse } = await import(pathToFileURL(requireTool.resolve('lighthouse')));
const { default: desktop } = await import(pathToFileURL(join(modules, 'lighthouse/core/config/desktop-config.js')));
const puppeteer = requireTool('puppeteer-core');
const output = resolve(process.argv[2]);
const url = process.env.PORTFOLIO_QA_URL || 'http://127.0.0.1:4176/Portfolio/';
const launch = () => puppeteer.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless:true, args:['--enable-unsafe-swiftshader','--disable-background-networking','--hide-scrollbars']});
mkdirSync(output, {recursive:true});
const store = (file, data) => writeFileSync(join(output,file+'.json'), JSON.stringify(data,null,2));
const html = readFileSync('dist/index.html','utf8');
const inventory = dir => readdirSync(dir,{withFileTypes:true}).flatMap(e => e.isDirectory() ? inventory(join(dir,e.name)) : [join(dir,e.name)]);
store('inventory',inventory('dist').filter(f=>/\.(js|css|woff2|webm|webp|avif|png|jpe?g|svg|ico)$/i.test(f)).map(f=>{
  const file=relative('dist',f).replaceAll('\\','/');
  return {file,bytes:statSync(f).size,...(/\.(js|css)$/.test(file)?{gzip:gzipSync(readFileSync(f)).length,entry:html.includes(file)}:{})};
}));
for (let round=1; round<=3; round++) {
  for (const form of ['desktop','mobile']) {
    const browser=await launch();
    try {
      const result=await lighthouse(url,{port:Number(new URL(browser.wsEndpoint()).port),onlyCategories:['performance'],logLevel:'error'},form==='desktop'?desktop:undefined);
      const lhr=result.lhr, a=lhr.audits;
      assert.ok(!lhr.runtimeError,JSON.stringify(lhr.runtimeError));
      const metrics=Object.fromEntries(['first-contentful-paint','largest-contentful-paint','cumulative-layout-shift','total-blocking-time','mainthread-work-breakdown','bootup-time','speed-index'].map(key=>[key,a[key]?.numericValue]));
      const data={form,round,score:Math.round(lhr.categories.performance.score*100),metrics,lighthouse:lhr.lighthouseVersion,chrome:lhr.userAgent,throttling:lhr.configSettings.throttling,screen:lhr.configSettings.screenEmulation,method:lhr.configSettings.throttlingMethod,
        breakdown:a['mainthread-work-breakdown'].details.items,requests:a['network-requests'].details.items.map(({url,resourceType,networkRequestTime,networkEndTime,transferSize,resourceSize,statusCode})=>({url,resourceType,networkRequestTime,networkEndTime,transferSize,resourceSize,statusCode})),
        lcp:a['lcp-breakdown-insight']?.details, diagnostics:a.diagnostics?.details?.items, warnings:lhr.runWarnings};
      store(form+'-'+round,data);
      console.log(form,round,data.score,JSON.stringify(metrics));
    } finally {await browser.close();}
  }
}
const browser=await launch();
try {
  const page=await browser.newPage();
  await page.setViewport({width:1440,height:900,deviceScaleFactor:1});
  await page.evaluateOnNewDocument(()=>{
    const data=window.bench={draws:0,triangles:0};
    for(const method of ['drawElements','drawArrays']){
      const original=WebGL2RenderingContext.prototype[method];
      WebGL2RenderingContext.prototype[method]=function(...args){
        data.draws++;
        if(args[0]===this.TRIANGLES) data.triangles+=args[method==='drawElements'?1:2]/3;
        return original.apply(this,args);
      };
    }
    document.addEventListener('playing',e=>{if(e.target.tagName==='VIDEO' && !data.firstPlayingMs)data.firstPlayingMs=Math.round(performance.now());},true);
  });
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.waitForSelector('#home[data-scene="ready"]');
  const sample=()=>page.evaluate(()=>new Promise(resolve=>{
    const times=[];const initial={...window.bench};
    const tick=t=>{times.push(t);if(t-times[0]<1600)return requestAnimationFrame(tick);
      const gaps=times.slice(1).map((v,i)=>v-times[i]).sort((a,b)=>a-b);
      resolve({count:gaps.length,median:gaps[Math.floor(gaps.length*.5)],p95:gaps[Math.floor(gaps.length*.95)],draws:bench.draws-initial.draws,triangles:bench.triangles-initial.triangles});};
    requestAnimationFrame(tick);
  }));
  const opening=await sample(); await delay(800);
  const rest=await sample();
  await page.evaluate(()=>document.querySelector('.work-scroll-rail').scrollIntoView({behavior:'instant'}));
  await delay(250);
  const moving=sample();
  for(let i=0;i<18;i++){await page.mouse.wheel({deltaY:44});await delay(55);}
  const project=await moving;
  const media=await page.evaluate(()=>({firstPlayingMs:bench.firstPlayingMs,paused:document.querySelector('video')?.paused,mode:document.querySelector('#home').dataset.scene}));
  store('frames',{opening,rest,project,media});
} finally {await browser.close();}
