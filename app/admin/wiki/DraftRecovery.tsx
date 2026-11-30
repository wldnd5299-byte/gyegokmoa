'use client';
import {useEffect,useState} from 'react';
import styles from './wiki-admin.module.css';

type SavedDraft={savedAt:number;values:Record<string,string|boolean>};
const fields=['title','slug','category','summary','keywords','lead','supplies','steps','body','caution','faqs','related','sources','image_url','is_published'];
export default function DraftRecovery({articleId,serverUpdatedAt}:{articleId?:string;serverUpdatedAt?:string}){
 const [available,setAvailable]=useState<SavedDraft|null>(null);
 const [status,setStatus]=useState('브라우저 임시보관 준비 중');
 useEffect(()=>{
  const form=document.getElementById('wiki-article-editor') as HTMLFormElement|null;
  if(!form)return;
  const key=`wiki-editor-draft-v1:${articleId||'new'}`;
  const read=()=>{try{const raw=localStorage.getItem(key);return raw?JSON.parse(raw) as SavedDraft:null}catch{return null}};
  const old=read();const serverTime=serverUpdatedAt?new Date(serverUpdatedAt).getTime():0;
  if(old?.values&&old.savedAt>serverTime+1000)setAvailable(old);
  else if(old?.values&&serverTime>0){try{localStorage.removeItem(key)}catch{}}
  let timeout:ReturnType<typeof setTimeout>|undefined;
  const save=()=>{
   const values:Record<string,string|boolean>={};
   for(const name of fields){const element=form.elements.namedItem(name) as HTMLInputElement|HTMLTextAreaElement|null;if(element)values[name]=element instanceof HTMLInputElement&&element.type==='checkbox'?element.checked:element.value;}
   try{localStorage.setItem(key,JSON.stringify({savedAt:Date.now(),values}));setStatus('이 브라우저에 임시보관됨')}catch{setStatus('브라우저 저장 공간을 사용할 수 없습니다')}
  };
  const onChange=()=>{setStatus('임시보관 중…');if(timeout)clearTimeout(timeout);timeout=setTimeout(save,800)};
  form.addEventListener('input',onChange);form.addEventListener('change',onChange);
  return()=>{form.removeEventListener('input',onChange);form.removeEventListener('change',onChange);if(timeout)clearTimeout(timeout)};
 },[articleId,serverUpdatedAt]);
 const key=`wiki-editor-draft-v1:${articleId||'new'}`;
 const restore=()=>{
  const form=document.getElementById('wiki-article-editor') as HTMLFormElement|null;if(!form||!available)return;
  if(!window.confirm('브라우저에 보관된 내용으로 현재 입력칸을 덮어쓸까요?'))return;
  for(const [name,value] of Object.entries(available.values)){
   const element=form.elements.namedItem(name) as HTMLInputElement|HTMLTextAreaElement|null;
   if(!element)continue;
   if(element instanceof HTMLInputElement&&element.type==='checkbox')element.checked=value===true;
   else element.value=String(value);
   element.dispatchEvent(new Event('input',{bubbles:true}));
  }
  setAvailable(null);setStatus('보관된 내용을 복구했습니다. 확인 후 저장하세요.');
 };
 const discard=()=>{if(!window.confirm('이 브라우저에 보관된 임시 내용을 지울까요?'))return;try{localStorage.removeItem(key)}catch{}setAvailable(null);setStatus('임시보관 기록을 지웠습니다')};
 return <div className={styles.draftRecovery} role="status"><span>{status} · 서버에 저장된 글과는 별개입니다.</span>{available&&<span className={styles.draftRestore}><span>{new Date(available.savedAt).toLocaleString('ko-KR')} 보관본</span><button type="button" onClick={restore}>복구</button><button type="button" onClick={discard}>보관본 삭제</button></span>}</div>;
}
