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

## InvoiceFlow UI, project 01 of 06

The six supplied captures live directly in `public/images/projects/`. They are lossless WebP conversions at their original resolution. The table follows the case-study reading order. Each caption opens the full-size local image.

| Filename | Supplied dimensions | Role in the showcase |
| --- | ---: | --- |
| `invoiceflow-ui.webp` | 1903 × 910 | Dashboard in the main laptop and lead gallery image |
| `invoiceflow-ui-new-invoice.webp` | 1899 × 900 | New invoice form in the upper middle panel |
| `invoiceflow-ui-invoice-preview.webp` | 837 × 799 | Printable invoice on the foreground sheet |
| `invoiceflow-ui-customers.webp` | 1912 × 880 | Customer directory in the rear-left panel |
| `invoiceflow-ui-reports.webp` | 1919 × 913 | Monthly reports in the rear-right panel |
| `invoiceflow-ui-mobile-dashboard.webp` | 296 × 605 | Phone on the right and the final gallery image |

Replace a capture using the same stem and one of the bitmap formats below. Preserve its native proportions and use a higher-resolution source when available, especially for the phone. The InvoiceFlow entry in `projectViews` in `src/components/projectAssets.js` assigns each named capture its role independently of its extension. Additional images such as `invoiceflow-ui-payments.webp` appear after the six mapped views. To give a new view a named role and caption, extend that map and the `projects.invoiceViews` translations. The dashboard uses the project’s `screenshotAlt`.

The desktop scene uses the existing scroll position. Tablet and reduced-motion layouts show a static composition. Narrow phone cards show just the laptop and handset, with every original available in the gallery. An unavailable support image drops out independently. If the dashboard fails to load, the card displays the project title and technologies.

## Luxora E-commerce, project 02 of 06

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

Replace a view with an authentic capture at its current dimensions or higher using the same filename stem. Keep the tall cart drawer and mobile screens in their natural proportions. The Luxora map in `src/components/projectAssets.js` defines gallery order and stage roles. The homepage uses the project’s `screenshotAlt`; other captions come from `projects.luxoraViews` in each locale. An additional unrecognized suffix adds a gallery image after these seven. A failed supporting image drops out on its own, while a failed campaign image displays the project title and technologies.

## Formats and filenames

Supported screenshot formats, in preference order: **AVIF, WebP, PNG, JPG, JPEG**. Use lowercase filenames and extensions. SVG is also supported for clearly labeled decorative artwork; SVG files are never identified as authentic screenshots.

For example, a project using the default ordering can have:

```text
public/images/projects/invoxa.webp
public/images/projects/invoxa-desktop.webp
public/images/projects/invoxa-02.avif
public/images/projects/invoxa-03.png
public/images/projects/invoxa-mobile.webp
public/images/projects/invoxa-mobile-02.webp
```

The exact project filename is the preferred preview. The default gallery order places a `-desktop` image next, followed by numbered or named images and then `-mobile` or `-phone` images. InvoiceFlow and Luxora use the order in their respective tables. The stage prefers a desktop image when available. A suffix must follow the complete project ID with a hyphen.

When multiple encodings of the same filename exist, only the preferred format is displayed. For example, `invoiceflow-ui.avif` takes priority over `invoiceflow-ui.webp`. Authentic bitmap images take precedence over decorative SVG artwork.

## Recommended assets

- Desktop: **16:10**, ideally 1600 × 1000 or 1920 × 1200 pixels. A clean viewport capture works better than a very tall full-page screenshot in the device presentation.
- Mobile: **9:16** or the device’s natural portrait ratio, approximately 720 × 1280 pixels. Include `-mobile` or `-phone` in the filename to receive the portrait gallery treatment.
- Prefer compressed AVIF or WebP, aiming below **250 KB per image** where interface text stays readable.
- Capture the actual project interface. Avoid including private customer data, browser credentials, or unrelated browser chrome.

Images retain their proportions with `object-fit: contain`. Portrait screenshots receive a narrower gallery frame. No image is stretched or cropped to fabricate a device view.

## Missing and failed assets

Four projects use editorial covers in `public/media/covers/`. Each carries the localized **Decorative project artwork** label. Authentic captures in `public/images/projects/` take priority over these covers. If a capture fails, the preview falls back to the available editorial cover, then to typeset project information. Descriptions, links and case studies remain available throughout.

The main preview and gallery use localized alternative text. Review the relevant project’s `screenshotAlt` under `src/locales/*/common.json` when replacing decorative artwork with an authentic capture.

## Enable and verify new files

Restart `npm run dev` after adding files, or run `npm run build`. Discovery occurs during Vite transformation, so copying images into an already built `dist/` directory does not enable them. URLs use `import.meta.env.BASE_URL`, preserving both GitHub Pages (`/Portfolio/`) and Vercel (`/`) hosting.

At `/Portfolio/#projects` in the development server, check the relevant filter, preview, and case study. Wide pointer-enabled desktops use a native sticky scroll gallery with previous/next controls, arrow keys, Home/End, and a skip link. Tablets, touch devices, and reduced-motion visitors receive the complete unpinned editorial list. Verify both themes, mobile portrait images, alternative text, and the error fallback after adding assets.

Project identities, order, links, and data remain independent of asset filenames. InvoiceFlow UI opens the showcase and links to `https://invoiceflow-ui.vercel.app/`; its supplied 376+ test highlight describes that project, not this portfolio’s test count. No public source links are invented for projects without a supplied repository.
