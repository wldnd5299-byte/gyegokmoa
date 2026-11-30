'use client';

import {useEffect, useState} from 'react';
import styles from './wiki-admin.module.css';

type Summary = {title:number;summary:number;steps:number;faqs:number;hasSlug:boolean};
const empty:Summary={title:0,summary:0,steps:0,faqs:0,hasSlug:false};

/** 편집 보조 기능만 담당합니다. 저장은 기존 서버 액션이 처리합니다. */
export default function EditorAssist(){
 const [info,setInfo]=useState<Summary>(empty);
 const [issues,setIssues]=useState<string[]>([]);
 useEffect(()=>{
  const form=document.getElementById('wiki-article-editor') as HTMLFormElement|null;
  if(!form)return;
  const field=(name:string)=>String((form.elements.namedItem(name) as HTMLInputElement|null)?.value??'').trim();
  const refresh=()=>setInfo({title:field('title').length,summary:field('summary').length,steps:field('steps').split(/\r?\n/).filter(x=>x.trim()).length,faqs:field('faqs').split(/\r?\n/).filter(x=>x.trim()).length,hasSlug:!!field('slug')});
  const validate=(event:Event)=>{
   const errors:string[]=[];
   if(field('title').length<2)errors.push('제목은 2글자 이상 입력하세요.');
   if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(field('slug')))errors.push('주소 슬러그는 영문 소문자·숫자·하이픈만 사용할 수 있습니다.');
   for(const [name,label] of [['steps','해결 단계'],['faqs','FAQ'],['sources','참고 출처']] as const){
    const rows=field(name).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    if(rows.some(x=>!x.includes('|')||!x.split('|')[0].trim()||!x.split('|').slice(1).join('|').trim()))errors.push(`${label}는 각 줄을 '제목 | 내용' 형태로 작성하세요.`);
   }
   if(errors.length){event.preventDefault();setIssues(errors);document.getElementById('wiki-editor-issues')?.scrollIntoView({behavior:'smooth',block:'center'});}else setIssues([]);
  };
  form.addEventListener('input',refresh);
  form.addEventListener('submit',validate);
  refresh();
  return ()=>{form.removeEventListener('input',refresh);form.removeEventListener('submit',validate);};
 },[]);
 return <div className={styles.editorAssist} aria-live="polite">
  <div className={styles.editorStats}><span>제목 <b>{info.title}자</b></span><span>요약 <b>{info.summary}자</b></span><span>해결 단계 <b>{info.steps}개</b></span><span>FAQ <b>{info.faqs}개</b></span><span>주소 {info.hasSlug?'입력됨':'미입력'}</span></div>
  <p>작성 팁: 검색 결과 요약은 핵심 내용을 먼저 쓰고, 단계·FAQ·출처는 한 줄에 <code>제목 | 설명</code> 형식으로 작성하세요. 저장 전 미리보기를 확인할 수 있습니다.</p>
  <div id="wiki-editor-issues" role="alert">{issues.length>0&&<div className={styles.editorIssues}><strong>저장 전 확인이 필요합니다.</strong><ul>{issues.map(x=><li key={x}>{x}</li>)}</ul></div>}</div>
 </div>;
}
