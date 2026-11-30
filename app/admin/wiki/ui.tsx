'use client';
import {useState} from 'react';
import {deleteWikiArticle,restoreWikiArticle,permanentlyDeleteWikiArticle,duplicateWikiArticle} from './actions';
import styles from './wiki-admin.module.css';
function ConfirmAction({id,title,action,confirmText,buttonText}:{id:string;title:string;action:(form:FormData)=>Promise<void>;confirmText:string;buttonText:string}){
 const [pending,setPending]=useState(false);
 return <form action={action} onSubmit={e=>{if(!window.confirm(confirmText.replace('{title}',title))){e.preventDefault();return;}setPending(true);}}><input type="hidden" name="id" value={id}/><button className={styles.delete} type="submit" disabled={pending}>{pending?'처리 중':buttonText}</button></form>;
}
export function DeleteArticleButton({id,title}:{id:string;title:string}){
 return <ConfirmAction id={id} title={title} action={deleteWikiArticle} buttonText="휴지통" confirmText="「{title}」 글을 휴지통으로 이동할까요?\n공개 글은 즉시 비공개로 전환되며 복원할 수 있습니다."/>;
}
export function TrashActions({id,title}:{id:string;title:string}){
 return <><ConfirmAction id={id} title={title} action={restoreWikiArticle} buttonText="복원" confirmText="「{title}」 글을 복원할까요?\n복원된 글은 임시저장 상태로 돌아갑니다."/><ConfirmAction id={id} title={title} action={permanentlyDeleteWikiArticle} buttonText="영구 삭제" confirmText="「{title}」 글을 영구 삭제할까요?\n이 작업은 취소할 수 없고 복구할 수 없습니다."/></>;
}

export function DuplicateArticleButton({id,title}:{id:string;title:string}){
 const [pending,setPending]=useState(false);
 return <form action={duplicateWikiArticle} onSubmit={e=>{if(!window.confirm(`「${title}」 글을 임시저장 상태로 복제할까요?`)){e.preventDefault();return;}setPending(true);}}><input type="hidden" name="id" value={id}/><button type="submit" className={styles.copyButton} disabled={pending}>{pending?'복제 중':'복제'}</button></form>;
}
