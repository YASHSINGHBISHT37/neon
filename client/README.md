<div align="center">

# SemCheck

**GGSIPU Semester Results, SGPA/CGPA Analytics, Cohort Leaderboard & Study Resources**

<p>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=111113" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js & Express" />
  <img src="https://img.shields.io/badge/Firebase-Firestore-FFCA28?style=for-the-badge&logo=firebase&logoColor=111113" alt="Firebase Firestore" />
  <img src="https://img.shields.io/badge/PWA-Ready-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white" alt="PWA Ready" />
  <img src="https://img.shields.io/badge/License-Apache_2.0-007AFF?style=for-the-badge&logo=apache&logoColor=white" alt="Apache 2.0" />
</p>

</div>

SemCheck is a fast, modern web app and installable PWA built for **Guru Gobind Singh Indraprastha University (GGSIPU)** students. Fetch your live result from `examweb.ggsipu.ac.in`, inspect interactive performance analytics, compare with peers on a shared leaderboard, print clean provisional marksheets, and browse syllabi, notes, lab manuals, and PYQs — all in one place.

---

## Features

- **Live GGSIPU Portal Lookup**
  - Direct session proxy to `examweb.ggsipu.ac.in` with `;jsessionid=` URL handling and safe cookie rotation.
  - **Client-side SHA-256 hashing**: your portal password is salted with the captcha and hashed locally in the browser before the request leaves your device.
  - Smart login error classification — clearly separates wrong captcha, expired session, HTTP rejections, and wrong password attempts (with a 3-attempt lockout warning so you don’t accidentally lock your account).
- **Analytics Dashboard & Visualizations**
  - Interactive **Nivo** charts (line, stacked bar, and donut charts) for semester-wise SGPA/CGPA trends, internal vs. external splits, and credit distributions.
  - Subject-level breakdowns, CGPA/percentage calculations aligned with GGSIPU rules, and head-to-head student comparison.
- **Shared Cohort Leaderboard**
  - Live syncing via **Firebase Firestore** with institute, programme, batch, and metric filters (CGPA / latest SGPA).
  - Real-time active visitor counter powered by ephemeral anonymous heartbeats.
  - Slide-over profile drawer and side-by-side compare modal.
  - **17 Predefined Transparent PNG Avatars** (9 boys, 8 girls) with automatic Indian name-based matching and a built-in picker (`All` / `Girls` / `Boys`) — no photo uploads required.
- **Study Resources Directory**
  - **75 GGSIPU programmes** across 7 streams (`Engineering`, `Computing`, `Management`, `Law`, `Arts & Media`, `Medical & Sciences`, `Design & Education`).
  - Instant search across programmes, paper codes, and subjects with pixel-font (`Pixelify Sans`) cards.
  - Split-pane reader with semester filters and tabs for **Theory**, **Lab**, **Notes**, **PYQs**, and **Practicals**.
- **Export & Share**
  - Printable A4 provisional marksheet (Save as PDF via browser print dialog).
  - Downloadable branded result share card.
- **Modern UX & PWA**
  - Installable Progressive Web App with offline caching via `vite-plugin-pwa`.
  - Smooth scrolling with Lenis, spring transitions with Motion, Command Palette, multiple light/dark themes, and a structured **Terms of Service & Privacy Policy** modal.

---

## Tech Stack

### Frontend
<p>
  <img src="https://img.shields.io/badge/React_19-111113?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite_8-111113?style=flat-square&logo=vite&logoColor=646CFF" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS_v4-111113?style=flat-square&logo=tailwindcss&logoColor=06B6D4" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Motion-111113?style=flat-square&logo=framer&logoColor=FFFFFF" alt="Motion" />
  <img src="https://img.shields.io/badge/Nivo_Charts-111113?style=flat-square&logo=chartdotjs&logoColor=FF6384" alt="Nivo Charts" />
  <img src="https://img.shields.io/badge/Lucide_Icons-111113?style=flat-square&logo=lucide&logoColor=F56565" alt="Lucide React" />
  <img src="https://img.shields.io/badge/Lenis_Scroll-111113?style=flat-square&logo=javascript&logoColor=F7DF1E" alt="Lenis" />
  <img src="https://img.shields.io/badge/Google_Fonts-111113?style=flat-square&logo=googlefonts&logoColor=4285F4" alt="Google Fonts" />
</p>

### Backend, Database & Deployment
<p>
  <img src="https://img.shields.io/badge/Node.js-111113?style=flat-square&logo=nodedotjs&logoColor=339933" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express-111113?style=flat-square&logo=express&logoColor=FFFFFF" alt="Express" />
  <img src="https://img.shields.io/badge/Firebase_Firestore-111113?style=flat-square&logo=firebase&logoColor=FFCA28" alt="Firebase Firestore" />
  <img src="https://img.shields.io/badge/Vercel_Functions-111113?style=flat-square&logo=vercel&logoColor=FFFFFF" alt="Vercel" />
  <img src="https://img.shields.io/badge/PWA_%26_Workbox-111113?style=flat-square&logo=pwa&logoColor=5A0FC8" alt="PWA & Workbox" />
</p>

### Tooling & Quality
<p>
  <img src="https://img.shields.io/badge/TypeScript-111113?style=flat-square&logo=typescript&logoColor=3178C6" alt="TypeScript" />
  <img src="https://img.shields.io/badge/ESLint-111113?style=flat-square&logo=eslint&logoColor=4B32C3" alt="ESLint" />
  <img src="https://img.shields.io/badge/Firebase_Security_Rules-111113?style=flat-square&logo=firebase&logoColor=FFCA28" alt="Firestore Rules" />
  <img src="https://img.shields.io/badge/npm-111113?style=flat-square&logo=npm&logoColor=CB3837" alt="npm" />
</p>

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, Motion (`motion/react`), Lenis, Lucide React |
| **Charts** | Nivo (`@nivo/core`, `@nivo/line`, `@nivo/bar`, `@nivo/pie`) |
| **Fonts** | Plus Jakarta Sans, JetBrains Mono, Pixelify Sans (`.font-dot`) |
| **Backend** | Node.js, Express (`server/`), Vercel serverless entry (`api/index.js`) |
| **Database** | Firebase Firestore (`leaderboard_entries`, `active_presence`) |
| **PWA** | `vite-plugin-pwa` (Workbox precaching & runtime font caching) |
| **Tooling** | TypeScript (`tsc --noEmit`), ESLint + `@firebase/eslint-plugin-security-rules` |

---

## Project Structure

```text
├── api/
│   └── index.js                 # Serverless API wrapper (Vercel)
├── client/
│   ├── index.html               # HTML entry, meta tags & Google Fonts
│   ├── public/
│   │   ├── assets/avatars/      # 17 unified 512x512 transparent PNG avatars
│   │   ├── icon.svg             # SemCheck (SC) vector app icon
│   │   └── *.png / favicon.ico  # PWA & favicon icon set
│   └── src/
│       ├── App.jsx              # Root shell, routing tabs, theme & Firestore sync
│       ├── index.css            # Tailwind v4 theme tokens & utilities
│       ├── components/
│       │   ├── charts/          # Nivo chart wrappers
│       │   ├── layout/          # TopNav & Footer
│       │   ├── ui/              # LegalModal, ProfileAvatar, CommandPalette, Print & Share modals
│       │   └── views/           # Login, Analytics, Compare, Leaderboard & Study Resources
│       ├── data/                # Programme & syllabus study resources dataset
│       ├── hooks/               # Online status & PWA install hooks
│       └── lib/                 # Avatar helpers, Firebase setup & themes
├── server/
│   ├── index.js                 # Express server entrypoint
│   ├── app.js                   # /api/health, /api/ipu/* & /api/leaderboard routes
│   └── ggsipuClient.js          # GGSIPU session handling, error parser & result extractor
├── shared/
│   ├── ggsipuCredits.js         # Credit & subject type classification
│   ├── ipuColleges.js           # Institute code & short-name resolver
│   ├── ipuEngine.js             # SGPA/CGPA/percentage & ranking engine
│   └── ipuProgrammes.js         # Programme code resolver
├── firebase-blueprint.json      # Firestore schema blueprint
├── firestore.rules              # Hardened Firestore security rules
├── vite.config.js               # Vite + Tailwind + PWA configuration
└── vercel.json                  # Deployment routing config
```

---

## Getting Started

### Prerequisites
- **Node.js** 18+
- **npm** (or Bun)
- A configured **Firebase** project with Firestore enabled (if deploying your own instance)

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Start the development server (Express API + Vite frontend)
npm run dev
```

By default, the app runs on `http://localhost:3000`.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the development server (`node server/index.js`) |
| `npm run build` | Builds the production frontend bundle into `dist/` |
| `npm run start` | Runs the Express server serving the production build |
| `npm run lint` | Runs TypeScript checks (`tsc --noEmit`) |
| `npx eslint firestore.rules` | Validates Firestore security rules |
| `npm run clean` | Removes the `dist/` build directory |

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check and upstream portal status |
| `GET` | `/api/ipu/captcha` | Initializes a GGSIPU portal session and returns the captcha image |
| `POST` | `/api/ipu/fetch-result` | Authenticates with hashed credentials, fetches all declared semesters, and returns structured academic data |
| `GET` | `/api/leaderboard` | Returns in-memory live leaderboard snapshot |

---

## Privacy & Security

- **No plaintext passwords stored**: passwords are SHA-256 hashed with the captcha code in the browser before transmission and are never saved or logged.
- **No PII on leaderboard**: only academic details (name, enrollment number, institute, programme, batch, marks, credits, SGPA, CGPA, and predefined avatar ID) are synced to Firestore.
- **Hardened Firestore rules**: `firestore.rules` enforces strict field allowlists, type/size bounds, and server timestamps (`request.time`), with zero delete access from clients.
- **Ephemeral sessions**: temporary `JSESSIONID` cookies are cleared immediately after each fetch (10-minute max lifetime).
- **No ad tracking or photo uploads**: avatars are strictly predefined transparent PNG portraits.

---

## Disclaimer

**SemCheck** is an independent student utility built for GGSIPU students and is **not** officially affiliated with, operated by, or endorsed by Guru Gobind Singh Indraprastha University. All printable marksheets and analytics are provisional copies for personal academic reference only — always verify official transcripts with your college examination cell.

---

## License

Licensed under the **Apache License 2.0**.
