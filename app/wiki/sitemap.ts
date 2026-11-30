import type { MetadataRoute } from 'next';
import { createClient } from '@/lib/supabase/server';
import { wikiSiteUrl } from './site-url';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = wikiSiteUrl('/');
  if (!site) throw new Error('위키 사이트맵에 사용할 운영 HTTPS 주소를 설정해 주세요.');

  const db = await createClient();
  const entries: MetadataRoute.Sitemap = [{ url: new URL('/wiki', site).href }];
  let previousSlug = '';

  while (true) {
    const { data, error } = await db.from('wiki_articles')
      .select('slug,updated_at').eq('is_published', true).is('deleted_at', null)
      .gt('slug', previousSlug).order('slug').limit(500);
    if (error || !data) throw new Error('위키 사이트맵의 공개 글을 불러오지 못했습니다.');
    if (data.length === 0) return entries;

    for (const article of data) {
      const updated = new Date(article.updated_at);
      entries.push({
        url: new URL(`/wiki/${encodeURIComponent(article.slug)}`, site).href,
        ...(article.updated_at && Number.isFinite(updated.getTime()) ? { lastModified: updated } : {}),
      });
    }
    if (entries.length > 50000) throw new Error('위키 사이트맵을 여러 파일로 나눠 주세요.');
    previousSlug = data[data.length - 1].slug;
  }
}
