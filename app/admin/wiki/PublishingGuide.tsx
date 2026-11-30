'use client';

import {useEffect,useState} from 'react';
import styles from './wiki-admin.module.css';

type Preview={title:string;summary:string;slug:string;category:string;published:boolean;steps:number;faqs:number;sources:number};
const initial:Preview={title:'',summary:'',slug:'',category:'',published:false,steps:0,faqs:0,sources:0};
export default function PublishingGuide(){
 const [data,setData]=useState<Preview>(initial);
 useEffect(()=>{
  const form=document.getElementById('wiki-article-editor') as HTMLFormElement|null;
  if(!form)return;
  const read=()=>{
   const val=(name:string)=>String((form.elements.namedItem(name) as HTMLInputElement|null)?.value??'').trim();
   const count=(name:string)=>val(name).split(/\r?\n/).filter(Boolean).length;
   const publish=form.elements.namedItem('is_published') as HTMLInputElement|null;
   setData({title:val('title'),summary:val('summary'),slug:val('slug'),category:val('category'),published:!!publish?.checked,steps:count('steps'),faqs:count('faqs'),sources:count('sources')});
  };
  form.addEventListener('input',read);form.addEventListener('change',read);read();
  return()=>{form.removeEventListener('input',read);form.removeEventListener('change',read);};
 },[]);
 const checks=[
  {label:'제목 입력',ok:data.title.length>=2},
  {label:'검색 결과 요약 입력',ok:data.summary.length>=30},
  {label:'주소 형식',ok:/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug)},
  {label:'해결 단계 1개 이상',ok:data.steps>0},
  {label:'참고 출처 등록',ok:data.sources>0},
 ];
 return <aside className={styles.publishingGuide} aria-label="검색 노출 및 발행 점검">
  <h2>검색 노출 미리보기 · 발행 점검</h2>
  <p className={styles.publishingIntro}>검색 결과에 표시될 제목과 요약을 미리 확인하세요. 실제 검색엔진 노출 형태는 다를 수 있습니다.</p>
  <div className={styles.searchSnippet}>
   <span className={styles.snippetPath}>위키생활사전 / {data.slug||'article-address'}</span>
   <strong>{data.title||'글 제목을 입력해 주세요'}</strong>
   <p>{data.summary||'검색 결과 요약을 입력하면 이곳에 표시됩니다.'}</p>
  </div>
  <div className={styles.publishingChecks}>{checks.map(item=><span key={item.label} className={item.ok?styles.checkOk:styles.checkPending}>{item.ok?'✓':'○'} {item.label}</span>)}</div>
  <p className={styles.publishingFootnote}>{data.published?'공개 발행 선택됨 · 저장하면 공개됩니다.':'임시저장 선택됨 · 저장해도 검색에 공개되지 않습니다.'} 출처·요약은 품질 점검 권장사항이며 저장 필수 조건은 아닙니다.</p>
 </aside>;
}
