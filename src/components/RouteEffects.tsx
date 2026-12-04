import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * On every navigation: scroll to the top and move focus to the main region, so keyboard and
 * screen-reader users start at the new page instead of at the old position. Hash links (#faq) are left alone.
 */
export function RouteEffects() {
  const { pathname, hash } = useLocation();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (hash) return;
    window.scrollTo(0, 0);
    const main = document.getElementById('main') ?? document.getElementById('content');
    main?.focus({ preventScroll: true });
  }, [pathname, hash]);

  return null;
}
