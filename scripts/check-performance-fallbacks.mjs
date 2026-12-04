// Run against a production preview with the same external Puppeteer installation as measure-performance.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const modules = resolve(process.env.PORTFOLIO_BENCH_MODULES);
const puppeteer = createRequire(join(modules, 'resolve.cjs'))('puppeteer-core');
const url = process.env.PORTFOLIO_QA_URL || 'http://127.0.0.1:4176/Portfolio/';
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
});
const checks = {};
const requested = process.argv.slice(3);

async function scenario(name, run) {
  if (requested.length && !requested.includes(name)) return;
  const context = await browser.createBrowserContext();
  try {
    const page = await context.newPage();
    await page.setViewport({ width: 1440, height: 900 });
    const requests = [];
    page.on('request', request => requests.push(request.url()));
    checks[name] = await run(page, requests);
    console.log(name, checks[name]);
  } finally {
    await context.close();
  }
}

try {
  await scenario('slowMobile', async (page, requests) => {
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const cdp = await page.createCDPSession();
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 96000, connectionType: 'cellular3g',
    });
    await page.goto(url);
    await page.waitForSelector('#hero-title', { visible: true });
    await page.waitForSelector('.hero-work-link', { visible: true });
    const layout = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      portrait: document.querySelector('.hero-portrait img').currentSrc.split('/').pop(),
      fcpMs: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
    }));
    assert.equal(layout.overflow, 0);
    assert.ok(!requests.some(path => /HeroScene-|invoiceflow-ui|luxora-ecommerce|images\/projects\//i.test(path)));
    await page.tap('.site-menu-toggle');
    await page.waitForSelector('#site-navigation-panel a[href="#projects"]', { visible: true });
    await page.waitForFunction(() => {
      const link = document.querySelector('#site-navigation-panel a[href="#projects"]');
      const rect = link.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const panel = link.closest('#site-navigation-panel');
      return Number(getComputedStyle(panel).opacity) >= .99 && link.contains(document.elementFromPoint(x, y));
    });
    await page.tap('#site-navigation-panel a[href="#projects"]');
    await page.waitForFunction(() => location.hash === '#projects' && Math.abs(document.querySelector('#projects').getBoundingClientRect().top) < 160);
    await page.waitForFunction(() => [...document.querySelectorAll('#projects img')].some(img => img.complete && img.naturalWidth > 0));
    return { ...layout, touchProjects: true, noOpeningProjectOrWebGLRequests: true };
  });

  await scenario('directGujaratiContact', async (page, requests) => {
    await page.evaluateOnNewDocument(() => localStorage.setItem('portfolioLanguage', 'gu'));
    await page.goto(url + '#contact');
    await page.waitForFunction(() => document.documentElement.lang === 'gu' && Math.abs(document.querySelector('#contact')?.getBoundingClientRect().top) < 180);
    const label = await page.$eval('label[for="contact-name"]', el => el.textContent);
    assert.match(label, /[\u0A80-\u0AFF]/);
    await delay(500);
    assert.ok(!requests.some(path => /HeroScene-/.test(path)));
    return { label, offscreenWebGLRequests: 0 };
  });

  for (const mode of ['saveData', '2g']) {
    await scenario(mode, async (page, requests) => {
      await page.evaluateOnNewDocument(mode => {
        Object.defineProperty(navigator.connection, mode === '2g' ? 'effectiveType' : 'saveData', { get: () => mode === '2g' ? '2g' : true });
      }, mode);
      await page.goto(url, { waitUntil: 'networkidle2' });
      await page.waitForSelector('#hero-title', { visible: true });
      assert.ok(await page.$eval('.cinematic-poster', img => img.naturalWidth > 0));
      assert.ok(!requests.some(path => /HeroScene-|hero-loop\.webm/.test(path)));
      return { poster: true, decorativeMediaRequests: 0 };
    });
  }

  await scenario('failedMedia', async page => {
    await page.setRequestInterception(true);
    const rejected = [];
    page.on('request', request => {
      if (/bhavik-patel[^/]*\.webp|hero-loop\.webm/i.test(request.url())) {
        rejected.push(request.url().split('/').pop());
        request.abort('failed');
      } else request.continue();
    });
    await page.goto(url);
    await page.waitForFunction(() => {
      const img = document.querySelector('.hero-portrait img');
      return img?.currentSrc.endsWith('.jpeg') && img.naturalWidth > 0 && !document.querySelector('video');
    });
    assert.ok(rejected.includes('hero-loop.webm'));
    assert.ok(await page.$eval('.cinematic-poster', img => img.naturalWidth > 0));
    return { rejected: [...new Set(rejected)], poster: true, jpegPortrait: true };
  });

  await scenario('restrictedPlayback', async page => {
    await page.evaluateOnNewDocument(() => {
      HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('Playback denied', 'NotAllowedError'));
    });
    await page.goto(url, { waitUntil: 'networkidle2' });
    await page.waitForFunction(() => !document.querySelector('video') && document.querySelector('.cinematic-poster')?.naturalWidth > 0);
    return { poster: true };
  });

  await scenario('inactiveTab', async page => {
    await page.evaluateOnNewDocument(() => {
      window.hiddenDraws = 0;
      for (const method of ['drawArrays', 'drawElements']) {
        const draw = WebGL2RenderingContext.prototype[method];
        WebGL2RenderingContext.prototype[method] = function (...args) {
          if (document.hidden) window.hiddenDraws++;
          return draw.apply(this, args);
        };
      }
    });
    await page.goto(url);
    await page.waitForSelector('#home[data-scene="ready"]');
    await page.waitForFunction(() => document.querySelector('video')?.paused === false);
    const second = await page.browserContext().newPage();
    await second.bringToFront();
    await page.waitForFunction(() => document.hidden && document.querySelector('video').paused, { polling: 100 });
    await delay(300);
    assert.equal(await page.evaluate(() => window.hiddenDraws), 0);
    await page.bringToFront();
    await page.waitForFunction(() => !document.hidden && !document.querySelector('video').paused);
    return { hiddenPaused: true, hiddenDraws: 0, returnedPlaying: true };
  });

  await scenario('balancedAndDisposal', async page => {
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
    await page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 4 });
      Object.defineProperty(navigator, 'deviceMemory', { get: () => 4 });
    });
    await page.goto(url);
    const releasedContexts = [];
    let backingPixels;
    for (let cycle = 0; cycle < 2; cycle++) {
      await page.waitForSelector('#home[data-scene="ready"] .hero-webgl[data-quality="balanced"] canvas');
      backingPixels = await page.$eval('.hero-webgl canvas', canvas => {
        window.retiredContext = canvas.getContext('webgl2');
        return canvas.width * canvas.height;
      });
      assert.ok(backingPixels > 0 && backingPixels <= 410000);
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      await page.waitForFunction(() => window.retiredContext.isContextLost() && !document.querySelector('.hero-webgl canvas'));
      releasedContexts.push(true);
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
    }
    return { backingPixels, releasedContexts };
  });
} finally {
  await browser.close();
}
writeFileSync(process.argv[2], JSON.stringify(checks, null, 2));
