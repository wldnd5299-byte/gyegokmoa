import Link from 'next/link';
import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import type {WikiArticle} from '@/lib/wiki-articles';
import styles from './wiki-admin.module.css';
import ArticleList from './ArticleList';

export default async function WikiAdmin({searchParams}:{searchParams:Promise<{edit?:string;q?:string;status?:string;category?:string;page?:string;saved?:string;trashed?:string;restored?:string;purged?:string}>}) {
 const db=await createClient();
 const {data:{user}}=await db.auth.getUser();if(!user)redirect('/admin/login?next=wiki');
 const {data:admin}=await db.from('admin_users').select('user_id').eq('user_id',user.id).maybeSingle();if(!admin)redirect('/admin/login?next=wiki');
 const p=await searchParams;
 if(p.edit)redirect(`/admin/wiki/edit/${encodeURIComponent(p.edit)}`);
 const q=(p.q??'').trim().slice(0,100);const status=p.status==='published'||p.status==='draft'||p.status==='trash'?p.status:'all';
 const category=(p.category??'').trim().slice(0,80);
 const page=Math.max(1,Math.min(10000,Number.parseInt(p.page??'1',10)||1));const size=20;
 const {data:categoryRows}=await db.from('wiki_articles').select('category').is('deleted_at',null).limit(5000);
 const categories=[...new Set((categoryRows??[]).map(r=>r.category).filter((v):v is string=>typeof v==='string'&&v.length>0))].sort((a,b)=>a.localeCompare(b,'ko'));
 let query=db.from('wiki_articles').select('id,title,slug,category,is_published,updated_at,deleted_at',{count:'exact'});
 if(status==='trash')query=query.not('deleted_at','is',null);
 else query=query.is('deleted_at',null);
 if(status==='published')query=query.eq('is_published',true);
 if(status==='draft')query=query.eq('is_published',false);
 if(category)query=query.eq('category',category);
 // 제목·키워드·슬러그 검색 (Supabase PostgREST OR).
 if(q){const term=q.replace(/[%_,().\\]/g,'').slice(0,80);if(term)query=query.or(`title.ilike.%${term}%,keywords.ilike.%${term}%,slug.ilike.%${term}%`);}
 const {data,error,count}=await query.order('updated_at',{ascending:false}).range((page-1)*size,page*size-1);
 const rows=(data??[]) as Pick<WikiArticle,'id'|'title'|'slug'|'category'|'is_published'|'updated_at'>[];
 const total=count??0;const pages=Math.max(1,Math.ceil(total/size));
 const url=(n:number)=>`/admin/wiki?${new URLSearchParams({...(q?{q}:{}),...(status!=='all'?{status}:{}),...(category?{category}:{}),page:String(n)}).toString()}`;
 return <main className={styles.shell}>
  <nav className={styles.breadcrumb}><Link href="/admin">관리자</Link> / 위키생활사전</nav>
  <header className={styles.header}><div><h1>콘텐츠 관리</h1><p>글을 찾고, 수정하고, 발행 상태를 관리하세요.</p></div><Link className={styles.primary} href="/admin/wiki/new">+ 새 글 작성</Link></header>
  {(p.saved||p.trashed||p.restored||p.purged)&&<p className={styles.notice}>{p.saved?'글을 저장했습니다.':p.trashed?'글을 휴지통으로 옮겼습니다.':p.restored?'글을 임시저장 상태로 복원했습니다.':'글을 영구 삭제했습니다.'}</p>}
  <form className={styles.filters} method="get" action="/admin/wiki"><input aria-label="글 제목 검색" name="q" defaultValue={q} placeholder="제목·키워드·주소로 검색"/><select name="status" aria-label="발행 상태" defaultValue={status}><option value="all">전체 상태</option><option value="published">발행 중</option><option value="draft">임시저장</option><option value="trash">휴지통</option></select><select name="category" aria-label="카테고리" defaultValue={category}><option value="">전체 분류</option>{category&&!categories.includes(category)&&<option value={category}>{category}</option>}{categories.map(c=><option key={c} value={c}>{c}</option>)}</select><button type="submit">검색</button><Link href="/admin/wiki">초기화</Link></form>
  <div className={styles.listHead}><strong>등록된 글 {total}개</strong><span>최근 수정순 · 페이지당 {size}개</span></div>
  {error
    ? <p role="alert" className={styles.error}>글 목록을 불러오지 못했습니다: {error.message}</p>
    : <ArticleList key={url(page)} rows={rows} trash={status==='trash'} />}
  {(page>1||pages>1)&&<nav className={styles.pagination} aria-label="페이지 이동">{page>1&&<Link href={url(Math.min(page-1,pages))}>← 이전</Link>}<span>{page} / {pages}</span>{page<pages&&<Link href={url(page+1)}>다음 →</Link>}</nav>}
  <p className={styles.footnote}>삭제한 글은 휴지통에 보관되며 검색 결과에서 즉시 제외됩니다. 복원 시 임시저장 상태로 돌아옵니다. 영구 삭제한 글은 복구할 수 없습니다.</p>
 </main>;
}
