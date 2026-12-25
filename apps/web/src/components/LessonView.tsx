"use client";

import { useEffect, useRef, type ReactNode } from "react";

const CHECK_MS = 100;
const SETTLED = 4; // checks in a row at the top before scrolling
const GIVE_UP = 40; // for example after Back, when the browser returns to where the visitor was
const VISITOR_ACTS = ["wheel", "touchstart", "pointerdown", "keydown"];

/** Holds a lesson's title, scene and explanation, and scrolls them into view when the lesson opens. */
export function LessonView({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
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
        window.scrollBy({ top: box.top - 12, behavior: still ? "auto" : "smooth" });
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
    <div ref={ref} className="lesson-view">
      {children}
    </div>
  );
}
