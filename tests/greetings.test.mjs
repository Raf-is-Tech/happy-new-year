import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadSource } from "./helpers/load-source.mjs";
import { greetingFixtures } from "./fixtures/greetings.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const escape = (text) => text.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;" })[character]);
const { GreetingExperience } = loadSource("src/features/greetings/components/greeting-experience.tsx");
const { greetingContent } = loadSource("src/features/greetings/content.ts");

for (const fixture of greetingFixtures) {
  test("Composition personnalisée : " + fixture.id, () => {
    const markup = renderToStaticMarkup(createElement(GreetingExperience, fixture));
    assert.ok(markup.split(escape(fixture.name)).length - 1 >= 3, "Nom complet sur le rideau, dans l’identité et dans la signature");
    for (const paragraph of greetingContent.paragraphs) assert.ok(markup.includes(escape(paragraph)));
    if (fixture.logo) {
      assert.match(markup, /<img\b/);
      assert.ok(markup.includes('width="' + fixture.logo.width + '"'));
      assert.ok(markup.includes('height="' + fixture.logo.height + '"'));
      assert.match(markup, /src="data:image\/svg\+xml;base64,/);
    } else assert.doesNotMatch(markup, /<img\b/);
    if (fixture.representative) {
      assert.ok(markup.includes("Représenté par"));
      assert.ok(markup.includes(escape(fixture.representative)));
    } else assert.doesNotMatch(markup, /ADEOCHUN|Représenté par/);
  });
}

test("Accueil public indépendant des identités de test", () => {
  const { default: Home } = loadSource("src/app/page.tsx");
  const markup = renderToStaticMarkup(createElement(Home));
  assert.match(markup, /Happy New Year/);
  assert.match(markup, /Vos vœux professionnels/);
  assert.match(markup, /href="\/creer"/);
  assert.match(markup, /Créer mes vœux/);
  assert.match(markup, /La création du lien à partager n’est pas encore disponible/);
  assert.match(markup, /data-celebration-stage/);
  assert.doesNotMatch(markup, /ETS SEFREG|ADEOCHUN|Aperçu de référence|Validation interne|Fondations P02|Scénarios de test|fixtures/);
});

test("Mini-footer RAFSTECH exact et lien sécurisé", () => {
  const { SiteCredit } = loadSource("src/components/layout/site-credit.tsx");
  const markup = renderToStaticMarkup(createElement(SiteCredit));
  assert.match(markup, /© 2027 <a/);
  assert.match(markup, />RAFSTECH<\/a>/);
  assert.match(markup, /href="https:\/\/rafstech-portfolio\.vercel\.app\/"/);
  assert.match(markup, /target="_blank"/);
  assert.match(markup, /rel="noopener noreferrer"/);
});

test("Suppression des anciennes routes et des logos publics de test", () => {
  for (const file of ["src/app/apercu/page.tsx", "src/app/apercu/page.module.css", "src/app/apercu/fixtures.ts"]) assert.equal(existsSync(resolve(root, file)), false);
  for (const name of ["clair", "sombre", "large", "haut"]) assert.equal(existsSync(resolve(root, "public/fixtures/logos/logo-" + name + ".svg")), false);
});

test("Chronologie conservée aux frontières des six phases", () => {
  const { celebrationAt } = loadSource("src/features/greetings/celebration-sequence.ts");
  const checks = [[0,"INTRO",null],[2999,"INTRO",null],[3000,"COUNTDOWN",3],[3999,"COUNTDOWN",3],[4000,"COUNTDOWN",2],[4999,"COUNTDOWN",2],[5000,"COUNTDOWN",1],[5999,"COUNTDOWN",1],[6000,"REVEAL",null],[8399,"REVEAL",null],[8400,"CELEBRATION",null],[13199,"CELEBRATION",null],[13200,"GREETING",null],[16799,"GREETING",null],[16800,"AMBIENT",null]];
  for (const [time, phase, count] of checks) assert.deepEqual(celebrationAt(time), { phase, count });
});
