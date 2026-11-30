'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, useTransition } from 'react';
import type { WikiArticle } from '@/lib/wiki-articles';
import { moveWikiArticlesToTrash, setWikiArticlesPublished } from './actions';
import { DeleteArticleButton, DuplicateArticleButton, TrashActions } from './ui';
import styles from './wiki-admin.module.css';

type ArticleRow = Pick<WikiArticle, 'id' | 'title' | 'slug' | 'category' | 'is_published' | 'updated_at'>;
type Feedback = { text: string; error?: boolean };

export default function ArticleList({ rows, trash }: { rows: ArticleRow[]; trash: boolean }) {
  const [selected, setSelected] = useState<Set<ArticleRow['id']>>(() => new Set());
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [pendingMessage, setPendingMessage] = useState('');
  const [pending, startTransition] = useTransition();
  const selectAll = useRef<HTMLInputElement>(null);
  const selectedRows = rows.filter(article => selected.has(article.id));
  const allSelected = rows.length > 0 && selectedRows.length === rows.length;
  const partiallySelected = selectedRows.length > 0 && !allSelected;
  const publishedCount = selectedRows.filter(article => article.is_published).length;
  const draftCount = selectedRows.length - publishedCount;

  useEffect(() => {
    if (selectAll.current) selectAll.current.indeterminate = partiallySelected;
  }, [partiallySelected]);

  function toggleArticle(id: ArticleRow['id'], checked: boolean) {
    setSelected(previous => {
      const next = new Set(previous);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function changeVisibility(published: boolean) {
    const targets = selectedRows
      .filter(article => Boolean(article.is_published) !== published)
      .map(article => String(article.id));
    if (pending || targets.length === 0) return;

    setFeedback(null);
    setPendingMessage('공개 상태 변경 중…');
    startTransition(async () => {
      try {
        const result = await setWikiArticlesPublished(targets, published);
        if (result.error) {
          setFeedback({ text: result.error, error: true });
          return;
        }

        setSelected(new Set());
        const changed = result.changed ?? 0;
        const message = published ? '공개했습니다.' : '비공개로 전환했습니다.';
        setFeedback({
          text: changed === 0
            ? '상태가 변경된 글이 없습니다. 목록을 다시 확인해 주세요.'
            : `글 ${changed}편을 ${message}${changed < targets.length ? ' 일부 글은 이미 상태가 바뀌었거나 목록에서 제외됐습니다.' : ''}`,
        });
      } catch {
        setFeedback({ text: '처리 결과를 확인하지 못했습니다. 목록을 새로고침해 주세요.', error: true });
      }
    });
  }

  function moveSelectionToTrash() {
    const targets = selectedRows.map(article => String(article.id));
    if (pending || targets.length === 0) return;
    const prompt = `선택한 글 ${targets.length}편을 휴지통으로 옮길까요?`;
    const detail = publishedCount > 0 ? '\n공개 글은 비공개로 전환되며, 휴지통에서 복원할 수 있습니다.' : '';
    if (!window.confirm(prompt + detail)) return;

    setFeedback(null);
    setPendingMessage('휴지통으로 이동 중…');
    startTransition(async () => {
      try {
        const result = await moveWikiArticlesToTrash(targets);
        const changed = result.changed ?? 0;
        const success = changed > 0 ? `글 ${changed}편을 휴지통으로 옮겼습니다.` : '';
        if (result.error) {
          setFeedback({ text: [success, result.error].filter(Boolean).join(' '), error: true });
          return;
        }

        setSelected(new Set());
        setFeedback({
          text: success
            ? success + (changed < targets.length ? ' 일부 글은 이미 목록에서 제외됐습니다.' : '')
            : '옮길 글이 없습니다. 목록을 다시 확인해 주세요.',
        });
      } catch {
        setFeedback({ text: '처리 결과를 확인하지 못했습니다. 목록을 새로고침해 주세요.', error: true });
      }
    });
  }

  return <>
    {feedback && <p role={feedback.error ? 'alert' : 'status'} className={feedback.error ? styles.error : styles.notice}>
      {feedback.text}
    </p>}
    {rows.length === 0 ? (
      <div className={styles.empty}>해당하는 글이 없습니다. <Link href="/admin/wiki/new">새 글 작성하기</Link></div>
    ) : <>
      {!trash && <div className={styles.bulkActions} aria-busy={pending}>
        <span role="status">{pending ? pendingMessage : `${selectedRows.length}편 선택`}</span>
        <button type="button" className={styles.primary} disabled={pending || draftCount === 0} onClick={() => changeVisibility(true)}>
          선택 공개{draftCount > 0 && ` (${draftCount})`}
        </button>
        <button type="button" className={styles.bulkSecondary} disabled={pending || publishedCount === 0} onClick={() => changeVisibility(false)}>
          선택 비공개{publishedCount > 0 && ` (${publishedCount})`}
        </button>
        <button type="button" className={styles.bulkTrash} disabled={pending || selectedRows.length === 0} onClick={moveSelectionToTrash}>
          선택 글 휴지통으로 이동{selectedRows.length > 0 && ` (${selectedRows.length})`}
        </button>
      </div>}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">
                <div className={styles.articleCell}>
                  {!trash && <input ref={selectAll} type="checkbox" aria-label="현재 페이지 글 전체 선택"
                    checked={allSelected} disabled={pending} onChange={event => {
                      setSelected(event.target.checked ? new Set(rows.map(article => article.id)) : new Set());
                    }} />}
                  글 제목
                </div>
              </th>
              <th scope="col">분류</th>
              <th scope="col">상태</th>
              <th scope="col">수정일</th>
              <th scope="col">관리</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(article => <tr key={article.id}>
              <td>
                <div className={styles.articleCell}>
                  {!trash && <input type="checkbox" aria-label={`${article.title} 선택`}
                    checked={selected.has(article.id)} disabled={pending}
                    onChange={event => toggleArticle(article.id, event.target.checked)} />}
                  <div>
                    {trash ? <strong className={styles.articleTitle}>{article.title}</strong>
                      : <Link className={styles.articleTitle} href={`/admin/wiki/edit/${article.id}`}>{article.title}</Link>}
                    <small>{article.slug}</small>
                  </div>
                </div>
              </td>
              <td>{article.category}</td>
              <td><span className={article.is_published ? styles.published : styles.draft}>
                {trash ? '휴지통' : article.is_published ? '발행 중' : '임시저장'}
              </span></td>
              <td>{article.updated_at ? new Date(article.updated_at).toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul' }) : '-'}</td>
              <td><div className={styles.actions}>
                {trash ? <TrashActions id={article.id} title={article.title} /> : <>
                  <Link href={`/admin/wiki/edit/${article.id}`}>수정</Link>
                  {article.is_published && <Link href={`/wiki/${encodeURIComponent(article.slug)}`}
                    target="_blank" rel="noopener noreferrer">보기</Link>}
                  <DuplicateArticleButton id={article.id} title={article.title} />
                  <DeleteArticleButton id={article.id} title={article.title} />
                </>}
              </div></td>
            </tr>)}
          </tbody>
        </table>
      </div>
    </>}
  </>;
}
