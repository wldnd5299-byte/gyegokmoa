export function wikiSiteUrl(path: string) {
  const configured = process.env.WIKI_SITE_URL?.trim() || process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configured && process.env.NODE_ENV === 'production') return undefined;

  try {
    const site = new URL(configured || 'http://localhost:3000');
    if (site.protocol !== 'https:' && site.protocol !== 'http:') return undefined;
    if (process.env.NODE_ENV === 'production' &&
        (site.protocol !== 'https:' || ['localhost', '127.0.0.1', '[::1]'].includes(site.hostname))) {
      return undefined;
    }
    return new URL(path, site.origin).href;
  } catch {
    return undefined;
  }
}
