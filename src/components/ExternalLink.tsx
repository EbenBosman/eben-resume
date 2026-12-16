import React from 'react';

/** A link that opens in a new tab, without giving the new page access to this one. */
export const ExternalLink: React.FC<React.AnchorHTMLAttributes<HTMLAnchorElement>> = (props) => (
  <a target="_blank" rel="noopener noreferrer" {...props} />
);
