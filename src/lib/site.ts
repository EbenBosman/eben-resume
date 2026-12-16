import resume from '../data/resume.json';
import type { Social } from '../types/resume';

// Public origin of the site, derived from resume.json so the PDF link, JSON-LD and page metadata agree.
export const SITE_URL = `https://${resume.basics.website}`;

// The PDF download. The URL is in links already shared, so it must not change.
export const RESUME_PDF_PATH = '/api/pdf-resume';

/** The social profiles, in display order (hero, footer, JSON-LD). */
export const socialLinks = (social: Social) => [
  { label: 'github', href: social.github },
  { label: 'linkedin', href: social.linkedIn },
  { label: 'stack overflow', href: social.stackOverflow },
];
