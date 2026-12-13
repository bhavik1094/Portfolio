# 🚀 Bhavik Patel - Senior Full-Stack Engineer Portfolio

A modern, high-performance, single-page developer portfolio built for **Bhavik Patel**, Senior Full-Stack Engineer specializing in React, .NET Core, SQL Server/MongoDB, and AI-powered workflow automation.

![React](https://img.shields.io/badge/React-19.1.0-61DAFB?logo=react)
![Vite](https://img.shields.io/badge/Vite-6.3.5-646CFF?logo=vite)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-12.38.0-0055FF?logo=framer)
![i18next](https://img.shields.io/badge/i18n-7_Languages-26A69A?logo=i18next)
![Vitest](https://img.shields.io/badge/Vitest-3.2.4-6E9F18?logo=vitest)

---

## ✨ Features

- The opening pairs Bhavik’s professional portrait with metallic 3D lettering and an original, silent eight-second studio loop. New visitors see the dark theme. Returning visitors keep their saved theme.
- 🌐 **7-Language i18n Support**: Instant client-side translation across English, Hindi, Gujarati, German, French, Spanish, and Japanese using `i18next` and custom flag selection dropdowns.
- Vite defers Three.js and its font to a separate chunk. The selectable HTML title renders immediately and remains available on touch devices, with reduced motion, or after WebGL context loss.
- 🎬 **Smooth Motion & Micro-interactions**: Powered by `framer-motion` section scroll animations and modal transitions.
- 📄 **Live Resume Modal**: Interactive preview of `Bhavik M Patel Resume.pdf` with direct download capability.
- On wide pointer devices, the sticky showcase opens with InvoiceFlow UI and scrolls through seven projects ending with SmartGadgets. Visitors can also use the previous and next buttons, arrow keys, or skip link. Touch and reduced-motion visitors can browse the complete list and open the same case studies.
- 📧 **Interactive Contact**: Form validation with pre-formatted `mailto:` client fallback.

---

## 🛠 Tech Stack

- **Frontend Core**: React 19, JavaScript (ES6+), HTML5, Vanilla CSS
- **Bundler & Build Tool**: Vite 6 with `@vitejs/plugin-react`
- **Animations & Graphics**: Three.js, Framer Motion, CSS 3D transforms and React Icons
- **Internationalization**: `i18next`, `react-i18next`, `react-select`
- **Testing Framework**: Vitest, `@testing-library/react`, JSDOM
- **Deployment Target**: GitHub Pages (`gh-pages`)

---

## 🚀 Getting Started

### Prerequisites

- Node.js `v18+`
- npm `v9+`

### Installation

```bash
# Clone the repository
git clone https://github.com/bhavik1094/Portfolio.git

# Navigate into project directory
cd Portfolio

# Install dependencies
npm install
```

---

## 📜 Available Scripts

In the project directory, you can run:

```bash
# Start development server with Hot Module Replacement (HMR)
npm run dev

# Run Vitest unit & integration test suite
npm test

# Build production distribution bundle in dist/
npm run build

# Preview local production build
npm run preview

# Deploy production bundle to GitHub Pages
npm run deploy
```

---

## 🏗 Architecture & Code Structure

```
src/
├── App.js                  # App root, dark theme state & i18n transition wrapper
├── i18n.js                 # Language configuration & document attribute sync
├── setupTests.js           # Test setup & JSDOM mocks
├── assets/                 # Section styles, foundation.css design tokens and licensed 3D font
├── components/             # Reusable UI sections
│   ├── Navbar.js           # Header, navigation links & controls
│   ├── Hero.js             # Hero banner & primary CTAs
│   ├── HeroScene.js        # Deferred Three.js typography and resource cleanup
│   ├── CinematicBackdrop.js # Local video, poster and procedural lighting
│   ├── Projects.js         # Translated project details, filters and dialogs
│   ├── ProjectShowcase.js  # Native-scroll desktop gallery
│   ├── projectAssets.js    # Build-time discovery of project screenshots
│   ├── Experience.js       # Career history timeline
│   ├── Skills.js           # Interactive technology groups
│   ├── Contact.js          # Form validation & direct reach-out
│   ├── ResumeModal.js      # PDF resume viewer overlay
│   └── ...                 # Additional presentation components
└── locales/                # Translation JSON key maps (en, hi, gu, de, fr, es, ja)
```

---

## Media and local verification

The original professional photograph stays in `public/`. Its optimized WebP is shared by the hero, profile and navigation. The opening video, `public/media/hero-loop.webm`, contains original animated lighting on graphite surfaces. Replace it with a compressed loop under the same filename, or supply `hero-loop.mp4` if WebM is absent. The poster and procedural lighting work independently of video playback. Restart Vite or rebuild after changing media filenames.

Add authentic desktop and mobile project images under `public/images/projects/`. The stable filenames, supported formats and example gallery are in [PROJECT_SCREENSHOTS.md](PROJECT_SCREENSHOTS.md).

For local browser verification, build the portfolio and run `npm run preview -- --host 127.0.0.1 --port 4176`. With Node 22+ and Chromium installed, set `PORTFOLIO_QA_URL` to `http://127.0.0.1:4176/Portfolio/` and run `node scripts/browser-qa.mjs` from a second terminal. Set `CHROME_PATH` when Chrome is outside the standard Windows installation path. The script uses an isolated browser profile and saves its report and screenshots in [artifacts/cinematic](artifacts/cinematic/).

Run `node scripts/browser-qa.mjs --sections` to capture all fourteen sections at four viewport sizes and exercise the desktop wheel, mobile touch controls, services and case-study enquiry links. Run `node scripts/browser-qa.mjs --links` to open each public destination in Chrome and record its response. [Screenshot index and browser results](artifacts/cinematic/viewports/README.md)

### Contact delivery

The form posts to FormSubmit using the public recipient address in `src/components/Contact.js`. The owner must confirm the recipient activation email for the deployment origin. If the recipient changes, update the form endpoint and direct email links together and confirm the new address. No private API key is required. [FormSubmit setup](https://formsubmit.co/)

The form clears a draft only after an affirmative provider receipt. The status describes acceptance for delivery. Inbox receipt requires a separate mailbox check. A rejection, activation request, timeout, or unreadable response leaves the draft available to retry or open in an email app. The local test suites simulate provider responses and do not send visitor messages.

The default build uses the GitHub Pages base `/Portfolio/`. With the `VERCEL` environment variable set, Vite builds for `/`.

---

## 📬 Contact & Links

- **Portfolio Repository**: [github.com/bhavik1094/Portfolio](https://github.com/bhavik1094/Portfolio)
- **GitHub Profile**: [github.com/bhavik1094](https://github.com/bhavik1094)
- **LinkedIn**: [www.linkedin.com/in/bhavik-patel-6691a0158/](https://www.linkedin.com/in/bhavik-patel-6691a0158/)
- **Email**: [bmpatel1994@gmail.com](mailto:bmpatel1994@gmail.com)
