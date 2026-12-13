# Project screenshots

Add authentic screenshots to `public/images/projects/`. The project showcase and case-study galleries discover these files at build time. No external image service or invented product screenshot is used.

| Project | Stable filename prefix |
| --- | --- |
| InvoiceFlow UI | `invoiceflow-ui` |
| Luxora E-commerce | `luxora-ecommerce` |
| Invoxa | `invoxa` |
| Aurelia Admin | `aurelia-admin` |
| Adhyashakti Solar | `adhyashakti-solar` |
| Shree Krishna Nasta House | `shree-krishna-nasta-house` |
| SmartGadgets | `smartgadgets` |

## InvoiceFlow UI, project 01 of 07

The six supplied captures live directly in `public/images/projects/`. They are lossless WebP conversions at their original resolution. The table follows the case-study reading order. Each caption opens the full-size local image.

| Filename | Supplied dimensions | Role in the showcase |
| --- | ---: | --- |
| `invoiceflow-ui.webp` | 1903 × 910 | Dashboard in the main laptop and lead gallery image |
| `invoiceflow-ui-new-invoice.webp` | 1899 × 900 | New invoice form in the upper middle panel |
| `invoiceflow-ui-invoice-preview.webp` | 837 × 799 | Printable invoice on the foreground sheet |
| `invoiceflow-ui-customers.webp` | 1912 × 880 | Customer directory in the rear-left panel |
| `invoiceflow-ui-reports.webp` | 1919 × 913 | Monthly reports in the rear-right panel |
| `invoiceflow-ui-mobile-dashboard.webp` | 296 × 605 | Phone on the right and the final gallery image |

Replace a capture using the same stem and one of the bitmap formats below. Preserve its native proportions and use a higher-resolution source when available, especially for the phone. The InvoiceFlow entry in `projectViews` in `src/seo/projects.mjs` assigns each named capture its role independently of its extension. Additional images such as `invoiceflow-ui-payments.webp` appear after the six mapped views. To give a new view a named role and caption, extend that map and the `projects.invoiceViews` translations. The dashboard uses the project’s `screenshotAlt`.

The desktop scene uses the existing scroll position. Tablet and reduced-motion layouts show a static composition. Narrow phone cards show just the laptop and handset, with every original available in the gallery. An unavailable support image drops out independently. If the dashboard fails to load, the card displays the project title and technologies.

## Luxora E-commerce, project 02 of 07

The case study follows the shopping journey in the order below. Each caption opens the local image at its supplied resolution. The desktop and tablet present the campaign, collection, dress, bag, checkout and mobile campaign in one composition. On small phones the card shows the mobile campaign and mobile dress page side by side.

| Filename in `public/images/projects/` | Supplied dimensions | Role |
| --- | ---: | --- |
| `luxora-ecommerce.webp` | 1905 × 908 | Timeless Elegance homepage in the main display and gallery opening |
| `luxora-ecommerce-collection.webp` | 694 × 908 | New Arrivals grid, rear left |
| `luxora-ecommerce-product-detail.webp` | 730 × 916 | Satin Column Dress, large right panel |
| `luxora-ecommerce-cart-drawer.webp` | 230 × 910 | Narrow shopping bag panel |
| `luxora-ecommerce-checkout.webp` | 682 × 916 | Guest checkout, set behind the display |
| `luxora-ecommerce-mobile-home.webp` | 283 × 607 | Menswear campaign on the foreground handset and compact card |
| `luxora-ecommerce-mobile-product.webp` | 278 × 598 | Companion handset on compact cards and final gallery image |

The seven WebP files total 557,676 bytes. The desktop campaign uses quality 94 photographic compression. The other six captures use lossless compression. All retain their original framing. The collection capture includes the storefront’s own product-image placeholders.

Replace a view with an authentic capture at its current dimensions or higher using the same filename stem. Keep the tall cart drawer and mobile screens in their natural proportions. The Luxora map in `src/seo/projects.mjs` defines gallery order and stage roles. The homepage uses the project’s `screenshotAlt`; other captions come from `projects.luxoraViews` in each locale. An additional unrecognized suffix adds a gallery image after these seven. A failed supporting image drops out on its own, while a failed campaign image displays the project title and technologies.

## Invoxa, project 03 of 07

The source PNGs for the five December 5 captures were matched by screen contents and capture time. Each full-size WebP decodes to the same RGB pixels as its PNG. The demo billing figures belong to the product interface. The table follows the gallery order in both the dialog and the standalone case study.

| Filename in `public/images/projects/` | Source PNG time (IST) | Pixels | PNG bytes | Lossless WebP bytes | 400w / 900w preview bytes | Scene placement |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `invoxa-dashboard.webp` | 13:55:13 | 1917 × 908 | 178,246 | 72,724 | 8,384 / 25,168 | Overview in the central widescreen monitor |
| `invoxa-products-services.webp` | 13:55:48 | 1915 × 896 | 133,696 | 52,238 | 5,284 / 18,234 | Product and service catalog on the left |
| `invoxa-clients.webp` | 13:56:57 | 1913 × 901 | 136,884 | 49,810 | 5,210 / 18,194 | Client directory on the right |
| `invoxa-settings.webp` | 13:55:33 | 1911 × 908 | 143,916 | 56,578 | 4,800 / 18,678 | Business profile behind the monitor |
| `invoxa-mobile-dashboard.webp` | 13:57:42 | 270 × 596 | 44,390 | 23,292 | Native size | Overview in the foreground handset |

The five PNGs total 637,132 bytes. The lossless WebPs total 254,642 bytes, a 60% size reduction. The four desktop captures also have smaller display copies in `src/assets/project-previews/`. Gallery captions open the full-resolution originals. Narrow, touch and reduced-motion layouts mount only the monitor and phone. If the monitor image fails, the scene displays the project title and technologies. Each supporting device can drop out independently.

The local production captures show the composition at desktop and phone sizes and the complete five-image gallery. [Desktop](artifacts/phase10.1/desktop-1440x900.webp) · [Phone](artifacts/phase10.1/touch-390x844.webp) · [Gallery](artifacts/phase10.1/case-study-gallery.webp)

## Aurelia Admin, project 04 of 07

The main display uses the original November 4 desktop screenshot. The two lower monitors use new Chrome captures of the **Users** and **Orders** routes in Aurelia Admin’s local production build, with the app’s dark theme. Together they show the path from a business overview to the people and orders that an administrator manages. The figures are demo records.

| Gallery order and file | Native pixels | PNG bytes | Lossless WebP bytes | 400w / 900w preview bytes | Scene placement |
| --- | ---: | ---: | ---: | ---: | --- |
| 1. `aurelia-admin.webp` | 1903 × 912 | 189,102 | 125,214 | 9,144 / 31,492 | Main widescreen, period KPIs and sales charts |
| 2. `aurelia-admin-users.webp` | 1320 × 920 | 129,869 | 60,592 | 12,326 / 43,934 | Lower left, team roles and invitations |
| 3. `aurelia-admin-orders.webp` | 1320 × 920 | 140,434 | 64,474 | 13,192 / 49,888 | Lower right, order history and fulfillment |

All three full-resolution WebPs preserve the original pixels. Together they occupy 250,280 bytes, down from 459,405 bytes for the PNGs. The side monitors turn around their inner edges as the visitor scrolls into or out of project 04. On touch devices and in reduced-motion mode, the card shows the single overview monitor. All three screens remain accessible in the case study. A mobile Aurelia source image was unavailable. [Desktop scene](artifacts/phase10.2/scene-1440x900.webp) · [Phone scene](artifacts/phase10.2/scene-390x844.webp) · [Case-study gallery](artifacts/phase10.2/gallery.webp)

## Adhyashakti Solar · Project 05 of 07

The homepage anchors the floating desktop display. The company introduction and system-selection page sit on a sunlit stone ledge below it. A handset shows how the same quote journey starts on mobile. Native scroll progress drives the camera, depth offsets and reflections in both directions. Touch and reduced-motion layouts use just the desktop and phone.

The gallery follows the homeowner's path from the homepage to system selection, specifications, company information and quote preparation. The rooftop images are the website's credited illustrative stock photos. All eight gallery files retain the dimensions and framing of the supplied captures.

| Gallery file in `public/images/projects/` | Pixels | Source PNG bytes | WebP bytes | 400 / 900 px preview bytes |
| --- | ---: | ---: | ---: | ---: |
| 1. `adhyashakti-solar.webp` | 1905 × 902 | 773,424 | 165,604 | 10,192 / 38,816 |
| 2. `adhyashakti-solar-systems.webp` | 1902 × 889 | 98,305 | 40,692 | 6,396 / 19,790 |
| 3. `adhyashakti-solar-comparison.webp` | 1897 × 906 | 96,405 | 39,024 | 4,202 / 15,142 |
| 4. `adhyashakti-solar-about.webp` | 1903 × 897 | 630,982 | 153,950 | 9,576 / 34,652 |
| 5. `adhyashakti-solar-site-assessment.webp` | 1903 × 907 | 143,700 | 49,648 | 6,706 / 25,562 |
| 6. `adhyashakti-solar-rooftop-guide.webp` | 1895 × 877 | 792,050 | 174,968 | 9,226 / 36,782 |
| 7. `adhyashakti-solar-quote-checklist.webp` | 1910 × 910 | 395,702 | 127,078 | 7,540 / 27,552 |
| 8. `adhyashakti-solar-mobile-home.webp` | 487 × 627 | 149,606 | 98,344 | Native size |

The full gallery totals 849,308 bytes, compared with 3,080,174 bytes for the PNGs. Text-only views and the full mobile capture use lossless WebP. The photographic views use quality 94. In `src/assets/project-previews/`, the responsive files use the gallery filename stem followed by `-400` or `-900`. The handset uses `solar-handset.webp` (273 × 593, 41,468 bytes), taken from the mobile capture at x=22, y=1 to omit the surrounding emulator canvas. The gallery retains that canvas.

Local Chrome at 1× pixel density requested zero Solar images at the hero. Before opening the gallery, Solar image payloads totaled 96,256 bytes on both desktops, 80,284 bytes at tablet size and 51,660 bytes at phone size. During four forward and reverse wheel transitions, the sampled desktop frame intervals were 16.7 ms at the median and 16.9 ms at the 95th percentile. These are local browser measurements with emulated touch viewports.

[Desktop scene](artifacts/phase10.3/scene-1440x900.webp) · [Mobile scene](artifacts/phase10.3/scene-390x844.webp) · [Case-study gallery](artifacts/phase10.3/gallery.webp) · [Browser measurements](artifacts/phase10.3/verification.json)

## Shree Krishna Nasta House · Project 06 of 07

Five supplied desktop captures show the Paris business. The illuminated display carries the illustrated homepage. Beneath it, the daily and party menus form the two leaves of an open menu. The spread recedes as SmartGadgets moves forward. Scrolling up restores the spread. The family story and packaging details complete the case study.

| Gallery file in `public/images/projects/` | Pixels | Original PNG bytes | WebP bytes | 400 / 900 px preview bytes | Assignment |
| --- | ---: | ---: | ---: | ---: | --- |
| `shree-krishna-nasta-house.webp` | 1904 × 911 | 2,242,399 | 190,102 | 19,280 / 64,680 | Main display and gallery opening |
| `shree-krishna-nasta-house-menu.webp` | 1897 × 905 | 649,005 | 141,220 | 10,284 / 36,424 | Left leaf, steamed snacks and portions |
| `shree-krishna-nasta-house-party-menu.webp` | 1898 × 910 | 677,286 | 159,236 | 10,686 / 40,800 | Right leaf, per-person party dishes |
| `shree-krishna-nasta-house-story.webp` | 1903 × 903 | 391,717 | 170,088 | 6,464 / 22,956 | Gallery, the family behind the kitchen |
| `shree-krishna-nasta-house-packaging.webp` | 1901 × 894 | 336,521 | 116,970 | 6,196 / 21,652 | Gallery, packaging and ordering |

The five full-size WebPs total 777,616 bytes and preserve the original screenshot dimensions. The homepage and photographic menus use quality 91. The story and packaging use lossless compression. The wider open spread also uses `shree-krishna-nasta-house-menu-560.webp` (17,080 bytes) and `shree-krishna-nasta-house-party-menu-560.webp` (17,882 bytes) from `src/assets/project-previews/`. Each gallery caption opens the full-resolution file.

The compact card pairs the homepage with the four dish photographs from the supplied daily menu. The source rectangle begins at x=403, y=461 and measures 1100 × 181 pixels. Its responsive prints are `src/assets/project-previews/nasta-menu-detail-400.webp` (400 × 66, 12,188 bytes) and `nasta-menu-detail-900.webp` (900 × 148, 46,340 bytes). The complete menu remains in the gallery. All supplied views were desktop-sized.

At 1× pixel density the scene transferred 99,642 bytes at 1920 px, 85,650 at 1440 px, 111,020 at 768 px and 31,468 at 390 px. The tablet uses larger versions of both compact images. The initial hero requested zero Nasta images at all four widths.

Across three cold runs per build at 1440 × 900 in local Chrome, switching between Solar and Nasta had a 16.7 ms median frame interval before and after integration. The 95th percentile ranged from 16.9 to 17.0 ms in both builds. The longest single interval increased from 83–84 ms to 117–133 ms during the first reveal. The previous cover alone transferred 181,616 bytes.

[Desktop scene](artifacts/phase10.4/scene-1440x900.webp) · [Mobile scene](artifacts/phase10.4/scene-390x844.webp) · [Case-study gallery](artifacts/phase10.4/gallery.webp) · [Verification and measurements](artifacts/phase10.4/verification.json)

## SmartGadgets · Project 07 of 07

Chrome captured the [live catalogue](https://smartgadgets-gamma.vercel.app/) on 13 December 2026. Six desktop captures use 1920 × 1080. Two handset captures use a 390 × 844 viewport at 2× density. All eight originals preserve the captured proportions. The site handles enquiries through WhatsApp. There is no cart or checkout in this flow.

| Order | File in `public/images/projects/` | Source path | Pixels | WebP bytes | Preview width → bytes | Presentation |
| ---: | --- | --- | ---: | ---: | --- | --- |
| 1 | `smartgadgets.webp` | `/` | 1920 × 1080 | 72,236 | 400 → 7,578 · 900 → 22,042 · 1440 → 42,234 | Main display, both layouts |
| 2 | `smartgadgets-featured.webp` | `/#products` | 1920 × 1080 | 91,718 | 400 → 8,462 · 900 → 28,108 | Left foreground panel |
| 3 | `smartgadgets-smartphones.webp` | `/smartphones` | 1920 × 1080 | 85,816 | 400 → 8,276 · 900 → 26,000 | Smartphone filters |
| 4 | `smartgadgets-product.webp` | `/products/iphone-18-max` | 1920 × 1080 | 57,050 | 400 → 5,500 · 900 → 16,688 | Right foreground panel |
| 5 | `smartgadgets-accessories.webp` | `/accessories?category=Cases` | 1920 × 1080 | 59,740 | 400 → 5,816 · 900 → 18,146 | Cases and category filters |
| 6 | `smartgadgets-contact.webp` | `/contact` | 1920 × 1080 | 55,604 | 400 → 5,794 · 900 → 18,278 | Store enquiries and directions |
| 7 | `smartgadgets-mobile-home.webp` | `/` | 780 × 1688 | 84,772 | 240 → 16,938 · 480 → 41,538 | Handset, both layouts |
| 8 | `smartgadgets-mobile-product.webp` | `/products/iphone-18-max` | 780 × 1688 | 61,680 | 240 → 10,796 · 480 → 26,892 | Mobile product details |

The eight full-size WebPs total **568,616 bytes**. The 17 responsive previews total **309,086 bytes** across all sizes. Each preview in `src/assets/project-previews/` adds `-WIDTH` before the extension. The scene and gallery share those previews. Gallery links open the originals. The compact scene omits both foreground panels. The final display recedes as the sticky rail releases into Services.

[Desktop](artifacts/phase11.1/desktop.webp) · [Mobile](artifacts/phase11.1/touch-390.webp) · [Gallery](artifacts/phase11.1/gallery.webp)

## Formats and filenames

Supported screenshot formats, in preference order: **AVIF, WebP, PNG, JPG, JPEG**. Use lowercase filenames and extensions. SVG is also supported for clearly labeled decorative artwork; SVG files are never identified as authentic screenshots.

For example, a project using the default ordering can have:

```text
public/images/projects/example-project.webp
public/images/projects/example-project-desktop.webp
public/images/projects/example-project-02.avif
public/images/projects/example-project-03.png
public/images/projects/example-project-mobile.webp
public/images/projects/example-project-mobile-02.webp
```

The exact project filename is the preferred preview. The default gallery order places a `-desktop` image next, followed by numbered or named images and then `-mobile` or `-phone` images. All seven projects use the order in their respective tables. The stage prefers a desktop image when available. A suffix must follow the complete project ID with a hyphen.

When multiple encodings of the same filename exist, only the preferred format is displayed. For example, `invoiceflow-ui.avif` takes priority over `invoiceflow-ui.webp`. Authentic bitmap images take precedence over decorative SVG artwork.

## Recommended assets

- Desktop: **16:10**, ideally 1600 × 1000 or 1920 × 1200 pixels. A clean viewport capture works better than a very tall full-page screenshot in the device presentation.
- Mobile: **9:16** or the device’s natural portrait ratio, approximately 720 × 1280 pixels. Include `-mobile` or `-phone` in the filename to receive the portrait gallery treatment.
- Prefer compressed AVIF or WebP, aiming below **250 KB per image** where interface text stays readable.
- Capture the actual project interface. Avoid including private customer data, browser credentials, or unrelated browser chrome.

Images retain their proportions with `object-fit: contain`. Portrait screenshots receive a narrower gallery frame. No image is stretched or cropped to fabricate a device view.

## Missing and failed assets

All seven projects use their own screenshots. If a lead image fails, the showcase falls back to typeset project information. Descriptions, links and case studies remain available.

The main preview and gallery use localized alternative text. Review the relevant project’s `screenshotAlt` under `src/locales/*/common.json` when replacing decorative artwork with an authentic capture.

## Enable and verify new files

Restart `npm run dev` after adding files, or run `npm run build`. Discovery occurs during Vite transformation, so copying images into an already built `dist/` directory does not enable them. URLs use `import.meta.env.BASE_URL`, preserving both GitHub Pages (`/Portfolio/`) and Vercel (`/`) hosting.

At `/Portfolio/#projects` in the development server, check the relevant filter, preview, and case study. Wide pointer-enabled desktops use a native sticky scroll gallery with previous/next controls, arrow keys, Home/End, and a skip link. Tablets, touch devices, and reduced-motion visitors receive the complete unpinned editorial list. Verify both themes, mobile portrait images, alternative text, and the error fallback after adding assets.

Project identities, order, links, and data remain independent of asset filenames. InvoiceFlow UI opens the showcase and links to `https://invoiceflow-ui.vercel.app/`; its supplied 376+ test highlight describes that project, not this portfolio’s test count. No public source links are invented for projects without a supplied repository.
