import test from "node:test";
import assert from "node:assert/strict";
import { Buffer, File } from "node:buffer";
import { randomBytes, webcrypto } from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { loadSource } from "./helpers/load-source.mjs";
import { signingEnvironment, testNow, testIssuer, createTestValidationHandler } from "./helpers/greeting-signing.mjs";

const { createGreetingLinkIssuer, verifyGreetingToken } = loadSource("src/features/greetings/server/signed-greeting.ts");
const { campaignDeadline, greetingCampaign, isCampaignExpired } = loadSource("src/features/greetings/campaign.ts");
const { greetingLinkLimits, greetingPath, isCreatedGreeting } = loadSource("src/features/greetings/link.ts");
const { createValidationHandler } = loadSource("src/features/creation/server/validate.ts");
const { createLogoKey } = loadSource("src/features/creation/server/storage.ts");
const { submitPersonalization } = loadSource("src/features/creation/submit.ts");
const { normalizeName } = loadSource("src/features/creation/validation.ts");
const { CreatedGreetingResult } = loadSource("src/features/creation/components/creation-form.tsx");
const { Request, Response, FormData, AbortController, URL, console } = globalThis;
const environment = signingEnvironment();
const tokenOf = link => new URL(link.url).pathname.slice(greetingPath.length);
const link = testIssuer().issue("Électricité & Froid d’Éloïse", null);
const token = tokenOf(link), payload = verifyGreetingToken(token, environment, testNow);
const header = { alg: "HS256", typ: "hny+jws", kid: environment.GREETING_SIGNING_KEY_ID };
const png = await sharp({ create: { width: 32, height: 16, channels: 4, background: { r: 200, g: 140, b: 70, alpha: 1 } } }).png().toBuffer();
const file = () => new File([png], "original.png", { type: "image/png" });
function request(name = "Atelier", logo, signal) {
  const body = new FormData(); body.append("name", name); if (logo) body.append("logo", logo);
  return new Request("https://example.test/api/creation/validate", { method: "POST", body, signal });
}
function mockStorage(events = [], cleanupFails = false) {
  return {
    async put(input) {
      events.push({ operation: "put", input });
      return { status: "stored", key: input.key, url: "https://unit-test.public.blob.vercel-storage.com/" + input.key };
    },
    async remove(logo) {
      events.push({ operation: "remove", logo });
      if (cleanupFails) throw new Error("SYNTHETIC_PRIVATE_CLEANUP_DETAIL");
    },
  };
}
// Interopérabilité indépendante : Web Crypto produit les MAC de test, jamais de calcul HMAC manuel.
async function signFixture(protectedValue = header, data = payload, secret = environment.GREETING_SIGNING_SECRET) {
  const protectedText = typeof protectedValue === "string" ? protectedValue : JSON.stringify(protectedValue);
  const payloadText = typeof data === "string" ? data : JSON.stringify(data);
  const input = Buffer.from(protectedText).toString("base64url") + "." + Buffer.from(payloadText).toString("base64url");
  const key = await webcrypto.subtle.importKey("raw", Buffer.from(secret, "base64url"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return input + "." + Buffer.from(await webcrypto.subtle.sign("HMAC", key, Buffer.from(input))).toString("base64url");
}
const invalid = value => assert.throws(() => verifyGreetingToken(value, environment, testNow), error => error.code === "INVALID_GREETING_TOKEN");

test("JWS : émission réelle, vérification, accents et absence de logo", () => {
  assert.equal(isCreatedGreeting(link), true);
  assert.equal(payload.name, "Électricité & Froid d’Éloïse"); assert.equal(payload.logo, null);
  assert.equal(payload.v, 1); assert.equal(payload.campaign, "2026-2027");
  assert.equal(payload.iat, testNow / 1000); assert.equal(payload.exp, campaignDeadline / 1000);
  assert.equal(link.expiresAt, greetingCampaign.expiresAt);
  assert.equal(token.split(".").length, 3);
  assert.equal(link.url.includes(environment.GREETING_SIGNING_SECRET), false);
});

test("JWS : interopérabilité des API Node.js et Web Crypto HS256", async () => {
  const parts = token.split("."), key = await webcrypto.subtle.importKey("raw", Buffer.from(environment.GREETING_SIGNING_SECRET, "base64url"), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  assert.equal(await webcrypto.subtle.verify("HMAC", key, Buffer.from(parts[2], "base64url"), Buffer.from(parts[0] + "." + parts[1])), true);
  const independentlySigned = await signFixture();
  assert.equal(verifyGreetingToken(independentlySigned, environment, testNow).name, payload.name);
});

test("JWS : deux créations identiques à la même seconde gardent des UUID distincts", () => {
  const issuer = testIssuer(), first = issuer.issue("Atelier", null), second = issuer.issue("Atelier", null);
  const a = verifyGreetingToken(tokenOf(first), environment, testNow), b = verifyGreetingToken(tokenOf(second), environment, testNow);
  assert.equal(a.iat, b.iat); assert.notEqual(a.jti, b.jti); assert.equal(first.url === second.url, false);
});

test("JWS : logo WebP de campagne sur le seul store configuré", () => {
  const url = "https://unit-test.public.blob.vercel-storage.com/" + createLogoKey();
  const greeting = testIssuer().issue("Atelier", url);
  assert.equal(verifyGreetingToken(tokenOf(greeting), environment, testNow).logo, url);
  const mixedCase={...environment,BLOB_STORE_ID:"store_Unit-Test"};
  const mixed=createGreetingLinkIssuer(mixedCase,()=>testNow).issue("Atelier",url);
  assert.equal(verifyGreetingToken(tokenOf(mixed),mixedCase,testNow).logo,url);
});

test("Échéance centrale : dernier instant inclus, refus une milliseconde après et fuseau explicite", () => {
  assert.equal(campaignDeadline, Date.parse("2027-02-28T23:59:59+01:00"));
  assert.equal(greetingCampaign.timeZone, "Africa/Porto-Novo");
  for (const now of [campaignDeadline - 1, campaignDeadline]) {
    assert.equal(isCampaignExpired(now), false); assert.equal(verifyGreetingToken(token, environment, now).name, payload.name);
    assert.equal(isCreatedGreeting(createGreetingLinkIssuer(environment, () => now).issue("Dernier instant", null)), true);
  }
  assert.equal(isCampaignExpired(campaignDeadline + 1), true);
  assert.throws(() => verifyGreetingToken(token, environment, campaignDeadline + 1), error => error.code === "GREETING_EXPIRED");
  assert.throws(() => createGreetingLinkIssuer(environment, () => campaignDeadline + 1).issue("Trop tard", null), error => error.code === "GREETING_EXPIRED");
});

test("JWS : tokens absents, malformés, tronqués, trop longs et encodages non canoniques refusés", () => {
  for (const value of [undefined, null, 1, {}, "", "a.b", "a.b.c.d", ".a.b", token + "=", token + "\n", token.replaceAll(".", "%2E"), "a".repeat(greetingLinkLimits.tokenCharacters + 1)]) invalid(value);
  const parts = token.split(".");
  invalid([parts[0], parts[1], Buffer.alloc(31).toString("base64url")].join("."));
  invalid([parts[0], parts[1], Buffer.alloc(32).toString("base64url")].join("."));
  invalid([parts[0], parts[1] + "!", parts[2]].join("."));
});

test("JWS : altération du payload et signature émise avec une autre clé refusées", async () => {
  const parts = token.split("."); parts[1] = Buffer.from(JSON.stringify({ ...payload, name: "Autre établissement" })).toString("base64url"); invalid(parts.join("."));
  invalid(await signFixture(header, payload, randomBytes(32).toString("base64url")));
});

test("JWS : algorithme, typ, kid et options JOSE strictement contrôlés", async () => {
  for (const changes of [{ alg: "none" }, { alg: "HS384" }, { alg: "RS256" }, { typ: "JWT" }, { kid: "unknown" }, { kid: "" }, { kid: "../key" }, { kid: "https://example.test/key" }, { kid: 1 }, { kid: "x".repeat(33) }, { crit: ["b64"] }, { b64: false }, { jku: "https://example.test/keys" }]) invalid(await signFixture({ ...header, ...changes }));
  const withoutKid = { alg: "HS256", typ: "hny+jws" }; invalid(await signFixture(withoutKid));
});

test("JWS : schéma exact, types, normalisation, identifiants et dates vérifiés après signature", async () => {
  for (const changes of [{ name: null }, { name: "" }, { name: " Atelier " }, { name: "E\u0301lectricité" }, { name: "<b>Atelier</b>" }, { name: "a".repeat(101) }, { name: "Invisible\u200b" }, { logo: {} }, { iat: "1" }, { iat: 1.5 }, { iat: -1 }, { iat: testNow / 1000 + 1 }, { exp: "2027" }, { exp: campaignDeadline / 1000 + 1 }, { jti: "invalid" }, { extra: "unexpected" }]) invalid(await signFixture(header, { ...payload, ...changes }));
  for(const changes of[{v:3},{campaign:"2027-2028"}]){
    const signed=await signFixture(header,{...payload,...changes});
    assert.throws(()=>verifyGreetingToken(signed,environment,testNow),error=>error.code==="UNSUPPORTED_GREETING_CAMPAIGN");
  }
  const { logo: _logo, ...missingLogo } = payload; void _logo; invalid(await signFixture(header, missingLogo));
  for (const value of [null, [], 1, {}, "[]", "not-json", '{"v":1,"v":1}', JSON.stringify(payload).replace('"v":1', '"v":1,"v":1'), " " + JSON.stringify(payload)]) invalid(await signFixture(header, value));
  invalid(await signFixture('{"alg":"HS256","alg":"HS256","typ":"hny+jws","kid":"test-v1"}'));
});

test("JWS : logo étranger, privé, actif, avec requête ou hors espace de campagne refusé", async () => {
  const key = createLogoKey();
  for (const logo of ["https://other.public.blob.vercel-storage.com/" + key, "https://unit-test.private.blob.vercel-storage.com/" + key, "https://example.test/logo.webp", "data:image/webp;base64,AAAA", "javascript:alert(1)", "https://unit-test.public.blob.vercel-storage.com/" + key + "?token=x", "https://unit-test.public.blob.vercel-storage.com/2026-2027/logo.svg", "https://unit-test.public.blob.vercel-storage.com/2025-2026/" + key.split("/")[1]]) {
    invalid(await signFixture(header, { ...payload, logo }));
    assert.throws(() => testIssuer().issue("Atelier", logo));
  }
});

test("JWS : rotation explicite, ancienne clé conservée puis retirée, aucune clé distante", () => {
  const rotated = { ...environment, GREETING_SIGNING_KEY_ID: "test-v2", GREETING_SIGNING_SECRET: randomBytes(32).toString("base64url"), GREETING_VERIFICATION_KEYS: JSON.stringify({ "test-v1": environment.GREETING_SIGNING_SECRET }) };
  assert.equal(verifyGreetingToken(token, rotated, testNow).name, payload.name);
  assert.equal(verifyGreetingToken(tokenOf(createGreetingLinkIssuer(rotated, () => testNow).issue("Nouvelle clé", null)), rotated, testNow).name, "Nouvelle clé");
  delete rotated.GREETING_VERIFICATION_KEYS;
  assert.throws(() => verifyGreetingToken(token, rotated, testNow), error => error.code === "INVALID_GREETING_TOKEN");
});

test("Configuration : secret absent, faible, placeholder ou mal encodé, aucune valeur de secours", () => {
  for (const secret of [undefined, "", "password", "A".repeat(43), "x".repeat(44), Buffer.from("change-me-placeholder-password-123456").toString("base64url"), randomBytes(31).toString("base64url"), randomBytes(129).toString("base64url"), environment.GREETING_SIGNING_SECRET + "="]) {
    assert.throws(() => createGreetingLinkIssuer({ ...environment, GREETING_SIGNING_SECRET: secret }), error => error.code === "SIGNING_NOT_CONFIGURED" && !error.message.includes(secret || "UNMATCHED"));
  }
  for (const changes of [{ GREETING_SIGNING_KEY_ID: "../key" }, { GREETING_PUBLIC_ORIGIN: undefined }, { GREETING_PUBLIC_ORIGIN: "https://example.invalid" }, { GREETING_PUBLIC_ORIGIN: "https://example.test/path" }, { GREETING_PUBLIC_ORIGIN: "https://user:password@example.test" }, { GREETING_PUBLIC_ORIGIN: "http://example.test" }, { GREETING_PUBLIC_ORIGIN: "http://localhost:3000", NODE_ENV: "production" }, { GREETING_VERIFICATION_KEYS: "invalid-json" }, { GREETING_VERIFICATION_KEYS: "[]" }, { GREETING_VERIFICATION_KEYS: JSON.stringify({ "test-v1": environment.GREETING_SIGNING_SECRET }) }, { GREETING_VERIFICATION_KEYS: JSON.stringify({ old: "weak" }) }]) assert.throws(() => createGreetingLinkIssuer({ ...environment, ...changes }), error => error.code === "SIGNING_NOT_CONFIGURED");
  assert.equal(isCreatedGreeting(createGreetingLinkIssuer({ ...environment, GREETING_PUBLIC_ORIGIN: "http://localhost:3000", NODE_ENV: "development" }, () => testNow).issue("Local", null)), true);
});

test("Création : nom seul normalisé, véritable signature et origine configurée plutôt que Host", async () => {
  const r = request("  E\u0301lectricité & Froid  "); r.headers.set("host", "untrusted.example");
  const response = await createTestValidationHandler({ storage: null })(r), result = await response.json();
  assert.equal(response.status, 200); assert.equal(result.pageCreated, true); assert.equal(result.status, "created");
  assert.equal(new URL(result.greeting.url).origin, environment.GREETING_PUBLIC_ORIGIN);
  assert.equal(verifyGreetingToken(tokenOf(result.greeting), environment, testNow).name, "Électricité & Froid");
  assert.equal(result.data.logo, null);
});

test("Création : logo réencodé confirmé avant signature, URL exacte signée", async () => {
  const events = [], storage = mockStorage(events), response = await createTestValidationHandler({ storage })(request("Atelier", file())), result = await response.json();
  assert.equal(response.status, 200); assert.equal(events.length, 1); assert.equal(events[0].operation, "put");
  assert.equal(events[0].input.format, "webp"); assert.equal(events[0].input.overwrite, false);
  assert.equal(verifyGreetingToken(tokenOf(result.greeting), environment, testNow).logo, result.data.logo.storage.url);
});

test("Création : configuration absente, campagne terminée ou nom trop volumineux refusés avant upload", async () => {
  for (const [changes, now, name, code] of [[{ GREETING_SIGNING_SECRET: undefined }, testNow, "Atelier", "SIGNING_NOT_CONFIGURED"], [{}, campaignDeadline + 1, "Atelier", "GREETING_EXPIRED"], [{}, testNow, normalizeName("A" + "\u0301".repeat(3000)), "GREETING_TOO_LARGE"]]) {
    let processed = false; const events = [];
    const handler = createValidationHandler({ storage: mockStorage(events), processor: async () => { processed = true; }, issuer: () => createGreetingLinkIssuer({ ...environment, ...changes }, () => now) });
    const response = await handler(request(name, file())), result = await response.json();
    assert.equal(result.ok, false); assert.equal(result.error.code, code); assert.equal("greeting" in result, false); assert.equal("data" in result, false);
    assert.equal(events.length, 0); assert.equal(processed, false);
  }
});

test("Création : panne Blob, aucune signature finale ni lien", async () => {
  let issued = false;
  const handler = createTestValidationHandler({ storage: { put: async () => { throw Error("SYNTHETIC_PRIVATE_BLOB_DETAIL"); } }, issuer: () => ({ assertCanIssue() {}, issue() { issued = true; } }) });
  const response = await handler(request("Atelier", file())), result = await response.json();
  assert.equal(response.status, 503); assert.equal(result.error.code, "STORAGE_UNAVAILABLE"); assert.equal(issued, false); assert.equal("greeting" in result, false);
});

for (const cleanupFails of [false, true]) test("Création : échec de signature après upload, compensation " + (cleanupFails ? "indisponible" : "confirmée") + ", aucun secret ou lien retourné", async t => {
  const events = [], storage = mockStorage(events, cleanupFails), logs = [];
  t.mock.method(console, "error", (...args) => logs.push(args));
  const issuer = () => ({ assertCanIssue() {}, issue() { throw Error("SYNTHETIC_PRIVATE_SIGNING_DETAIL " + environment.GREETING_SIGNING_SECRET + " " + link.url); } });
  const response = await createTestValidationHandler({ storage, issuer })(request("Atelier", file())), result = await response.json(), text = JSON.stringify(result);
  assert.equal(response.status, 503); assert.equal(result.ok, false); assert.equal(result.error.code, cleanupFails ? "CREATION_CLEANUP_PENDING" : "SIGNING_UNAVAILABLE");
  assert.deepEqual(events.map(e => e.operation), ["put", "remove"]); assert.equal(events[1].logo.key, events[0].input.key);
  assert.equal("greeting" in result, false); assert.equal("data" in result, false); assert.equal(logs.length, 0);
  for (const privateValue of ["SYNTHETIC_PRIVATE", environment.GREETING_SIGNING_SECRET, token, link.url]) assert.equal(text.includes(privateValue), false);
});

test("Création : résultat de signature incomplet ou requête interrompue après upload, nettoyage ciblé", async () => {
  for (const aborted of [false, true]) {
    const controller = new AbortController(), events = [], storage = mockStorage(events);
    const originalPut = storage.put; storage.put = async input => { const stored = await originalPut(input); if (aborted) controller.abort(); return stored; };
    const response = await createTestValidationHandler({ storage, issuer: () => ({ assertCanIssue() {}, issue() { return { url: "https://example.test/voeux/incomplete" }; } }) })(request("Atelier", file(), controller.signal));
    const result = await response.json(); assert.equal(result.ok, false); assert.equal("greeting" in result, false); assert.deepEqual(events.map(e => e.operation), ["put", "remove"]);
  }
});

test("Création : échéance dépassée pendant l’upload, refus final et compensation du logo", async () => {
  let clock=campaignDeadline;const events=[],storage=mockStorage(events),put=storage.put;
  storage.put=async input=>{const stored=await put(input);clock=campaignDeadline+1;return stored;};
  const handler=createValidationHandler({storage,issuer:()=>createGreetingLinkIssuer(environment,()=>clock)});
  const response=await handler(request("Dernier instant",file())),result=await response.json();
  assert.equal(response.status,410);assert.equal(result.error.code,"GREETING_EXPIRED");assert.equal("greeting"in result,false);
  assert.deepEqual(events.map(e=>e.operation),["put","remove"]);
});

test("Client : faux succès, lien absent, tronqué, externe actif ou date incorrecte refusés", async () => {
  const complete = { ok: true, status: "created", pageCreated: true, data: { name: "Atelier", logo: null }, greeting: testIssuer().issue("Atelier", null) };
  for (const changes of [{ greeting: undefined }, { pageCreated: false }, { status: "validated" }, { greeting: { ...complete.greeting, url: "javascript:alert(1)" } }, { greeting: { ...complete.greeting, url: "https://example.test/voeux/incomplete" } }, { greeting: { ...complete.greeting, expiresAt: "2027-03-01T00:00:00Z" } }]) await assert.rejects(submitPersonalization({ name: "Atelier" }, new AbortController().signal, async () => Response.json({ ...complete, ...changes })), /indisponible/);
});

test("Interface : lien complet sélectionnable, nom échappé, confidentialité et conservation annoncées", () => {
  const result = { ok: true, status: "created", pageCreated: true, data: { name: "Éloïse & Froid", logo: null }, greeting: testIssuer().issue("Éloïse & Froid", null) };
  const html = renderToStaticMarkup(createElement(CreatedGreetingResult, { result }));
  assert.ok(html.includes("Éloïse &amp; Froid")); assert.ok(html.includes(result.greeting.url));
  assert.match(html, /textarea[^>]*readOnly/); assert.match(html, /non modifiable/); assert.match(html, /23:59:59/);
  assert.doesNotMatch(html, /ne sont pas encore créés|Vos informations sont vérifiées/);
});
