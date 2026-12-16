// `npm run pdf`: renders the resume (template.hbs + resume.json, via renderResumeHtml) to
// src/generated/resume.pdf with Puppeteer's local Chrome, and records the inputs hash next to it.
// Commit both files; /api/pdf-resume serves the PDF, and the build fails if it is stale.
import fs from 'node:fs/promises';
import path from 'node:path';

import puppeteer from 'puppeteer';

import { PDF_MARGIN, renderResumeHtml } from '../src/lib/resume-html.ts';
import { inputsHash, META_PATH, PDF_PATH } from './pdf-inputs.mjs';

// Upper bound for each Chrome step, so a hung browser fails the script instead of hanging it.
const STEP_TIMEOUT_MS = 30_000;

const html = await renderResumeHtml();
const browser = await puppeteer.launch({ headless: true, timeout: STEP_TIMEOUT_MS });

try {
  const page = await browser.newPage();
  // The template is self-contained (fonts are embedded data URLs, no network requests).
  await page.setContent(html, { waitUntil: 'load', timeout: STEP_TIMEOUT_MS });
  // The embedded @font-face data URLs decode asynchronously; print only once they are ready.
  await page.evaluate(() => document.fonts.ready);
  // Printer-safe margins on every page (the same PDF_MARGIN as the template's @page rule).
  const { vertical, horizontal } = PDF_MARGIN;
  const pdf = await page.pdf({
    format: 'letter',
    printBackground: true,
    margin: { top: vertical, bottom: vertical, left: horizontal, right: horizontal },
    timeout: STEP_TIMEOUT_MS,
  });

  await fs.mkdir(path.dirname(PDF_PATH), { recursive: true });
  await fs.writeFile(PDF_PATH, pdf);
  const meta = {
    inputsHash: await inputsHash(),
    generatedAt: new Date().toISOString(),
    chrome: await browser.version(),
  };
  await fs.writeFile(META_PATH, `${JSON.stringify(meta, null, 2)}\n`);
  console.log(
    `Wrote ${path.relative(process.cwd(), PDF_PATH)} (${pdf.length} bytes, ${meta.chrome})`,
  );
} finally {
  await browser.close();
}
