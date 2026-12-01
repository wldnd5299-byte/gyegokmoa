const WIKI_PRODUCTION_ORIGIN = 'https://www.momdad.co.kr';

export function wikiSiteUrl(path: string) {
  const configured = process.env.NODE_ENV === 'production'
    ? WIKI_PRODUCTION_ORIGIN
    : process.env.WIKI_SITE_URL?.trim() || process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'http://localhost:3000';

  try {
    const site = new URL(configured);
    if (site.protocol !== 'https:' && site.protocol !== 'http:') return undefined;
    return new URL(path, site.origin).href;
  } catch {
    return undefined;
  }
}
