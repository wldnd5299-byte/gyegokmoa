import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import styles from './page.module.css';
import WikiChrome, {WikiFooter} from './WikiChrome';
import sectionStyles from './article-steps.module.css';
import { wikiSiteUrl } from '../site-url';
import { getArticleProduct } from '../product-ads';
import CoupangBanner from '../../wiki-preview/CoupangBanner';
import { relatedArticleSlugs } from '../related-articles';

type Article = {
  slug: string; title: string; category: string | null; summary: string | null;
  lead: string | null; supplies: unknown; steps: unknown; body: string | null;
  steps_title: string | null; steps_style: string | null;
  caution: string | null; faqs: unknown; sources: unknown; related: unknown; image_url: string | null;
  updated_at: string;
};
type Props = { params: Promise<{slug: string}> };
const safeSlug = (slug: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
const text = (v: unknown) => typeof v === 'string' ? v.trim() : '';
// Legacy article data may contain Markdown bold markers; don't show raw ** in the UI.
const displayText = (v: string) => v.replace(/\*\*/g, '');
const records = (v: unknown): Record<string,unknown>[] => Array.isArray(v) ? v.filter((x): x is Record<string,unknown> => !!x && typeof x === 'object' && !Array.isArray(x)) : [];
const isImage = (v: string) => v.startsWith('/') && !v.startsWith('//') || /^https:\/\//i.test(v);
const isLink = (v: string) => /^https:\/\//i.test(v);
const isStainless = (article: Article) => article.title.includes('스테인리스') && article.title.includes('연마제');
const heroImage = (article: Article) => article.image_url && isImage(article.image_url) ? article.image_url : isStainless(article) ? '/wiki-preview/stainless-residue.webp' : null;
const articleDescription = (article: Article) => text(article.summary) || text(article.lead) || article.title;

async function getArticle(slug: string): Promise<Article | null> {
  if (!safeSlug(slug)) return null;
  const db = await createClient();
  const {data,error} = await db.from('wiki_articles')
    .select('slug,title,category,summary,lead,supplies,steps,steps_title,steps_style,body,caution,faqs,sources,related,image_url,updated_at')
    .eq('slug',slug).eq('is_published',true).is('deleted_at',null).maybeSingle();
  if (error) {
    console.error('Wiki lookup error', error.message);
    throw new Error('위키생활사전 글을 불러오지 못했습니다.');
  }
  return data as Article | null;
}
export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {slug}=await params; const a=await getArticle(slug);
  if (!a) return {title:'글을 찾을 수 없습니다',robots:{index:false,follow:false}};
  const description=articleDescription(a).replace(/\s+/g, ' ').slice(0,160);
  const image=heroImage(a);
  const path = `/wiki/${a.slug}`;
  const canonical = wikiSiteUrl(path);
  const shareImage = image?.startsWith('/') ? wikiSiteUrl(image) : image;
  return {
    title: {absolute: `${a.title} | 위키생활사전`}, description,
    ...(canonical ? {alternates: {canonical}} : {}),
    openGraph: {
      title: a.title, description, type: 'article', locale: 'ko_KR', siteName: '위키생활사전',
      ...(canonical ? {url: canonical} : {}), ...(shareImage ? {images: [{url: shareImage, alt: `${a.title} 관련 이미지`}]} : {}),
    },
    twitter: {card: shareImage ? 'summary_large_image' : 'summary', title: a.title, description,
      ...(shareImage ? {images: [shareImage]} : {})},
  };
}

/** 준비물 이름에 맞춰 표시하는 작은 벡터 그림. 외부 이미지나 DB 변경 없이 동작합니다. */
function SupplyIllustration({name}: {name: string}) {
  const n=name.replace(/\s/g,'');
  const type=/온습도계|온도계|습도계/.test(n)?'thermometer':/문풍지|창문단열|단열용품/.test(n)?'seal':/커튼/.test(n)?'curtain':/보온용품|담요|실내복|양말/.test(n)?'warmth':/에어컨필터|공기필터/.test(n)?'filter':/극세사|마른천|걸레|타월|키친타월|종이타월|휴지|행주/.test(n)?'towel':/청소용솔|청소솔|브러시/.test(n)?'brush':/사용설명서|매뉴얼|설명서/.test(n)?'manual':/식용유|올리브유|기름/.test(n)?'oil':/세제|비누|세정제/.test(n)?'soap':/스펀지|수세미/.test(n)?'sponge':/물|분무기/.test(n)?'water':'tools';
  const common={fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round' as const,strokeLinejoin:'round' as const};
  return <span className={styles.supplyIllustration} aria-hidden="true"><svg viewBox="0 0 64 64" width="58" height="58" role="presentation" {...common}>
    {type==='thermometer'&&<><rect x="14" y="12" width="36" height="40" rx="7" fill="#F3FAFA" stroke="#80B7B1"/><path d="M25 21h14M25 27h7" stroke="#80B7B1"/><path d="M35 31v9a6 6 0 1 1-6 0v-9a3 3 0 0 1 6 0Z" fill="#F5B69A" stroke="#CB7967"/><circle cx="32" cy="45" r="3" fill="#E68B75" stroke="none"/></>}
    {type==='seal'&&<><rect x="12" y="15" width="40" height="36" rx="3" fill="#F0F7FB" stroke="#85B2CA"/><path d="M32 15v36M12 33h40" stroke="#85B2CA"/><path d="M16 48h32" stroke="#C88E5D" strokeWidth="4"/><path d="M17 44h30" stroke="#E6BB8E" strokeWidth="3"/></>}
    {type==='curtain'&&<><path d="M13 12h38" stroke="#987CB7" strokeWidth="3"/><path d="M17 15h30v37H17Z" fill="#E8DDF6" stroke="#B69BCF"/><path d="M24 15v37M32 15v37M40 15v37" stroke="#B69BCF"/><path d="M17 35q8 4 15 0 8 4 15 0" stroke="#987CB7"/></>}
    {type==='warmth'&&<><path d="M15 25 25 15l7 5 7-5 10 10-7 8-4-4v23H26V29l-4 4Z" fill="#DDE9D9" stroke="#86A983"/><path d="M25 15q7 8 14 0M26 42h12" stroke="#86A983"/></>}
    {type==='filter'&&<><rect x="12" y="16" width="40" height="34" rx="4" fill="#E6F1F7" stroke="#75A4BF"/><path d="M18 21v24m7-24v24m7-24v24m7-24v24m7-24v24" stroke="#75A4BF"/><path d="M10 12h44" stroke="#6C99B0"/></>}
    {type==='brush'&&<><path d="m18 45 26-27" stroke="#A97E54" strokeWidth="7"/><path d="m14 44 9 9" stroke="#A97E54" strokeWidth="4"/><path d="m40 15 9 9" stroke="#7CA5A0" strokeWidth="6"/><path d="m44 10 11 11M40 13l11 11M37 17l11 11" stroke="#7CA5A0" strokeWidth="2"/></>}
    {type==='manual'&&<><path d="M12 15q11-5 20 2 9-7 20-2v36q-11-4-20 2-9-6-20-2Z" fill="#F4F1E6" stroke="#B9A88B"/><path d="M32 17v36M17 25h10m-10 6h10m10-6h10m-10 6h10" stroke="#B9A88B"/></>}
    {type==='oil'&&<><rect x="22" y="17" width="20" height="38" rx="5" fill="#F8E2A4"/><path d="M25 17V9h14v8M28 9V5h8v4M24 37h16"/><path d="M32 24c-5 7-6 9-6 12a6 6 0 0 0 12 0c0-3-1-5-6-12Z" fill="#E9A93D" stroke="none"/></>}
    {type==='towel'&&<><path d="M13 20 44 11l9 32-31 9Z" fill="#FFFFFF"/><path d="m19 17 9 32M27 15l9 32M35 13l9 32" stroke="#D8DFDC" strokeDasharray="2 3"/><path d="M15 26 46 17" stroke="#E7EAE7"/></>}
    {type==='soap'&&<><rect x="19" y="21" width="27" height="34" rx="5" fill="#B8DDF1"/><path d="M25 21v-7h15v7M31 14V9h12M43 9v5"/><rect x="24" y="32" width="17" height="14" rx="3" fill="#F6FBFF" stroke="#86B5CF"/><path d="M32 35v8m-4-4h8" stroke="#74A6BF"/></>}
    {type==='sponge'&&<><rect x="10" y="21" width="44" height="29" rx="8" fill="#F4D78B" stroke="#D5A94C"/><path d="M12 37c10-6 26-6 40 0" stroke="#D5A94C"/><circle cx="22" cy="30" r="2" fill="#D5A94C" stroke="none"/><circle cx="38" cy="43" r="2" fill="#D5A94C" stroke="none"/><circle cx="43" cy="29" r="1.5" fill="#D5A94C" stroke="none"/></>}
    {type==='water'&&<><path d="M32 8C23 21 17 31 17 40a15 15 0 0 0 30 0C47 31 41 21 32 8Z" fill="#D9EEF8" stroke="#80B9D4"/><path d="M23 40a9 9 0 0 0 9 9"/></>}
    {type==='tools'&&<><rect x="12" y="23" width="40" height="29" rx="6" fill="#E9EEE9"/><path d="M24 23v-6a8 8 0 0 1 16 0v6M12 36h40M28 36v5h8v-5"/></>}
  </svg></span>;
}

const stepTitles = {
  ordered: '차근차근 따라 하기',
  info: '알아두면 유용한 핵심 정보',
  symptoms: '증상별 원인과 해결 방법',
};

function getStepsSection(article: Article) {
  if (article.steps_style === 'hidden' || !Array.isArray(article.steps)) return null;
  const entries = article.steps.map(value => {
    if (typeof value === 'string') return {title: '', description: text(value)};
    const item = value as Record<string, unknown> | null;
    return {title: text(item?.title), description: text(item?.description) || text(item?.text)};
  }).filter(item => item.title || item.description);
  if (entries.length === 0) return null;

  const style = article.steps_style === 'info' || article.steps_style === 'symptoms'
    ? article.steps_style
    : 'ordered';
  const customTitle = text(article.steps_title);
  const title = customTitle || stepTitles[style];
  return {entries, style, title, tocTitle: !customTitle && !article.steps_style ? '해결 방법' : title};
}

function readComparisonTable(paragraph: string) {
  const lines = paragraph.split('\n').map(line => line.trim());
  if (lines.length < 3 || !lines.every(line => line.startsWith('|') && line.endsWith('|'))) return null;

  const [headers, separator, ...rows] = lines.map(line => line.slice(1, -1).split('|').map(cell => cell.trim()));
  if (headers.length < 2 || headers.some(header => !header) ||
      separator.length !== headers.length || !separator.every(cell => /^:?-{3,}:?$/.test(cell)) ||
      rows.some(row => row.length !== headers.length)) return null;

  return { headers, rows };
}

function ArticleBody({ paragraphs }: { paragraphs: string[] }) {
  return paragraphs.map((paragraph, index) => {
    const heading = paragraph.match(/^#{1,3}\s+(.+)$/);
    if (heading) return <h3 key={index}>{displayText(heading[1])}</h3>;

    const table = readComparisonTable(paragraph);
    if (table) {
      const previousHeading = paragraphs.slice(0, index).reverse().find(value => /^#{1,3}\s+/.test(value));
      const label = previousHeading ? displayText(previousHeading.replace(/^#{1,3}\s+/, '')) : '비교표';
      return <div key={index} className={styles.tableScroll} role="region" aria-label={label} tabIndex={0}>
        <table className={styles.comparisonTable}>
          <thead><tr>{table.headers.map((cell, column) => <th key={column} scope="col">{displayText(cell)}</th>)}</tr></thead>
          <tbody>{table.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, column) =>
            column === 0 ? <th key={column} scope="row">{displayText(cell)}</th> : <td key={column}>{displayText(cell)}</td>
          )}</tr>)}</tbody>
        </table>
      </div>;
    }

    const lines = paragraph.split('\n').map(line => line.trim()).filter(Boolean);
    const listItem = /^(?:[-*•]\s+|\d+[.)]\s+)/;
    if (lines.length && lines.every(line => listItem.test(line))) {
      return <ul key={index} className={styles.bodyList}>{lines.map((line, item) =>
        <li key={item}>{displayText(line.replace(listItem, ''))}</li>
      )}</ul>;
    }
    const value = displayText(paragraph);
    if (/^https:\/\/[^\s]+$/i.test(value) && isPublicSource({label: '', url: value})) {
      return <p key={index}><a className={styles.bodyLink} href={value} target="_blank" rel="noopener noreferrer">{value}</a></p>;
    }
    return <p key={index}>{value}</p>;
  });
}

type WikiSource = {
  label: string;
  url: string;
  primary: boolean;
  showIntro: boolean;
};

const BANK_CERTIFICATE_HOSTS: Readonly<Record<string, string>> = {
  kb: 'omoney.kbstar.com',
  shinhan: 'bank.shinhan.com',
  woori: 'spib.wooribank.com',
  hana: 'www.kebhana.com',
  nonghyup: 'banking.nonghyup.com',
  ibk: 'mybank.ibk.co.kr',
  sc: 'www.standardchartered.co.kr',
  suhyup: 'admin.suhyup-bank.com',
  im: 'banking.imbank.co.kr',
  busan: 'ibank.busanbank.co.kr',
  kn: 'ibank.knbank.co.kr',
  kj: 'www.kjbank.com',
  jb: 'www.jbbank.co.kr',
  kdb: 'banking.kdb.co.kr',
  citi: 'www.citibank.co.kr',
};

function getBankCertificateLink(slug: string, paragraphs: string[], sources: WikiSource[]) {
  const bank = slug.match(/^([a-z]+)-bank-joint-certificate-guide$/)?.[1];
  const hostname = bank && BANK_CERTIFICATE_HOSTS[bank];
  if (typeof hostname !== 'string') return null;

  const headingIndex = paragraphs.findIndex(paragraph => /^#{1,3}\s+공식 인증센터 주소$/.test(displayText(paragraph)));
  const address = headingIndex >= 0 ? paragraphs[headingIndex + 1] : undefined;
  if (!address || !/^https:\/\/[^\s\\]+$/i.test(address) || !sources.some(source => source.url === address)) return null;

  let url: URL;
  try {
    url = new URL(address);
  } catch {
    return null;
  }
  if (url.origin !== `https://${hostname}` || url.username || url.password) return null;

  const label = url.pathname === '/' || url.pathname === '/index.jsp'
    ? '은행 공식 홈페이지 바로가기'
    : '공식 인증센터 바로가기';
  return {href: url.href, hostname, label, headingIndex};
}

const BLOCKED_SOURCE_DOMAINS = [
  'youtube.com',
  'youtu.be',
  'youtube-nocookie.com',
  'vimeo.com',
  'tiktok.com',
  'tv.naver.com',
  'dailymotion.com',
  'blog.naver.com',
  'post.naver.com',
  'blog.daum.net',
  'tistory.com',
  'brunch.co.kr',
  'velog.io',
  'medium.com',
  'blogspot.com',
  'blogspot.kr',
  'wordpress.com',
  'substack.com',
  'egloos.com',
  'naver.me',
  'notion.site',
  'koreanbapsang.com',
  'jalsalim.com',
  'cafe.naver.com',
  'cafe.daum.net',
  'kin.naver.com',
  'a-ha.io',
  'dcinside.com',
  'clien.net',
  'ppomppu.co.kr',
  'fmkorea.com',
  'theqoo.net',
  'instiz.net',
  'ruliweb.com',
  'bobaedream.co.kr',
  'inven.co.kr',
  'blind.com',
  'teamblind.com',
  'everytime.kr',
  'quora.com',
  'reddit.com',
  'namu.wiki',
  'stackexchange.com',
  'stackoverflow.com',
  'discussions.apple.com',
  'x.com',
  'twitter.com',
  'threads.net',
  'archive.ph',
  'archive.today',
  'archive.is',
  'archive.md',
  'web.archive.org',
];

const OFFICIAL_PUBLIC_DOMAINS = [
  'korea.kr',
  'korea-pass.kr',
  'kepco.co.kr',
  'hipass.co.kr',
  'foodbank1377.org',
  'fns-prod.azureedge.us',
  'who.int',
  'oecd.org',
  'un.org',
  'unesco.org',
];

const ACADEMIC_AND_EXPERT_DOMAINS = [
  'doi.org',
  'kci.go.kr',
  'jstage.jst.go.jp',
  'dbpia.co.kr',
  'riss.kr',
  'kiss.kstudy.com',
  'sciencedirect.com',
  'springer.com',
  'nature.com',
  'wiley.com',
  'tandfonline.com',
  'mdpi.com',
  'arxiv.org',
  'ieee.org',
  'cochranelibrary.com',
  'scholar.google.com',
  'heart.org',
];

const OFFICIAL_SERVICE_DOMAINS = [
  'about.fb.com',
  'about.meta.com',
  'about.instagram.com',
  'support.apple.com',
  'samsung.com',
  'samsungsvc.co.kr',
  'samsungfire.com',
  'lge.co.kr',
  'lg.com',
  'hyundai.com',
  'kia.com',
  'genesis.com',
  'kakaomobility.com',
  'kakaocorp.com',
  'navercorp.com',
  'microsoft.com',
  'sony.co.kr',
  'sony.com',
  'dyson.co.kr',
  'dyson.com',
  'cuckoo.co.kr',
  'coway.com',
  'sktelecom.com',
  'kt.com',
  'lguplus.com',
];

const BLOCKED_SUBDOMAIN_RE = /^(?:m\.)?(?:blog|cafe|community|forum|forums|discussions|board|kin)\./;
const BLOCKED_PATH_RE = /\/(?:community|forums?|cafe|blog|questions)\//i;
const OFFICIAL_TLD_RE = /\.(?:go\.kr|gov|gov\.[a-z]{2}|go\.jp|mil|re\.kr|edu|edu\.[a-z]{2}|ac\.[a-z]{2})$/;

function hostMatches(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`);
}

const EXCLUDED_REFERENCE_LABEL_RE = /^\s*(?:가전주부|디에디트|에이트\s*ATE|AbilityNet)(?=\s|[·:：|–—-]|$)/i;

function isPublicSource(source: Pick<WikiSource, 'url' | 'label'>): boolean {
  if (!source.url || EXCLUDED_REFERENCE_LABEL_RE.test(source.label)) {
    return false;
  }

  let parsed: URL;
  try {
    parsed = new URL(source.url);
  } catch {
    return false;
  }

  if (parsed.protocol !== 'https:' || parsed.username || parsed.password) {
    return false;
  }

  const host = parsed.hostname.toLowerCase().replace(/\.$/, '');
  const pathname = parsed.pathname;

  if (
    BLOCKED_SUBDOMAIN_RE.test(host) ||
    BLOCKED_PATH_RE.test(pathname) ||
    BLOCKED_SOURCE_DOMAINS.some(domain => hostMatches(host, domain))
  ) {
    return false;
  }

  if (hostMatches(host, 'instagram.com')) {
    return host === 'help.instagram.com' || host === 'about.instagram.com';
  }

  if (hostMatches(host, 'facebook.com')) {
    return /^\/(?:business\/learn|help)(?:\/|$)/i.test(pathname);
  }

  if (
    OFFICIAL_TLD_RE.test(host) ||
    OFFICIAL_PUBLIC_DOMAINS.some(domain => hostMatches(host, domain)) ||
    ACADEMIC_AND_EXPERT_DOMAINS.some(domain => hostMatches(host, domain))
  ) {
    return true;
  }

  return OFFICIAL_SERVICE_DOMAINS.some(domain => hostMatches(host, domain));
}

export default async function WikiArticlePage({params}:Props) {
  const {slug}=await params; const a=await getArticle(slug); if(!a)notFound();
  const supplies=Array.isArray(a.supplies)?a.supplies.map(v=>typeof v==='string'?v:text((v as Record<string,unknown>|null)?.name)).filter(Boolean):[];
  const stepsSection = getStepsSection(a);
  const numberedSteps = stepsSection?.style === 'ordered';
  const StepList = numberedSteps ? 'ol' : 'ul';
  const faqs=records(a.faqs).map(v=>({q:text(v.question)||text(v.q),answer:text(v.answer)||text(v.a)})).filter(v=>v.q&&v.answer);
  const rawSources: WikiSource[]=records(a.sources).map(v=>({label:text(v.label)||text(v.name)||text(v.title),url:text(v.url),primary:v.primary===true,showIntro:v.show_intro===true})).filter(v=>v.label||v.url);
  const sources = rawSources.filter(isPublicSource);
  const primarySource = sources.find(source => source.primary && source.label && isLink(source.url));
  const showIntro = Boolean(primarySource) || rawSources.some(source => source.showIntro);
  const image=heroImage(a);
  const db=await createClient();
  const preferredSlugs = relatedArticleSlugs(a.slug, a.related);
  const publicLinks = () => db.from('wiki_articles').select('slug,title,category,summary')
    .eq('is_published', true).is('deleted_at', null).neq('slug', a.slug);
  const [preferredQuery, fallbackQuery] = await Promise.all([
    preferredSlugs.length ? publicLinks().in('slug', preferredSlugs) : Promise.resolve({ data: [] }),
    publicLinks().order('updated_at', { ascending: false }).limit(16),
  ]);
  const preferred = new Map((preferredQuery.data ?? []).map(row => [row.slug, row]));
  const fallback = fallbackQuery.data ?? [];
  const candidates = [
    ...preferredSlugs.flatMap(slug => {
      const row = preferred.get(slug);
      return row ? [row] : [];
    }),
    ...fallback.filter(row => row.category === a.category),
  ];
  const uniqueCandidates = new Map(candidates.map(row => [row.slug, row]));
  const related = [...uniqueCandidates.values()].slice(0, 3);
  const canonical = wikiSiteUrl(`/wiki/${a.slug}`);
  const absoluteImage = image?.startsWith('/') ? wikiSiteUrl(image) : image;
  const wikiHome = wikiSiteUrl('/wiki');
  const structured = canonical && wikiHome ? [ {
    '@context': 'https://schema.org', '@type': 'Article',
    headline: a.title, description: articleDescription(a), inLanguage: 'ko-KR',
    ...(a.updated_at ? {dateModified: a.updated_at} : {}),
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
    ...(absoluteImage ? {image: [absoluteImage]} : {}),
  }, {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: '위키생활사전', item: wikiHome },
      { '@type': 'ListItem', position: 2, name: a.title, item: canonical },
    ],
  } ] : null;
  const product = getArticleProduct(a.slug);
  const bodyParagraphs=(a.body||'').split(/\n\s*\n/).map(s=>s.trim()).filter(Boolean);
  const bankLink = getBankCertificateLink(a.slug, bodyParagraphs, rawSources);
  const paragraphs = bankLink
    ? bodyParagraphs.filter((_, index) => index !== bankLink.headingIndex && index !== bankLink.headingIndex + 1)
    : bodyParagraphs;
  const tocItems = [
    { id: 'wiki-supplies', label: supplies.length > 0 ? '준비물' : '' },
    { id: 'wiki-steps', label: stepsSection ? displayText(stepsSection.tocTitle) : '' },
    { id: 'wiki-details', label: paragraphs.length > 0 ? '자세한 설명' : '' },
    { id: 'wiki-caution', label: a.caution ? '주의사항' : '' },
    { id: 'wiki-faq', label: faqs.length > 0 ? 'FAQ' : '' },
  ].filter(item => item.label);
  return <><WikiChrome/><main className={styles.page}><article className={showIntro ? `${styles.article} ${styles.revisedArticle}` : styles.article}>
    <nav className={styles.breadcrumb} aria-label="이동 경로"><Link href="/wiki">위키생활사전</Link><span>›</span><span>{a.category||'생활정보'}</span></nav>
    <header className={styles.header}><div className={styles.eyebrow}><span className={styles.category}>{a.category||'생활정보'}</span><span className={styles.eyebrowLine}/><span>일상 문제 해결 가이드</span></div><h1>{a.title}</h1>
      {showIntro && (a.lead || primarySource) && <div className={styles.articleIntro}>
        {a.lead && <p>{displayText(a.lead)}</p>}
        {primarySource && <a href={primarySource.url} target="_blank" rel="noopener noreferrer">{primarySource.label} ↗</a>}
      </div>}
    </header>
    <CoupangBanner placement="article-top" product={product} />
    {image&&<figure className={styles.hero}><img src={image} alt={`${a.title} 관련 안내 이미지`} loading="eager"/><figcaption>{isStainless(a)&&image==='/wiki-preview/stainless-residue.webp'?'연마 잔여물이 묻어나는 상황을 재현한 예시 이미지입니다. 실제 성분을 확인한 사진은 아닙니다.':'생활정보 이해를 돕기 위한 대표 이미지'}</figcaption></figure>}
    {tocItems.length > 1 && <nav className={styles.toc} aria-label="이 글의 목차"><strong>이 글에서 확인할 내용</strong><div>{tocItems.map(item => <a key={item.id} href={`#${item.id}`}>{item.label}</a>)}</div></nav>}
    {supplies.length>0&&<section id="wiki-supplies" className={styles.section}><div className={styles.sectionHeading}><span className={`${styles.sectionIcon} ${styles.iconAmber}`}>◫</span><h2>준비물</h2></div><div className={styles.supplyGrid}>{supplies.map((v,i)=><div className={styles.supplyCard} key={i}><SupplyIllustration name={v}/><strong>{displayText(v)}</strong></div>)}</div></section>}
    {stepsSection && <section id="wiki-steps" className={styles.section}>
      <div className={styles.sectionHeading}>
        <span className={`${styles.sectionIcon} ${styles.iconBlue}`} aria-hidden="true">{numberedSteps ? '✓' : 'i'}</span>
        <h2>{displayText(stepsSection.title)}</h2>
      </div>
      <StepList className={stepsSection.style === 'symptoms' ? `${styles.steps} ${sectionStyles.symptomCards}` : styles.steps}>
        {stepsSection.entries.map(({title, description}, index) => <li key={index}>
          {numberedSteps && <span className={styles.number} aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>}
          <div>
            {title && <h3>{displayText(title)}</h3>}
            {description && <p>{displayText(description)}</p>}
          </div>
        </li>)}
      </StepList>
    </section>}
    {paragraphs.length>0&&<section id="wiki-details" className={styles.section}><div className={styles.sectionHeading}><span className={`${styles.sectionIcon} ${styles.iconViolet}`}>i</span><h2>자세히 알아보기</h2></div><div className={styles.body}><ArticleBody paragraphs={paragraphs}/></div></section>}
    {a.caution&&<aside id="wiki-caution" className={styles.caution}><h2>⚠ 주의할 점</h2><p>{displayText(a.caution)}</p></aside>}
    {faqs.length>0&&<section id="wiki-faq" className={styles.section}><div className={styles.sectionHeading}><span className={`${styles.sectionIcon} ${styles.iconAmber}`}>?</span><h2>자주 묻는 질문</h2></div><div className={styles.faqs}>{faqs.map((v,i)=><details key={i}><summary>{v.q}<span aria-hidden="true">⌄</span></summary><p>{v.answer}</p></details>)}</div></section>}
    {sources.length>0&&<section className={styles.sources}><h2>참고 자료</h2><ul>{sources.map((v,i)=><li key={i}>{isLink(v.url)?<a href={v.url} target="_blank" rel="noopener noreferrer">{v.label||v.url} ↗</a>:v.label||v.url}</li>)}</ul></section>}
    {bankLink && <div className={`${styles.articleIntro} ${styles.bankLink}`}>
      <a href={bankLink.href} target="_blank" rel="noopener noreferrer">
        {bankLink.label} <span aria-hidden="true">↗</span>
      </a>
      <span>{bankLink.hostname}</span>
    </div>}
    <CoupangBanner placement="article-bottom" product={product} />
    <section className={styles.related} aria-labelledby="related-title"><div className={styles.relatedHead}><span>더 알아보기</span><h2 id="related-title">함께 읽으면 좋은 생활정보</h2></div>{related.length>0?<div className={styles.relatedGrid}>{related.map(r=><Link href={`/wiki/${encodeURIComponent(r.slug)}`} key={r.slug} className={styles.relatedCard}><small>{r.category||'생활정보'}</small><strong>{r.title}</strong><span>{r.summary||'생활 속 문제를 해결하는 방법을 확인해 보세요.'}</span><em>글 읽기 →</em></Link>)}</div>:<div className={styles.relatedEmpty}>새로운 생활정보가 준비되고 있습니다. <Link href="/wiki-preview">다른 생활정보 검색하기 →</Link></div>}</section>
    <footer className={styles.footer}><Link href="/wiki-preview">← 생활정보 검색으로 돌아가기</Link></footer>
  </article>{structured && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,'\\u003c')}}/>}</main><WikiFooter/></>;
}
