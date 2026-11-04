// Shared by `npm run pdf` (scripts/pdf.mjs) and the build-time freshness check
// (scripts/pdf-check.mjs): where the committed resume PDF lives, and a hash of everything that
// shapes it, so a stale PDF can never be deployed.
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

export const PDF_PATH = path.join(root, 'src', 'generated', 'resume.pdf');
export const META_PATH = path.join(root, 'src', 'generated', 'resume.pdf.json');

// Text inputs are hashed with LF line endings, so a Windows checkout (CRLF) and Heroku (LF) agree.
const TEXT_INPUTS = [
  'src/data/resume.json',
  'src/templates/template.hbs',
  'src/lib/resume-html.ts',
  'scripts/pdf.mjs',
];
const FONTS_DIR = 'src/templates/fonts';

export async function inputsHash() {
  const hash = createHash('sha256');
  for (const file of TEXT_INPUTS) {
    const text = await fs.readFile(path.join(root, file), 'utf8');
    hash.update(`${file}\n`).update(text.replace(/\r\n/g, '\n'));
  }
  const fonts = (await fs.readdir(path.join(root, FONTS_DIR)))
    .filter((name) => name.endsWith('.woff2'))
    .sort();
  for (const name of fonts) {
    hash
      .update(`${FONTS_DIR}/${name}\n`)
      .update(await fs.readFile(path.join(root, FONTS_DIR, name)));
  }
  return hash.digest('hex');
}
