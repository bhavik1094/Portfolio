# Cinematic portfolio verification

The portfolio was inspected in local Chrome against the production build at `/Portfolio/`. The screenshot index covers fourteen sections from hero to footer at 1920 × 1080, 1440 × 900, 768 × 1024 and 390 × 844. It also includes individual project scenes, a transition, the case-study dialog and the contact form. [Browse the screenshots](viewports/README.md)

## Opening and project motion

The backdrop plays a local eight-second muted WebM at 1152 × 648. The poster and CSS lighting supply the fallback. Desktop Chrome rendered both words of BHAVIK PATEL as extruded Three.js geometry. Narrower key-light reflections, deeper bevelled sides and a more oblique camera angle make the edge visible at rest. The original portrait now has a quieter background. Touch, reduced-motion and resource-constrained visitors receive the accessible HTML/CSS name. [Desktop hero](viewports/1440x900/home.webp) · [Phone hero](viewports/390x844/home.webp)

The outgoing device now recedes as the incoming device moves forward, and the reflected stage colour blends with scroll position. Previously the outgoing device was cut off along a straight line beside the project text. Both desktop sizes were exercised with wheel input through all six stops, out of the rail, back into it and in reverse. Touch layouts retain native page scrolling through six project articles. [Mid-transition frame](viewports/1440x900/project-transition.webp) · [Viewport and wheel results](viewports/browser-report.json)

## Reading and contact

The services index covers operations applications, storefronts, partner integrations and business websites. Its selectable rows explain the workflow and the tools used. A five-step timeline describes discovery through handover. Each case study identifies its scope and offers a direct route to the enquiry form. [Desktop services](viewports/1440x900/services.webp) · [Phone process](viewports/390x844/process.webp)

The desktop career heading now fits on one line. Headings have clearance for descenders, and the current-stack strip uses its intended compact padding. On tablets and phones the biography comes before the repeated portrait. Contact fields use a single visible label. The case-study surface stays opaque during its entrance. [Experience](viewports/1440x900/experience.webp) · [Phone biography](viewports/390x844/about.webp) · [Case study](viewports/390x844/case-study.webp)

All six public demo links rendered in separate Chrome tabs. The Shree Krishna Nasta House source action now opens its verified repository. The LinkedIn introduction link asks for a meeting through the profile. LinkedIn directed the signed-out browser to its sign-in page. [External destinations](viewports/external-links.json)

## Verification and limits

The interaction run covers project controls and filters, focus restoration, résumé preview and PDF download, all seven language choices, both themes, WebGL context loss, failed preview images and changing the reduced-motion preference. The viewport run also exercises the mobile navigation, touch swipes, email-copy buttons and contact form. Clipboard writes and contact delivery were isolated during testing. [Interaction results and local timing](browser-report.json) · [Viewport results](viewports/browser-report.json)

Vite’s deferred WebGL chunk is approximately 630 kB minified and 168 kB compressed, which exceeds its default size advisory. Chrome used software WebGL and emulated touch. Frame timing on physical devices can differ.

InvoiceFlow opens the showcase with six original screenshots. Its dashboard sits in a laptop, with customer, report and invoice-entry panels behind it. A printable invoice and a phone occupy the foreground. On small phones the card pairs the laptop with the mobile dashboard. The case study links to all six full-resolution images. [Dark desktop scene](viewports/1920x1080/project-01.webp) · [Light desktop scene](desktop-invoiceflow-light.png)

Luxora follows with a warm campaign display, a dress detail panel, and smaller collection, bag, checkout and mobile views. On phones, the campaign and dress detail appear on adjacent handsets. Its case study follows the purchase journey across seven original captures. The remaining four projects use editorial covers. [Luxora desktop](viewports/1440x900/project-02.webp) · [Luxora on a phone](viewports/390x844/project-02.webp) · [Project image guide](../../PROJECT_SCREENSHOTS.md)
