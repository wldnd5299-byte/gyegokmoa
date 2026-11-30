import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import WikiChrome, { WikiFooter } from './[slug]/WikiChrome';
import styles from './[slug]/page.module.css';
import { wikiSiteUrl } from './site-url';

type Props = { searchParams: Promise<{ page?: string | string[] }> };
const title = '생활정보 글 모아보기 | 위키생활사전';
const description = '복지 지원 신청, 겨울철 주거관리, 자동차, 청소·가전 등 생활 문제를 상황별로 해결하는 방법을 찾아보세요.';
const pageSize = 24;
const pageUrl = (page: number) => page === 1 ? '/wiki' : `/wiki?page=${page}`;

function pageNumber(value: string | string[] | undefined) {
  if (value === undefined) return 1;
  if (typeof value !== 'string' || !/^[1-9][0-9]{0,5}$/.test(value)) notFound();
  return Number(value);
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const page = pageNumber((await searchParams).page);
  const canonical = wikiSiteUrl(pageUrl(page));
  return {
    title: { absolute: page === 1 ? title : `생활정보 글 모아보기 ${page}페이지 | 위키생활사전` },
    description,
    ...(canonical ? { alternates: { canonical } } : {}),
  };
}

export default async function WikiArticleIndex({ searchParams }: Props) {
  const page = pageNumber((await searchParams).page);
  const start = (page - 1) * pageSize;
  const db = await createClient();
  const { data, count, error } = await db.from('wiki_articles')
    .select('slug,title,category,summary', { count: 'exact' })
    .eq('is_published', true).is('deleted_at', null)
    .order('updated_at', { ascending: false }).order('slug').range(start, start + pageSize - 1);
  if (error?.code === 'PGRST103' && page > 1) notFound();
  if (error) throw new Error('위키생활사전 글 목록을 불러오지 못했습니다.');
  const rows = data ?? [];
  if (page > 1 && rows.length === 0) notFound();

  return <>
    <WikiChrome />
    <main className={styles.page}>
      <article className={styles.article}>
        <nav className={styles.breadcrumb} aria-label="이동 경로"><Link href="/wiki-preview">위키생활사전 검색</Link></nav>
        <header className={styles.header}><h1>생활정보 글 모아보기</h1></header>
        {rows.length > 0 ? <div className={styles.relatedGrid}>
          {rows.map(row => <Link href={`/wiki/${encodeURIComponent(row.slug)}`} key={row.slug} className={styles.relatedCard}>
            {row.category && <small>{row.category}</small>}
            <strong>{row.title}</strong>
            {row.summary && <span>{row.summary}</span>}
          </Link>)}
        </div> : <p>아직 공개된 글이 없습니다.</p>}
        {(page > 1 || start + rows.length < (count ?? 0)) && <nav className={styles.footer} aria-label="글 목록 페이지 이동">
          {page > 1 && <Link href={pageUrl(page - 1)}>← 이전 페이지</Link>}{' '}
          {start + rows.length < (count ?? 0) && <Link href={pageUrl(page + 1)}>다음 페이지 →</Link>}
        </nav>}
      </article>
    </main>
    <WikiFooter />
  </>;
}
