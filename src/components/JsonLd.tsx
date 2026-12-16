import React from 'react';

import resume from '../data/resume.json';
import { socialLinks } from '../lib/links';
import { SITE_URL } from '../lib/site';

export const JsonLd: React.FC = () => {
  const { basics, skills } = resume;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: basics.name,
    jobTitle: basics.position,
    url: SITE_URL,
    email: basics.business_email,
    telephone: basics.phone,
    address: {
      '@type': 'PostalAddress',
      addressLocality: basics.location,
    },
    sameAs: socialLinks(basics.social).map((link) => link.href),
    knowsAbout: skills.flatMap((s) => s.Items),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
};
