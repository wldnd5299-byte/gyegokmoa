export type WikiArticle = {
  id: string; slug: string; title: string; category: string; summary: string;
  keywords: string; lead: string; supplies: string[]; steps: {title:string;description:string}[];
  caution: string; body: string; faqs: {question:string;answer:string}[];
  related: string[]; sources: {label:string;url:string}[];
  image_url: string | null; is_published: boolean; created_at?: string; updated_at?: string;
};
export const wikiSlug = (value:string) => value.trim().toLowerCase();
export const wikiMatches = (article:Pick<WikiArticle,'title'|'summary'|'keywords'|'body'>, query:string) => {
 const clean = (v:string) => v.toLocaleLowerCase('ko-KR').replace(/\s+/g,'');
 const terms = query.trim().split(/\s+/).filter(Boolean);
 const haystack = clean([article.title,article.summary,article.keywords,article.body].join(' '));
 return terms.every(t=>haystack.includes(clean(t)));
};
