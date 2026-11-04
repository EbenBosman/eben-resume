// Runs before every build (`prebuild`): fails if src/generated/resume.pdf is missing or was
// generated from different inputs than the ones being deployed. No Chrome needed.
import fs from 'node:fs/promises';

import { inputsHash, META_PATH, PDF_PATH } from './pdf-inputs.mjs';

const fail = (reason) => {
  console.error(`\n✖ Resume PDF check failed: ${reason}`);
  console.error('  Run `npm run pdf` and commit src/generated/resume.pdf and resume.pdf.json.\n');
  process.exit(1);
};

try {
  await fs.access(PDF_PATH);
} catch {
  fail('src/generated/resume.pdf is missing.');
}

let meta;
try {
  meta = JSON.parse(await fs.readFile(META_PATH, 'utf8'));
} catch {
  fail('src/generated/resume.pdf.json is missing or unreadable.');
}

if (meta.inputsHash !== (await inputsHash())) {
  fail('resume.json, the template, its fonts or the PDF settings changed since it was generated.');
}

console.log(`✓ Resume PDF is up to date (generated ${meta.generatedAt}).`);
