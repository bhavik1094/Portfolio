# Phase 8 performance report

The median desktop Lighthouse score rose from **89 to 99**, and mobile rose from **75 to 94**. The mobile opening transferred 172 kB less and avoided loading the WebGL renderer. Mobile LCP reached **2.86 seconds**, above the 2.5-second target. The desktop title still renders as extruded Three.js text over the original eight-second video.

## Measurements

Each column is the median of three fresh Chrome profiles. Lighthouse 13.7.0 ran against the local Vite **production preview** at the same URL before and after the changes. Runs alternated between desktop and mobile. Desktop used 1350 × 940, 40 ms RTT and 10,240 Kbps. Mobile used 412 × 823, DPR 1.75, 150 ms RTT, 1,638 Kbps and 4× CPU slowdown. Lighthouse used simulated throttling. Browser interaction tests used separate runs. Sizes below use decimal kB.

| Metric | Desktop before | Desktop after | Mobile before | Mobile after |
| --- | ---: | ---: | ---: | ---: |
| Performance score | 89 | **99** | 75 | **94** |
| Individual scores | 89, 92, 84 | 99, 98, 100 | 76, 75, 66 | 94, 94, 96 |
| First Contentful Paint | 0.49 s | 0.25 s | 1.52 s | 0.91 s |
| Largest Contentful Paint | 1.34 s | 0.48 s | 3.92 s | 2.86 s |
| Cumulative Layout Shift | 0.00024 | 0 | 0 | 0 |
| Total Blocking Time | 199 ms | 102 ms | 506 ms | 83 ms |
| Speed Index | 1.28 s | 0.77 s | 2.17 s | 1.67 s |
| Main-thread work | 1,370 ms | 1,178 ms | 2,651 ms | 1,838 ms |
| JavaScript boot time | 903 ms | 726 ms | 620 ms | 486 ms |
| Waterfall entries, including inline resources | 30 | 19 | 18 | 16 |
| Total transfer, including headers | 1,681 kB | 568 kB | 533 kB | 362 kB |

The score, CLS and TBT medians met their targets on both profiles. Lighthouse identified the first word of the name as the final mobile LCP element. Painting it still depends on downloading the initial React application and rendering the hero. Real-user INP and field Core Web Vitals require visitor measurements. The raw runs include per-resource timing and transfer sizes, script cost, main-thread breakdowns and LCP attribution. [Baseline runs](./before/) · [Final runs](./after/)

## JavaScript and CSS

| Production assets | Before raw / gzip | After raw / gzip |
| --- | ---: | ---: |
| Initial JavaScript, entry and HTML module preloads | 702.7 / 221.7 kB | 494.9 / 161.0 kB |
| All deferred JavaScript on disk | 630.1 / 167.8 kB | 790.2 / 222.6 kB |
| All JavaScript on disk | 1,332.8 / 389.5 kB | 1,285.1 / 383.6 kB |
| Three.js hero chunk, included in deferred total | 630.1 / 167.8 kB | 573.7 / 148.6 kB |
| CSS | 89.30 / 18.65 kB | 89.38 / 18.74 kB |

Initial compressed JavaScript fell **27.4%**. The deferred total now includes six independently loadable dictionaries and the searchable language control. An English phone opening downloaded three scripts totaling 162.2 kB over the wire. Desktop downloaded five totaling 343.4 kB, including its visible language control and the optional WebGL title. A keyboard-accessible native picker works while the enhanced control loads. A saved language is resolved before the first React render.

Hero content, navigation and primary links render first. React schedules the longer page separately, and direct section links resolve after their targets mount. Project media begins loading within 650 CSS pixels of the showcase. The native sticky rail batches updates with animation frames, reads rail geometry once per update and skips style writes to hidden planes. The GitHub activity request waits until its section approaches the viewport. The opening desktop waterfall went from **13 project images and covers totaling 1.07 MB to zero**. Mobile went from two project images to zero.

The page hosts variable Inter and Manrope WOFF2 files locally, preloads the display face and uses font-display swap. Latin and Latin-extended ranges load on demand. Hindi, Gujarati and Japanese retain their system-script fallbacks. The single shared stylesheet stays render-blocking to preserve layout, with obsolete rules removed and new font-face declarations included. [Baseline assets](./before/inventory.json) · [Final assets](./after/inventory.json)

## WebGL, lighting and frame pacing

The production source map attributes approximately 352.8 kB of minified code to the Three.js WebGL module and 204.5 kB to its core module. TextGeometry and FontLoader together account for about 4.3 kB. The dependency tree contains one copy of three@0.187.0. The renderer, shader programs, standard metal materials and shadows account for most of the remaining deferred bundle. Vite's standard 500 kB warning remains visible. Mobile, reduced-motion, data-saving and offscreen deep-link checks each avoided the renderer request.

The title uses the original font with a glyph subset for BHAVIK PATEL. Face and bevel triangles share two indexed material groups per word. The geometry has fewer bevel and curve subdivisions. Four studio light cards were baked offline into six roughness levels. A 15.1 kB reflection atlas replaces per-visit GPU convolution and its temporary render targets. The calculated persistent cube-face storage falls from approximately 4.19 MB of half floats to 131 kB of RGBA8, excluding driver overhead. The live camera, physical lighting, moving rim, theme changes and cast shadows remain interactive.

| 1.6-second browser probe at 1440 × 900 | Before | After |
| --- | ---: | ---: |
| Entrance WebGL draw calls | 4,185 | 658 |
| Entrance triangles submitted | 1,260,522 | 601,412 |
| Entrance median / 95th-percentile frame interval | 16.7 / 16.8 ms | 16.7 / 16.8 ms |
| Title draws after settling / while scrolling the showcase | 0 / 0 | 0 / 0 |
| Showcase scroll median / 95th-percentile frame interval | 16.7 / 33.3 ms | 16.7 / 33.4 ms |

The probe counts WebGL commands and browser animation-frame callbacks in headless Chrome 158 using SwiftShader. The entrance submitted **84% fewer draws**. Project scrolling still had frames spanning two refresh intervals. The single scroll sample supports a 16.7 ms median and does not establish sustained 60 FPS on physical hardware. [Before frame probe](./before/frames.json) · [After frame probe](./after/frames.json)

High quality caps the drawing buffer at 1.05 M pixels and DPR 1.5. Balanced quality caps it at 410,000 pixels and DPR 1, and starts with smaller shadows and simpler curves on devices reporting four cores or 4 GB. Eight successive slow frames can lower rendering quality during a session. Shadow updates follow the changing geometry during the entrance. Static, offscreen and hidden scenes stop requesting WebGL frames. Small touch devices, constrained hardware and reduced-motion visitors receive the readable CSS title. Cleanup cancels callbacks, disconnects observers and disposes of geometries, materials, lighting textures and renderer resources. Repeated preference changes released both observed WebGL contexts.

## Images and video

The 13 authentic InvoiceFlow and Luxora originals total 839.9 kB. The case-study links still open these originals. The showcase and gallery now select appropriately sized derivatives using intrinsic dimensions and responsive image sizes. The available 400 and 900 px previews together add 179.4 kB on disk. Existing narrow phone captures serve at their native sizes. Missing supporting panels can drop independently. The other four projects retain their artwork.

The full-size portrait is 55.0 kB. The 96, 256, 480 and 800 px variants are 1.9, 6.5, 15.8 and 33.3 kB respectively. A 390 px phone selected the 256 px portrait in the throttled browser test. Blocking the WebP files exercised the original JPEG fallback.

The original local video is VP9 Profile 0, 1152 × 648, 24 FPS, eight seconds, 46,100 bytes and approximately 46 kb/s. Its matching WebP poster is 5,496 bytes at the same resolution. Re-encoding offered little transfer benefit for this already small file. In the unthrottled frame probe, the first playing event moved from 2.15 s to 0.90 s. Inline, muted playback pauses offscreen and the still composition covers failed media, reduced motion, data saving and slow-2G/2G connections. Playback compatibility was exercised in Chromium.

## Production delivery and reproduction

Both production base paths were built locally. The browser audit used the GitHub Pages path, `/Portfolio/`. A separate root build exercised the Vercel path, including its entry, font, project image, studio texture, PDF and video. The preview returned gzip for JavaScript and HTTP 206 for a 32-byte WebM request. Vercel configuration grants one-year immutable caching only to fingerprinted files under `/assets/`. Stable public URLs, HTML and GitHub Pages cache policy use their hosting defaults. Hosted compression, headers and CDN cache hit rates require a deployed environment. [Root build checks](./root-base.json) · [Vite asset handling](https://vite.dev/guide/assets.html) · [Vercel cache-control headers](https://vercel.com/docs/caching/cache-control-headers)

To reproduce, build with `npm run build` and start `npm run preview -- --host 127.0.0.1 --port 4176 --strictPort`. Install Lighthouse 13.7.0 and Puppeteer Core in a separate tools directory and point `PORTFOLIO_BENCH_MODULES` at its node_modules. Set `CHROME_PATH` if local Chrome is installed elsewhere. Run `node scripts/measure-performance.mjs <new-results-directory>` without competing browser jobs. `PORTFOLIO_QA_URL` overrides the preview URL.

## Browser regression checks

| Browser viewport | Verified in the local production build |
| --- | --- |
| 1920 × 1080 and 1440 × 900 | WebGL title and playing video, full six-project forward and reverse wheel sequence, sticky rail release, 14 sections, live local anchors and no horizontal overflow |
| 768 × 1024 | Static title, playing video, complete native touch list, decoded image layers, forward and reverse touch scrolling |
| 390 × 844 | All six case studies, both authentic galleries, phone screenshot aspect ratios, navigation and contact handoffs, services, skill groups, form validation and confirmation |

The browser suites saved 94 screenshots. They also exercised both themes, all seven languages, keyboard and skip controls, project filters, focus restoration, reduced-motion changes, context loss, résumé preview and PDF download. Both browser suites reported zero unexpected console errors. Contact submission used an isolated success response. [Interaction results and screenshots](./browser/browser-report.json) · [Four-viewport results and screenshots](./viewports/browser-report.json)

Visual checks included the light and dark metal name, InvoiceFlow's dashboard layers, Luxora's storefront framing and the mobile case study. [Dark hero](./browser/desktop-dark.png) · [Light hero](./browser/desktop-hero-light.png) · [InvoiceFlow](./browser/desktop-invoiceflow-light.png) · [Luxora](./browser/desktop-luxora.png) · [Mobile gallery](./viewports/390x844/luxora-gallery-mobile-product.webp)

The additional phone check used touch and DPR 2 at 390 × 844, 4× CPU throttling, 150 ms latency, 200,000 bytes/s downstream and 96,000 bytes/s upstream. Observed FCP was 1.19 s in this separate run. The visible name and mobile menu were usable before project or renderer requests. The Projects link reached the first decoded image by touch. A cold Gujarati contact deep link showed the translated form without initializing offscreen WebGL. Desktop data-saver and 2G profiles kept the poster, as did a denied autoplay request. Switching tabs paused the video with zero hidden WebGL draws, and returning resumed playback. The balanced title used a 225,700-pixel backing buffer on the emulated four-core, 4 GB device. These tests used browser emulation on Windows. [Fallback and lifecycle checks](./fallbacks.json)

All **77 tests across nine files** passed, including the seven-language × two-theme interaction matrix. The GitHub Pages and Vercel-root production builds passed. A final Pages rebuild reproduced the names, sizes and compressed script sizes of all 60 audited assets. Phase 8 added no application dependencies. [Test results](./tests.json) · [Build verification](./build.json)

## Next measurements

For mobile LCP, profile prerendering the semantic hero at build time with the saved language and theme applied consistently at hydration. For scroll pacing, capture a longer compositor trace on a physical midrange phone and a discrete desktop GPU. Test Safari's video fallback on iOS. After a separately authorized release, field measurements can establish real-user INP and the 75th-percentile mobile LCP.
