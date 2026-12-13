# Portfolio release audit

## SmartGadgets release check

13 December 2026 · Phase 11.1 · Local production builds compared with `7bec4c2` on `main`

**READY WITH NON-BLOCKING LIMITATIONS** · The seven-project flow works locally. Startup performance needs further investigation, especially on mobile. FormSubmit activation and inbox receipt remain unconfirmed. No deployment, push, purchase or live message was made during this check.

### Product and presentation

[SmartGadgets](https://smartgadgets-gamma.vercel.app/) helps shoppers in Anand explore a folding phone in 3D, filter smartphones and accessories, read specifications and ask about a particular model through WhatsApp. The store handles availability and pricing directly. The live experience and local source confirm React, TypeScript, Vite, React Router, Three.js, React Three Fiber, GSAP ScrollTrigger and Tailwind CSS. The local Git remote returned HTTP 404 to a public visitor, so the portfolio omits the source button.

The catalogue pairs evergreen lettering with warm ivory, mint and champagne. Its large serif headlines contrast with compact sans-serif controls. The portfolio keeps that branding inside the screens. Four CSS 3D layers approach at different depths, with a moving highlight on the metal edges and subtle mouse tilt. A graphite floor grounds the display. The foreground shows featured phones and a product detail alongside the mobile homepage. The last scene pulls back as the native sticky stage releases into Services. Touch and reduced-motion layouts use two screens in the normal document flow. The portfolio adds no renderer, dependency or continuous animation loop.

[Desktop](artifacts/phase11.1/desktop.webp) · [Wide desktop](artifacts/phase11.1/wide.webp) · [Tablet](artifacts/phase11.1/touch-768.webp) · [Phone](artifacts/phase11.1/touch-390.webp) · [Landscape](artifacts/phase11.1/touch-844.webp) · [Case study](artifacts/phase11.1/gallery.webp) · [Gallery details](artifacts/phase11.1/gallery-details.webp) · [Phone gallery](artifacts/phase11.1/mobile-gallery.webp)

### Verification

- Chrome captured six desktop and two mobile screens directly from the public demo. The [asset table](PROJECT_SCREENSHOTS.md#smartgadgets--project-07-of-07) records 568,616 bytes of full-size WebPs and 309,086 bytes across all 17 responsive variants. The social JPEG adds 56,837 bytes. Both builds contain 42 screenshots. All 34 earlier WebPs match the baseline byte for byte.
- Real wheel events traversed 01 → 07 → 01 at 1920 × 1080 and 1440 × 900. The counter, progress bar and sticky position tracked each step. The final stage released and scrolling reversed. The rail now spans 652svh, including six intervals of 92svh. Filters returned seven total, three dashboards and four websites. Previous, next, arrow keys, Home, End, Enter, Escape, focus restoration and the live demo URL passed.
- Chrome checked 768 × 1024, 390 × 844 and 844 × 390 touch layouts. All seven dialogs opened at phone width. The reduced-motion check found a static list and no sticky rail. The English, Gujarati, Hindi, German, French, Spanish and Japanese descriptions matched their translations in both themes. The desktop hero video advanced and its WebGL canvas rendered.
- Both clean Vite builds succeeded with 637 modules. The primary root and the GitHub Pages `/Portfolio/` mirror have all seven SmartGadgets case-study routes. The [route checks](artifacts/phase11.1/routes.json) verified eight original links per route, correct social and canonical URLs, indexability on the primary and noindex on the mirror. The primary audit checked 56 documents, including seven profiles and 49 case studies. None overflowed at mobile width with JavaScript disabled.
- Vitest passed **102 tests across 17 files** in 114.80 seconds with `npm test -- --maxWorkers=1`, separately from browser work. The first two-worker run passed. A repeat exceeded the five-second limit in two English matrix cases. Scoping role queries to the hero and contact regions reduced unnecessary DOM searches. The timeout was unchanged. Two-worker reliability after this adjustment remains unverified. The new regression covers the compact scene, eight originals in order, unique alt text, responsive source selection, keyboard opening, focus return and image failure. Chrome decoded all eight originals and confirmed the corrected 16∶9 phone gallery preview.

### Performance

Lighthouse 13.7 ran in fresh local Chrome sessions with simulated throttling and software WebGL. Each build ran three times per profile, alternating desktop and mobile. The six-project baseline ran first. These samples preceded the final gallery-only CSS adjustment. SEO scored 100 and CLS was zero in every sample. No SmartGadgets image loaded on the initial homepage. [Samples, bundle sizes and browser checks](artifacts/phase11.1/verification.json)

| Profile | Before scores | After scores | Median performance | Median LCP | Median blocking time |
| --- | --- | --- | --- | --- | --- |
| Desktop | 83, 92, 75 | 70, 73, 75 | 83 → 73 | 528 → 627 ms | 378 → 661 ms |
| Mobile | 90, 85, 62 | 67, 66, 64 | 85 → 66 | 3,153 → 3,289 ms | 351 → 1,545 ms |

Blocking time increased more than paint time. The trace showed higher main-thread activity across script execution, layout and other work. The final portfolio entry grew by 6,322 bytes of JavaScript and 2,910 bytes of CSS, or 1,444 and 763 bytes respectively at gzip level 6. The deferred HeroScene chunk is unchanged at 573,688 bytes. Vite still flags it above 500 kB. No threshold was changed.

A separate [alternating comparison](artifacts/phase11.1/paired.json) used the final builds with four fresh, unthrottled Chrome sessions per build and viewport. The build order reversed each round. Over approximately four seconds per navigation, median task time at 1440 × 900 was 2,648 → 2,299 ms and at 390 × 844 was 1,004 → 986 ms. Median observed LCP was 2,132 → 2,032 ms and 2,010 → 1,992 ms respectively. This check did not reproduce the extra work seen under Lighthouse throttling. It cannot isolate the cause of the Lighthouse drop. Physical handset GPU performance and field data remain unmeasured.

The 7 December audit below describes the earlier six-project release. Its historical counts and scores are retained for comparison. The owner-confirmed academic results supersede the original discrepancy.

## Phase 11 record

The Phase 11 clean install passed **100 tests across 16 files**. Vite 6.4.6 transformed 615 modules and built both the primary-domain and Pages variants. Browser testing and Lighthouse ran separately from Vitest. The principal release limitations are variable startup performance, the MCA discrepancy and the external mailbox acceptance check. [Test result](artifacts/phase11/tests.txt) · [Both build results](artifacts/phase11/builds.txt)

## Changes verified in this audit

- The direct InvoiceFlow and Luxora case-study URLs previously showed a cover image only. The static pages and React dialogs now share the same ordered screenshot mappings. A recruiter opening a case-study link directly can see the same six InvoiceFlow or seven Luxora captures, including on a JavaScript-disabled browser.
- The project showcase exit had an accessible label on a generic element. The desktop skip destination now has a named group that can receive keyboard focus. The static project list omits that unused destination.
- The dependency review initially returned 13 affected package entries, including two critical entries in development tooling. The repaired lockfile and Vitest upgrade cleared the known advisories. The test suite exposed a media-query mock that persisted across Experience tests. Scoping that mock to its test restored the reduced-motion assertions in Hindi, Gujarati and Japanese. Test timeouts and Vite's chunk-warning threshold retain their original values.

## Visual and interaction evidence

The captures below come from local headless Chrome rendering the optimized site. Mobile and tablet runs used touch emulation. Both desktop runs played the hero video and obtained a WebGL 2 context for the Three.js name. Touch layouts played the video and used the static name treatment. Hardware GPU rendering, physical iOS devices and VoiceOver were outside this local run.

| Layout | What was inspected | Screenshots |
| --- | --- | --- |
| 1920 × 1080 | Desktop layout, typography, sticky stage and six device compositions | [All sections](artifacts/phase11/sections-1920x1080.webp) · [Projects](artifacts/phase11/projects-1920x1080.webp) |
| 1440 × 900 | Narrower desktop layout, stage controls and contact/footer handoff | [All sections](artifacts/phase11/sections-1440x900.webp) · [Projects](artifacts/phase11/projects-1440x900.webp) |
| 768 × 1024 | Tablet navigation and the unpinned, vertically scrolling project list | [All sections](artifacts/phase11/sections-768x1024.webp) · [Projects](artifacts/phase11/projects-768x1024.webp) |
| 390 × 844 | Phone typography, image arrangements, case-study dialogs and full-resolution links | [All sections](artifacts/phase11/sections-390x844.webp) · [Projects](artifacts/phase11/projects-390x844.webp) · [Gallery](artifacts/phase11/viewports/390x844/case-study.webp) |
| 844 × 390 | Touch landscape, all 14 sections, case dialog and horizontal overflow | [Landscape capture](artifacts/phase11/interaction/landscape-project.webp) |

On each desktop, real wheel events traversed 01 → 06 → 01. The checks sampled the device visibility between projects and verified the title, counter, progress line and pinned position at every stop. Scrolling beyond the sixth project released the stage and reverse scrolling re-entered it. Both touch sizes allowed ordinary scrolling in either direction. The four standard viewports produced no document overflow or clipped section text in the measured checks. The section sheets include frames taken during the entrance animations.

| Project | Verified full-size captures | Recognizable content |
| --- | ---: | --- |
| InvoiceFlow UI | 6 | Workspace overview, builder, invoice document, customers, reports, mobile dashboard |
| Luxora E-commerce | 7 | Editorial storefront, collection, product, shopping bag, checkout and two phone views |
| Invoxa | 5 | Financial overview, catalog, clients, settings and mobile overview |
| Aurelia Admin | 3 | Enterprise overview with the Users and Orders management screens |
| Adhyashakti Solar | 8 | Homepage, systems, specifications, company, roof assessment, guide, quote checklist and mobile homepage |
| Shree Krishna Nasta House | 5 | Homepage, daily menu, party menu, family story and packaging |

The phone dialogs decoded all 34 images and restored focus after Escape. Each original's decoded dimensions matched the project manifest. The file inventory records size, original dimensions and SHA-256 so future replacements can be checked. Authenticity was assessed against the supplied project references and the documented asset provenance. Aurelia's two supporting images are recorded as captures from the local Aurelia build. [Asset inventory](artifacts/phase11/static-review.json) · [Source and usage notes](PROJECT_SCREENSHOTS.md)

## Search and social previews

The primary build serves 49 indexable documents, made up of seven language homepages and 42 case studies. The HTTP audit checked page status, a single H1, canonical URL, all seven alternates plus x-default, metadata, heading order, JSON-LD entity links and sitemap membership. It resolved 147 distinct internal targets, requested 51 referenced resources and received HTTP 404 for the missing project route. Chrome checked all 49 pages at phone width with JavaScript disabled, navigated a Gujarati case study, retained the theme across localized case pages, and decoded all seven social images at 1200 × 630. Search-engine indexing and social-platform cache refresh require a public deployment. [HTTP results](artifacts/phase11/search/html.json) · [Browser results](artifacts/phase11/search/browser.json) · [Desktop case](artifacts/phase11/search/case-desktop.webp) · [Phone case](artifacts/phase11/search/case-mobile.webp)

## Lighthouse and the Three.js warning

Lighthouse 13.7.0 measured the production homepage in six fresh Chrome 158 sessions on localhost. The runs alternated desktop and mobile, using the standard simulated profiles. The table reports all performance scores and the median of each timing metric. [Individual measurements and throttling settings](artifacts/phase11/lighthouse.json)

| Profile | Performance scores | Median score | Median LCP | Median total blocking time | Median CLS | SEO |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Desktop | 74, 78, 76 | 76 | 0.61 s | 557 ms | 0 | 100 |
| Mobile | 63, 90, 72 | 72 | 3.16 s | 1,125 ms | 0 | 100 |

The page stayed visually stable, but cold startup occupied the main thread long enough to delay input, especially on the simulated phone. These results are lower than the Phase 9 lab medians. The two measurements cover different releases and host conditions. The current results establish a release baseline and do not establish field Core Web Vitals or identify a single cause for all blocking time.

The lazy-loaded hero chunk is **573,688 bytes minified**, **148,568 bytes gzip** and **121,467 bytes Brotli**. Build-module inspection identified Three.js core and the WebGL renderer as its two largest inputs. The custom scene, font loader and subset font are much smaller. The scene uses extruded text geometry, physically based materials, reflections and shadows. Splitting the same required renderer code across two files would change the warning without reducing what an eligible desktop downloads. The 500 kB warning remains visible. [Bundle attribution](artifacts/phase11/bundle.json)

The runtime requests the renderer after the portrait loads, when the hero is in view and the device meets the motion, input and resource conditions. Chrome verified zero hero requests on a direct Gujarati contact link, zero decorative media requests with Save-Data or 2G, and poster/portrait fallbacks after blocked media or restricted playback. The renderer warning alone cannot account for the mobile benchmark. [Browser media evidence](artifacts/phase11/media-fallbacks.json)

## Accessibility and controls

The browser selected all seven languages using the navigation control, toggled both themes for each, and compared translated section headings to their dictionaries. Keyboard checks covered the skip link, service accordion, selection of the third of five working-process steps, all five skill groups, résumé preview and dismissal, focus restoration, and return to top. Reduced motion removed the immersive rail and WebGL canvas while retaining the three employers and two Sikka.ai awards. The rendered Pages mirror loaded a translated deep route, its responsive image and its subpath résumé link. [Interaction checks](artifacts/phase11/interaction/checks.json)

An axe-core WCAG A/AA scan of the settled reduced-motion homepage reported zero violations after the showcase exit fix. It marked contrast and some ARIA checks as incomplete. Automated scanning and screenshot review cover only part of a screen-reader and low-vision assessment. [Accessibility scan and scope](artifacts/phase11/interaction/checks.json)

An independent 390 × 844 touch run opened the navigation and tapped About, Projects, Services, Experience, Skills, Education and Contact in sequence. Each heading received focus and settled 110 pixels below the viewport top. The device timing matters here because the native smooth scroll and the expanding menu both move between two taps. [Per-link focus and position](artifacts/phase11/interaction/touch-navigation.json) · [Experience after its reveal](artifacts/phase11/interaction/experience-settled.webp) · [Education after its reveal](artifacts/phase11/interaction/education-settled.webp)

The original combined browser run completed the visual, wheel, gallery and touch-scroll checks, then missed a tap in the unfolding mobile menu. The test driver now waits for the menu animations and native scroll to settle before tapping. The entire mobile-controls sequence passed independently on the same build, including the hero links, case-study contact handoff, marquee pause/resume, skill groups, clipboard, validation and theme switch. The initial result is retained alongside the successful recheck. [Original run](artifacts/phase11/viewports/browser-report.json) · [Mobile recheck](artifacts/phase11/mobile-controls/browser-report.json)

## Security and public data

- Full-tree and production-only npm audits reported zero known vulnerabilities against the public npm advisory registry. Advisory counts are a point-in-time check. [Full audit](artifacts/phase11/audit-all.json) · [Production audit](artifacts/phase11/audit-runtime.json)
- A signature scan covered the current checkout and the built static files. It checked common cloud and service tokens, credential-bearing database URLs, private-key markers and sensitive filenames. See the file counts and matched paths in the inventory. This scope excludes prior Git history and provider account settings. [Scan evidence](artifacts/phase11/static-review.json)
- Public assets intentionally include a downloadable three-page résumé, contact details, portraits and the project screenshots. The résumé has no embedded attachments, document-open action or JavaScript name tree. The public photograph and bitmap scan found no EXIF GPS records.
- The repository feed uses the public GitHub API with credentials omitted. It validates returned repository URLs against the owner's profile, excludes private repositories and forks, and handles rate limits with a retry cooldown. Requests use a 15-minute fresh cache. The UI can identify a saved snapshot up to seven days old or show its curated fallback. The analytics adapter requires explicit configuration and consent.
- All six live demos, the linked Nasta House repository and the GitHub profile returned HTTP 200. LinkedIn returned 999 to the automated request. A signed-in human check of that profile remains outstanding. [Destination results](artifacts/phase11/destinations.json)

## Contact delivery acceptance

The form posts JSON with name, email, message and subject to the FormSubmit AJAX endpoint configured for the portfolio's public contact address. The client checks the response body, preserves the draft after an error or activation notice, and offers a direct email link. Activation and inbox delivery require access to the recipient mailbox. [FormSubmit AJAX documentation](https://formsubmit.co/ajax-documentation)

Chrome exercised typing, invalid fields, keyboard navigation, the loading state, duplicate-submit prevention, the activation response, an offline failure, retry and an accepted response. Contact POSTs were intercepted locally for these scenarios. The contact and footer layouts were checked in all seven languages, both themes and reduced motion. [Browser checks](artifacts/phase11/contact/checks.txt) · [Light mobile form](artifacts/phase11/contact/form-mobile.webp) · [Desktop footer](artifacts/phase11/contact/footer-desktop.webp)

On 7 December 2026 the owner authorized one real self-test from the existing Vercel origin with the portfolio contact address as the sender. The deployed bundle used the expected FormSubmit AJAX endpoint. Chrome filled the live form and clicked Submit once, without request interception. Chrome observed one POST attempt and reported `net::ERR_FAILED`. Chrome exposed no HTTP status or response body for the POST. A separate read-only CORS preflight diagnostic returned Cloudflare HTTP 521 with body `error code: 521`. Recipient activation and inbox delivery are pending personal confirmation. The direct email link remains available. [Live test record](artifacts/phase12.1/live-contact.json)

**Recipient acceptance procedure**

1. Check the recipient inbox and spam for the self-test or an activation message associated with the Vercel origin. If an activation email arrives, verify its site and follow its confirmation link.
2. Report the subject and receipt time if the test arrived. An activation email alone confirms only the activation step.
3. If a fresh test becomes necessary after service recovery or activation, obtain fresh owner authorization for one submission, send it from the intended HTTPS origin, and match its unique text in the recipient mailbox. Keep the direct email link available meanwhile. [FormSubmit activation guidance](https://formsubmit.co/help)

## Academic records

The owner confirmed **MCA 7.5/10** and **BCA 8.14/10** on 7 December 2026. Text extraction from the downloadable résumé confirms both figures. The original English dictionary agreed. The other six dictionaries listed BCA first, with 8.06, and MCA second, with 8.14. The earlier positional comparison misidentified the affected degree. All seven translations now identify each degree by a stable ID. Both React and the static HTML generator read the same scores. The structured data contains no GPA claims. [Shared academic data](src/academicRecords.mjs) · [Both builds and all locales](artifacts/phase12.1/build-checks.json)

## Deployment instructions after approval

1. Start from the reviewed source and lockfile. Run `npm ci`, then `npm test -- --maxWorkers=2`. Use a separate interval for browser benchmarks. The Windows working directory had an esbuild executable held open, so this audit used a fresh local source copy and a clean install.
2. **Vercel primary domain.** Use the Vite preset, repository root, `npm run build` and output directory `dist`. Set `SITE_URL` to the intended HTTPS origin with no path. Vercel's `VERCEL` environment selects the root asset base. Production emits indexable documents and previews emit noindex. Preserve physical directory routes and 404 responses. [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)
3. **GitHub Pages mirror.** Build with `VERCEL` unset for the `/Portfolio/` asset base. The mirror carries noindex and points canonicals to the primary origin. With permission to publish, the repository's `npm run deploy` command builds and publishes `dist` to the `gh-pages` branch. Select that branch and its root folder in Pages settings. [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
4. On each approved host, refresh a deep translated case URL directly, download the PDF, open a full-size project image and check a missing route. On the primary host also verify the production canonical, robots, sitemap, social JPEG and asset caching. Complete the separate mailbox check above before treating the contact path as delivery-verified.
