'use client';

import Link from 'next/link';
import {useEffect} from 'react';
import styles from './page.module.css';

export default function WikiChrome() {
  useEffect(() => {
    document.body.classList.add('wiki-detail-active');
    return () => document.body.classList.remove('wiki-detail-active');
  }, []);
  return <>
    <header className={styles.wikiHeader}>
      <div className={styles.wikiHeaderInner}>
        <Link href="/wiki-preview" className={styles.wikiBrand} aria-label="위키생활사전 홈">
          <span className={styles.brandMark}>W</span><span><strong>위키생활사전</strong><small>생활 속 궁금증을 쉽게 풀다</small></span>
        </Link>
        <nav aria-label="위키생활사전 메뉴" className={styles.wikiNav}>
          <Link href="/wiki-preview">생활정보 검색</Link>
          <Link href="/wiki">전체 글 보기</Link>
        </nav>
      </div>
    </header>

  </>;
}

export function WikiFooter(){ return <>
    <footer className={styles.wikiSiteFooter}>
      <div className={styles.wikiSiteFooterInner}>
        <div><Link href="/wiki-preview" className={styles.wikiFooterBrand}>위키생활사전</Link><p>생활 속 궁금증을 이해하기 쉽게 정리합니다.</p></div>
        <nav aria-label="위키생활사전 하단 메뉴"><Link href="/wiki-preview">생활정보 검색</Link><Link href="/wiki">글 둘러보기</Link></nav>
      </div>
    </footer>
</>; }
