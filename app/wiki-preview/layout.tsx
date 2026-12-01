import type { Metadata } from "next";
import type { ReactNode } from "react";
import { wikiSiteUrl } from "../wiki/site-url";

const title = "위키생활사전";
const description =
  "살림, 가전, 디지털, 행정까지. 일상에서 궁금한 생활정보와 해결 방법을 찾아보세요.";
const shareImage = {
  url: wikiSiteUrl("/wiki-preview/share-card.jpg") ?? "/wiki-preview/share-card.jpg",
  width: 1200,
  height: 630,
  alt: "위키생활사전 · 생활 속 궁금증을 쉽게 풀어드립니다",
};

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: title,
    title,
    description,
    url: wikiSiteUrl("/wiki-preview"),
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [shareImage],
  },
};

export default function WikiPreviewLayout({ children }: { children: ReactNode }) {
  return children;
}
