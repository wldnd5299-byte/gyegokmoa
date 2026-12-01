"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./CoupangBanner.module.css";

const desktopWidth = 680;
const mobileWidth = 300;
const bannerHeight = 140;

export default function CoupangBanner() {
  const region = useRef<HTMLElement>(null);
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

  const width = availableWidth >= desktopWidth ? desktopWidth : mobileWidth;
  const scale = availableWidth > 0 ? Math.min(1, availableWidth / width) : 1;
  const src = `https://ads-partners.coupang.com/widgets.html?id=1061326&template=carousel&trackingCode=AF7809458&subId=&width=${width}&height=${bannerHeight}&tsource=`;

  return (
    <aside className={styles.banner} aria-label="쿠팡 파트너스 광고" ref={region}>
      <p>이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p>
      <div className={styles.frame} style={{ width: width * scale, height: bannerHeight * scale }}>
        {availableWidth > 0 && (
          <iframe
            title="쿠팡 생활용품 추천"
            src={src}
            width={width}
            height={bannerHeight}
            style={scale < 1 ? { transform: `scale(${scale})` } : undefined}
            referrerPolicy="strict-origin-when-cross-origin"
            loading="lazy"
          />
        )}
      </div>
    </aside>
  );
}
