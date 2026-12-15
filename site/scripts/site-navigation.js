// Render the site's Framer NavBar by itself, leaving routing to the static pages.
import { V as initBrowser, n as initDOM, f as createElement, r as createRoot, j as useSyncExternalStore } from './vendor/react.DzQNP7Sq.mjs?v=20261116-migration-v2';
import { Q as initFramer, jt as useRouter, S as FramerRoot, tt as loadStyles } from './vendor/framer.Db34W8CG.mjs?v=20261116-migration-v2';
import { n as initNav, t as NavBar } from './vendor/shared-lib.CHy_rbfQ.mjs?v=20261204-gtm';

initBrowser();
initFramer();
initDOM();
initNav();
await loadStyles();

// Only the internal links used by NavBar need Framer page IDs.
const routes = {
  current: { path: location.pathname },
  yMtiNOqxr: { path: '/' },
  GhEbGg1jJ: { path: '/product/tier0-platform' },
  u6PUjJsUM: { path: '/product/tier0-platform/uns' },
  CtRSYVoCz: { path: '/product/tier0-platform/app-builder' },
  DGsQOiGKT: { path: '/product/tier0-platform/app-library' },
  e0LeoctYs: { path: '/product/tier0-platform/data-collection' },
  TEUe5r_sl: { path: '/solution/wms' },
  JBGZXuMG3: { path: '/solution/workforce-assets-tracking' },
  bzscPRF6y: { path: '/solution/digital-worker' },
  UgUMTpv4D: { path: '/solution/production-line-optimization' },
  q_f1JcZhY: { path: '/resource/blogs/menu' },
  sbQ_pJmt8: { path: '/resource/events' },
  kUMlJF28H: { path: '/resource/downloads' },
  DqdPzqQks: { path: '/resource/downloads-info' },
  OYGu2SDQ6: { path: '/pricing' }
};
const desktop = matchMedia('(min-width: 1440px)');
const tablet = matchMedia('(min-width: 810px)');
const root = createRoot(document.querySelector('.site-header'));

function labelNav(nav) {
  nav?.querySelector('a.framer-1p3k2o7')?.setAttribute('aria-label', 'Tier0 官网');
}

function getVariant() {
  return desktop.matches ? 'Desktop' : tablet.matches ? 'Tablet' : 'Phone';
}

function subscribe(onChange) {
  desktop.addEventListener('change', onChange);
  tablet.addEventListener('change', onChange);
  return () => {
    desktop.removeEventListener('change', onChange);
    tablet.removeEventListener('change', onChange);
  };
}

function SiteNav() {
  const variant = useSyncExternalStore(subscribe, getVariant);
  // The standalone Framer root only provides getRoute. NavBar also needs
  // the current page to resolve relative links in its menus.
  const router = useRouter();
  router.currentRouteId = 'current';
  return createElement(NavBar, { ref: labelNav, key: variant, variant, style: { width: '100%' } });
}

// Only switch the NavBar variant. Replacing the Framer page starts a route transition.
root.render(createElement(FramerRoot, { routes, RootComponent: SiteNav }));
