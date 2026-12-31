import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadSource } from "./helpers/load-source.mjs";

const { celebrationAt, celebrationTiming, openCurtainAt } = loadSource("src/features/greetings/celebration-sequence.ts");
const { CelebrationFireworks } = loadSource("src/features/greetings/components/celebration-fireworks.tsx");
const { createCelebrationRenderer } = loadSource("src/features/greetings/celebration-renderer.ts");

test("Rideau : ouverture immédiate avant trois secondes, sans rejouer une phase passée", () => {
  for (const elapsed of [0, 100, 999, 2000, 2999]) {
    assert.equal(openCurtainAt(elapsed), celebrationTiming.reveal);
    assert.deepEqual(celebrationAt(openCurtainAt(elapsed)), { phase: "REVEAL", count: null });
  }
  for (const elapsed of [3000, 4800, 6000, 11000, 20000]) assert.equal(openCurtainAt(elapsed), elapsed);
  for (const elapsed of [Number.NaN, -1]) assert.equal(openCurtainAt(elapsed), celebrationTiming.reveal);
});

test("Rideau : commande native accessible rendue côté serveur, aide et contrôles conservés", () => {
  const html = renderToStaticMarkup(createElement(CelebrationFireworks, { identity: "Atelier", year: "2027", children: "Vœux" }));
  assert.match(html, /<button[^>]+type="button"[^>]+data-open-curtain/);
  assert.match(html, /aria-label="Ouvrir les rideaux maintenant"/);
  assert.match(html, /Touchez pour ouvrir/); assert.match(html, /Ouverture automatique après 3 secondes/);
  assert.match(html, /Passer l’animation/); assert.match(html, /Mettre en pause/);
  assert.match(html, /<noscript>/); assert.match(html, /data-greeting-content/);
});

test("Décor : Canvas absent ou inaccessible renvoie un repli explicite", () => {
  assert.equal(createCelebrationRenderer({ getContext: () => null }, {}), null);
  assert.equal(createCelebrationRenderer({ getContext() { throw Error("Canvas unavailable"); } }, {}), null);
});

test("Décor responsive : dimensions bornées au premier écran et budget de 1,8 million de pixels", t => {
  function replaceGlobal(key, value) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => { if (previous) Object.defineProperty(globalThis, key, previous); else delete globalThis[key]; });
  }
  const brush = new Proxy({ createRadialGradient: () => ({ addColorStop() {} }) }, { get: (target, key) => target[key] ?? (() => {}) });
  const viewport = { innerHeight: 700, devicePixelRatio: 3 };
  replaceGlobal("window", viewport);
  replaceGlobal("document", { createElement: () => ({ getContext: () => brush }) });
  replaceGlobal("getComputedStyle", () => ({ getPropertyValue: () => "#e6c88f" }));
  let width = 390, height = 2800;
  const canvas = { getContext: () => brush, style: {}, width: 0, height: 0 };
  const renderer = createCelebrationRenderer(canvas, { getBoundingClientRect: () => ({ width, height }) });
  assert.ok(renderer); renderer.resize();
  assert.equal(canvas.style.blockSize, "700px"); assert.ok(canvas.width * canvas.height <= 1_800_000);
  width = 1440; height = 3200; viewport.innerHeight = 900; renderer.resize();
  assert.equal(canvas.style.blockSize, "900px"); assert.ok(canvas.width * canvas.height <= 1_800_000);
  width = 568; height = 2000; viewport.innerHeight = 320; renderer.resize();
  assert.equal(canvas.style.blockSize, "320px"); assert.ok(canvas.width * canvas.height <= 1_800_000);
  renderer.clear();
});
