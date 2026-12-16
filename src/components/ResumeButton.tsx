import React from 'react';

import { RESUME_PDF_PATH } from '../lib/links';
import { HudButton } from './hud/HudButton';

interface ResumeButtonProps {
  label?: string;
  size?: 'md' | 'sm';
  className?: string;
}

/** HUD button that downloads the resume PDF. */
export const ResumeButton: React.FC<ResumeButtonProps> = ({
  label = '$ download resume',
  size,
  className,
}) => (
  <HudButton
    href={RESUME_PDF_PATH}
    target="_blank"
    rel="noopener noreferrer"
    size={size}
    className={className}
  >
    <span>{label}</span>
    <span aria-hidden="true">&darr;</span>
  </HudButton>
);
