import React from 'react';

import resume from '../data/resume.json';
import { SITE_URL, socialLinks } from '../lib/site';

export const JsonLd: React.FC = () => {
  const data = resume;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: data.basics.name,
    jobTitle: data.basics.position,
    url: SITE_URL,
    email: data.basics.business_email,
    telephone: data.basics.phone,
    address: {
      '@type': 'PostalAddress',
      addressLocality: data.basics.location,
    },
    sameAs: socialLinks(data.basics.social).map((link) => link.href),
    knowsAbout: data.skills.flatMap((s) => s.Items),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
};
