import fs from 'fs';
import { NextResponse } from 'next/server';
import path from 'path';

import resume from '../../../data/resume.json';

// Pre-built by `npm run pdf` (scripts/pdf.mjs) and committed; `prebuild` fails the build if it is
// stale. Serving a file keeps Chrome out of the deployed app entirely.
const pdfPath = path.join(process.cwd(), 'src', 'generated', 'resume.pdf');

function pdfResponse(body: Uint8Array<ArrayBuffer>): NextResponse {
  // ISO date (2026-12-16): unambiguous and sorts in a downloads folder. 'en-CA' formats dates as
  // YYYY-MM-DD; the time zone is Eben's (Boston), not the server's UTC, so an evening download
  // isn't dated tomorrow.
  const date = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
  return new NextResponse(body, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      // Browsers/proxies must revalidate, so a new deploy's PDF is always what gets downloaded.
      'Cache-Control': 'no-cache',
      'Content-Disposition': `attachment; filename="Resume of ${resume.basics.name} (${date}).pdf"`,
    },
  });
}

// GET so the browser can fetch the PDF via a normal navigation/link. This works reliably on
// mobile (iOS Safari/Android). POST kept for backward compatibility. The URL stays the same as
// when the PDF was generated per request, so links already shared keep working.
export async function GET() {
  try {
    // ~100 KB, read per request (cheap) so `npm run pdf` shows up in dev without a restart.
    // new Uint8Array(buffer) copies into a plain ArrayBuffer, a valid BodyInit under TS 6.
    return pdfResponse(new Uint8Array(await fs.promises.readFile(pdfPath)));
  } catch (error) {
    console.error('Error reading the resume PDF:', error);
    return new NextResponse('Error loading PDF', { status: 500 });
  }
}

export async function POST() {
  return GET();
}
