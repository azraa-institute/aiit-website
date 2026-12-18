import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const PIXEL_ID = '1640671727365360';

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  loaded: boolean;
  version: string;
  push?: Fbq;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

/** Meta's own loader snippet, unchanged in behaviour. */
function loadPixelScript() {
  if (window.fbq) return;
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.queue = [];
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.push = fbq;
  window.fbq = fbq;
  if (!window._fbq) window._fbq = fbq;

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  const first = document.getElementsByTagName('script')[0];
  first.parentNode?.insertBefore(script, first);

  window.fbq('init', PIXEL_ID);
}

/**
 * Meta Pixel -- loads unconditionally (no cookie-consent gate: an explicit,
 * deliberate choice for marketing/ad-attribution needs, not an oversight --
 * see memory.md §5 for the record of that decision).
 *
 * This is a React Router SPA: a client-side navigation never triggers a
 * real page load, so the pixel's own PageView-on-load behaviour alone
 * would only ever see the first page a visitor lands on. The second effect
 * below fires an additional `PageView` on every subsequent route change,
 * tracked by `pathname` so it doesn't double-fire on the very first page
 * (which the load effect, running in the same commit, already covers).
 */
export function MetaPixel() {
  const { pathname } = useLocation();
  const loadedRef = useRef(false);
  const lastTrackedPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (loadedRef.current) return;
    loadPixelScript();
    loadedRef.current = true;
    window.fbq?.('track', 'PageView');
    lastTrackedPathRef.current = pathname;
    // Runs exactly once, on mount -- `pathname` is read, not reacted to, here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!loadedRef.current || lastTrackedPathRef.current === pathname) return;
    window.fbq?.('track', 'PageView');
    lastTrackedPathRef.current = pathname;
  }, [pathname]);

  return null;
}
