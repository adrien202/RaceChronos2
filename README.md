# RaceChronos2

A lightweight, no-build web app to log rally **time trials** (special tests) manually, with built-in track/stage lists for **WRC 10** and **EA Sports WRC**.

## Features

- Manual time entry — plain seconds (`102.35`) or `M:SS.MS` (`1:42.35`)
- Built-in stage catalogue:
  - **WRC 10**: 17 rallies (Monte Carlo, Sweden, Croatia, Portugal, Sardinia, Kenya, Estonia, Chile, Wales, Finland, Catalunya, Japan, Acropolis, Mexico, Deutschland, New Zealand, Ypres) — 142 stages total per wrcsetups.com
  - **EA Sports WRC**: 19 rallies incl. DLC/packs (17 base + Poland, Latvia, Central Europe) — 200+ stages
- Times stored locally in the browser (`localStorage`) — **no backend, no shared sessions** (per user decision)
- Edit / delete entries

## Usage

Open `index.html` in any browser. Pick Game → Rally → Stage, type the time, hit **Save**. Entries appear in the table; use **Edit** / **Delete** to adjust.

## Files

- `index.html` — UI
- `app.js` — logic (selectors, time parsing, localStorage, render)
- `tracks.js` — stage data for WRC 10 + EA Sports WRC
- `style.css` — styling
- `README.md` — this file

## Deployment (GitHub Pages)

Static site — deploy on GitHub Pages:

1. Create a public repo `RaceChronos2` under your GitHub account (`adrien202`).
2. Push this repo to the `master` branch.
3. Enable GitHub Pages (repo Settings → Pages → source: `master`).
4. Live at `https://adrien202.github.io/RaceChronos2/`.

> Note: the `gh` CLI is not installed on this machine; repo creation/push uses the `git` + `curl` REST fallback (see `~/.hermes/skills/software-development/github/references/repo-management.md`). Auth token lives in `~/.hermes/.env` (`GITHUB_TOKEN`) — do not echo it.

## Data sources

Stage lists compiled from: wrcsetups.com (WRC 10), gamepur.com, ea.com (EA Sports WRC hub), charlieintel.com, traxion.gg. Spellings corrected where sources had typos.