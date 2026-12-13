# Phase 9 · Search and sharing

The portfolio now serves **56 static HTML documents**. Each language has a profile and seven project pages. A visitor can read the profile, follow a project link, visit a demo, download the résumé or email Bhavik before React starts. The enhanced home retains the video, WebGL name, scroll-controlled showcase and case-study dialogs.

## Professional identity and search intent

The current résumé identifies Bhavik M. Patel as a Senior Software Engineer working with ASP.NET Core and React in Anand, Gujarat, India. The search title and portfolio sharing card use that designation. The English About text connects his location and remote availability to his work on dashboards and underlying APIs. The résumé also identified the LinkedIn destination used to correct the links in the hero, contact section, footer and structured data.

| People looking for | Evidence and destination |
| --- | --- |
| Bhavik Patel, full-stack developer, React and ASP.NET Core engineer | Profile title, About, experience timeline and downloadable résumé |
| Custom web applications, healthcare partner portals and REST API development | Partner access, authenticated APIs, billing, reporting and documented work experience |
| React SaaS dashboards and internal tools | InvoiceFlow UI for quotes and invoices, Invoxa for invoice PDFs and finance summaries, Aurelia Admin for reusable tables and analytics |
| React e-commerce development | Luxora’s catalog, product details, shopping bag and simulated checkout |
| Business websites and enquiry or ordering workflows | Adhyashakti Solar’s service enquiries, Shree Krishna Nasta House’s menu-to-WhatsApp flow and SmartGadgets’ product-specific enquiries |

Paris describes the food business’s market. Anand is the developer’s location and the market served by SmartGadgets. The billing and shopping demos are labeled with their actual scope. Source links appear only where the project data supplies a repository.

## Pages, metadata and international URLs

The primary origin is `https://portfolio-one-chi-o4gkv1v1wf.vercel.app/`, the address supplied for this phase and linked from the résumé. The root profile uses English. Hindi, Gujarati, German, French, Spanish and Japanese have permanent prefixes. For example, `/projects/invoiceflow-ui/` and `/gu/projects/invoiceflow-ui/` open separate, fully rendered case studies. Every document links to all seven corresponding alternates and an English `x-default`. The primary build gives each document its own canonical URL. [Google’s guidance for localized pages](https://developers.google.com/search/docs/specialty/international/localized-versions)

The Vite build renders the actual React hero and reads the same translation dictionaries and project destinations as the application. Initial HTML includes the About text, services, skills, roles, project summaries and contact links. Titles, descriptions, language attributes, canonical links, Open Graph, X Card and JSON-LD are available in the initial HTTP response. Project titles and the desktop project index use ordinary anchors. The dialog includes a permalink. Standalone case studies add the project scope, workflow, technical details and demo destination.

An explicit language prefix takes priority over a saved preference. On the interactive profile, switching languages updates the URL, title, description, canonical, Open Graph locale and schema while preserving the current section and form state. A returning visitor entering through the unprefixed root can resume a saved language. Case-page language links support native navigation with JavaScript disabled.

The XML sitemap contains the 56 canonical documents. Browser preferences, section fragments, PDF files and preview deployments are excluded. The primary origin’s robots file permits crawling and points to the sitemap. GitHub Pages builds retain the `/Portfolio/` asset path and emit `noindex,follow` with links to the primary canonicals. Vercel preview builds also emit `noindex,follow`. A project-level file on GitHub Pages cannot control the host’s root robots.txt. Unknown document paths returned HTTP 404 on the local multi-page production preview. The build includes a noindex 404 page. [Google’s canonicalization guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)

## Structured data and social cards

Each profile connects a `ProfilePage`, `Person` and `WebSite` with stable identifiers. The person links to the GitHub and LinkedIn profiles listed in the résumé. Case studies connect a `WebPage` and `BreadcrumbList` to a `WebApplication` or `CreativeWork`. Work identifiers stay consistent across translations. JSON parsing, graph relationships, canonical targets and Schema.org class/property names were checked locally. Ratings, reviews and offers were omitted. Eligibility for a search enhancement remains a search-engine decision. [Schema validation evidence](artifacts/phase9/schema.json) · [Google’s ProfilePage guidance](https://developers.google.com/search/docs/appearance/structured-data/profile-page)

The seven 1200 × 630 JPEGs use Manrope, the portfolio’s dark studio background and a BP monogram. The profile uses the real portrait. InvoiceFlow and Luxora use their authentic screens. The other four use their existing editorial artwork. Each page publishes an absolute image URL, dimensions, MIME type and image description. The cards are shared across languages while titles and descriptions are localized. The SVG favicon, multiresolution ICO, Apple touch icon and manifest use the same monogram. [Social previews](public/social/) · [Browser image checks](artifacts/phase9/browser.json)

## Configuration and Search Console

| Build setting | Behavior |
| --- | --- |
| `SITE_URL` | Optional primary HTTPS origin. Supply an origin without a subdirectory, query or credentials. It controls canonicals, alternates, social images, schema and sitemap URLs. |
| `GOOGLE_SITE_VERIFICATION` | Optional public verification token. Enables the verification meta tag on indexable profile pages. |
| `VITE_ANALYTICS_ENABLED` | Defaults to off. Only the literal `true` enables the event adapter. |
| `VERCEL` and `VERCEL_ENV` | Vercel supplies these automatically. A local build with `VERCEL=1` uses the root asset path. Unset it to build the GitHub Pages version. |

**After deployment, verify the current site in Google Search Console.**

1. Add a **URL-prefix** property for `https://portfolio-one-chi-o4gkv1v1wf.vercel.app/`, including HTTPS and the trailing slash.
2. Choose **HTML tag**. Copy the value of its `content` attribute into the Vercel Production environment variable `GOOGLE_SITE_VERIFICATION`. Keep it in deployment settings or an ignored local environment file.
3. On the next authorized production build, inspect the public home page’s source for the exact tag. Choose **Verify** in Search Console and retain the token for future ownership checks.
4. In **Sitemaps**, submit `sitemap.xml` for that property. Use **URL inspection → Test live URL** on the profile and a localized project. Check the HTTP status, rendered content, robots directive and canonical. Account verification, submission and indexing require access to the live property. [Ownership verification](https://support.google.com/webmasters/answer/9008080) · [Sitemap submission](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)

**When moving to a custom domain**, connect it to the hosting project and configure DNS and HTTPS. Set Production `SITE_URL` to the new origin, rebuild, and verify the new canonicals, alternates, social images, schema and sitemap. Configure a permanent redirect preserving every path from the old primary domain. Verify the new Search Console property, submit its sitemap and inspect representative old and new URLs. The GitHub Pages mirror also needs a rebuild with the new `SITE_URL`. [Google’s site-move checklist](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes)

## Optional conversion tracking

The default build makes no analytics requests and installs no analytics click listener. To activate tracking later, choose a provider and retention policy, document the purpose, and establish the consent basis for the audience and provider. Set `VITE_ANALYTICS_ENABLED=true`, then rebuild. Install a host adapter that exposes `window.portfolioAnalytics = { consent, send }`. The callback receives only an allowlisted event name, document language and, where applicable, a catalog project ID. Supply the adapter before application startup to capture a consented initial page view.

Events cover page views, the primary work CTA, a showcase entering the viewport, dialog openings, live demos, résumé downloads, contact links, accepted contact submissions, GitHub and LinkedIn. Consent must equal `true` when the event occurs. Withdrawal stops subsequent events. Global Privacy Control and Do Not Track suppress delivery. The adapter receives no URLs, query strings, referrers, names, email addresses, messages or form values. A host integrating a vendor remains responsible for what that vendor collects independently. [Analytics implementation](src/seo/analytics.js) · [Configuration checks](artifacts/phase9/configuration.json)

## Phase 9 verification (historical)

For the current seven-project audit, see [Phase 11.1](FINAL_PRODUCTION_AUDIT.md#smartgadgets-release-check).

| Check | Local result |
| --- | --- |
| HTML at all 49 sitemap URLs | HTTP 200, 49 distinct titles and descriptions, one H1 per document, ordered headings, reciprocal alternates, valid image alt attributes, and canonical links to the corresponding page |
| Internal navigation | 113 distinct local link targets checked, including fragments, plus 23 referenced assets. A missing project returned HTTP 404. |
| Lighthouse SEO | **100/100 on all 14 runs**. Three cold desktop and three cold mobile runs on the English profile, one mobile run on each English case study, one on the Gujarati profile and one on the French Luxora case study. |
| Structured data | All 49 graphs parsed. Eight Schema.org type names, their property names and the tested graph relationships validated. |
| Mobile and existing interactions | All 49 pages fit a 390 × 844 viewport with JavaScript disabled. The desktop WebGL title, video, six forward and reverse project transitions, filters, keyboard controls, both themes, language switching, dialogs, contact destinations and résumé download passed in Chromium. |
| Build and tests | The production build generated all 49 pages. The Pages mirror and Vercel preview and production configurations passed their separate checks. All **79 tests across 10 files** passed, including analytics opt-in, privacy-signal and payload tests. |

Lighthouse 13.7.0 ran against the local production preview in headless Chrome, with simulated mobile throttling and software WebGL. The homepage performance samples were **100, 100, 100** on desktop and **91, 98, 99** on mobile. Median LCP was **0.49 s desktop** and **1.59 s mobile**. The slowest mobile sample was **2.98 s**. All six measured zero CLS after correcting a Latin fallback-font wrap in the prerendered hero. The Phase 8 performance medians were 99 desktop and 94 mobile. These are lab samples. [Lighthouse results](artifacts/phase9/lighthouse.json) · [Phase 8 comparison](artifacts/phase8/REPORT.md)

The English initial HTML is approximately 7 kB gzipped, including the readable profile. Initial application JavaScript is approximately 162 kB gzipped, versus 161 kB in Phase 8. The standalone case page needs approximately 0.31 kB of compressed JavaScript for theme and preferences and loads independently of React and Three.js. The deferred Three.js bundle still produces Vite’s 500 kB warning. The Phase 9 build uses the existing application dependencies. [HTML checks](artifacts/phase9/html.json) · [Interaction checks](artifacts/phase9/interactions.json) · [Test results](artifacts/phase9/tests.json)

The final visual check covered InvoiceFlow on a light desktop and Luxora on a dark phone. After keeping “E-commerce” together on narrow screens, the repeat mobile Lighthouse SEO audit scored 100. [Desktop case study](artifacts/phase9/case-desktop.webp) · [Mobile case study](artifacts/phase9/case-mobile.webp) · [Final Luxora audit](artifacts/phase9/luxora-final.json) · [Final build](artifacts/phase9/build.json)

To repeat the primary-site checks locally in PowerShell, set `$env:VERCEL='1'`, run `npm.cmd run build` and start `npm.cmd run preview -- --host 127.0.0.1 --port 4187 --strictPort`. In a second terminal, point `PORTFOLIO_BENCH_MODULES` to an external installation of Lighthouse 13.7.0 and Puppeteer Core, then run `node scripts/audit-seo.mjs`. The script accepts `CHROME_PATH` and `PORTFOLIO_QA_URL`. The `--skip-lighthouse` flag repeats HTML and browser checks alone. Run the application tests with `npm.cmd test -- --maxWorkers=1`.

**Remaining limits.** Search Console ownership, Google's selected canonical, live indexing, rankings and traffic require production access and observation after release. Social-card checks covered metadata and browser image decoding. Each platform controls its own cache, crop and refresh schedule. Mobile testing used browser emulation. Hosted CDN redirects and error responses should be checked again after deployment.
