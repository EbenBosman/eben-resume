'use client';

import { useSyncExternalStore } from 'react';

const noSubscription = () => () => {};

/**
 * The current year, read in the browser so the static page never shows a stale one after
 * January 1. The server-rendered HTML (and hydration) uses `fallback`, the year it was built.
 */
export const CurrentYear: React.FC<{ fallback: number }> = ({ fallback }) =>
  useSyncExternalStore(
    noSubscription,
    () => new Date().getFullYear(),
    () => fallback,
  );
