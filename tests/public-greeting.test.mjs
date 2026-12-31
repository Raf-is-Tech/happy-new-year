import test from "node:test";
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { webcrypto } from "node:crypto";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadSource } from "./helpers/load-source.mjs";
import { signingEnvironment, testNow, testIssuer } from "./helpers/greeting-signing.mjs";

const { console, Date, URL } = globalThis;
const { resolvePublicGreeting, publicGreetingMetadata } = loadSource("src/features/greetings/server/public-greeting.ts");
const { verifyGreetingToken } = loadSource("src/features/greetings/server/signed-greeting.ts");
const { campaignDeadline } = loadSource("src/features/greetings/campaign.ts");
const { createLogoKey } = loadSource("src/features/creation/server/storage.ts");
const { GreetingUnavailable } = loadSource("src/features/greetings/components/greeting-unavailable.tsx");
const { default: GreetingPage, generateMetadata, dynamic, runtime } = loadSource("src/app/voeux/[token]/page.tsx");
const { default: InvalidPage } = loadSource("src/app/voeux/[token]/not-found.tsx");
const { default: ErrorPage } = loadSource("src/app/voeux/[token]/error.tsx");
const { default: config } = loadSource("next.config.ts");
const environment = signingEnvironment(), name = "Électricité & Froid d’Éloïse";
const tokenOf = link => new URL(link.url).pathname.slice("/voeux/".length);
const valid = tokenOf(testIssuer().issue(name, null));
const payload = verifyGreetingToken(valid, environment, testNow);
const logoUrl = "https://unit-test.public.blob.vercel-storage.com/" + createLogoKey();
const validWithLogo = tokenOf(testIssuer().issue(name, logoUrl));
const header = { alg: "HS256", typ: "hny+jws", kid: environment.GREETING_SIGNING_KEY_ID };

async function fixture(changes = {}, headerChanges = {}) {
  const message = Buffer.from(JSON.stringify({ ...header, ...headerChanges })).toString("base64url") + "." + Buffer.from(JSON.stringify({ ...payload, ...changes })).toString("base64url");
  const key = await webcrypto.subtle.importKey("raw", Buffer.from(environment.GREETING_SIGNING_SECRET, "base64url"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return message + "." + Buffer.from(await webcrypto.subtle.sign("HMAC", key, Buffer.from(message))).toString("base64url");
}
function runtimeEnvironment(t) {
  const keys = [...Object.keys(environment), "NODE_ENV"], previous = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  Object.assign(process.env, environment, { NODE_ENV: "test" }); t.mock.method(Date, "now", () => testNow);
  t.after(() => { for (const key of keys) { if (previous[key] === undefined) delete process.env[key]; else process.env[key] = previous[key]; } });
}

test("Consultation : DTO sans logo, uniquement identité vérifiée et origine publique", () => {
  const result = resolvePublicGreeting(valid, environment, testNow);
  assert.deepEqual(result, { state: "ready", origin: environment.GREETING_PUBLIC_ORIGIN, greeting: { name } });
  for (const privateValue of [valid, environment.GREETING_SIGNING_SECRET, payload.jti]) assert.equal(JSON.stringify(result).includes(privateValue), false);
});

test("Consultation : logo confirmé conservé sans dimensions arbitraires ni accès réseau serveur", t => {
  let calls = 0; t.mock.method(globalThis, "fetch", async () => { calls++; throw Error("Unexpected network"); });
  const result = resolvePublicGreeting(validWithLogo, environment, testNow);
  assert.equal(result.state, "ready"); assert.deepEqual(result.greeting, { name, logo: { src: logoUrl } }); assert.equal(calls, 0);
});

test("Consultation : token altéré, signature incorrecte, kid inconnu et payload malformé refusés", async () => {
  const segments = valid.split("."), signature = Buffer.from(segments[2], "base64url"); signature[0] ^= 1;
  const wrongSignature = [segments[0], segments[1], signature.toString("base64url")].join(".");
  const tampered = [segments[0], Buffer.from(JSON.stringify({ ...payload, name: "UNVERIFIED_IDENTITY" })).toString("base64url"), segments[2]].join(".");
  for (const token of [undefined, "", "broken", "a.b.c", wrongSignature, tampered, await fixture({}, { kid: "unknown" }), await fixture({ name: {} }), await fixture({ extra: "UNVERIFIED_IDENTITY" }), await fixture({}, { alg: "none" })]) {
    assert.deepEqual(resolvePublicGreeting(token, environment, testNow), { state: "invalid" });
  }
});

test("Consultation : expiration inclusive appliquée sans changer le token ni le fuseau serveur", () => {
  assert.equal(resolvePublicGreeting(valid, environment, campaignDeadline).state, "ready");
  assert.deepEqual(resolvePublicGreeting(valid, environment, campaignDeadline + 1), { state: "expired" });
});

test("Consultation : campagne ou version inconnue classifiée seulement après authentification", async () => {
  for (const changes of [{ campaign: "2027-2028" }, { v: 3 }]) {
    const signed = await fixture(changes); assert.deepEqual(resolvePublicGreeting(signed, environment, testNow), { state: "unsupported" });
    const segments = signed.split("."), signature = Buffer.from(segments[2], "base64url"); signature[0] ^= 1;
    assert.deepEqual(resolvePublicGreeting([segments[0], segments[1], signature.toString("base64url")].join("."), environment, testNow), { state: "invalid" });
  }
});

test("Consultation : erreur technique et configuration absente, aucune donnée ni journal sensible", t => {
  const logs = []; for (const method of ["error", "warn", "log"]) t.mock.method(console, method, (...args) => logs.push(args));
  const result = resolvePublicGreeting(valid, environment, testNow, () => { throw Error("PRIVATE_DETAIL " + environment.GREETING_SIGNING_SECRET + valid); });
  assert.deepEqual(result, { state: "unavailable" }); assert.equal(logs.length, 0);
  assert.deepEqual(resolvePublicGreeting(valid, { ...environment, GREETING_SIGNING_SECRET: undefined }, testNow), { state: "unavailable" });
});

test("Route réelle : données validées transmises au Grand Reveal existant, avec et sans logo", async t => {
  runtimeEnvironment(t);
  assert.equal(dynamic, "force-dynamic"); assert.equal(runtime, "nodejs");
  for (const token of [valid, validWithLogo]) {
    const element = await GreetingPage({ params: Promise.resolve({ token }) });
    const markup = renderToStaticMarkup(element);
    assert.match(markup, /id="contenu"/); assert.match(markup, /data-celebration-stage/); assert.match(markup, /data-curtain/);
    assert.ok(markup.includes("Électricité &amp; Froid d’Éloïse")); assert.match(markup, /Merci pour votre confiance/);
    if (token === validWithLogo) { assert.ok(markup.includes(logoUrl)); assert.match(markup, /referrerPolicy="no-referrer"/); }
    else assert.doesNotMatch(markup, /<img\b/);
    for (const privateValue of [environment.GREETING_SIGNING_SECRET, token]) assert.equal(markup.includes(privateValue), false);
  }
});

test("Route réelle : nom long intégral dans le rideau, l’identité et la signature", async t => {
  runtimeEnvironment(t);
  const longName = "Établissement" + "É".repeat(87), token = tokenOf(testIssuer().issue(longName, null));
  const markup = renderToStaticMarkup(await GreetingPage({ params: Promise.resolve({ token }) }));
  assert.ok(markup.split(longName).length >= 4); assert.doesNotMatch(markup, /text-overflow/);
});

test("Route réelle : lien invalide mène à la 404 thématisée, params illisibles à une erreur neutre", async t => {
  runtimeEnvironment(t);
  await assert.rejects(GreetingPage({ params: Promise.resolve({ token: "broken" }) }), error => error.digest === "NEXT_HTTP_ERROR_FALLBACK;404");
  const markup = renderToStaticMarkup(createElement(InvalidPage)); assert.match(markup, /Ce lien de vœux n’est pas valide/); assert.doesNotMatch(markup, /data-celebration-stage/);
  const technical = renderToStaticMarkup(await GreetingPage({ params: Promise.reject(Error("PRIVATE_DETAIL")) }));
  assert.match(technical, /momentanément indisponibles/); assert.doesNotMatch(technical, /PRIVATE_DETAIL|stack/);
});

test("Métadonnées : titre vérifié, image commune sans token et absence d’indexation", async t => {
  runtimeEnvironment(t);
  const metadata = await generateMetadata({ params: Promise.resolve({ token: validWithLogo }) });
  assert.ok(metadata.title.includes(name)); assert.equal(metadata.robots.index, false); assert.equal(metadata.referrer, "no-referrer");
  assert.equal(metadata.openGraph.url, environment.GREETING_PUBLIC_ORIGIN + "/voeux/" + validWithLogo);
  assert.equal(metadata.openGraph.images.length, 1); assert.ok(metadata.openGraph.images[0].url.endsWith("/voeux/opengraph-image"));
  assert.equal(JSON.stringify(metadata.openGraph.images).includes(validWithLogo), false);
  assert.equal(JSON.stringify(metadata).includes(environment.GREETING_SIGNING_SECRET), false);
});

test("Métadonnées : aucun nom, logo ou URL signée sur lien invalide, expiré ou non pris en charge", () => {
  for (const state of ["invalid", "expired", "unsupported", "unavailable"]) {
    const metadata = publicGreetingMetadata({ state }, validWithLogo), text = JSON.stringify(metadata);
    for (const value of [name, logoUrl, validWithLogo, environment.GREETING_SIGNING_SECRET]) assert.equal(text.includes(value), false);
    assert.equal(metadata.robots.index, false); assert.deepEqual(metadata.openGraph.images, []);
  }
});

test("Interfaces d’erreur : états distincts, retour accessible, aucun contenu personnalisé", () => {
  const titles = [];
  for (const kind of ["invalid", "expired", "unsupported", "unavailable"]) {
    const markup = renderToStaticMarkup(createElement(GreetingUnavailable, { kind }));
    titles.push(markup.match(/<h1[^>]*>(.*?)<\/h1>/)[1]); assert.match(markup, /id="contenu"/); assert.match(markup, /href="\/"/); assert.match(markup, /Retour à l’accueil/);
    for (const value of [name, logoUrl, validWithLogo, environment.GREETING_SIGNING_SECRET]) assert.equal(markup.includes(value), false);
  }
  assert.equal(new Set(titles).size, 4); assert.match(renderToStaticMarkup(createElement(ErrorPage)), /momentanément indisponibles/);
});

test("Confidentialité HTTP et développement : pas de référent ni de journal des URL signées", async () => {
  const rules = await config.headers(), greetingRule = rules.find(rule => rule.source === "/voeux/:path*");
  const headers = Object.fromEntries(greetingRule.headers.map(header => [header.key, header.value]));
  assert.equal(headers["Referrer-Policy"], "no-referrer"); assert.match(headers["Cache-Control"], /no-store/); assert.match(headers["X-Robots-Tag"], /noindex/);
  assert.ok(config.logging.incomingRequests.ignore.some(pattern => pattern.test("/voeux/" + valid)));
  assert.equal(config.logging.browserToTerminal, false);
});
