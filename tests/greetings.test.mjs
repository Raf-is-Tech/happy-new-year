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
  assert.match(markup, /Un nom, un logo facultatif, un lien personnel à conserver/);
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

test("Chronologie : ouverture automatique à trois secondes, message disponible à six secondes", () => {
  const { celebrationAt } = loadSource("src/features/greetings/celebration-sequence.ts");
  const checks = [[-1,"INTRO",null],[0,"COUNTDOWN",3],[999,"COUNTDOWN",3],[1000,"COUNTDOWN",2],[1999,"COUNTDOWN",2],[2000,"COUNTDOWN",1],[2999,"COUNTDOWN",1],[3000,"REVEAL",null],[4799,"REVEAL",null],[4800,"CELEBRATION",null],[5999,"CELEBRATION",null],[6000,"GREETING",null],[10999,"GREETING",null],[11000,"AMBIENT",null]];
  for (const [time, phase, count] of checks) assert.deepEqual(celebrationAt(time), { phase, count });
});
