# eben-resume

The source for [ebenbosman.com](https://www.ebenbosman.com) — an interactive resume built with Next.js (App Router) and Tailwind CSS v4. One app serves the web resume, an ATS-safe PDF download, and a contact form. `src/data/resume.json` is the single source of truth for all resume content.

## Development

```sh
npm install
npm run dev          # http://localhost:3000
```

## Tests

```sh
npx playwright install chromium   # once
npm run test:visual               # builds, then screenshot + behavior tests (Playwright)
npm run test:visual:update        # retake screenshots after an intended visual change
```

Screenshot baselines live in `tests/visual.spec.ts-snapshots/`.

## Production build

```sh
npm run build        # standalone output; postbuild copies static assets into it
npm start            # runs node .next/standalone/server.js
```

## Surfaces

- `/` — the web resume
- `/api/pdf-resume` — serves the committed `src/generated/resume.pdf`, built from `src/templates/template.hbs` by `npm run pdf` (Puppeteer, local only); the build fails if it is stale
- `/resume-preview` — on-screen US Letter preview of the same template
- `/api/message` — contact form, sends email via Resend

## Environment variables

Used only by the contact form:

1. Copy the `.env` template to `.env.local` (git-ignored) and fill in the values:
   - `RESEND_API_KEY` — Resend API key
   - `MAILBOX_TO_MONITOR` — recipient address for contact-form submissions

`.env.local` takes precedence, falling back to `.env`.

## Deployment

Deployed to Heroku automatically on push to `master` on GitHub. The `Procfile` runs the standalone server; the Node version comes from `engines` in `package.json` (26.x). No Chrome runs on Heroku: the PDF is pre-built and committed, and the `heroku-cleanup` script drops `node_modules` and the build cache from the slug (the standalone server carries its own trimmed dependencies).

## License

MIT
