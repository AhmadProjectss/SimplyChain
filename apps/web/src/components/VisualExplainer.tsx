"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { SCENE_SECONDS, type Explainer } from "@/lib/explainers";
import { loadDrawing, type DrawFrame } from "@/lib/explainers/draw";
import { HEIGHT, WIDTH } from "@/lib/explainers/world";

// loop: plays all scenes, forever. once: plays the chosen scene, then holds its last frame.
type Playback = { mode: "loop" | "once" | "paused"; run: number };

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const watchReducedMotion = (onChange: () => void) => {
  const query = matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

const lastFrame = (scene: number) => (scene + 1) * SCENE_SECONDS - 0.02;
const sceneAt = (time: number) => Math.floor(time / SCENE_SECONDS);

/** Looping scenes that show what a project does. Visitors can go back, forward or pause. */
export function VisualExplainer({ explainer, name }: { explainer: Explainer; name: string }) {
  const { id, scenes, note } = explainer;
  const total = scenes.length * SCENE_SECONDS;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const time = useRef(0);
  const [scene, setScene] = useState(0);
  const [chosen, setChosen] = useState<Playback | null>(null); // null until the visitor uses a button
  const [draw, setDraw] = useState<DrawFrame | null>(null);
  const reducedMotion = useSyncExternalStore(
    watchReducedMotion,
    () => matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
  const mode = chosen?.mode ?? (reducedMotion ? "paused" : "loop");
  const run = chosen?.run ?? 0;

  useEffect(() => {
    let active = true;
    loadDrawing(id)?.then(
      (frame) => active && setDraw(() => frame),
      () => {}, // the captions still tell the story
    );
    return () => {
      active = false;
    };
  }, [id]);

  const paint = useCallback(() => {
    const canvas = canvasRef.current;
    const c = canvas?.getContext("2d");
    if (!canvas || !c || !draw || !canvas.clientWidth) return;
    const width = Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio || 1));
    const height = Math.round((width * HEIGHT) / WIDTH);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const scale = width / WIDTH;
    c.setTransform(scale, 0, 0, scale, 0, 0);
    draw(c, time.current, getComputedStyle(canvas).fontFamily);
  }, [draw]);

  // Paints when the drawing arrives, and again whenever the size changes (also while paused).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = new ResizeObserver(paint);
    resize.observe(canvas);
    return () => resize.disconnect();
  }, [paint]);

  // Plays, but only while on screen.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !draw) return;
    if (mode === "paused") {
      // Reduced motion: open on a still that shows the first scene's point.
      if (!chosen) time.current = SCENE_SECONDS * 0.8;
      paint();
      return;
    }
    const stopAt = mode === "once" ? lastFrame(sceneAt(time.current)) : null;
    let frame = 0;
    let last: number | null = null;

    const tick = (now: number) => {
      time.current += last == null ? 0 : Math.min(0.25, (now - last) / 1000);
      last = now;
      if (stopAt != null && time.current >= stopAt) {
        time.current = stopAt;
        paint();
        setChosen({ mode: "paused", run });
        return;
      }
      time.current %= total;
      // Fade between the last scene and the first.
      const t = time.current;
      canvas.style.opacity = mode === "loop" ? String(Math.min(1, (total - t) * 3, 0.25 + t * 3)) : "1";
      paint();
      setScene(sceneAt(t));
      frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(frame);
        last = null;
        if (entry.isIntersecting) frame = requestAnimationFrame(tick);
      },
      { threshold: 0.3 },
    );
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      canvas.style.opacity = "1";
    };
  }, [draw, mode, run, chosen, paint, total]);

  const goTo = (n: number) => {
    const next = (n + scenes.length) % scenes.length;
    time.current = reducedMotion ? lastFrame(next) : next * SCENE_SECONDS;
    setScene(next);
    setChosen({ mode: reducedMotion ? "paused" : "once", run: run + 1 });
  };
  const playing = mode !== "paused";

  return (
    <section className="visual" aria-labelledby="visual-title">
      <h2 id="visual-title" className="visual-title">
        How {name} works
      </h2>
      <div className="visual-stage">
        <canvas ref={canvasRef} aria-hidden="true" />
      </div>
      <div className="visual-text">
        <h3>{scenes[scene].term}</h3>
        <p>{scenes[scene].caption}</p>
      </div>
      <div className="visual-controls">
        <button type="button" aria-label="Previous scene" onClick={() => goTo(scene - 1)}>
          <Icon path="M15 5l-7 7 7 7" />
        </button>
        {scenes.map(({ term }, i) => (
          <button
            key={term}
            type="button"
            className="visual-dot"
            aria-label={`Scene ${i + 1}: ${term}`}
            aria-current={i === scene ? "step" : undefined}
            onClick={() => goTo(i)}
          >
            <i />
          </button>
        ))}
        <button type="button" aria-label="Next scene" onClick={() => goTo(scene + 1)}>
          <Icon path="M9 5l7 7-7 7" />
        </button>
        <button
          type="button"
          aria-label={playing ? "Pause" : "Play"}
          onClick={() => setChosen({ mode: playing ? "paused" : "loop", run: run + 1 })}
        >
          <Icon path={playing ? "M9 5v14M15 5v14" : "M7 5l12 7-12 7z"} />
        </button>
      </div>
      {note && <p className="visual-note">{note}</p>}
    </section>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={path} />
    </svg>
  );
}
