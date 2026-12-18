# Nicholas A. Jennings — Engineering Portfolio

Interactive horizontal-folio portfolio showcasing Computer & Electrical Engineering projects, featuring an architectural cover illustration, interactive Three.js 3D PCB viewer, 6-stage signal-chain inspector, and real-time Web Audio FFT A/B comparison for **LiveScribe**.

## Repository Structure

```text
.
├── .github/workflows/deploy.yml  # CI verification (lint, format, test, build) & GitHub Pages deploy
├── public/
│   ├── .nojekyll                 # Bypass Jekyll processing on GitHub Pages
│   └── assets/                   # Static media (headshot, resume PDF, 3D GLB, WAVs, schematics)
├── src/
│   ├── config/site.json          # Single source of truth for contact links & site metadata
│   ├── data/projects.js          # Structured project metadata & pipeline stage definitions
│   ├── modules/                  # Feature modules (navigation, coverCanvas, pcbViewer3d, audioLab, etc.)
│   ├── styles/                   # Modular CSS layers (tokens, layout, section sheets, responsive)
│   ├── utils/                    # Shared DOM formatting & IntersectionObserver visibility utilities
│   └── main.js                   # Application entry point & lazy-loading coordinator
├── tests/                        # Node.js unit & data-integrity tests (`node --test`)
├── index.html                    # Semantic folio document entry point
├── eslint.config.js              # ESLint flat config
├── .prettierrc.json              # Prettier formatting rules
└── vite.config.js                # Vite build configuration (manual Three.js vendor chunk)
```

## Prerequisites

- **Node.js** `>= 20.0.0` (includes `node:test`)
- **npm** `>= 10`

## Development

```bash
# Install dependencies
npm install

# Start Vite dev server with HMR
npm run dev

# Build production bundle into dist/
npm run build

# Preview production build locally
npm run preview
```

## Quality Checks

```bash
npm run lint          # Run ESLint across src/, tests/, and config files
npm run format:check  # Verify Prettier formatting
npm test              # Run unit and repository integrity tests
npm run check         # Run lint, format check, tests, and production build
```

## Making Future Changes

### Updating Contact Info or Resume

Edit `src/config/site.json` (and update the fallback text in `index.html` if desired). On page load, `src/modules/contact.js` binds all contact links, the copy-email button, and the resume link directly from `src/config/site.json`.

### Adding a New Project Page

1. Place static project media (images, `.glb` models, `.wav` captures) under `public/assets/projects/<project-slug>/`.
2. Add structured project metadata/data in `src/data/` (following `src/data/projects.js`).
3. Add a new `<section class="folio-section project-section" id="<slug>" data-nav-title="<Title>" aria-label="...">` inside `#folioTrack` in `index.html`, plus a matching entry in the Table of Contents (`#contents`).
   - `.folio-track` (`width: max-content`) and `src/modules/navigation.js` automatically adapt the track width, page counter (`01 / 05`), keyboard shortcuts (`1`–`9`), and hash routing—no CSS or navigation array edits are required.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which runs `npm run check` and deploys `dist/` directly to GitHub Pages via `actions/deploy-pages`.

> **Note:** In the repository settings on GitHub, ensure **Settings → Pages → Build and deployment → Source** is set to **GitHub Actions**.
