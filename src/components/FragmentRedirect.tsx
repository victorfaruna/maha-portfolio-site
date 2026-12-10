'use client';

import { useEffect } from 'react';

export function FragmentRedirect({ fragment, href }: { fragment: string; href: string }) {
  useEffect(() => {
    function redirectFragment() {
      if (window.location.hash === fragment) window.location.replace(href);
    }

    redirectFragment();
    window.addEventListener('hashchange', redirectFragment);
    return () => window.removeEventListener('hashchange', redirectFragment);
  }, [fragment, href]);

  return null;
}
