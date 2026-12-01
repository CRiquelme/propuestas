"use client";

import { useLayoutEffect, useRef } from "react";

export function useTrialBanner() {
  const bannerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = bannerRef.current;
    if (!el) return;

    const syncHeight = () => {
      document.documentElement.style.setProperty(
        "--trial-banner-height",
        `${String(el.getBoundingClientRect().height)}px`,
      );
    };

    syncHeight();
    const observer = new ResizeObserver(syncHeight);
    observer.observe(el);
    return () => {
      observer.disconnect();
      document.documentElement.style.setProperty("--trial-banner-height", "0px");
    };
  }, []);

  return { bannerRef };
}
