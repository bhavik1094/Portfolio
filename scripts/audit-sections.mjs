import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const sizes = [[1920, 1080], [1440, 900], [768, 1024], [390, 844]];
export const projects = ['InvoiceFlow UI', 'Luxora E-commerce', 'Invoxa', 'Aurelia Admin', 'Adhyashakti Solar', 'Shree Krishna Nasta House', 'SmartGadgets'];
const forward = [...projects.keys()];
export const roundTrip = [...forward, ...forward.slice(0, -1).reverse()];

export async function auditSections({ send, evaluate, until, viewport, navigateHome, press, report, output }) {
  report.viewports = [];
  for (const [width, height] of sizes) {
    const touch = width < 1024;
    const size = width + 'x' + height;
    const directory = join(output, size);
    mkdirSync(directory, { recursive: true });
    await send('Emulation.setTouchEmulationEnabled', { enabled: touch });
    await viewport(width, height, touch);
    await navigateHome();
    await evaluate("window.scrollTo({top:0,behavior:'instant'})");
    const actual = await evaluate('[innerWidth, innerHeight]');
    assert.deepEqual(actual, [width, height], 'Requested viewport must match the page');
    const result = { size, sections: [], wheel: [], caseStudies: [], links: [], clip: [] };
    report.viewports.push(result);
    const capture = async (name) => {
      const shot = await send('Page.captureScreenshot', { format: 'webp', quality: 85, captureBeyondViewport: false });
      writeFileSync(join(directory, name + '.webp'), Buffer.from(shot.data, 'base64'));
      report.screenshots.push(size + '/' + name + '.webp');
    };
    const sections = await evaluate("[...document.querySelectorAll('main > section, main > footer')].map(e=>e.id || 'footer')");
    assert.equal(sections.length, 14);
    assert.ok(sections.includes('services') && sections.includes('process'));
    result.hero = await evaluate("({mode:document.querySelector('#home').dataset.scene,webgl:!!document.querySelector('.hero-webgl canvas')?.getContext('webgl2'),video:document.querySelector('.cinematic-video')?.currentSrc,playing:document.querySelector('.cinematic-video')?.currentTime>0})");
    for (const name of sections) {
      const selector = name === 'footer' ? 'main > footer' : '#' + name;
      await evaluate(`(() => {const s=document.querySelector(${JSON.stringify(selector)});const a=s.querySelector('.editorial-eyebrow,.work-kicker,h2') || s;
        const y=s.id==='home'?0:scrollY+a.getBoundingClientRect().top - Math.min(innerHeight*.14,125);
        window.scrollTo({top:y,behavior:'instant'});})()`);
      await delay(name === 'home' ? 850 : 650);
      await capture(name);
      result.sections.push(name);
      const overflowing = await evaluate(`[...document.querySelectorAll(${JSON.stringify(selector)}+' :is(h1,h2,h3,p,label,a,button)')].filter(e=>{
        const r=e.getBoundingClientRect();return r.width>4 && r.height>4 && (r.right>innerWidth+2 || r.left < -2) && !e.closest('[aria-hidden=true],.work-device-plane,.working-marquee')}).map(e=>e.textContent.trim().slice(0,60)).slice(0,5)`);
      if (overflowing.length) result.clip.push({ name, overflowing });
      if (name === 'experience' && !touch) {
        const lines = await evaluate("(() => {const el=document.querySelector('#experience h2 span');const r=new Range();r.selectNodeContents(el.firstChild);return r.getClientRects().length})()");
        assert.equal(lines, 1, 'The English Experience heading split across lines');
      }
      if (name === 'projects') {
        if (touch) {
          assert.equal(await evaluate("document.querySelectorAll('.work-scroll-rail').length"), 0);
          assert.deepEqual(await evaluate("[...document.querySelectorAll('#projects article h3')].map(e=>e.textContent)"), projects);
          await evaluate("document.querySelector('.work-editorial-row').scrollIntoView({block:'start',behavior:'instant'})");
          await delay(150);
          result.invoiceScene = await checkSceneImages(evaluate, until, '.invoice-layer img', width <= 600 ? 2 : 6);
          await capture('project-01');
          const start = await evaluate('scrollY');
          const swipe = async (direction) => {
            const x = Math.round(width*.55);
            const y = Math.round(height*(direction < 0 ? .7 : .38));
            const point = at => [{ x, y: at, id: 1, radiusX: 4, radiusY: 4 }];
            await send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:point(y)});
            for (let i=1; i<=8; i++) {
              await send('Input.dispatchTouchEvent', {type:'touchMove', touchPoints:point(y+i*direction*32)});
              await delay(35);
            }
            await delay(150);
            await send('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[]});
          };
          await swipe(-1);
          await until('scrollY > ' + (start+100), 'Touch scroll could not move through the project list');
          const down = await evaluate('scrollY');
          await swipe(1);
          await until('scrollY < ' + (down-100), 'Touch scroll could not reverse through the project list');
          result.touchScroll = {start, down, back:await evaluate('scrollY')};
          await evaluate("window.scrollTo({top:scrollY+document.querySelector('.work-open:has(.luxora-campaign)').getBoundingClientRect().top-85,behavior:'instant'})");
          result.luxoraScene = await checkSceneImages(evaluate, until, '.luxora-frame img', width <= 600 ? 2 : 6);
          await capture('project-02');
          await evaluate("document.querySelector('.work-open:has(.invoxa-studio)').scrollIntoView({block:'center',behavior:'instant'})");
          result.invoxaScene = await checkSceneImages(evaluate, until, '.invoxa-layer img', 2);
          await capture('project-03');
          await evaluate("document.querySelector('.work-open:has(.aurelia-rig)').scrollIntoView({block:'center',behavior:'instant'})");
          result.aureliaScene = await checkSceneImages(evaluate, until, '.aurelia-monitor img', 1);
          await capture('project-04');
          await evaluate("document.querySelector('.work-open:has(.solar-studio)').scrollIntoView({block:'center',behavior:'instant'})");
          result.solarScene = await checkSceneImages(evaluate, until, '.solar-device img', 2);
          await capture('project-05');
          await evaluate("document.querySelector('.work-open:has(.nasta-studio)').scrollIntoView({block:'center',behavior:'instant'})");
          result.nastaScene = await checkSceneImages(evaluate, until, '.nasta-studio img', 2);
          await capture('project-06');
          await evaluate("document.querySelector('.work-open:has(.gadgets-studio)').scrollIntoView({block:'center',behavior:'instant'})");
          result.gadgetsScene = await checkSceneImages(evaluate, until, '.gadgets-frame img', 2);
          await capture('project-07');
        } else {
          await auditWheelGallery({ send, evaluate, until, capture, result, width, height });
        }
      }
    }
    assert.deepEqual(result.clip, [], 'Section text exceeded the viewport');
    assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true);
    const anchors = await evaluate("[...document.querySelectorAll('a[href^=\"#\"]')].map(a=>a.hash).filter(Boolean).filter(h=>!document.getElementById(decodeURIComponent(h.slice(1))))");
    assert.deepEqual(anchors, []);
    if (size === '390x844') {
      for (const [i, title] of projects.entries()) {
        await evaluate(`(() => {const b=document.querySelectorAll('#projects .work-open')[${i}];b.focus();b.click()})()`);
        await until(`document.querySelector('#work-dialog-title')?.textContent===${JSON.stringify(title)}`, 'Case study failed: ' + title);
        const links = await evaluate("[...document.querySelectorAll('[role=dialog] .work-links a')].map(a=>a.href)");
        assert.ok(links.length);
        result.links.push(...links);
        const gallery = [
          [6, 'invoice-gallery-dashboard', 'invoice-gallery-mobile'],
          [7, 'luxora-gallery-home', 'luxora-gallery-mobile-product'],
          [5, 'invoxa-gallery-dashboard', 'invoxa-gallery-mobile'],
          [3, 'aurelia-gallery-dashboard', 'aurelia-gallery-orders'],
          [8, 'solar-gallery-home', 'solar-gallery-mobile'],
          [5, 'nasta-gallery-home', 'nasta-gallery-packaging'],
          [8, 'gadgets-gallery-home', 'gadgets-gallery-mobile'],
        ][i];
        if (gallery) {
          const [count, firstCapture, lastCapture] = gallery;
          await delay(350);
          if (i === 0) await capture('case-study');
          const figures = "[...document.querySelectorAll('[role=dialog] .work-gallery-frame')]";
          assert.equal(await evaluate(figures + '.length'), count);
          for (let shot = 0; shot < count; shot++) {
            const figure = figures + '[' + shot + ']';
            await evaluate(figure + ".scrollIntoView({block:'center',behavior:'instant'})");
            await until(figure + ".querySelector('img')?.naturalWidth>0", title + ' gallery image did not load');
            assert.ok(await evaluate(figure + ".querySelector('img').src===" + figure + ".querySelector('a').href"));
            if (shot === 0 || shot === count - 1) await capture(shot ? lastCapture : firstCapture);
          }
        }
        await press('Escape');
        await until("!document.querySelector('[role=dialog]')", 'Case study did not close');
        assert.equal(await evaluate("document.activeElement.classList.contains('work-open')"), true);
        result.caseStudies.push(title);
      }
      await auditControls({ send, evaluate, until, capture, report });
    }
    report.checks.push(size + ': fourteen section screenshots, valid local anchors, no document overflow');
  }
}

async function checkSceneImages(evaluate, until, selector, expected) {
  const visible = `[...document.querySelectorAll(${JSON.stringify(selector)})].filter(img=>img.offsetWidth>0)`;
  await until(visible + ".every(img=>img.complete && img.naturalWidth>0)", selector + ' failed to decode');
  const layers = await evaluate(visible + `.map(img => {
    const style = getComputedStyle(img);
    return {file: img.src.split('/').pop(), width: parseFloat(style.width), height: parseFloat(style.height),
      nativeWidth: img.naturalWidth, nativeHeight: img.naturalHeight};
  })`);
  assert.equal(layers.length, expected);
  for (const layer of layers) {
    assert.ok(Math.abs(layer.height - layer.width * layer.nativeHeight / layer.nativeWidth) < 2, 'Distorted image: ' + layer.file);
  }
  return layers;
}

async function auditWheelGallery({ send, evaluate, until, capture, result, width, height }) {
  const rail = "document.querySelector('.work-scroll-rail')";
  const stage = "document.querySelector('.work-stage')";
  await evaluate(`window.scrollTo({top:scrollY+${rail}.getBoundingClientRect().top+2,behavior:'instant'})`);
  const lastIndex = projects.length - 1;
  const step = await evaluate(`(${rail}.offsetHeight-innerHeight)/${lastIndex}`);
  assert.ok(Math.abs(step - height * .92) < 1, 'Incorrect scroll distance per project');
  const wheel = (dy) => send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: Math.round(width*.74), y: Math.round(height*.58), deltaX: 0, deltaY: dy });
  for (const [i, index] of roundTrip.entries()) {
    if (i > 0) {
      const direction = i <= lastIndex ? 1 : -1;
      // Sample the return to InvoiceFlow so screenshot encoding on the outward trip cannot skew timing.
      const sampleReturn = i === roundTrip.length - 1;
      if (sampleReturn) await evaluate(`(() => {
        const sample = window.invoiceSample = {frames: []};
        const record = time => {
          sample.frames.push(time);
          sample.id = requestAnimationFrame(record);
        };
        sample.id = requestAnimationFrame(record);
      })()`);
      for (let tick=0; tick<4; tick++) {
        await wheel(direction*step/4);
        await delay(60);
        const visible = await evaluate("[...document.querySelectorAll('.work-device-plane')].some(e=>e.style.visibility==='visible' && Number(e.style.opacity)>.12)");
        assert.ok(visible, 'A wheel frame had no visible device');
        if (i === 1 && tick === 1) await capture('project-transition');
      }
      if (sampleReturn) result.invoiceTransitionFrames = await evaluate(`(() => {
        const {frames,id}=window.invoiceSample;cancelAnimationFrame(id);delete window.invoiceSample;
        const gaps=frames.slice(1).map((t,i)=>t-frames[i]).sort((a,b)=>a-b);
        return {intervals:gaps.length,medianMs:Math.round(gaps[Math.floor(gaps.length*.5)]),p95Ms:Math.round(gaps[Math.floor(gaps.length*.95)])};
      })()`);
    }
    await until(`document.querySelector('.work-scene-copy h3')?.textContent===${JSON.stringify(projects[index])}`, 'Wheel missed ' + projects[index]);
    const stageTop = await evaluate(`${stage}.getBoundingClientRect().top`);
    assert.ok(Math.abs(stageTop)<16, 'Stage was not pinned: ' + stageTop);
    const number = String(index + 1).padStart(2, '0');
    const counter = await evaluate("document.querySelector('.work-scene-index').textContent");
    assert.equal(counter, number + ' / ' + String(projects.length).padStart(2, '0'));
    const progress = await evaluate("new DOMMatrix(getComputedStyle(document.querySelector('.work-stage-progress > span')).transform).a");
    assert.ok(Math.abs(progress - (index + 1) / projects.length) < .01, 'Incorrect progress at ' + counter);
    result.wheel.push({ project: projects[index], counter, progress, stageTop: Math.round(stageTop) });
    if (i === 0) result.invoiceScene = await checkSceneImages(evaluate, until, '.invoice-layer img', 6);
    if (i === 1) result.luxoraScene = await checkSceneImages(evaluate, until, '.luxora-frame img', 6);
    if (i === 2) result.invoxaScene = await checkSceneImages(evaluate, until, '.invoxa-layer img', 5);
    if (i === 3) result.aureliaScene = await checkSceneImages(evaluate, until, '.aurelia-monitor img', 3);
    if (i === 4) result.solarScene = await checkSceneImages(evaluate, until, '.solar-device img', 4);
    if (i === 5) {
      result.nastaScene = await checkSceneImages(evaluate, until, '.nasta-frame img', 3);
      const clearance = await evaluate("document.querySelector('.work-scene-open').getBoundingClientRect().top - Math.max(...[...document.querySelectorAll('.nasta-folio .nasta-frame')].map(e=>e.getBoundingClientRect().bottom))");
      assert.ok(clearance >= 8, 'The open menu overlaps the case-study control');
    }
    if (i === lastIndex) result.gadgetsScene = await checkSceneImages(evaluate, until, '.gadgets-frame img', 4);
    if (i <= lastIndex) await capture('project-' + number);
    if (i === lastIndex) {
      await wheel(height*.58);
      await until(`${stage}.getBoundingClientRect().top < -innerHeight*.4`, 'Native scroll failed to exit after last project');
      const release = "Number(getComputedStyle(document.querySelector('.device-gadgets')).getPropertyValue('--gadgets-release'))";
      await until(release + ' > .25', 'The final camera did not pull back on release');
      await wheel(-height*.58);
      await until(`Math.abs(${stage}.getBoundingClientRect().top)<16`, 'Native scroll failed to re-enter gallery');
      await until(release + ' < .01', 'The final camera did not return to its settled pose');
      result.releasedAfterLast = true;
    }
  }
}

async function auditControls({ send, evaluate, until, capture, report }) {
  const atSection = async id => {
    await until(`location.hash==='#${id}' && Math.abs(document.getElementById('${id}').getBoundingClientRect().top-110)<2`, 'Navigation missed ' + id);
    // A tap during the last frames of native smooth scrolling stops the scroll.
    // Wait for the document to settle before sending the next physical gesture.
    await evaluate(`new Promise(resolve => {
      let previous = scrollY, stable = 0;
      function sample() {
        stable = scrollY === previous ? stable + 1 : 0;
        previous = scrollY;
        if (stable >= 5) resolve(true); else requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
    })`);
  };
  const tap = async (selector) => {
    const element = 'document.querySelector(' + JSON.stringify(selector) + ')';
    await until(element, 'Control missing: ' + selector);
    await evaluate(`(async () => {
      const el=${element}, panel=el.closest('.site-nav-panel');
      if (panel) {
        await Promise.allSettled(panel.getAnimations({subtree:true}).map(animation=>animation.finished));
      } else if (!el.closest('.site-header')) {
        el.scrollIntoView({block:'center',behavior:'instant'});
      }
    })()`);
    const getPoint = `(() => {const e=${element},r=e.getBoundingClientRect();const x=r.left+r.width/2,y=r.top+r.height/2;
      return e.contains(document.elementFromPoint(x,y)) && {x,y}})()`;
    let point;
    for (let sample = 0; sample < 35; sample++) {
      const before = await evaluate(getPoint);
      await delay(70);
      const after = await evaluate(getPoint);
      if (before && after && Math.hypot(after.x-before.x, after.y-before.y) < .5) {
        point = after;
        break;
      }
    }
    assert.ok(point, 'Control obscured or still moving: ' + selector);
    await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
    await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  for (const id of ['about', 'projects', 'services', 'experience', 'skills', 'education', 'contact']) {
    await tap('.site-menu-toggle');
    await tap('.site-header.is-open .site-nav-panel:not([inert]) .site-nav-link[href="#' + id + '"]');
    await atSection(id);
  }
  await tap('.p2-footer-scroll');
  await until('scrollY < 2', 'Back to top failed');
  await tap('.hero-work-link');
  await atSection('projects');
  await tap('.hero-hire-link');
  await atSection('contact');
  await tap('#about a[href="#services"]');
  await atSection('services');
  await tap('.service-index article:nth-child(2) button');
  assert.equal(await evaluate("document.querySelector('#service-panel-1').getAttribute('aria-hidden')"), 'false');
  await tap('#services a[href="#process"]');
  await atSection('process');
  await tap('.site-menu-toggle');
  await until("document.querySelector('.site-nav-link[href=\"#services\"]')?.getAttribute('aria-current')==='location'", 'Process lost its Services navigation indicator');
  await tap('.site-menu-toggle');
  await tap('#process a[href="#contact"]');
  await atSection('contact');
  await tap('.work-editorial-row:nth-child(2) .work-open');
  await tap('.case-contact');
  await until("!document.querySelector('[role=dialog]') && document.activeElement.id==='contact-title'", 'Case study handoff failed');
  await atSection('contact');
  await tap('.working-pause');
  await until("document.querySelector('.working-pause').getAttribute('aria-pressed')==='true'", 'Marquee did not pause');
  await tap('.working-pause');
  await until("document.querySelector('.working-pause').getAttribute('aria-pressed')==='false'", 'Marquee did not resume');
  const groups = await evaluate("document.querySelectorAll('.toolkit-group').length");
  for (let i=0; i<groups; i++) {
    const selector = '.toolkit-group:nth-child('+(i+1)+') button';
    if (await evaluate(`document.querySelector(${JSON.stringify(selector)}).getAttribute('aria-expanded')==='false'`)) await tap(selector);
    await until(`document.querySelector(${JSON.stringify(selector)}).getAttribute('aria-expanded')==='true'`, 'Skill selection did not update');
  }
  // Isolate the operating-system clipboard and the email delivery service.
  await evaluate("Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>window.qaCopy=text}})");
  for (const selector of ['.hero-copy-button','.p2-contact-copy']) {
    await evaluate('window.qaCopy=null');
    await tap(selector);
    await until("window.qaCopy==='bmpatel1994@gmail.com'", 'Copy email did not supply the portfolio address');
  }
  await evaluate('delete navigator.clipboard');
  await tap('.p2-contact-submit');
  assert.equal(await evaluate("document.activeElement.id"), 'contact-name');
  for (const [id, value] of [['name','Portfolio QA'],['email','qa@example.com'],['message','Local browser verification']]) {
    await tap('#contact-'+id);
    await send('Input.insertText', { text: value });
  }
  await evaluate(`window.qaOriginalFetch=window.fetch;window.fetch=(url,options)=>{
    if(String(url)==='https://formsubmit.co/ajax/bmpatel1994@gmail.com'){
      window.qaContact={method:options.method,...JSON.parse(options.body)};
      return Promise.resolve(new Response(JSON.stringify({success:'true'}),{status:200}));}
    return window.qaOriginalFetch(url,options)}`);
  try {
    await tap('.p2-contact-submit');
    await until("document.querySelector('.p2-contact-feedback').textContent.trim() && !document.querySelector('#contact-message').value", 'Contact confirmation did not appear');
    const submission = await evaluate('window.qaContact');
    assert.equal(submission.email, 'qa@example.com');
    assert.equal(submission.method, 'POST');
    assert.equal(submission.message, 'Local browser verification');
  } finally {
    await evaluate('window.fetch=window.qaOriginalFetch');
  }
  await tap('.site-menu-toggle');
  await tap('.site-theme-toggle');
  await until("document.documentElement.dataset.theme==='light'", 'Light theme failed');
  await tap('.site-menu-toggle');
  await evaluate("document.querySelector('.p2-contact-form').scrollIntoView({block:'center',behavior:'instant'})");
  await until("!document.querySelector('.p2-contact-toast,.editorial-toast')", 'Copy notification did not clear');
  await capture('contact-form-light');
  report.checks.push('Mobile navigation, hero CTAs, service panels, process and case-study contact links, marquee and skill groups');
  report.checks.push('Copy-email controls supplied the correct address; form required-field validation and success UI exercised with isolated clipboard and simulated delivery');
}

// Visit public destinations in separate tabs by activating the actual portfolio links.
export async function auditOutbound({ send, evaluate, until, navigateHome, viewport, report }) {
  await viewport(390, 844, true);
  await navigateHome();
  await until(`document.querySelectorAll('#projects article').length===${projects.length}`, 'Project list was unavailable');
  const urls = await evaluate("[...new Set([...document.querySelectorAll('a[target=_blank]')].map(a=>a.href).filter(h=>h.startsWith('https://')))]");
  report.destinations = [];
  for (const href of urls) {
    const before = new Set((await send('Target.getTargets')).targetInfos.map(t => t.targetId));
    await evaluate(`[...document.querySelectorAll('a[target=_blank]')].find(a=>a.href===${JSON.stringify(href)}).click()`);
    let tab;
    for (let i=0; i<50 && !tab; i++) {
      tab = (await send('Target.getTargets')).targetInfos.find(t => t.type==='page' && !before.has(t.targetId));
      if (!tab) await delay(100);
    }
    assert.ok(tab, 'No new tab for ' + href);
    try {
      const {sessionId} = await send('Target.attachToTarget', {targetId:tab.targetId,flatten:true});
      let result;
      const deadline = Date.now()+15000;
      do {
        await delay(250);
        const response = await send('Runtime.evaluate', {expression:`({url:location.origin+location.pathname,title:document.title,
          status:performance.getEntriesByType('navigation')[0]?.responseStatus,
          loaded:document.readyState==='complete',hasContent:document.body?.innerText.trim().length>20})`,returnByValue:true}, sessionId);
        result = response.result?.value;
      } while (Date.now()<deadline && (!result?.loaded || !result?.hasContent || !result?.title));
      report.destinations.push({ href, ...result });
    } finally {
      await send('Target.closeTarget',{targetId:tab.targetId});
    }
  }
  const demos = await evaluate("[...document.querySelectorAll('#projects article .work-links a')].map(a=>a.href).filter(h=>h.startsWith('https://')&&!h.startsWith('https://github.com/'))");
  assert.equal(demos.length, projects.length);
  for (const href of demos) {
    const target = report.destinations.find(link=>link.href===href);
    assert.ok(target?.status===200 && target.hasContent, 'Demo unavailable: '+href);
  }
  report.checks.push('All seven configured live-demo links opened separate tabs with HTTP 200 and rendered page content.');
}
