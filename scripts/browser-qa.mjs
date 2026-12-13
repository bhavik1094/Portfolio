import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { once } from 'node:events';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { setTimeout as delay } from 'node:timers/promises';
import { auditSections, auditOutbound, projects, roundTrip } from './audit-sections.mjs';

// Local, isolated Chrome QA. No user browser profile, extensions, or cookies are used.
const baseUrl = process.env.PORTFOLIO_QA_URL || 'http://localhost:5174/Portfolio/';
const chrome = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
assert.ok(existsSync(chrome), 'Set CHROME_PATH to a local Chromium executable.');
const sectionAudit = process.argv.includes('--sections');
const linkAudit = process.argv.includes('--links');
const film = process.argv.includes('--film');
const output = resolve(process.env.PORTFOLIO_QA_OUTPUT || (sectionAudit || linkAudit ? 'artifacts/cinematic/viewports' : 'artifacts/cinematic'));
mkdirSync(output, { recursive: true });
const profile = mkdtempSync(join(tmpdir(), 'portfolio-cinematic-qa-'));
const browser = spawn(chrome, [
  '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync',
  '--disable-background-networking', '--disable-default-apps', '--hide-scrollbars',
  '--enable-unsafe-swiftshader', '--window-size=1440,1000', 'about:blank',
], { windowsHide: true, stdio: 'ignore' });
let socket;
let id = 0;
const requests = new Map();
const consoleErrors = [];
const report = { baseUrl, screenshots: [], checks: [], consoleErrors, device: 'Local headless Chrome; software WebGL may differ from a physical GPU.' };
const send = (method, params = {}, sessionId) => new Promise((resolveCall, reject) => {
  const requestId = ++id;
  const timeout = setTimeout(() => { requests.delete(requestId); reject(new Error(`CDP timeout: ${method}`)); }, 20000);
  requests.set(requestId, { resolve: resolveCall, reject, timeout });
  socket.send(JSON.stringify({ id: requestId, method, params, sessionId }));
});
const evaluate = async (expression) => {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text + ': ' + (result.exceptionDetails.exception?.description || expression));
  return result.result.value;
};
const until = async (expression, message, timeout = 20000) => {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (await evaluate(`Boolean(${expression})`)) return;
    await delay(120);
  }
  throw new Error(message);
};
const screenshot = async (name) => {
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  writeFileSync(join(output, `${name}.png`), Buffer.from(result.data, 'base64'));
  report.screenshots.push(`${name}.png`);
};
const viewport = async (width, height, mobile = false) => {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  await delay(350);
};
const checkOverflow = async (label) => {
  const sizes = await evaluate('({viewport:innerWidth,document:document.documentElement.scrollWidth})');
  assert.ok(sizes.document <= sizes.viewport + 1, `${label}: horizontal overflow ${JSON.stringify(sizes)}`);
  report.checks.push(`${label}: no document overflow`);
};
const navigateHome = async () => {
  await send('Page.navigate', { url: baseUrl });
  await until("document.querySelector('#hero-title') && document.querySelector('#projects')", 'Portfolio did not render');
  await evaluate('document.fonts.ready.then(() => true)');
  await delay(1400);
};
const press = async (key) => {
  for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key, code: key });
};
const visitSection = async (selector) => {
  await evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'start',behavior:'instant'})`);
  await delay(850);
};
const scrub = async (position) => {
  await evaluate(`(() => {const rail=document.querySelector('.work-scroll-rail');const count=rail.querySelectorAll('.work-device-plane').length;
    window.scrollTo({top:scrollY + rail.getBoundingClientRect().top + ${position} / (count - 1) * (rail.offsetHeight-innerHeight),behavior:'instant'});})()`);
  await delay(180);
};
const waitForShot = async (index) => until(`(() => {
  const rail = document.querySelector('.work-scroll-rail');
  const count = rail.querySelectorAll('.work-device-plane').length;
  const position = -rail.getBoundingClientRect().top / (rail.offsetHeight - innerHeight) * (count - 1);
  return Math.abs(position - ${index}) < .008;
})()`, 'Gallery did not settle on shot ' + index);

try {
  browser.on('error', (error) => { consoleErrors.push(error.message); });
  let port;
  for (let attempt = 0; attempt < 100; attempt++) {
    const active = join(profile, 'DevToolsActivePort');
    if (existsSync(active)) { port = readFileSync(active, 'utf8').split('\n')[0]; break; }
    await delay(100);
  }
  assert.ok(port, 'Chrome did not expose its local debug endpoint.');
  const tabs = await fetch(`http://127.0.0.1:${port}/json/list`).then((response) => response.json());
  const page = tabs.find((tab) => tab.type === 'page');
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolveOpen, reject) => { socket.addEventListener('open', resolveOpen, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id) {
      const pending = requests.get(message.id);
      if (!pending) return;
      clearTimeout(pending.timeout);
      requests.delete(message.id);
      if (message.error) pending.reject(new Error(message.error.message)); else pending.resolve(message.result);
    } else if (message.method === 'Runtime.exceptionThrown') consoleErrors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
    else if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') consoleErrors.push(message.params.args.map((arg) => arg.description || arg.value).join(' '));
    else if (message.method === 'Network.responseReceived' && message.params.response.url.startsWith(baseUrl) && message.params.response.status >= 400) consoleErrors.push(message.params.response.status + ' ' + message.params.response.url);
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  if (film) {
    const { recordScroll } = await import('./record-scroll.mjs');
    report.recording = await recordScroll({ send, socket, evaluate, until, navigateHome, viewport, output, profile });
  } else if (linkAudit) {
    await auditOutbound({ send, evaluate, until, navigateHome, viewport, report });
  } else if (sectionAudit) {
    await auditSections({ send, evaluate, until, viewport, navigateHome, press, report, output, baseUrl });
  } else {
  await viewport(1440, 1000);
  const openingProbe = await send('Page.addScriptToEvaluateOnNewDocument', {source:`(() => {
    const observer = new MutationObserver(() => {
      if (document.getElementById('home')?.dataset.scene !== 'ready') return;
      observer.disconnect();
      const times = [];
      function sample(t) {
        times.push(t);
        if (t-times[0]<1550) return requestAnimationFrame(sample);
        const gaps = times.slice(1).map((v,i) => v-times[i]).sort((a,b)=>a-b);
        window.qaOpeningFrames = {count:gaps.length,medianMs:Math.round(gaps[Math.floor(gaps.length*.5)]),p95Ms:Math.round(gaps[Math.floor(gaps.length*.95)])};
      }
      requestAnimationFrame(sample);
    });
    observer.observe(document,{subtree:true,attributes:true,attributeFilter:['data-scene']});
  })()`});
  await navigateHome();
  await send('Page.removeScriptToEvaluateOnNewDocument', {identifier:openingProbe.identifier});
  assert.equal(await evaluate("document.body.classList.contains('dark')"), true, 'New visitors should default to dark.');
  assert.equal(await evaluate("document.querySelector('h1').getAttribute('aria-label')"), 'Bhavik Patel');
  await until("document.querySelector('.cinematic-video')?.currentTime > 0", 'Studio loop did not play');
  report.media = await evaluate("(() => {const v=document.querySelector('.cinematic-video');return {width:v.videoWidth,height:v.videoHeight,seconds:v.duration,muted:v.muted,loop:v.loop}})()");
  assert.ok(report.media.muted && report.media.loop);
  report.timing = await evaluate("(() => {const n=performance.getEntriesByType('navigation')[0]; return {domContentLoadedMs:Math.round(n.domContentLoadedEventEnd),firstContentfulPaintMs:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0)};})()");
  if (await evaluate("document.querySelector('#home').dataset.scene === 'ready'")) {
    await until('window.qaOpeningFrames', 'Title frame sampler did not complete');
    report.timing.openingFrames = await evaluate('window.qaOpeningFrames');
    report.timing.heroFrames = await evaluate("new Promise(resolve => {const intervals=[]; let last; function sample(t){if(last) intervals.push(t-last);last=t;if(intervals.length < 36) requestAnimationFrame(sample);else {intervals.sort((a,b)=>a-b);resolve({sampleCount:intervals.length,medianMs:Math.round(intervals[17]),p95Ms:Math.round(intervals[34])})}} requestAnimationFrame(sample)})");
  }
  await screenshot('desktop-dark');
  await evaluate("document.querySelector('.site-theme-toggle').click()");
  await delay(300);
  await screenshot('desktop-hero-light');
  await evaluate("document.querySelector('.site-theme-toggle').click()");
  await checkOverflow('Desktop dark');
  report.checks.push('Default dark theme and semantic name');
  await visitSection('#about');
  await until("Number(getComputedStyle(document.querySelector('#about .editorial-heading')).opacity) > 0.95", 'Profile heading did not reveal');
  await screenshot('desktop-about');
  await visitSection('#projects');
  await until("document.querySelector('.cinematic-video')?.paused", 'Video kept playing offscreen');
  report.checks.push('Local muted loop plays in the opening scene and pauses offscreen');

  const railExists = await evaluate("Boolean(document.querySelector('.work-scroll-rail'))");
  if (railExists) {
    await evaluate("(() => {const rail=document.querySelector('.work-scroll-rail');window.scrollTo({top:scrollY+rail.getBoundingClientRect().top+3,behavior:'instant'});return true;})()");
    await delay(600);
    await screenshot('desktop-projects');
    const pointerPoint = await evaluate("(() => {const r=document.querySelector('.work-scene-visual').getBoundingClientRect();return {x:r.left+r.width*.79,y:r.top+r.height*.48}})()");
    await send('Input.dispatchMouseEvent', {type:'mouseMoved', ...pointerPoint});
    await until("parseFloat(document.querySelector('.work-stage').style.getPropertyValue('--pointer-x'))>.4", 'Mouse did not move the studio lighting');
    await send('Input.dispatchMouseEvent', {type:'mouseMoved', x:3, y:90});
    await until("document.querySelector('.work-stage').style.getPropertyValue('--pointer-x')==='0'", 'Studio tilt failed to settle after mouse exit');
    report.checks.push('Mouse movement steers the device and its reflection and resets on exit');
    for (const theme of ['light', 'dark']) {
      await evaluate("document.querySelector('.site-menu-toggle[aria-expanded=false]')?.click()");
      await until("document.querySelector('.site-theme-toggle')", 'Theme control unavailable');
      await evaluate("document.querySelector('.site-theme-toggle').click()");
      await until(`document.documentElement.dataset.theme === '${theme}'`, 'Project theme failed to change');
      await evaluate("document.querySelector('.site-menu-toggle[aria-expanded=true]')?.click()");
      await delay(350);
      if (theme === 'light') {
        await screenshot('desktop-invoiceflow-light');
        await scrub(1);
        await screenshot('desktop-luxora-light');
        await scrub(0);
      }
    }
    report.checks.push('InvoiceFlow and Luxora render in both desktop themes');
    const visibleDevices = "[...document.querySelectorAll('.work-device-plane')].filter(el=>getComputedStyle(el).visibility==='visible')";
    assert.equal(await evaluate(visibleDevices + '.length'), 1);
    await scrub(.45);
    assert.equal(await evaluate("getComputedStyle(document.querySelector('.work-scene-copy')).opacity"), '1', 'Project body text and links faded at the handoff');
    const poses = await evaluate(visibleDevices + '.map(el=>el.style.transform)');
    assert.equal(poses.length, 2);
    await screenshot('desktop-transition');
    await scrub(1);
    await screenshot('desktop-luxora');
    await scrub(.45);
    assert.deepEqual(await evaluate(visibleDevices + '.map(el=>el.style.transform)'), poses);
    report.checks.push('One product at rest and identical intermediate poses when scrubbing backward');
    const transitions = [];
    for (const index of roundTrip) {
      await scrub(index);
      transitions.push(await evaluate("document.querySelector('.work-scene-copy h3')?.textContent"));
    }
    assert.deepEqual(transitions, roundTrip.map(index => projects[index]));
    report.checks.push('All seven project scenes reached in both scroll directions');
    await evaluate("document.querySelector('.work-stage').focus({preventScroll:true})");
    await press('ArrowRight');
    await until("document.querySelector('.work-scene-copy h3').textContent === 'Luxora E-commerce'", 'Stage keyboard navigation failed');
    await waitForShot(1);
    await evaluate("document.querySelector('.work-stage-controls button:first-child').click()");
    await waitForShot(0);
    await evaluate("document.querySelector('.work-stage').focus({preventScroll:true})");
    await press('End');
    await waitForShot(projects.length - 1);
    await press('Home');
    await waitForShot(0);
    await press('ArrowDown');
    await waitForShot(1);
    await press('ArrowUp');
    await waitForShot(0);
    report.checks.push('Previous button and Home, End, ArrowDown and ArrowUp keys reach the intended gallery frames');
    await evaluate("document.querySelectorAll('.work-filter')[2].click()");
    await until("document.querySelector('.work-scene-copy h3').textContent === 'Luxora E-commerce'", 'Website filter failed');
    await waitForShot(0);
    assert.equal(await evaluate("document.querySelector('.work-scene-copy .work-links a').href"), 'https://luxora-ecommerce-template.vercel.app/');
    await evaluate("document.querySelector('.work-stage-controls button:last-child').click()");
    await until("document.querySelector('.work-scene-copy h3').textContent === 'Adhyashakti Solar'", 'Next button failed');
    await waitForShot(1);
    await evaluate("document.querySelectorAll('.work-filter')[1].click()");
    await until("document.querySelector('.work-scene-copy h3').textContent === 'InvoiceFlow UI'", 'Dashboard filter failed');
    await evaluate("document.querySelectorAll('.work-filter')[0].click()");
    report.checks.push('Keyboard, next control, website and dashboard filters, and Luxora live destination');
    await evaluate("document.querySelector('.work-skip').click()");
    await delay(200);
    assert.equal(await evaluate("document.activeElement.id"), 'projects-end');
    report.checks.push('Skip showcase exits native rail and moves keyboard focus');
  } else report.checks.push('Desktop chose the device-capability static fallback');

  // WebGL loss is deliberately induced only in this isolated test page.
  await evaluate("window.scrollTo({top:0,behavior:'instant'})");
  await delay(600);
  report.heroScene = await evaluate("document.querySelector('#home').dataset.scene");
  if (report.heroScene === 'ready') {
    await evaluate("(() => { const c=document.querySelector('.hero-name-sculpture canvas'); const gl=c?.getContext('webgl2'); gl?.getExtension('WEBGL_lose_context')?.loseContext(); return true; })()");
    await until("document.querySelector('#home').dataset.scene === 'fallback'", 'Lost WebGL context did not reveal fallback');
    report.checks.push('WebGL context loss leaves readable fallback');
  }

  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await until("!document.querySelector('.work-scroll-rail, .cinematic-video, .hero-webgl')", 'Live reduced-motion change failed to remove the stage or stop media');
  report.checks.push('Changing motion preference in the open desktop tab releases the rail and removes video');
  await viewport(768, 1024);
  await navigateHome();
  await screenshot('tablet-dark');
  await checkOverflow('Tablet dark');
  assert.equal(await evaluate("Boolean(document.querySelector('.work-scroll-rail'))"), false, 'Reduced-motion fallback should not pin.');
  report.checks.push('Reduced-motion non-pinned project fallback');

  await viewport(390, 844, true);
  await evaluate("window.scrollTo({top:0,behavior:'instant'})");
  await delay(500);
  await screenshot('mobile-dark');
  await checkOverflow('Mobile dark');
  await evaluate("document.querySelector('.site-menu-toggle').click()");
  await until("document.querySelector('.site-theme-toggle')", 'Mobile navigation did not open');
  await evaluate("document.querySelector('.site-theme-toggle').click()");
  assert.equal(await evaluate("document.body.classList.contains('dark')"), false);
  await evaluate("document.querySelector('.site-menu-toggle').click()");
  await delay(350);
  await screenshot('mobile-light');
  await checkOverflow('Mobile light');
  await visitSection('#services');
  await screenshot('mobile-services-light');
  report.checks.push('Mobile menu and light-theme switching');
  await visitSection('#projects .work-editorial-row');
  await screenshot('mobile-project');
  await visitSection('#contact .p2-contact-layout');
  await screenshot('mobile-contact');

  const identity = await evaluate("({name:document.querySelector('h1').textContent,projects:[...document.querySelectorAll('#projects article h3')].map(h=>h.textContent)})");
  assert.deepEqual(identity.projects, projects);
  report.checks.push('All seven projects remain available on mobile');
  const details = await evaluate("(() => { const b=[...document.querySelectorAll('#projects button')].find(b=>b.getAttribute('aria-label')?.endsWith(': InvoiceFlow UI')); b?.focus(); b?.click(); return Boolean(b); })()");
  assert.ok(details);
  await until("document.querySelector('[role=dialog]')", 'Project dialog failed');
  assert.equal(await evaluate("document.activeElement.hasAttribute('data-dialog-close')"), true);
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape' });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape' });
  await until("!document.querySelector('[role=dialog]')", 'Escape did not close dialog');
  report.checks.push('Project dialog focuses close control and handles Escape');

  await evaluate("document.querySelector('.hero-preview-button').click()");
  await until("document.querySelector('.portfolio-dialog-frame')", 'Resume PDF preview failed');
  const resume = await evaluate("document.querySelector('.portfolio-dialog-frame').getAttribute('src')");
  assert.ok(resume.includes('Bhavik%20M%20Patel%20Resume.pdf'));
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape' });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape' });
  report.checks.push('Real PDF resume preview and Escape');
  await until("!document.querySelector('[role=dialog]')", 'Resume modal did not close');
  const pdfOkay = await evaluate("(async()=>{const a=document.querySelector('a[download]');const r=await fetch(a.href);return r.ok && (await r.text()).startsWith('%PDF-')})()");
  assert.ok(pdfOkay, 'Download should serve the actual PDF');
  const contacts = await evaluate("[...document.querySelectorAll('#contact a')].map(a=>a.href)");
  for (const href of ['mailto:bmpatel1994@gmail.com','https://www.linkedin.com/in/bhavik-patel-6691a0158/','https://github.com/bhavik1094']) assert.ok(contacts.includes(href));
  report.checks.push('Download serves a PDF and original contact destinations are present');
  await evaluate("document.querySelector('.luxora-collection img').dispatchEvent(new Event('error'))");
  assert.ok(await evaluate("!!document.querySelector('.luxora-home img') && !document.querySelector('.luxora-collection')"));
  await evaluate("document.querySelector('.luxora-home img').dispatchEvent(new Event('error'))");
  await until("document.querySelector('.work-scene-copper .work-art-name')?.textContent === 'Luxora E-commerce'", 'Missing Luxora homepage did not fall back');
  assert.equal(await evaluate("document.querySelectorAll('#projects article h3').length"), projects.length);
  report.checks.push('A failed Luxora support panel drops independently and a failed hero falls back to the project title');
  for (const [index, code] of ['en','hi','gu','de','fr','es','ja'].entries()) {
    if (await evaluate("document.querySelector('.site-menu-toggle').getAttribute('aria-expanded') === 'false'")) await evaluate("document.querySelector('.site-menu-toggle').click()");
    await until("document.querySelector('.site-language__control')", 'Language picker unavailable');
    await evaluate("document.querySelector('[role=combobox]').focus()");
    await press('ArrowDown');
    await until("document.querySelectorAll('[role=option]').length === 7", 'Language choices unavailable');
    await evaluate(`document.querySelectorAll('[role=option]')[${index}].click()`);
    await until(`document.documentElement.lang === '${code}'`, 'Language did not change to ' + code);
    const route = code === 'en' ? '' : code + '/';
    assert.equal(await evaluate('location.pathname'), new URL(route, baseUrl).pathname);
    assert.ok(await evaluate(`document.querySelector('link[rel="canonical"]').href === document.querySelector('link[hreflang="${code}"]').href
      && document.title === document.querySelector('meta[property="og:title"]').content
      && JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@graph'].some(node => node.inLanguage === '${code}')`));
    await checkOverflow('Mobile ' + code);
    const outside = await evaluate(`[...document.querySelectorAll('#services :is(h2,button,p),#process :is(h2,h3,p),.hero-primary-actions a')].filter(e=>{
      if (!e.getClientRects().length) return false;
      const range=new Range();range.selectNodeContents(e);
      return [...range.getClientRects()].some(r=>r.width>0 && (r.left < -1 || r.right>innerWidth+1));
    }).map(e=>e.textContent.trim())`);
    assert.deepEqual(outside, [], 'Translated client-facing copy exceeded the viewport in ' + code);
  }
  if (await evaluate("document.querySelector('.site-menu-toggle').getAttribute('aria-expanded') === 'true'")) await evaluate("document.querySelector('.site-menu-toggle').click()");
  await viewport(844, 390, true);
  await checkOverflow('Mobile landscape, Japanese');
  assert.equal(await evaluate("document.querySelectorAll('#projects article h3').length"), projects.length);
  }
  assert.deepEqual(consoleErrors, [], 'Browser errors detected');
  report.status = 'passed';
  console.log(JSON.stringify(report, null, 2));
} catch (error) {
  report.status = 'failed';
  report.error = error.stack;
  if (socket?.readyState === WebSocket.OPEN) report.focusAndScene = await evaluate("({focus:document.activeElement?.outerHTML.slice(0,240),title:document.querySelector('.work-scene-copy h3')?.textContent,stageTop:document.querySelector('.work-scroll-rail')?.getBoundingClientRect().top,scroll:scrollY})").catch(() => null);
  console.error(JSON.stringify(report, null, 2));
  process.exitCode = 1;
} finally {
  writeFileSync(join(output, film ? 'recording.json' : linkAudit ? 'external-links.json' : 'browser-report.json'), JSON.stringify(report, null, 2));
  for (const pending of requests.values()) { clearTimeout(pending.timeout); pending.reject(new Error('QA session closed')); }
  socket?.close();
  if (browser.exitCode === null && browser.signalCode === null) {
    const exited = once(browser, 'exit');
    browser.kill();
    await exited;
  }
  await rm(profile, { recursive: true, force: true, maxRetries: 4, retryDelay: 200 });
}
