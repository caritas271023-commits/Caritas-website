import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { absolute, routeInfo } from '../data/seo';

/** Keeps title, description and canonical link right while people move between pages (the first page has them in its HTML). */
export function Seo() {
  const { pathname } = useLocation();
  useEffect(() => {
    const r = routeInfo(pathname);
    const set = (selector: string, attr: string, value: string) => document.head.querySelector(selector)?.setAttribute(attr, value);
    // an address that is not one of our pages: search engines should not list it
    document.head.querySelector('meta[name="robots"]')?.remove();
    if (!r) {
      document.title = 'Page Not Found | Caritas Safety Products';
      const m = document.createElement('meta');
      m.name = 'robots';
      m.content = 'noindex';
      document.head.append(m);
      return;
    }
    document.title = r.title;
    set('meta[name="description"]', 'content', r.description);
    set('link[rel="canonical"]', 'href', absolute(r.path));
    set('meta[property="og:title"]', 'content', r.title);
    set('meta[property="og:description"]', 'content', r.description);
    set('meta[property="og:url"]', 'content', absolute(r.path));
  }, [pathname]);
  return null;
}
