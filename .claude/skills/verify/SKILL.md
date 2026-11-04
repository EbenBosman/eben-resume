---
name: verify
description: Build, run, and drive ebenbosman.com (this repo) to verify a change end-to-end at its surfaces
---

# Verifying changes in eben-resume

## Build & launch

```sh
npm install            # only if package.json changed (Puppeteer downloads Chrome, ~3 min)
npm run pdf            # only if resume.json / template.hbs / fonts / PDF scripts changed (build fails otherwise)
npm run dev            # Turbopack, ready in ~3 s at http://localhost:3000
npm run build; npm start   # prod check: standalone server (what Heroku's Procfile runs)
```

No test suite exists. `npm run lint` (`eslint .`, includes prettier) should be clean (no warnings);
also run `npm run prettier:check` and `npm audit`.

## Surfaces to drive

One `resume.json` feeds three independent surfaces — a data change must be checked on all three:

1. **Web UI** — `http://localhost:3000`. Sections: `#about`, `#ataru` (Ataru/CESIUM hero),
   `#certificates`, `#experience`, `#skills`. Theme starts on system preference; the nav
   button `button[aria-label="Toggle dark mode"]` switches it. Contact opens a modal (`$ contact`
   button) — open/close it, never submit.
2. **HTML preview** — `GET /resume-preview` (Handlebars template path, no Puppeteer).
3. **PDF** — `GET /api/pdf-resume` → expect `200 application/pdf`, ~100 KB, instant: it serves
   the committed `src/generated/resume.pdf` (byte-identical — `cmp` it). For a content change,
   check the regenerated PDF itself: 2 pages, fonts Ubuntu/Electrolize embedded, text extracts
   cleanly (pypdf in a scratch venv).

Favicon is the `src/app/favicon.ico` file convention → check `GET /favicon.ico`.

## Gotchas

- Stopping a backgrounded `npm run dev` kills the shell wrapper but can orphan the node child,
  which keeps holding port 3000 (next run silently binds 3001 then exits). Check
  `Get-NetTCPConnection -LocalPort 3000 -State Listen` and `taskkill /PID <pid> /F`.
- Local clone is often behind `origin/master` — `git fetch origin` before judging what exists.
- `git fetch heroku` hangs; don't fetch that remote.
- The same applies to a backgrounded `npm start`: the orphaned `node .next/standalone/server.js`
  locks `.next/standalone`, so the next `npm run build` fails with `EBUSY ... rmdir`. Find it with
  `Get-CimInstance Win32_Process -Filter "Name='node.exe'"` (match `standalone` in CommandLine)
  and kill only that PID — other node processes belong to other projects / MCP servers.
- Contact form (`POST /api/message`) sends real email via Resend — don't drive it live.
- `npm start` (standalone) does not load `.env.local` (only `.env`, which has empty keys), so
  `/api/message` answers `500 Server configuration error` locally. That is expected; Heroku has
  config vars. To test validation, start `node .next/standalone/server.js` with `.env.local`
  exported and send only invalid payloads (bad JSON/email, <50 chars) — they 400 before sending.
