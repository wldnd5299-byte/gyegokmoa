'use client';

import {useState} from 'react';
import styles from './wiki-admin.module.css';

type Preview = {title:string;category:string;summary:string;lead:string;supplies:string[];steps:{title:string;description:string}[];body:string;caution:string;faqs:{question:string;answer:string}[];related:string[];sources:{label:string;url:string}[];image_url:string};
const splitLines=(v:string)=>v.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
const splitPairs=(v:string)=>splitLines(v).map(line=>{const at=line.indexOf('|');return at<0?[line,'']:[line.slice(0,at).trim(),line.slice(at+1).trim()]});
const isPreviewImage = (url: string) =>
  /^\/(?!\/)[a-zA-Z0-9/_\-.]+$/.test(url) ||
  /^https:\/\/kgajteuinzgnalmbofbx\.supabase\.co\/storage\/v1\/object\/public\/wiki-images\//.test(url);

export default function ArticlePreview(){
 const [preview,setPreview]=useState<Preview|null>(null);
 const open=()=>{
  const form=document.getElementById('wiki-article-editor') as HTMLFormElement|null;
  if(!form)return;
  const fd=new FormData(form);const get=(key:string)=>String(fd.get(key)??'');
  setPreview({title:get('title'),category:get('category'),summary:get('summary'),lead:get('lead'),supplies:splitLines(get('supplies')),steps:splitPairs(get('steps')).map(([title,description])=>({title,description})),body:get('body'),caution:get('caution'),faqs:splitPairs(get('faqs')).map(([question,answer])=>({question,answer})),related:splitLines(get('related')),sources:splitPairs(get('sources')).map(([label,url])=>({label,url})),image_url:get('image_url')});
 };
 return <><button type="button" className={styles.previewButton} onClick={open}>저장 전 미리보기</button>{preview&&<div className={styles.previewOverlay} role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setPreview(null)}}><section className={styles.previewDialog} role="dialog" aria-modal="true" aria-label="작성 중인 글 미리보기"><header className={styles.previewTop}><div><strong>글 미리보기</strong><p>현재 입력 내용을 보여줍니다. 저장하거나 공개하지 않습니다.</p></div><button type="button" onClick={()=>setPreview(null)} aria-label="미리보기 닫기">✕ 닫기</button></header><article className={styles.previewArticle}><p className={styles.previewCategory}>{preview.category||'생활·살림'}</p><h1>{preview.title||'제목을 입력해 주세요'}</h1>{preview.summary&&<p className={styles.previewSummary}>{preview.summary}</p>}{preview.lead&&<aside className={styles.previewLead}><strong>핵심 해결 방법</strong><p>{preview.lead}</p></aside>}{isPreviewImage(preview.image_url)&&<img className={styles.previewImage} src={preview.image_url} alt="대표 사진 미리보기"/>}{preview.supplies.length>0&&<section><h2>준비물</h2><ul className={styles.previewSupplies}>{preview.supplies.map((s,i)=><li key={i}>{s}</li>)}</ul></section>}{preview.steps.length>0&&<section><h2>단계별 해결 방법</h2><ol className={styles.previewSteps}>{preview.steps.map((s,i)=><li key={i}><strong>{s.title}</strong>{s.description&&<p>{s.description}</p>}</li>)}</ol></section>}{preview.body&&<section><h2>자세히 알아보기</h2><div className={styles.previewBody}>{preview.body}</div></section>}{preview.caution&&<aside className={styles.previewCaution}><strong>주의사항</strong><p>{preview.caution}</p></aside>}{preview.faqs.length>0&&<section><h2>자주 묻는 질문</h2>{preview.faqs.map((f,i)=><div className={styles.previewFaq} key={i}><strong>{f.question}</strong><p>{f.answer}</p></div>)}</section>}{preview.related.length>0&&<section><h2>관련 검색어</h2><p>{preview.related.join(' · ')}</p></section>}{preview.sources.length>0&&<section><h2>참고 출처</h2><ul>{preview.sources.map((s,i)=><li key={i}>{s.label} {s.url&&<span>({s.url})</span>}</li>)}</ul></section>}</article><footer className={styles.previewBottom}><span>※ 편집 내용을 확인하는 미리보기이며 실제 공개 페이지와 세부 스타일은 다를 수 있습니다.</span><button type="button" className={styles.primary} onClick={()=>setPreview(null)}>편집 계속하기</button></footer></section></div>}</>;
}
