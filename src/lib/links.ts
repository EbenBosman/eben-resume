import type { Social } from '../types/resume';

// Kept apart from site.ts on purpose: browser components (TopNav via ResumeButton) import this,
// and site.ts imports resume.json, which would ship the whole resume as client JavaScript.

// The PDF download. The URL is in links already shared, so it must not change.
export const RESUME_PDF_PATH = '/api/pdf-resume';

/** The social profiles, in display order (hero, footer, JSON-LD). */
export const socialLinks = (social: Social) => [
  { label: 'github', href: social.github },
  { label: 'linkedin', href: social.linkedIn },
  { label: 'stack overflow', href: social.stackOverflow },
];
