import test from "node:test";
import assert from "node:assert/strict";
import { Buffer, File } from "node:buffer";
import process from "node:process";
import { webcrypto } from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadSource } from "./helpers/load-source.mjs";
import { signingEnvironment, testNow, testIssuer, createTestValidationHandler } from "./helpers/greeting-signing.mjs";

const { Request, Response, FormData, AbortController, Date, URL } = globalThis;
const { prepareRepresentative, isNormalizedRepresentative, prepareGreetingDraft } = loadSource("src/features/creation/validation.ts");
const { verifyGreetingToken } = loadSource("src/features/greetings/server/signed-greeting.ts");
const { resolvePublicGreeting } = loadSource("src/features/greetings/server/public-greeting.ts");
const { campaignDeadline } = loadSource("src/features/greetings/campaign.ts");
const { createLogoKey } = loadSource("src/features/creation/server/storage.ts");
const { submitPersonalization } = loadSource("src/features/creation/submit.ts");
const { CreationForm, CreatedGreetingResult } = loadSource("src/features/creation/components/creation-form.tsx");
const { default: GreetingPage } = loadSource("src/app/voeux/[token]/page.tsx");
const environment = signingEnvironment(), name = "Électricité & Froid", representative = { name: "Rémi & Éloïse", role: "Chefs d’atelier" };
const tokenOf = link => new URL(link.url).pathname.slice("/voeux/".length);
const legacyToken = tokenOf(testIssuer().issue(name, null)), legacyPayload = verifyGreetingToken(legacyToken, environment, testNow);
const token = tokenOf(testIssuer().issue(name, null, representative));
const header = { alg: "HS256", typ: "hny+jws", kid: environment.GREETING_SIGNING_KEY_ID };
const file = () => new File([new Uint8Array([1, 2, 3])], "fixture.png", { type: "image/png" });
function request(fields = {}, logo) {
  const body = new FormData(); body.append("name", name);
  for (const [key, value] of Object.entries(fields)) body.append(key, value);
  if (logo) body.append("logo", logo);
  return new Request("https://example.test/api/creation/validate", { method: "POST", body });
}
async function fixture(changes) {
  const input = Buffer.from(JSON.stringify(header)).toString("base64url") + "." + Buffer.from(JSON.stringify({ ...legacyPayload, ...changes })).toString("base64url");
  const key = await webcrypto.subtle.importKey("raw", Buffer.from(environment.GREETING_SIGNING_SECRET, "base64url"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return input + "." + Buffer.from(await webcrypto.subtle.sign("HMAC", key, Buffer.from(input))).toString("base64url");
}
function runtimeEnvironment(t) {
  const keys = [...Object.keys(environment), "NODE_ENV"], previous = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  Object.assign(process.env, environment, { NODE_ENV: "test" }); t.mock.method(Date, "now", () => testNow);
  t.after(() => { for (const key of keys) { if (previous[key] === undefined) delete process.env[key]; else process.env[key] = previous[key]; } });
}

test("Responsable : absence et champs blancs conservent le brouillon et le lien v1", async () => {
  assert.deepEqual(prepareRepresentative(), { ok: true });
  assert.deepEqual(prepareGreetingDraft(name, { status: "empty" }, "  ", "  "), { ok: true, draft: { name } });
  const response = await createTestValidationHandler({ storage: null })(request({ representativeName: "  ", representativeRole: " " }));
  const result = await response.json(); assert.equal(response.status, 200); assert.equal("representative" in result.data, false);
  assert.equal(verifyGreetingToken(tokenOf(result.greeting), environment, testNow).v, 1);
});

test("Responsable : normalisation NFC, nom seul et fonction libre, sans imposer de titre", () => {
  assert.deepEqual(prepareRepresentative("  Re\u0301mi & Éloïse  ", "  Chefs d’atelier  "), { ok: true, representative });
  assert.deepEqual(prepareRepresentative("Éloïse"), { ok: true, representative: { name: "Éloïse" } });
  for (const role of ["Promoteur", "Chef d’atelier", "Directrice", "Fondatrice & gérante", "مديرة"])
    assert.equal(prepareRepresentative("Éloïse", role).ok, true);
  const alone = prepareGreetingDraft(name, { status: "empty" }, "", "Chef d’atelier");
  assert.equal(alone.ok, false); assert.equal(alone.field, "representativeName");
});

test("Responsable : bornes de 100 et 60 graphèmes, champs visibles et sûrs", () => {
  assert.equal(prepareRepresentative("É".repeat(100), "👩‍🔧".repeat(60)).ok, true);
  assert.equal(prepareRepresentative("É".repeat(101)).ok, false);
  assert.equal(prepareRepresentative("Rémi", "É".repeat(61)).ok, false);
  for (const value of [null, {}, file(), "<b>Rémi</b>", "Rémi\nBachir", "\u200b", "A" + "\u0301".repeat(9000)]) {
    assert.equal(prepareRepresentative(value).ok, false);
    assert.equal(prepareRepresentative("Rémi", value).ok, false);
  }
  for (const value of [null, {}, { name: "" }, { name: " Rémi" }, { name: "Rémi", role: "" }, { name: "Rémi", role: null }, { name: "Rémi", extra: "field" }]) assert.equal(isNormalizedRepresentative(value), false);
});

test("Serveur : responsable invalide rejeté avant traitement ou upload de logo", async () => {
  let processed = 0, uploaded = 0;
  const handler = createTestValidationHandler({ processor: async () => { processed++; throw Error("Should not process"); }, storage: { put: async () => { uploaded++; } } });
  for (const fields of [{ representativeName: "<script>bad</script>" }, { representativeName: file() }, { representativeRole: "Chef" }, { representativeName: "Rémi", representativeRole: file() }, { representativeName: "Rémi", representativeRole: "A".repeat(61) }]) {
    const response = await handler(request(fields, file())), data = await response.json();
    assert.equal(response.status, 422); assert.equal(data.error.code, "INVALID_REPRESENTATIVE"); assert.ok(data.error.fields.representativeName || data.error.fields.representativeRole);
    assert.equal("greeting" in data, false);
  }
  assert.equal(processed, 0); assert.equal(uploaded, 0);
});

test("Serveur : doublons et champs inconnus refusés, y compris pour la nouvelle signature", async () => {
  const handler = createTestValidationHandler({ storage: null });
  for (const field of ["representativeName", "representativeRole"]) {
    const body = new FormData(); body.append("name", name); body.append(field, "A"); body.append(field, "B");
    assert.equal((await handler(new Request("https://example.test/api/creation/validate", { method: "POST", body }))).status, 400);
  }
  assert.equal((await handler(request({ representative: "Rémi" }))).status, 400);
});

test("Serveur : vraie émission v2 sans logo, normalisation et nom/fonction authentifiés", async () => {
  const response = await createTestValidationHandler({ storage: null })(request({ representativeName: "  Rémi & Éloïse ", representativeRole: " Chefs d’atelier " }));
  const data = await response.json(); assert.equal(response.status, 200); assert.deepEqual(data.data.representative, representative);
  const payload = verifyGreetingToken(tokenOf(data.greeting), environment, testNow);
  assert.equal(payload.v, 2); assert.deepEqual(payload.representative, representative); assert.equal(payload.logo, null);
  assert.equal(payload.exp, campaignDeadline / 1000); assert.equal(data.greeting.url.includes(environment.GREETING_SIGNING_SECRET), false);
});

test("Serveur : avec logo, seule l’URL confirmée est signée avec le responsable", async () => {
  const processor = async () => ({ data: new Uint8Array([1]), bytes: 1, width: 1, height: 1, contentType: "image/webp", format: "webp" });
  let confirmed;
  const storage = { async put(input) { confirmed = { status: "stored", key: input.key, url: "https://unit-test.public.blob.vercel-storage.com/" + input.key }; return confirmed; } };
  const response = await createTestValidationHandler({ processor, storage })(request({ representativeName: representative.name, representativeRole: representative.role }, file()));
  const data = await response.json(); assert.equal(response.status, 200);
  const payload = verifyGreetingToken(tokenOf(data.greeting), environment, testNow);
  assert.equal(payload.logo, confirmed.url); assert.deepEqual(payload.representative, representative);
});

test("Responsable : précontrôle du budget signé avant upload, pas de faux succès", async () => {
  let processed = false; const body = new FormData(); body.append("name", "A" + "\u0301".repeat(1000)); body.append("representativeName", "B" + "\u0301".repeat(600)); body.append("logo", file());
  const response = await createTestValidationHandler({ processor: async () => { processed = true; throw Error("Unexpected processing"); } })(new Request("https://example.test/api/creation/validate", { method: "POST", body }));
  const data = await response.json(); assert.equal(response.status, 422); assert.equal(data.error.code, "GREETING_TOO_LARGE"); assert.equal(processed, false); assert.equal("greeting" in data, false);
});

test("JWS : liens v1 existants avec ou sans logo inchangés, nom seul en v2 accepté", () => {
  const logo = "https://unit-test.public.blob.vercel-storage.com/" + createLogoKey();
  for (const url of [null, logo]) {
    const payload = verifyGreetingToken(tokenOf(testIssuer().issue(name, url)), environment, testNow);
    assert.equal(payload.v, 1); assert.equal("representative" in payload, false); assert.equal(payload.logo, url);
  }
  const payload = verifyGreetingToken(tokenOf(testIssuer().issue(name, null, { name: "Rémi" })), environment, testNow);
  assert.equal(payload.v, 2); assert.deepEqual(payload.representative, { name: "Rémi", role: null });
});

test("JWS : schéma v2 strict même avec une signature correcte, aucun assouplissement de v1", async () => {
  for (const value of [undefined, null, {}, { name: "Rémi" }, { name: "", role: null }, { name: " Rémi", role: null }, { name: "Rémi", role: "" }, { name: "Rémi", role: 42 }, { name: "Rémi", role: "A".repeat(61) }, { name: "Rémi", role: null, extra: "field" }, { name: "<b>Rémi</b>", role: null }]) {
    const signed = await fixture({ v: 2, representative: value });
    assert.throws(() => verifyGreetingToken(signed, environment, testNow), error => error.code === "INVALID_GREETING_TOKEN");
  }
  const injected = await fixture({ representative });
  assert.throws(() => verifyGreetingToken(injected, environment, testNow), error => error.code === "INVALID_GREETING_TOKEN");
});

test("JWS : responsable altéré refusé, borne inclusive et expiration préservées en v2", () => {
  const parts = token.split("."), payload = JSON.parse(Buffer.from(parts[1], "base64url"));
  for (const changes of [{ name: "Autre personne" }, { role: "Directeur" }]) {
    const changed = { ...payload, representative: { ...payload.representative, ...changes } };
    const tampered = [parts[0], Buffer.from(JSON.stringify(changed)).toString("base64url"), parts[2]].join(".");
    assert.deepEqual(resolvePublicGreeting(tampered, environment, testNow), { state: "invalid" });
  }
  assert.equal(resolvePublicGreeting(token, environment, campaignDeadline).state, "ready");
  assert.equal(resolvePublicGreeting(token, environment, campaignDeadline + 1).state, "expired");
});

test("Consultation : représentant et fonction transmis au modèle existant après vérification", async t => {
  runtimeEnvironment(t);
  const resolved = resolvePublicGreeting(token, environment, testNow); assert.deepEqual(resolved.greeting, { name, representative: representative.name, representativeRole: representative.role });
  const html = renderToStaticMarkup(await GreetingPage({ params: Promise.resolve({ token }) }));
  assert.match(html, /Représenté par/); assert.ok(html.includes("Rémi &amp; Éloïse")); assert.ok(html.includes(representative.role));
  for (const value of [token, environment.GREETING_SIGNING_SECRET, legacyPayload.jti]) assert.equal(html.includes(value), false);
  const legacy = renderToStaticMarkup(await GreetingPage({ params: Promise.resolve({ token: legacyToken }) }));
  assert.doesNotMatch(legacy, /Représenté par/); assert.ok(legacy.includes("Électricité &amp; Froid"));
});

test("Client : multipart, confirmation normalisée et erreurs liées aux nouveaux champs", async () => {
  const draft = { name, representative }, good = { ok: true, status: "created", pageCreated: true, data: { name, logo: null, representative }, greeting: testIssuer().issue(name, null, representative) };
  const result = await submitPersonalization(draft, new AbortController().signal, async (_url, options) => {
    assert.equal(options.body.get("representativeName"), representative.name); assert.equal(options.body.get("representativeRole"), representative.role); return Response.json(good);
  });
  assert.deepEqual(result.data.representative, representative);
  for (const value of [null, { name: " Rémi" }, { name: "Rémi", role: "" }, { name: "Rémi", extra: "field" }])
    await assert.rejects(submitPersonalization(draft, new AbortController().signal, async () => Response.json({ ...good, data: { ...good.data, representative: value } })), /indisponible/);
  const failure = { ok: false, error: { code: "INVALID_REPRESENTATIVE", message: "Vérifiez la signature.", fields: { representativeRole: "Fonction trop longue." } } };
  assert.deepEqual(await submitPersonalization(draft, new AbortController().signal, async () => Response.json(failure, { status: 422 })), failure);
});

test("Interface : champs facultatifs accessibles, signature confirmée et nom long intégral", async t => {
  runtimeEnvironment(t);
  const form = renderToStaticMarkup(createElement(CreationForm));
  assert.match(form, /label for="representative-name"/); assert.match(form, /label for="representative-role"/); assert.match(form, /Ces informations seront publiques/);
  for (const id of ["representative-name", "representative-role"]) assert.doesNotMatch(form.match(new RegExp('<input[^>]+id="'+id+'"[^>]*>'))[0], /\brequired\b/);
  const long = { name: "É".repeat(100), role: "R".repeat(60) }, longLink = testIssuer().issue(name, null, long);
  const html = renderToStaticMarkup(await GreetingPage({ params: Promise.resolve({ token: tokenOf(longLink) }) }));
  assert.ok(html.includes(long.name)); assert.ok(html.includes(long.role));
  const summary = renderToStaticMarkup(createElement(CreatedGreetingResult, { result: { data: { name, logo: null, representative }, greeting: { url: "https://example.test/voeux/test", expiresAt: "2027-02-28T22:59:59Z" } } }));
  assert.ok(summary.includes("Rémi &amp; Éloïse")); assert.ok(summary.includes(representative.role));
});
