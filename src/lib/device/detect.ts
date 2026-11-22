/**
 * Device detection utility for DZF-ILAS desktop workstation policy.
 * Identifies smartphones and tablets across server headers and client environments.
 */

// Comprehensive regex matching iOS/iPadOS, Android phones & tablets, BlackBerry, Windows Mobile, Opera Mini, Kindle, etc.
const MOBILE_OR_TABLET_REGEX =
  /Mobile|iP(hone|od|ad)|Android|BlackBerry|IEMobile|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)|Tablet/i;

/**
 * Evaluates whether a User-Agent string belongs to a mobile phone or tablet device.
 * Safe for use in Server Components and Route Handlers.
 */
export function isMobileOrTabletUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent) return false;
  return MOBILE_OR_TABLET_REGEX.test(userAgent);
}

/**
 * Evaluates whether the current browser client is a mobile or tablet device.
 * Checks User-Agent string as well as touch capabilities on tablet/phone viewports.
 * Safe for use in Client Components.
 */
export function isMobileOrTabletClient(): boolean {
  if (typeof window === 'undefined') return false;

  const ua = navigator.userAgent || '';
  if (isMobileOrTabletUserAgent(ua)) {
    return true;
  }

  // Detect touch devices (such as iPadOS running desktop Safari UA) with tablet/phone viewport
  const hasTouchCapability =
    (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) ||
    'ontouchstart' in window;
  const isTabletOrNarrowViewport = window.innerWidth <= 1024;

  if (hasTouchCapability && isTabletOrNarrowViewport) {
    return true;
  }

  return false;
}
