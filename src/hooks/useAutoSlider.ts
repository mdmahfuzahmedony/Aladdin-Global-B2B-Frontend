"use client";
import { useCallback, useEffect, useRef } from "react";

/**
 * Adds auto-sliding behaviour to a scrollable container ref.
 * @param intervalMs - milliseconds between each auto-scroll (default 2800)
 * @param scrollFraction - fraction of container width to scroll each step (default 0.6)
 * @param mobileCardsPerScroll - cards to move per step on mobile (default 3)
 */
export function useAutoSlider(
  ref: React.RefObject<HTMLDivElement | null>,
  intervalMs = 2800,
  scrollFraction = 0.6,
  mobileCardsPerScroll = 3,
) {
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  }, []);

  const start = useCallback(() => {
    stop();
    timerRef.current = setInterval(() => {
      const el = ref.current;
      if (!el) return;
      const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 4;
      if (atEnd) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        const isMobile = window.matchMedia("(max-width: 639px)").matches;
        const firstCard = el.firstElementChild as HTMLElement | null;
        const cardWidth = firstCard?.getBoundingClientRect().width ?? 0;
        const gap = parseFloat(window.getComputedStyle(el).columnGap) || 0;
        const distance = isMobile
          ? (cardWidth + gap) * mobileCardsPerScroll
          : Math.max(el.clientWidth * scrollFraction, 100);

        el.scrollBy({ left: distance, behavior: "smooth" });
      }
    }, intervalMs);
  }, [ref, intervalMs, scrollFraction, mobileCardsPerScroll, stop]);

  useEffect(() => {
    // Short delay so DOM is ready
    const t = setTimeout(start, 600);
    return () => { clearTimeout(t); stop(); };
  }, [start, stop]);

  return { start, stop };
}
