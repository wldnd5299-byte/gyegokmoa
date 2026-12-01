"use client";

import { useEffect, useRef, useState } from "react";
import type { CoupangProduct } from "../wiki/product-ads";
import styles from "./CoupangBanner.module.css";

const wideDesktopWidth = 900;
const desktopWidth = 680;
const mobileWidth = 300;
const regularHeight = 140;
const compactMobileHeight = 100;
const homeTopScale = 0.8;

function DynamicFrame({ compact, homeTop, wide }: { compact: boolean; homeTop: boolean; wide: boolean }) {
  const region = useRef<HTMLDivElement>(null);
  const [availableWidth, setAvailableWidth] = useState(0);

  useEffect(() => {
    const element = region.current;
    if (!element) return;

    const measure = () => setAvailableWidth(element.clientWidth);
    const observer = new ResizeObserver(measure);
    measure();
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const desktop = availableWidth >= desktopWidth;
  const width = wide && availableWidth >= wideDesktopWidth
    ? wideDesktopWidth
    : desktop ? desktopWidth : mobileWidth;
  const height = compact && !desktop ? compactMobileHeight : regularHeight;
  const maxScale = homeTop ? homeTopScale : 1;
  const scale = availableWidth > 0 ? Math.min(maxScale, availableWidth / width) : maxScale;
  const src = `https://ads-partners.coupang.com/widgets.html?id=1061326&template=carousel&trackingCode=AF7809458&subId=&width=${width}&height=${height}&tsource=`;

  return (
    <div ref={region}>
      <div className={styles.frame} style={{ width: width * scale, height: height * scale }}>
        {availableWidth > 0 && (
          <iframe
            title="쿠팡 생활용품 추천"
            src={src}
            width={width}
            height={height}
            style={scale < 1 ? { transform: `scale(${scale})` } : undefined}
            referrerPolicy="strict-origin-when-cross-origin"
            loading="lazy"
          />
        )}
      </div>
    </div>
  );
}

type Props = {
  placement: "home-top" | "home-bottom" | "article-top" | "article-bottom";
  product?: CoupangProduct;
};

export default function CoupangBanner({ placement, product }: Props) {
  const homeTop = placement === "home-top";
  const compact = homeTop || placement === "article-top";

  const wide = placement === "home-bottom";

  return (
    <aside
      className={`${styles.banner} ${homeTop ? styles.mobileOnly : ""} ${compact ? styles.compact : ""} ${wide ? styles.wide : ""}`}
      aria-label="쿠팡 파트너스 광고"
    >
      <p>이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p>
      {product ? (
        <a className={styles.product} href={product.url} target="_blank" rel="sponsored noopener noreferrer">
          <strong>{product.name}</strong>
          <span>쿠팡에서 보기 <span aria-hidden="true">↗</span></span>
        </a>
      ) : <DynamicFrame compact={compact} homeTop={homeTop} wide={wide} />}
    </aside>
  );
}
