import type { CSSProperties } from 'react';

/** Joins class names, skipping empty and false values: cx('a', isOn && 'b', className). */
export const cx = (...classes: (string | false | null | undefined)[]) =>
  classes.filter(Boolean).join(' ');

/** Inline custom properties for the CSS motion, e.g. cssVars({ '--i': 3 }) for a stagger step. */
export const cssVars = (vars: Record<`--${string}`, string | number>) => vars as CSSProperties;
