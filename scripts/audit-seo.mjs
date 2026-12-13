// Run against the primary-domain production build. See SEO_REPORT.md for the external browser tools.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';
import { projectMetadata } from '../src/seo/projects.mjs';
import { pages } from './seo-pages.mjs';
import { languages, route } from '../src/seo/routes.mjs';

const base=process.env.PORTFOLIO_QA_URL || 'http://127.0.0.1:4187/';
const origin=new URL(process.env.SITE_URL || 'https://portfolio-one-chi-o4gkv1v1wf.vercel.app').href;
const output=process.env.PORTFOLIO_QA_OUTPUT || 'artifacts/phase9';
mkdirSync(output,{recursive:true});
const modules=resolve(process.env.PORTFOLIO_BENCH_MODULES);
const tool=createRequire(join(modules,'resolve.cjs'));
const puppeteer=tool('puppeteer-core');
const launch=()=>puppeteer.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking']});
const store=(name,result)=>writeFileSync(join(output,name+'.json'),JSON.stringify(result,null,2));

async function htmlAudit() {
  const sitemap=await fetch(base+'sitemap.xml');
  assert.equal(sitemap.status,200);
  const xml=new JSDOM(await sitemap.text(),{contentType:'text/xml'}).window.document;
  assert.deepEqual([...xml.querySelectorAll('loc')].map(e=>e.textContent),pages.map(p=>origin+p.path));
  assert.ok((await (await fetch(base+'robots.txt')).text()).includes('Sitemap: '+origin+'sitemap.xml'));
  const checked=[], resources=new Set(), links=[];
  for (const {path,lang,id} of pages) {
    const response=await fetch(base+path);
    assert.equal(response.status,200,path);
    const dom=new JSDOM(await response.text(),{url:base+path});
    const d=dom.window.document;
    assert.equal(d.documentElement.lang,lang);
    assert.equal(d.querySelectorAll('h1').length,1);
    const tags=selector=>d.querySelector(selector);
    assert.equal(tags('link[rel="canonical"]').href,origin+path);
    assert.match(tags('meta[name="robots"]').content,/^index,/);
    assert.equal(tags('meta[property="og:url"]').content,origin+path);
    for(const property of ['og:title','og:description','og:image','og:image:alt','og:locale']) assert.ok(tags('meta[property="'+property+'"]').content);
    assert.equal(tags('meta[name="twitter:card"]').content,'summary_large_image');
    assert.equal(tags('meta[name="description"]').content,tags('meta[property="og:description"]').content);
    assert.equal(tags('meta[property="og:title"]').content,d.title);
    const art=tags('meta[property="og:image"]').content;
    assert.ok(art.startsWith(origin+'social/'));
    resources.add(art.replace(origin,base));
    const graph=JSON.parse(tags('script[type="application/ld+json"]').textContent);
    assert.equal(graph['@context'],'https://schema.org');
    assert.ok(graph['@graph'].every(n=>n['@type'] && n['@id'].startsWith(origin)));
    if (id) {
      assert.equal(graph['@graph'][0].mainEntity['@id'],graph['@graph'][1]['@id']);
      assert.equal(graph['@graph'][2].itemListElement[1].item,origin+path);
    } else {
      assert.equal(graph['@graph'][2].mainEntity['@id'],graph['@graph'][1]['@id']);
      for(const section of ['about','skills','experience','projects','services','contact']) assert.ok(tags('#'+section).textContent.trim().length>15);
      assert.equal(tags('#projects').querySelectorAll('h3 a').length,Object.keys(projectMetadata).length);
    }
    for(const code of [...Object.keys(languages),'x-default']) {
      assert.equal(tags('link[hreflang="'+code+'"]').href,origin+route(code==='x-default'?'en':code,id));
    }
    let level=0;
    for(const h of d.querySelectorAll('h1,h2,h3,h4')) { const n=Number(h.tagName[1]);assert.ok(n<=level+1,path+' '+h.textContent);level=n; }
    for(const img of d.images) {assert.ok(img.hasAttribute('alt'),path);resources.add(img.src);}
    for(const el of d.querySelectorAll('link[rel="stylesheet"],script[src],link[rel="icon"],link[rel="manifest"],link[rel="apple-touch-icon"]')) resources.add(el.src||el.href);
    for(const a of d.querySelectorAll('a[href]')) {
      if(a.href.startsWith(base)) links.push(a.href);
    }
    checked.push({path,lang,title:d.title,description:tags('meta[name="description"]').content,types:graph['@graph'].map(n=>n['@type'])});
    dom.window.close();
  }
  const targetDocs = new Map();
  for(const href of new Set(links)){
    const [url,fragment]=href.split('#');
    if(!targetDocs.has(url)){
      const r=await fetch(url);assert.equal(r.status,200,href);
      targetDocs.set(url,r.headers.get('content-type')?.includes('html')?new JSDOM(await r.text()).window.document:null);
    }
    if(fragment) assert.ok(targetDocs.get(url)?.getElementById(decodeURIComponent(fragment)),href);
  }
  for(const url of resources){const r=await fetch(url);assert.equal(r.status,200,url);assert.ok(!r.headers.get('content-type')?.includes('text/html'),url);}
  assert.equal((await fetch(base+'projects/missing-case/')).status,404);
  store('html',{pages:checked,internalTargets:new Set(links).size,assets:resources.size,unknownStatus:404});
}

async function browsing() {
  const browser=await launch();
  try {
    const page=await browser.newPage();
    await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
    await page.setJavaScriptEnabled(false);
    await page.goto(base+'gu/');
    await page.click('#projects a[href*="luxora-ecommerce"]');
    await page.waitForSelector('.reader-lead');
    assert.equal(await page.title(),(await page.$eval('meta[property="og:title"]',el=>el.content)));
    assert.ok(await page.$eval('html',el=>el.lang==='gu' && el.scrollWidth<=innerWidth));
    const mobilePages=[];
    for (const {path} of pages) {
      await page.goto(base+path);
      await page.evaluate(()=>document.fonts.ready);
      assert.ok(await page.$eval('html',el=>el.scrollWidth<=innerWidth),path+' mobile overflow');
      mobilePages.push(path);
    }
    await page.goto(base+'projects/luxora-ecommerce/');
    await page.screenshot({path:join(output,'case-mobile.webp'),type:'webp',quality:80});
    await page.setJavaScriptEnabled(true);
    await page.goto(base+'fr/projects/invoiceflow-ui/');
    await page.click('[data-theme-toggle]');
    const theme=await page.$eval('html',el=>el.dataset.theme);
    assert.equal(theme,'light');
    await page.click('summary');
    await page.click('a[hreflang="ja"]');
    await page.waitForSelector('html[lang="ja"]');
    assert.equal(await page.$eval('html',el=>el.dataset.theme),'light');
    await page.setViewport({width:1440,height:900,isMobile:false,hasTouch:false});
    await page.goto(base+'projects/invoiceflow-ui/');
    await page.screenshot({path:join(output,'case-desktop.webp'),type:'webp',quality:80});
    const images=[];
    for (const {id} of pages.filter(p=>p.lang==='en')) {
      const src='social/'+(id || 'bhavik-patel')+'.jpg';
      const size=await page.evaluate(async url=>{const img=new Image();img.src=url;await img.decode();return [img.naturalWidth,img.naturalHeight];},base+src);
      assert.deepEqual(size,[1200,630]);images.push(src);
    }
    store('browser',{javascriptDisabledGujaratiCase:true,translatedCaseNavigation:true,persistedTheme:theme,mobileOverflow:false,mobilePagesChecked:mobilePages.length,images});
  } finally {await browser.close();}
}

async function audits() {
  const {default:lighthouse}=await import(pathToFileURL(tool.resolve('lighthouse')));
  const {default:desktop}=await import(pathToFileURL(join(modules,'lighthouse/core/config/desktop-config.js')));
  const results=[];
  for (const {path,form} of [
    {path:'',form:'desktop'}, {path:'',form:'mobile'},
    {path:'',form:'desktop'}, {path:'',form:'mobile'},
    {path:'',form:'desktop'}, {path:'',form:'mobile'},
    ...pages.filter(p=>p.lang==='en' && p.id).map(p=>({path:p.path,form:'mobile'})),
    {path:'gu/',form:'mobile'}, {path:'fr/projects/luxora-ecommerce/',form:'mobile'},
  ]) {
    const browser=await launch();
    try {
      const {lhr}=await lighthouse(base+path,{port:Number(new URL(browser.wsEndpoint()).port),logLevel:'error',onlyCategories:path?['seo']:['seo','performance']},form==='desktop'?desktop:undefined);
      assert.ok(!lhr.runtimeError,JSON.stringify(lhr.runtimeError));
      const failures=lhr.categories.seo.auditRefs.map(ref=>lhr.audits[ref.id]).filter(a=>a.score!==null && a.score<1).map(a=>({id:a.id,title:a.title,details:a.details}));
      const record={path,form,lighthouse:lhr.lighthouseVersion,chrome:lhr.userAgent,seo:Math.round(lhr.categories.seo.score*100),failures};
      if(!path) Object.assign(record,{performance:Math.round(lhr.categories.performance.score*100),lcpMs:lhr.audits['largest-contentful-paint'].numericValue,cls:lhr.audits['cumulative-layout-shift'].numericValue,tbtMs:lhr.audits['total-blocking-time'].numericValue});
      results.push(record);store('lighthouse',results);console.log(form,path||'/',record.seo,record.performance||'');
    } finally {await browser.close();}
  }
}
await htmlAudit();
await browsing();
if (!process.argv.includes('--skip-lighthouse')) await audits();
