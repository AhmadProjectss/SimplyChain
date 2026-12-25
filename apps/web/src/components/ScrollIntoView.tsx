"use client";

import { useEffect, useRef, type ReactNode } from "react";

const CHECK_MS = 100;
const SETTLED = 4; // checks in a row at the top before scrolling
const GIVE_UP = 40; // for example after Back, when the browser returns to where the visitor was
const VISITOR_ACTS = ["wheel", "touchstart", "pointerdown", "keydown"];

/** Scrolls its content (a title, scene and explanation) into view when the page opens. */
export function ScrollIntoView({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (location.hash) return; // the link asked for another part of the page
    let checks = 0;
    let atTop = 0;
    // Next.js moves a new page to the top a moment after it appears, so wait until that has happened.
    const timer = setInterval(() => {
      atTop = window.scrollY <= 4 ? atTop + 1 : 0;
      if (atTop >= SETTLED) {
        stop();
        const box = ref.current?.getBoundingClientRect();
        if (!box || box.bottom <= innerHeight) return; // everything is visible already
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        // Only as far as needed, so what comes before stays visible when there is room.
        const top = Math.min(box.top, box.bottom - innerHeight + 24) - 12;
        window.scrollBy({ top, behavior: still ? "auto" : "smooth" });
      } else if (++checks >= GIVE_UP) stop();
    }, CHECK_MS);

    // Never fight the visitor for the scrollbar.
    const stop = () => {
      clearInterval(timer);
      VISITOR_ACTS.forEach((name) => removeEventListener(name, stop));
    };
    VISITOR_ACTS.forEach((name) => addEventListener(name, stop, { passive: true }));
    return stop;
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
