import Link from 'next/link';
import {saveWikiArticle} from './actions';
import type {WikiArticle} from '@/lib/wiki-articles';
import styles from './wiki-admin.module.css';
import ArticlePreview from './ArticlePreview';
import DraftRecovery from './DraftRecovery';
import EditorAssist from './EditorAssist';
import PublishingGuide from './PublishingGuide';
const value=(v:unknown)=>typeof v==='string'?v:'';
const lines=(v:unknown)=>Array.isArray(v)?v.join('\n'):'';
const pairs=(v:unknown,k1:string,k2:string)=>Array.isArray(v)?v.map(x=>`${x[k1]??''} | ${x[k2]??''}`).join('\n'):'';
export default function ArticleForm({article}:{article?:WikiArticle}){
 const field=(name:keyof WikiArticle,label:string,kind:'input'|'textarea'='input',hint?:string)=>{
  const val=name==='supplies'||name==='related'?lines(article?.[name]):name==='steps'?pairs(article?.steps,'title','description'):name==='faqs'?pairs(article?.faqs,'question','answer'):name==='sources'?pairs(article?.sources,'label','url'):value(article?.[name]);
  return <label className={styles.field} key={name}><span>{label}</span>{kind==='textarea'?<textarea name={name} defaultValue={val} rows={name==='body'?8:4}/>:<input name={name} defaultValue={val}/>} {hint&&<small>{hint}</small>}</label>;
 };
 return <main className={styles.shell}><nav className={styles.breadcrumb}><Link href="/admin/wiki">← 글 목록으로</Link></nav><header className={styles.header}><div><h1>{article?'글 수정':'새 글 작성'}</h1><p>작성 후 임시저장하거나 공개 발행할 수 있습니다.</p></div>{article?.is_published&&<Link href={`/wiki/${encodeURIComponent(article.slug)}`} target="_blank" rel="noopener noreferrer">공개 글 보기 ↗</Link>}</header>
 <div className={styles.sectionNav}><a href="#wiki-basic">기본 정보</a><a href="#wiki-steps">해결 방법</a><a href="#wiki-details">상세 설명</a><a href="#wiki-faq">FAQ·출처</a></div>
 <form id="wiki-article-editor" action={saveWikiArticle} className={styles.editor}><input type="hidden" name="id" value={article?.id??''}/>
 <section id="wiki-basic" className={styles.section}><h2>1. 기본 정보</h2><div className={styles.fields}>{field('title','제목')}{field('slug','주소 슬러그','input','영문 소문자, 숫자, 하이픈만 사용 · 발행 후 변경하면 기존 주소가 바뀝니다.')}<div className={styles.categoryField}>{field('category','분류')}<p className={styles.categoryHint}>같은 분류명을 사용하면 관리자 목록에서 한 번에 모아볼 수 있습니다. 예: 생활·살림, 디지털, 금융·행정, 건강·안전</p></div>{field('summary','검색 결과 요약','textarea')}{field('keywords','검색 키워드 / 동의어','textarea','예: 스텐 스테인리스 연마제 냄비')}</div></section>
 <section id="wiki-steps" className={styles.section}><h2>2. 해결 방법</h2><div className={styles.fields}>{field('lead','핵심 해결 방법','textarea')}{field('supplies','준비물','textarea','한 줄에 하나씩')}{field('steps','단계별 해결 방법','textarea','한 줄에 제목 | 설명')}</div></section>
 <section id="wiki-details" className={styles.section}><h2>3. 상세 설명</h2><div className={styles.fields}>{field('body','추가 설명','textarea')}{field('caution','주의사항','textarea')}{field('image_url','대표 사진 URL','input','선택 사항 · /wiki-preview/파일명.webp 같은 내부 경로도 사용 가능')}</div></section>
 <section id="wiki-faq" className={styles.section}><h2>4. FAQ 및 출처</h2><div className={styles.fields}>{field('faqs','자주 묻는 질문','textarea','한 줄에 질문 | 답변')}{field('related','관련 검색어','textarea','한 줄에 하나씩')}{field('sources','참고 출처','textarea','한 줄에 이름 | https://주소')}</div></section>
 <EditorAssist/><PublishingGuide/><DraftRecovery articleId={article?.id} serverUpdatedAt={article?.updated_at}/><div className={styles.saveBar}><label className={styles.publish}><input type="checkbox" name="is_published" defaultChecked={article?.is_published??false}/> 공개 발행</label><div className={styles.saveActions}><ArticlePreview/><Link href="/admin/wiki">취소</Link><button type="submit" className={styles.primary}>저장하기</button></div></div>
 </form></main>;
}
