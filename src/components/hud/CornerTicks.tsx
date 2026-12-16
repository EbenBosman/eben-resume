import React from 'react';

import { cx } from '../../lib/css';

// Each tick hugs its corner and scales from it (transform-origin), so a scale-in reads as drawn.
const CORNERS = [
  { y: 'top', x: 'left', origin: 'origin-top-left' },
  { y: 'top', x: 'right', origin: 'origin-top-right' },
  { y: 'bottom', x: 'left', origin: 'origin-bottom-left' },
  { y: 'bottom', x: 'right', origin: 'origin-bottom-right' },
] as const;

// Full class names, so Tailwind sees them: [1px, 2px] border per side.
const SIDE = {
  top: ['border-t', 'border-t-2'],
  bottom: ['border-b', 'border-b-2'],
  left: ['border-l', 'border-l-2'],
  right: ['border-r', 'border-r-2'],
} as const;

interface CornerTicksProps {
  /** Applied to every tick: size, color and any animation class. */
  className?: string;
  /** Distance from each corner in px (negative sits outside the box). */
  inset?: number;
  /** 2px lines instead of 1px. */
  thick?: boolean;
}

/** The four HUD corner brackets around a positioned box (decorative). */
export const CornerTicks: React.FC<CornerTicksProps> = ({
  className,
  inset = 0,
  thick = false,
}) => (
  <>
    {CORNERS.map(({ y, x, origin }) => (
      <span
        key={`${y}-${x}`}
        aria-hidden="true"
        className={cx('absolute', SIDE[y][+thick], SIDE[x][+thick], origin, className)}
        style={{ [y]: inset, [x]: inset }}
      />
    ))}
  </>
);
