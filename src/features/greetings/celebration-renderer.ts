import { celebrationTiming, type CelebrationPhase } from "./celebration-sequence";

type Point = { x: number; y: number };
type Rocket = Point & { startX: number; startY: number; age: number; life: number; tone: number; scale: number; willow: boolean; pattern: number; trail: number[] };
type Spark = Point & { vx: number; vy: number; age: number; life: number; tone: number; size: number; curl: number; trail: number[] };
type Ring = Point & { age: number; radius: number; tone: number };
type Confetti = Point & { vx: number; vy: number; age: number; life: number; angle: number; spin: number; size: number; tone: number; ribbon: boolean };

/** Moteur décoratif impératif, sans React, sans timer et sans ressources distantes. */
export function createCelebrationRenderer(canvas: HTMLCanvasElement, scene: HTMLElement) {
  let context: CanvasRenderingContext2D | null;
  try { context = canvas.getContext("2d", { alpha: true }); } catch { return null; }
  if (!context) return null;
  const brush = context;
  const theme = getComputedStyle(scene);
  const colors = ["--color-firework-gold", "--color-firework-ivory", "--color-firework-copper", "--color-champagne-light", "--color-firework-ice"]
    .map((token) => theme.getPropertyValue(token).trim());
  const glows = colors.map((color) => {
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 32;
    const pen = sprite.getContext("2d");
    if (pen) {
      const gradient = pen.createRadialGradient(16, 16, 0, 16, 16, 16);
      gradient.addColorStop(0, color); gradient.addColorStop(0.12, color); gradient.addColorStop(1, "transparent");
      pen.fillStyle = gradient; pen.fillRect(0, 0, 32, 32);
    }
    return sprite;
  });

  const rockets: Rocket[] = [], sparks: Spark[] = [], rings: Ring[] = [], confetti: Confetti[] = [];
  const dust = Array.from({ length: 36 }, () => ({ x: Math.random(), y: Math.random(), phase: Math.random() * Math.PI * 2, speed: 3 + Math.random() * 7 }));
  // Temps relatifs à REVEAL : identiques après ouverture tactile ou automatique.
  const cues = [
    { at: 0.05, x: 0.32, tone: 0, scale: 1 }, { at: 0.05, x: 0.68, tone: 3, scale: 1 },
    { at: 0.65, x: 0.5, tone: 1, scale: 1.25 },
    { at: 1.3, x: 0.18, tone: 2, scale: 0.85 }, { at: 1.3, x: 0.82, tone: 4, scale: 0.85 },
    { at: 2.1, x: 0.38, tone: 0, scale: 1.1 }, { at: 2.1, x: 0.62, tone: 3, scale: 1.1 },
    { at: 3.1, x: 0.5, tone: 4, scale: 1.25 },
    { at: 3.9, x: 0.2, tone: 1, scale: 0.9 }, { at: 3.9, x: 0.8, tone: 0, scale: 0.9 },
    { at: 4.7, x: 0.5, tone: 2, scale: 1.2 },
    { at: 5.5, x: 0.28, tone: 3, scale: 1.1 }, { at: 5.5, x: 0.72, tone: 4, scale: 1.1 },
    { at: 6.3, x: 0.14, tone: 2, scale: 0.8 }, { at: 6.3, x: 0.86, tone: 0, scale: 0.8 },
    { at: 7, x: 0.5, tone: 1, scale: 1.3 },
  ];
  let width = 1, height = 1, compact = true, budget = 240, degraded = false;
  let cueIndex = 0, showerStarted = false, lastTime = 0, nextAmbient = celebrationTiming.ambient / 1_000 + 2.5, ambientIndex = 0, slowFrames = 0;

  function resize() {
    const bounds = scene.getBoundingClientRect();
    // Le décor reste dans le premier écran, même si un nom long agrandit la page.
    const nextWidth = Math.max(1, bounds.width), nextHeight = Math.max(1, Math.min(bounds.height, window.innerHeight || bounds.height));
    const sx = nextWidth / width, sy = nextHeight / height;
    for (const point of [...rockets, ...sparks, ...rings, ...confetti]) { point.x *= sx; point.y *= sy; }
    for (const rocket of rockets) { rocket.startX *= sx; rocket.startY *= sy; }
    for (const particle of [...rockets, ...sparks]) {
      for (let i = 0; i < particle.trail.length; i += 2) { particle.trail[i] *= sx; particle.trail[i + 1] *= sy; }
    }
    width = nextWidth; height = nextHeight;
    canvas.style.blockSize = height + "px";
    compact = width < 640 || navigator.hardwareConcurrency <= 4;
    budget = degraded ? 140 : compact ? 240 : 480;
    const ratio = Math.min(window.devicePixelRatio || 1, compact ? 1.25 : 1.5, Math.sqrt(1_800_000 / (width * height)));
    canvas.width = Math.max(1, Math.floor(width * ratio)); canvas.height = Math.max(1, Math.floor(height * ratio));
    brush.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function launch(x: number, tone: number, scale: number, willow = false, pattern = 0) {
    rockets.push({ x: width * x, y: height * (0.18 + Math.random() * 0.13), startX: width * (0.5 + (x - 0.5) * 0.6), startY: height * 0.97,
      age: 0, life: 0.82 + Math.random() * 0.22, tone, scale, willow, pattern, trail: [] });
  }

  function explode(rocket: Rocket, ambient: boolean) {
    const count = Math.max(0, Math.min(budget - sparks.length, ambient ? 40 : compact ? 80 : 128));
    const radius = Math.min(width * (compact ? 0.38 : 0.23), height * 0.32) * rocket.scale;
    const rotation = Math.random() * Math.PI;
    for (let i = 0; i < count; i++) {
      const angle = rocket.pattern === 3 ? Math.PI + (i / Math.max(1, count - 1)) * Math.PI : (i / count) * Math.PI * 2 + rotation;
      const petal = rocket.pattern === 1 ? 0.65 + 0.55 * Math.abs(Math.cos(angle * 2.5)) : rocket.pattern === 2 ? 1 : i % 3 === 0 ? 0.68 : 1.2;
      const speed = radius * petal * (0.88 + Math.random() * 0.22);
      sparks.push({ x: rocket.x, y: rocket.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        age: 0, life: (rocket.willow ? 2.4 : 1.65) + Math.random() * 0.65, tone: i % 9 === 0 ? 1 : rocket.tone,
        size: 1 + Math.random() * 1.1, curl: (Math.random() - 0.5) * (rocket.willow ? 18 : 6), trail: [rocket.x, rocket.y] });
    }
    rings.push({ x: rocket.x, y: rocket.y, age: 0, radius, tone: rocket.tone });
  }

  function shower() {
    for (let i = 0; i < (compact ? 44 : 76); i++) {
      confetti.push({ x: Math.random() * width, y: -Math.random() * height * 0.25, vx: (Math.random() - 0.5) * 65,
        vy: 55 + Math.random() * 75, age: 0, life: 5.5 + Math.random(), angle: Math.random() * Math.PI, spin: 1.8 + Math.random() * 4,
        size: 3 + Math.random() * 4, tone: i % colors.length, ribbon: i % 4 === 0 });
    }
  }

  function trail(points: number[], tone: number, opacity: number, size: number) {
    if (points.length < 4) return;
    brush.globalAlpha = opacity; brush.strokeStyle = colors[tone]; brush.lineWidth = size;
    brush.beginPath(); brush.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) brush.lineTo(points[i], points[i + 1]);
    brush.stroke();
  }

  function render(elapsed: number, phase: CelebrationPhase) {
    const started = performance.now(), time = elapsed / 1_000;
    const dt = lastTime ? Math.min(Math.max(0, time - lastTime), 0.06) : 1 / 30;
    lastTime = time;
    const ambient = phase === "AMBIENT";
    brush.clearRect(0, 0, width, height); brush.globalCompositeOperation = "lighter";
    for (let i = 0; i < (compact ? 24 : dust.length); i++) {
      const mote = dust[i], size = i % 6 === 0 ? 9 : 4;
      const x = mote.x * width + Math.sin(time * 0.25 + mote.phase) * 12;
      const y = ((mote.y * height - time * mote.speed) % height + height) % height;
      brush.globalAlpha = 0.2 + (Math.sin(time * 0.5 + mote.phase) + 1) * 0.15;
      brush.drawImage(glows[0], x - size / 2, y - size / 2, size, size);
    }
    const showTime = (elapsed - celebrationTiming.reveal) / 1_000;
    if (showTime >= 0 && phase !== "AMBIENT") {
      if (!showerStarted) { shower(); showerStarted = true; }
      while (cueIndex < cues.length && showTime >= cues[cueIndex].at) {
        const cue = cues[cueIndex]; launch(cue.x, cue.tone, cue.scale, cueIndex % 3 === 0, cueIndex % 4); cueIndex++;
      }
    }
    if (ambient && time >= nextAmbient) {
      launch(ambientIndex % 2 ? 0.8 : 0.2, ambientIndex % colors.length, 0.5);
      ambientIndex++; nextAmbient = time + (compact ? 6.5 : 5.2);
    }
    for (let i = rockets.length - 1; i >= 0; i--) {
      const rocket = rockets[i]; rocket.age += dt;
      const progress = Math.min(rocket.age / rocket.life, 1);
      const x = rocket.startX + (rocket.x - rocket.startX) * progress;
      const y = rocket.startY + (rocket.y - rocket.startY) * (1 - Math.pow(1 - progress, 1.45));
      rocket.trail.push(x, y); if (rocket.trail.length > 28) rocket.trail.splice(0, 2);
      trail(rocket.trail, rocket.tone, 0.9, 1.6);
      brush.globalAlpha = 0.95; brush.drawImage(glows[1], x - 9, y - 9, 18, 18);
      if (progress === 1) { explode(rocket, ambient); rockets.splice(i, 1); }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const spark = sparks[i]; spark.age += dt;
      if (spark.age >= spark.life) { sparks.splice(i, 1); continue; }
      const drag = Math.exp(-0.66 * dt);
      spark.vx = spark.vx * drag + Math.sin(spark.age * 3) * spark.curl * dt;
      spark.vy = spark.vy * drag + 35 * dt;
      spark.x += spark.vx * dt; spark.y += spark.vy * dt;
      spark.trail.push(spark.x, spark.y); if (spark.trail.length > 16) spark.trail.splice(0, 2);
      const fade = Math.pow(1 - spark.age / spark.life, 0.8);
      trail(spark.trail, spark.tone, fade, spark.size);
      brush.globalAlpha = fade * 0.85;
      const size = 7 + spark.size * 3;
      brush.drawImage(glows[spark.tone], spark.x - size / 2, spark.y - size / 2, size, size);
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const ring = rings[i]; ring.age += dt;
      if (ring.age > 0.65) { rings.splice(i, 1); continue; }
      brush.globalAlpha = (1 - ring.age / 0.65) * 0.2;
      brush.strokeStyle = colors[ring.tone]; brush.lineWidth = 1;
      brush.beginPath(); brush.arc(ring.x, ring.y, ring.radius * ring.age * 1.4, 0, Math.PI * 2); brush.stroke();
      brush.drawImage(glows[ring.tone], ring.x - 36, ring.y - 36, 72, 72);
    }
    brush.globalCompositeOperation = "source-over";
    for (let i = confetti.length - 1; i >= 0; i--) {
      const piece = confetti[i]; piece.age += dt;
      if (piece.age >= piece.life || piece.y > height + 40) { confetti.splice(i, 1); continue; }
      piece.vy += 26 * dt; piece.x += (piece.vx + Math.sin(piece.age * 2 + i) * 18) * dt; piece.y += piece.vy * dt;
      piece.angle += piece.spin * dt;
      brush.save(); brush.translate(piece.x, piece.y); brush.rotate(piece.angle);
      brush.scale(Math.cos(piece.age * piece.spin) * 0.65 + 0.35, 1);
      brush.globalAlpha = Math.min(0.85, (piece.life - piece.age) * 0.45);
      if (piece.ribbon) {
        brush.strokeStyle = colors[piece.tone]; brush.lineWidth = 2;
        brush.beginPath(); brush.moveTo(-3, -14); brush.quadraticCurveTo(9 * Math.sin(piece.angle), 0, 0, 14); brush.stroke();
      } else { brush.fillStyle = colors[piece.tone]; brush.fillRect(-piece.size / 2, -piece.size, piece.size, piece.size * 2); }
      brush.restore();
    }
    brush.globalAlpha = 1;
    if (performance.now() - started > 9) slowFrames++; else slowFrames = Math.max(0, slowFrames - 1);
    if (slowFrames >= 8) {
      degraded = true; budget = 140; sparks.splice(0, Math.max(0, sparks.length - budget));
      confetti.splice(24); slowFrames = 0;
    }
  }

  function clear() { rockets.length = sparks.length = rings.length = confetti.length = 0; brush.clearRect(0, 0, width, height); }
  function settle(elapsed: number) {
    clear(); cueIndex = cues.length; showerStarted = true; lastTime = elapsed / 1_000; nextAmbient = lastTime + 3;
  }
  return { resize, render, clear, settle, interval: (phase: CelebrationPhase) => 1_000 / (phase === "AMBIENT" || phase === "INTRO" || phase === "COUNTDOWN" ? 18 : degraded ? 24 : 30) };
}
