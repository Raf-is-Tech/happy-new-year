import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadSource } from "./helpers/load-source.mjs";
import { testIssuer } from "./helpers/greeting-signing.mjs";

const { URL } = globalThis;
const { createGreetingShare } = loadSource("src/features/greetings/sharing.ts");
const { GreetingShare } = loadSource("src/features/creation/components/greeting-share.tsx");
const { CreatedGreetingResult } = loadSource("src/features/creation/components/creation-form.tsx");
const name = "Froid & Électricité — L’Atelier 🔧";
const greeting = testIssuer().issue(name, null, { name: "Rémi", role: "Chef d’atelier" });

test("Partage : message personnalisé et URL signée conservée exactement, sans raccourcissement", () => {
  const share = createGreetingShare(name, greeting.url);
  assert.equal(share.url, greeting.url);
  assert.equal(share.title, "Les vœux 2027 de " + name);
  assert.equal(share.message, share.text + "\n" + greeting.url);
  assert.ok(share.text.includes(name));
  assert.equal(share.local, false);
});

test("WhatsApp : texte et URL encodés ensemble, sans destinataire imposé ni paramètres injectés", () => {
  for (const value of [name, "Atelier & text=autre # ? + 100 %", "ورشة ❄️"] ) {
    const share = createGreetingShare(value, greeting.url), link = new URL(share.whatsappUrl);
    assert.equal(link.origin, "https://wa.me"); assert.equal(link.pathname, "/");
    assert.deepEqual([...link.searchParams.keys()], ["text"]);
    assert.equal(link.searchParams.get("text"), share.message);
    assert.equal(link.hash, "");
    assert.equal(share.message.split("\n").at(-1), greeting.url);
  }
});

test("Résultat serveur confirmé : actions natives, lien manuel intact et absence de faux envoi", () => {
  const html = renderToStaticMarkup(createElement(CreatedGreetingResult, {
    result: { data: { name, logo: null }, greeting },
  }));
  assert.match(html, /Vos vœux sont prêts à partager/);
  assert.match(html, /Partager sur WhatsApp/); assert.match(html, /Copier le lien/); assert.match(html, /Voir mes vœux/);
  assert.match(html, /<details/); assert.match(html, /<summary>Afficher le lien complet/);
  assert.match(html, /readOnly=""/); assert.ok(html.includes(greeting.url));
  assert.match(html, /rel="noopener noreferrer"/); assert.match(html, /referrerPolicy="no-referrer"/);
  assert.match(html, /role="status" aria-live="polite" aria-atomic="true"/);
  assert.match(html, /confirmez l’envoi/); assert.doesNotMatch(html, /Message envoyé|Lien copié/);
  // La disponibilité du partage natif se détecte après hydratation, sans accès à navigator en SSR.
  assert.doesNotMatch(html, /Autres applications/);
});

test("Développement : les liens loopback restent copiables et ne sont pas proposés aux destinataires", () => {
  for (const host of ["localhost", "127.0.0.1", "[::1]"]) {
    const url = greeting.url.replace("https://example.test", "http://" + host + ":3000");
    assert.equal(createGreetingShare(name, url).local, true);
    const html = renderToStaticMarkup(createElement(GreetingShare, { name, url }));
    assert.match(html, /Ce lien est local/); assert.match(html, /Copier le lien/);
    assert.doesNotMatch(html, /href="https:\/\/wa\.me/); assert.ok(html.includes(url));
  }
});

test("Présentation : noms longs intégraux et caractères HTML échappés", () => {
  for (const value of ["É".repeat(100), "Atelier & Froid", "<script>exemple</script>"]) {
    const html = renderToStaticMarkup(createElement(GreetingShare, { name: value, url: greeting.url }));
    assert.equal(html.includes("<script>exemple</script>"), false);
    if (value.length === 100) assert.ok(html.includes(value));
  }
});
