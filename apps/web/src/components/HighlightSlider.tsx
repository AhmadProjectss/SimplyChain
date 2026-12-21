"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Horizontal slider for the "This week" cards, with previous/next buttons when there is more to see. */
export function HighlightSlider({ children }: { children: ReactNode }) {
  const listRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const update = () => {
      setCanPrev(el.scrollLeft > 4);
      setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const resize = new ResizeObserver(update);
    resize.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      resize.disconnect();
    };
  }, []);

  // One page at a time: the cards that are fully visible move out, the next ones come in.
  const move = (dir: 1 | -1) => listRef.current?.scrollBy({ left: dir * listRef.current.clientWidth, behavior: "smooth" });

  return (
    <div className="slider">
      <div className="highlight-list" ref={listRef}>
        {children}
      </div>
      {canPrev && (
        <button type="button" className="slider-btn slider-prev" aria-label="Previous updates" onClick={() => move(-1)}>
          <Arrow flip />
        </button>
      )}
      {canNext && (
        <button type="button" className="slider-btn slider-next" aria-label="More updates" onClick={() => move(1)}>
          <Arrow />
        </button>
      )}
    </div>
  );
}

function Arrow({ flip = false }: { flip?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}
