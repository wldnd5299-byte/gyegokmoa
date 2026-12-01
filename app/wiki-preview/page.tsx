"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, BookOpen, ArrowRight, X, Menu, Flame } from "lucide-react";
import styles from "./page.module.css";
import CoupangBanner from "./CoupangBanner";
import type {WikiArticle} from "@/lib/wiki-articles";
import {wikiMatches} from "@/lib/wiki-articles";

const suggestedArticles = [
  { slug: "best-cooking-oil-for-frying", label: "튀김용 식용유" },
  { slug: "iphone-settings-practical-tips", label: "아이폰 설정 꿀팁" },
  { slug: "onion-storage", label: "양파 보관법" },
  { slug: "winter-tire-pressure", label: "겨울철 타이어 공기압" },
  { slug: "bathroom-mold-removal", label: "화장실 곰팡이 제거" },
];

export default function WikiPreview() {
  const [published, setPublished] = useState<WikiArticle[]>([]);
  const [loadError, setLoadError] = useState("");
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const response = await fetch("/api/wiki/articles", { cache: "no-store" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (!cancelled) {
          setPublished(Array.isArray(data.articles) ? data.articles : []);
          setLoadError("");
        }
      } catch {
        if (!cancelled) setLoadError("등록된 글을 불러오지 못했습니다. 페이지를 새로고침해 주세요.");
      }
    };
    void load();
    const onFocus = () => { void load(); };
    window.addEventListener("focus", onFocus);
    return () => { cancelled = true; window.removeEventListener("focus", onFocus); };
  }, []);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q")?.trim() ?? "";
    if (q) { setInput(q); setQuery(q); }
  }, []);
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  // The CMS is the single source of truth. No embedded sample guides are searchable.
  const allGuides = published;
  const matches = useMemo(() => allGuides.filter((g) => wikiMatches(g, query)), [allGuides, query]);
  const recommendations = useMemo(() => {
    const visible = new Map(allGuides.map(article => [article.slug, article.title]));
    const available = new Map<string, string>();
    for (const item of suggestedArticles) {
      if (visible.has(item.slug)) available.set(item.slug, item.label);
    }
    for (const [slug, title] of visible) {
      if (available.size >= 5) break;
      if (!available.has(slug)) available.set(slug, title);
    }
    return Array.from(available);
  }, [allGuides]);
  const search = (value = input) => {
    const term = value.trim();
    setInput(value);
    setQuery(term);
    const url = new URL(window.location.href);
    if (term) url.searchParams.set("q", term);
    else url.searchParams.delete("q");
    url.searchParams.delete("article");
    window.history.replaceState(null, "", url.pathname + url.search);
    setTimeout(() => document.getElementById("wiki-results")?.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
  };
  const reset = () => {
    setInput(""); setQuery("");
    window.history.replaceState(null, "", window.location.pathname);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  useEffect(() => {
    // Old bookmarks used /wiki-preview?article=...; send them to the canonical article.
    const params = new URLSearchParams(window.location.search);
    const legacySlug = params.get("article");
    if (legacySlug && /^[a-zA-Z0-9_-]{1,150}$/.test(legacySlug)) {
      window.location.replace(`/wiki/${encodeURIComponent(legacySlug)}`);
    }
  }, []);

  return <div id="wiki-preview" className={styles.root}>
    <header className={styles.header}><div className={styles.headerInner}>
      <button className={styles.brand} onClick={reset} aria-label="위키생활사전 홈"><BookOpen size={29} strokeWidth={1.7}/><strong>위키생활사전</strong></button>
      <span className={styles.tagline}>일상에 꼭 필요한 생활 정보 가이드</span>
      <nav className={`${styles.nav} ${menuOpen ? styles.navOpen : ""}`} aria-label="주요 메뉴"><button onClick={()=>{setMenuOpen(false);search("스테인리스 연마제");}}>생활 가이드</button><button onClick={()=>{setMenuOpen(false);search("텀블러");}}>추천 글</button></nav>
      <button className={styles.menuButton} onClick={() => setMenuOpen(!menuOpen)} aria-label="메뉴 열기"><Menu size={23}/></button>
    </div></header>
    <main>
      <section className={styles.hero}>
        <div className={styles.heroVisual} aria-hidden="true" />
        <div className={styles.heroInner}>
          {!query && <CoupangBanner placement="home-top" />}
          <div className={styles.eyebrow}><span/> WIKI LIFE <span/></div>
          <h1>궁금한 생활 정보,<br/>지금 바로 <em>검색</em>해보세요.</h1>
          <form className={styles.searchBox} onSubmit={(e)=>{e.preventDefault();search();}} role="search">
            <Search className={styles.searchIcon} size={27} strokeWidth={1.8}/>
            <input value={input} onChange={e=>setInput(e.target.value)} placeholder="무엇이 궁금하신가요?" aria-label="생활 정보 검색" />
            {input && <button type="button" className={styles.clearButton} onClick={()=>{setInput("");setQuery("");}} aria-label="검색어 지우기"><X size={17}/></button>}
            <button className={styles.searchButton} type="submit"><Search size={23}/><span>검색</span></button>
          </form>
          {recommendations.length > 0 && (
            <nav className={styles.trending} aria-label="추천 생활정보">
              <span className={styles.trendingLabel}><Flame size={18} fill="#D66A2B" color="#D66A2B" aria-hidden="true" /> 추천 생활정보</span>
              {recommendations.map(([slug, label]) => (
                <a key={slug} href={`/wiki/${encodeURIComponent(slug)}`}>{label}</a>
              ))}
            </nav>
          )}
        </div>
      </section>
      {!query && <div className={styles.homeAd}><CoupangBanner placement="home-bottom" /></div>}
      {query && <section className={styles.results} id="wiki-results"><div className={styles.resultsInner}>{loadError && <p role="alert" style={{color:"#a32929",padding:"12px 0"}}>{loadError}</p>}
        <div className={styles.sectionTitle}><div><span className={styles.sectionLine}/><h2>{query?`‘${query}’ 검색 결과`:"생활 속 자주 찾는 해결 가이드"}</h2></div><span className={styles.sectionCount}>{matches.length}개 가이드</span></div><div className={styles.guideList}>{matches.length?matches.map((g,i)=><a className={styles.guideItem} key={g.slug} href={`/wiki/${encodeURIComponent(g.slug)}`}><span className={styles.guideNumber}>{String(i+1).padStart(2,"0")}</span><div><span className={styles.guideCategory}>{g.category}</span><h3>{g.title}</h3><p>{g.summary}</p></div><ArrowRight size={20}/></a>):<div className={styles.empty}><Search size={27}/><h3>일치하는 가이드를 찾지 못했어요.</h3><p>발행된 글 중 일치하는 결과가 없습니다. 다른 검색어를 입력해 보세요.</p><button onClick={reset}>처음으로 돌아가기</button></div>}</div>
      </div></section>}
    </main>
    <footer className={styles.footer}><strong>위키생활사전</strong><span>일상에 필요한 정보를 쉽고 명확하게.</span><a href="/wiki">생활정보 글 모아보기</a><small>생활정보는 제품별 안내와 공식 자료를 함께 확인하세요.</small></footer>
  </div>;
}
