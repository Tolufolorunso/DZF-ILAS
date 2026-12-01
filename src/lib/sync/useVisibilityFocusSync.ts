'use client';

import * as React from 'react';

export interface VisibilityFocusSyncOptions {
  enabled?: boolean;
  cooldownMs?: number;
}

const DEFAULT_FOCUS_SYNC_COOLDOWN_MS = 60_000;

/**
 * Triggers `onSync` when the user returns to a visible tab/window, throttled by
 * `cooldownMs` (default 60s) and seeded at mount to avoid immediate duplicate fetches.
 */
export function useVisibilityFocusSync(
  onSync: () => void | Promise<void>,
  options: VisibilityFocusSyncOptions = {}
): void {
  const { enabled = true, cooldownMs = DEFAULT_FOCUS_SYNC_COOLDOWN_MS } = options;
  const callbackRef = React.useRef(onSync);
  const lastRunAtRef = React.useRef<number>(0);

  React.useEffect(() => {
    callbackRef.current = onSync;
  }, [onSync]);

  React.useEffect(() => {
    if (!enabled || typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    if (lastRunAtRef.current === 0) {
      lastRunAtRef.current = Date.now();
    }

    const maybeSync = () => {
      if (document.visibilityState !== 'visible') return;
      const now = Date.now();
      if (now - lastRunAtRef.current < cooldownMs) return;
      lastRunAtRef.current = now;
      void callbackRef.current();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        maybeSync();
      }
    };

    window.addEventListener('focus', maybeSync);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('focus', maybeSync);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [enabled, cooldownMs]);
}
