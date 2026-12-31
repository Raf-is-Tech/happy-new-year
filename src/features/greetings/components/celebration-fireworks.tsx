"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { celebrationAt, celebrationTiming, type CelebrationPhase } from "../celebration-sequence";
import { createCelebrationRenderer } from "../celebration-renderer";
import styles from "./celebration-fireworks.module.css";

type Motion = "preparing" | "running" | "paused" | "suspended" | "static";
type View = { phase: CelebrationPhase; count: number | null; motion: Motion; ready: boolean; skipped: boolean; paused: boolean };

/** Une horloge active pilote rideau, chiffres, spectacle et contenu serveur. */
export function CelebrationFireworks({ identity, year, children, introLabel = "Les vœux de", readyMessage = "Les vœux sont disponibles." }: {
  identity: ReactNode;
  year: ReactNode;
  children: ReactNode;
  introLabel?: string;
  readyMessage?: string;
}) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<{ skip: () => void; toggle: () => void } | null>(null);
  const contentId = useId();
  const [view, setView] = useState<View>({ phase: "INTRO", count: null, motion: "preparing", ready: false, skipped: false, paused: false });

  useEffect(() => {
    const scene = sceneRef.current, canvas = canvasRef.current;
    if (!scene || !canvas) return;
    const renderer = createCelebrationRenderer(canvas, scene);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const forcedColors = window.matchMedia("(forced-colors: active)");
    const initialBounds = scene.getBoundingClientRect();
    let elapsed = 0, lastTick = 0, lastDraw = -Infinity, frameId = 0;
    let inView = initialBounds.bottom > 0 && initialBounds.top < window.innerHeight;
    let prepared = false, disposed = false, paused = false, skipped = false;
    let motion: Motion = "preparing", lastPublished = "";

    function publish() {
      const next = { ...celebrationAt(elapsed), motion, ready: prepared, skipped, paused };
      const key = [next.phase, next.count, motion, prepared, skipped, paused].join(":");
      if (key !== lastPublished) { lastPublished = key; setView(next); }
    }
    function stop() { if (frameId) cancelAnimationFrame(frameId); frameId = 0; lastTick = 0; }
    function finish() { elapsed = celebrationTiming.ambient; skipped = true; renderer?.settle(elapsed); }
    function synchronize() {
      if (disposed) return;
      stop();
      if (!prepared) motion = "preparing";
      else if (!renderer || reduced.matches || forcedColors.matches) { finish(); renderer?.clear(); motion = "static"; }
      else if (paused) motion = "paused";
      else if (document.hidden || !inView) motion = "suspended";
      else { motion = "running"; lastTick = performance.now(); frameId = requestAnimationFrame(frame); }
      publish();
    }
    function frame(now: number) {
      frameId = 0;
      if (disposed || motion !== "running") return;
      if (lastTick) elapsed += Math.max(0, now - lastTick);
      lastTick = now;
      const { phase } = celebrationAt(elapsed);
      publish();
      if (renderer && elapsed - lastDraw >= renderer.interval(phase)) { renderer.render(elapsed, phase); lastDraw = elapsed; }
      frameId = requestAnimationFrame(frame);
    }
    actionsRef.current = {
      skip() {
        finish(); synchronize();
        // Le contrôle disparaît : le focus rejoint les vœux.
        requestAnimationFrame(() => { if (!disposed) contentRef.current?.focus({ preventScroll: false }); });
      },
      toggle() { paused = !paused; synchronize(); },
    };
    const intersection = new IntersectionObserver(([entry]) => {
      if (inView !== entry.isIntersecting) { inView = entry.isIntersecting; synchronize(); }
    }, { threshold: 0.02 });
    const size = new ResizeObserver(() => { renderer?.resize(); lastDraw = -Infinity; });
    document.addEventListener("visibilitychange", synchronize);
    reduced.addEventListener("change", synchronize); forcedColors.addEventListener("change", synchronize);
    intersection.observe(scene); size.observe(scene); renderer?.resize();
    // Le délai de trois secondes commence après préparation des polices locales.
    void document.fonts.ready.then(() => { if (!disposed) { prepared = true; synchronize(); } });
    return () => {
      disposed = true; stop(); renderer?.clear(); actionsRef.current = null;
      intersection.disconnect(); size.disconnect(); document.removeEventListener("visibilitychange", synchronize);
      reduced.removeEventListener("change", synchronize); forcedColors.removeEventListener("change", synchronize);
    };
  }, []);

  const readable = view.phase === "GREETING" || view.phase === "AMBIENT";
  const complete = view.phase === "AMBIENT";
  const opened = view.phase !== "INTRO" && view.phase !== "COUNTDOWN";
  return (
    <div ref={sceneRef} className={styles.scene + " night-gradient"} data-celebration-stage=""
      data-phase={view.phase} data-celebration-state={view.motion} data-prepared={view.ready}
      data-content-visible={readable} data-skipped={view.skipped}
      style={{ "--celebration-play-state": view.motion === "running" ? "running" : "paused",
        "--curtain-duration": (celebrationTiming.celebration - celebrationTiming.reveal) + "ms" } as CSSProperties}>
      <div className={styles.atmosphere} aria-hidden="true">
        <div className={styles.halo} /><div className={styles.beamLeft} /><div className={styles.beamRight} />
        <div className={styles.beamCenter} /><div className={styles.floor} /><div className={styles.streak} />
      </div>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
      <div className={styles.staticSky} aria-hidden="true"><div className="light-field" /><div className={styles.staticLeft + " firework"} /><div className={styles.staticRight + " firework"} /></div>
      <div className={styles.body}>
        <div className={styles.year} data-celebration-year="">{year}</div>
        <div ref={contentRef} id={contentId} className={styles.greeting} data-greeting-content="" tabIndex={-1}
          inert={view.ready && !readable}>{children}</div>
      </div>
      <div className={styles.curtain} data-curtain="" aria-hidden={opened} inert={opened}>
        <div className={styles.panel + " " + styles.left} /><div className={styles.panel + " " + styles.right} />
        <div className={styles.valance} /><div className={styles.curtainLight} /><div className={styles.curtainDust + " light-field"} />
        <div className={styles.front}>
          <p className={styles.introYear}>2027</p>
          <p className={styles.sender}>{introLabel}</p>
          <div className={styles.introIdentity}>{identity}</div>
          <div className={styles.countSlot} aria-hidden="true">
            {view.count ? <span className={styles.count} key={view.count}>{view.count}</span> : <span className={styles.waitingLine} />}
          </div>
        </div>
      </div>
      <div className={styles.flash} aria-hidden="true" />
      <div className={styles.controls}>
        <Button className={styles.control} variant="secondary" hidden={!view.ready || complete}
          aria-controls={contentId} onClick={() => actionsRef.current?.skip()}>Passer l’animation <span aria-hidden="true">↗</span></Button>
        <Button className={styles.control} variant="secondary" hidden={!complete || view.motion === "static"}
          aria-pressed={view.paused} onClick={() => actionsRef.current?.toggle()}>{view.paused ? "Reprendre les effets" : "Mettre en pause"}</Button>
      </div>
      <p className="sr-only" role="status">{readable ? readyMessage : view.phase === "COUNTDOWN" ? "La célébration va commencer. Vous pouvez passer l’animation." : ""}</p>
      <noscript><style>{"[data-celebration-stage] [data-curtain], [data-celebration-stage] canvas {display:none!important} [data-celebration-stage] [data-greeting-content] {display:block!important;visibility:visible!important} [data-celebration-stage] [data-celebration-year] {opacity:1!important;visibility:visible!important}"}</style></noscript>
    </div>
  );
}
