import React from 'react';

import { cx } from '../../lib/css';
import { BackgroundFx } from './BackgroundFx';
import { SectionHead } from './SectionHead';

interface SectionProps {
  /** Anchor the nav links to (#id). */
  id?: string;
  /** id of the section's heading (aria-labelledby). */
  titleId: string;
  /** With both, the section renders its own SectionHead; leave out to place the heading yourself. */
  eyebrow?: string;
  title?: string;
  /** The subtle radial glow behind the content. */
  glow?: boolean;
  /** Extra classes for the <section> (background, rule color, stacking). */
  className?: string;
  /** Extra classes for the centered content column (e.g. a grid). */
  innerClassName?: string;
  children: React.ReactNode;
}

/** A page section: hairline top rule, standard padding, and the centered content column. */
export const Section: React.FC<SectionProps> = ({
  id,
  titleId,
  eyebrow,
  title,
  glow = false,
  className,
  innerClassName,
  children,
}) => (
  <section
    id={id}
    aria-labelledby={titleId}
    className={cx('border-t px-4 py-20 sm:px-6', glow && 'relative overflow-hidden', className)}
  >
    {glow && <BackgroundFx level="subtle" />}
    <div className={cx('mx-auto max-w-content', glow && 'relative z-1', innerClassName)}>
      {eyebrow && title && <SectionHead eyebrow={eyebrow} title={title} id={titleId} />}
      {children}
    </div>
  </section>
);
