# Phase 7 motion review

## Before and after

| Area | Phase 6 | Phase 7 |
| --- | --- | --- |
| Opening title | Silver face, narrow bevel and a resize that briefly drew the resting camera | Deeper extrusions, satin faces and a broader bevel catch a warm strip light. Both words share a camera move, with the surname settling last. The first frame and a resized frame use the current pose. |
| Project handoff | Two bright assemblies overlapped and the fashion scene carried a rectangular backdrop into the frame | The outgoing device recedes farther and loses light sooner. The incoming device follows a shallow arc. Both share the stage lighting. Descriptions, badges and links stay at full opacity even when the visitor stops between projects. |
| Portrait and headings | A bright white portrait background and the same large vertical reveal on section titles | The existing portrait sits in a warm paper-toned frame with a small scroll-linked crop. About, Services and Contact use a short title entrance. Other headlines are immediately readable. |
| Navigation and closing sections | Duplicate sliding link labels, height-animated menu and repeated entrances | One selectable label per link, an animated underline and a short menu entrance. Scroll advances the career timeline and process rule. A localized wash of light follows the contact heading and leaves the form clear. |
| Runtime | Two blurred layers drifted over the video and the technology strip subscribed to page-wide animation frames | The eight-second WebM provides the background movement. The strip releases its frame loop offscreen or while paused. The title reuses its shadow map after its entrance and renders again on input or resize. |

[Side-by-side browser captures](before-after.webp) · [Phase 6 desktop](../cinematic/viewports/1440x900/home.webp) · [Phase 7 desktop](viewports/1440x900/home.webp) · [Light-mode title](desktop-hero-light.png)

The 20.46-second H.264 recording follows the native page from the opening to the footer through all six projects. Chrome supplied 989 timestamped frames at a 1440 × 900 viewport. The exported video is 1152 × 720 at 24 fps. [Play the scroll recording](portfolio-scroll.mp4) · [Capture details](recording.json)

## Production bundles

Sizes are bytes. Each gzip value is the size of the individually compressed production asset.

| Asset | Phase 7 minified | Raw change | Phase 7 gzip | Gzip change |
| --- | ---: | ---: | ---: | ---: |
| Application JS | 413,402 | +506 | 124,467 | +266 |
| Deferred Three.js title | 630,063 | +106 | 167,805 | +75 |
| Vendor JS | 139,161 | −216 | 46,132 | −61 |
| Translations JS | 150,161 | 0 | 51,118 | 0 |
| CSS | 89,296 | +1,749 | 18,649 | +346 |
| **Total change** | | **+2,145** | | **+626** |

The build retains Vite’s size advisory for the deferred Three.js chunk. Phase 7 adds no runtime dependency, font, video or project imagery. [Baseline sizes](baseline.json) · [Final sizes](bundle.json)

## Browser measurements

| Local Chrome sample | Intervals | Median | 95th percentile |
| --- | ---: | ---: | ---: |
| Desktop opening from WebGL readiness, 1440 × 1000 | 93 | 17 ms | 17 ms |
| Desktop hero after settling, 1440 × 1000 | 36 | 17 ms | 17 ms |
| Return from Luxora to InvoiceFlow, 1920 × 1080 | 18 | 17 ms | 17 ms |
| Return from Luxora to InvoiceFlow, 1440 × 900 | 20 | 17 ms | 17 ms |

The earlier build also measured 17 ms median and p95 in the two desktop transition samples. These are rounded browser animation-frame intervals from short local runs with software WebGL available. They measure callback cadence. Hardware GPU frame delivery and sustained thermal performance require physical-device profiling.

All 77 tests passed across 9 files, and the Vite production build succeeded. One earlier concurrent test and build run exceeded the 5-second timeout in the English/light integration test. The complete suite passed with two workers and the original assertions and timeout.

Both final browser runs passed with zero recorded console errors. They produced 80 viewport captures and 14 interaction captures covering both themes, seven languages and all fourteen page sections. [Interaction results](browser-report.json) · [Viewport results and capture index](viewports/browser-report.json)

All six Live Demo links opened separate tabs, returned HTTP 200 and rendered content. LinkedIn redirected the signed-out test browser to its sign-in screen. [External link checks](external-links.json)

| Viewport | Hero | Project showcase | Contact |
| --- | --- | --- | --- |
| 1920 × 1080 | [Title](viewports/1920x1080/home.webp) | [Handoff](viewports/1920x1080/project-transition.webp) | [Finale](viewports/1920x1080/contact.webp) |
| 1440 × 900 | [Title](viewports/1440x900/home.webp) | [InvoiceFlow](viewports/1440x900/project-01.webp) | [Finale](viewports/1440x900/contact.webp) |
| 768 × 1024 | [Title](viewports/768x1024/home.webp) | [Luxora](viewports/768x1024/project-02.webp) | [Finale](viewports/768x1024/contact.webp) |
| 390 × 844 | [Title](viewports/390x844/home.webp) | [Luxora mobile](viewports/390x844/project-02.webp) | [Form, light theme](viewports/390x844/contact-form-light.webp) |

## Interaction and accessibility

The two desktop sizes use the pinned rail. Wheel input traverses all six projects in both directions, releases the page after the sixth, and re-enters from below. Progress, titles and active frames agree. Previous, next, arrow, Home and End controls share the same native scroll positions. InvoiceFlow and Luxora keep their original screenshots and aspect ratios.

The two touch sizes use six ordinary cards in document order. On the phone the first two cards emphasize the original mobile or dashboard views. The full galleries remain available in their case studies. These layouts use a static selectable name, a short image entrance, and native swiping. Reduced motion also selects the ordinary card layout, removes the WebGL scene, and replaces the video with its poster. The desktop fallback was exercised by inducing WebGL context loss.

Controls exercised include the service panels, contact links, keyboard focus transfer, case-study dialogs, Escape dismissal, resume preview and download, theme switching and language switching. The contact test verifies the form payload and confirmation with a simulated delivery response. Clipboard writes are isolated. Touch was emulated in Chrome. Physical-device battery life, other browser engines, assistive-technology speech output and email receipt were outside the measurements.
