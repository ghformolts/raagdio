# Raagdio — Global Classical Radio

A polished, mobile-first web radio player inspired by the calm listening spirit of dhuni.net, built with **React + Vite** and ready for **GitHub Pages**.

## Features

- 6 curated stations/genres:
  - Indian Classical
  - Western Classical
  - Jazz
  - Baroque
  - Ambient Classical/Cinematic
  - Piano/Neoclassical
- Smooth player UX
  - Play / Pause
  - Volume slider
  - Mute / Unmute
  - Station switcher
  - Playback status text (ready / connecting / buffering / retrying / unavailable)
- Startup + buffering optimizations
  - `preconnect` to all station origins to reduce handshake latency
  - `preload="metadata"` + explicit `audio.load()` for faster first-byte fetch
  - Station-switch fast path (`Switching station...`) with immediate source swap + reconnect
  - Lightweight retry/backoff on `waiting` / `stalled` / `error` events
- Local persistence with `localStorage`
  - Last selected station
  - Volume level
  - Mute state
- Responsive mobile-first layout
- SEO metadata + Open Graph fallback image
- Static build output suitable for GitHub Pages

## Tech Stack

- React 19
- Vite 7
- Plain CSS (no UI framework)

## Run locally

```bash
npm install
npm run dev
```

App runs on Vite dev server (typically `http://localhost:5173`).

## Build

```bash
npm run build
npm run preview
```

This project uses `base: './'` in `vite.config.js` to keep assets/pathing compatible with GitHub Pages subpaths.

## Deploy to GitHub Pages

### Option A: GitHub Actions (recommended)

1. Push repository to GitHub.
2. Add workflow in `.github/workflows/deploy.yml` (build + upload Pages artifact).
3. In repository settings, set **Pages source** to **GitHub Actions**.

### Option B: Branch deployment (`gh-pages` style)

1. Build project.
2. Publish `dist/` to a `gh-pages` branch.
3. Set Pages source to `gh-pages` branch root.

## Station Sources

Current implementation uses public streaming URLs:

- AIR Raagam (Indian Classical)
- Radio Swiss Classic (Western Classical)
- Jazz Radio (Pure)
- Klassik Radio Barock
- SomaFM Drone Zone
- Nightwave Plaza

> Note: Streams are third-party and may occasionally be geo-restricted, unavailable, or changed by providers.

## Project Structure

```text
src/
  App.jsx
  App.css
  main.jsx
  index.css
public/
  favicon.svg
  og-fallback.svg
```

## License

MIT (or your preferred license)
