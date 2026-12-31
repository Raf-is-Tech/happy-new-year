import test from "node:test";
import assert from "node:assert/strict";
import { File } from "node:buffer";
import { TextEncoder } from "node:util";
import { loadSource } from "./helpers/load-source.mjs";

const { normalizeName, nameLength, validateName, validateLogoFile, validateLogoDimensions, prepareGreetingDraft } = loadSource("src/features/creation/validation.ts");
const { createLogoPreview, inspectLogoBytes } = loadSource("src/features/creation/logo-preview.ts");
const { AbortController } = globalThis;
const png = Uint8Array.from([137,80,78,71,13,10,26,10,0,0,0,0,73,69,78,68,0,0,0,0]);
const file = () => new File([png], "test.png", { type: "image/png" });
function environment(width = 640, height = 320) {
  const released = [];
  return { released, createURL: () => "blob:local-test", revokeURL: src => released.push(src), dimensions: async () => ({ width, height }) };
}

test("Nom obligatoire : vide, blancs, données non textuelles et noms invisibles refusés", () => {
  for (const value of ["", "   ", "\t\n", null, undefined, 12, {}, "\u200d", "\u200b"]) assert.ok(validateName(value));
});
test("Nettoyage du nom : espaces externes, Unicode NFC, identité interne préservée", () => {
  assert.equal(normalizeName(" \t L’Atelier  d’E\u0301loïse — Froid \n"), "L’Atelier  d’Éloïse — Froid");
  assert.equal(validateName(" \t L’Atelier d’E\u0301loïse \n"), undefined);
  for (const name of ["Électricité & Froid", "شركة الأمل", "光明工房", "👨‍👩‍👧‍👦 Atelier", "الفنّ"]) assert.equal(validateName(name), undefined);
});
test("Limite de 100 caractères perçus, indépendamment des unités UTF-16", () => {
  for (const character of ["A", "é", "👨‍👩‍👧‍👦", "E\u0301"]) {
    assert.equal(nameLength(character.repeat(100)), 100);
    assert.equal(validateName(character.repeat(100)), undefined);
    assert.ok(validateName(character.repeat(101)));
  }
});
test("Contrôles et caractères de direction incompatibles refusés", () => {
  for (const character of ["\0", "\n", "\t", "\u202e", "\u2066", "\u200b", "\ufeff"]) assert.ok(validateName("Atelier" + character + "Froid"));
});
test("Logo facultatif : préparation sans fichier et sans données ajoutées", () => {
  assert.deepEqual(prepareGreetingDraft("  ETS SEFREG ", { status: "empty" }), { ok: true, draft: { name: "ETS SEFREG" } });
  assert.equal(prepareGreetingDraft(" ", { status: "empty" }).ok, false);
});
test("Types et plafond décimal de 2 Mo contrôlés avant lecture", () => {
  for (const type of ["image/png", "image/jpeg", "image/webp", ""]) assert.equal(validateLogoFile({ size: 2_000_000, type }), undefined);
  assert.ok(validateLogoFile({ size: 2_000_001, type: "image/png" }));
  assert.ok(validateLogoFile({ size: 0, type: "image/png" }));
  for (const type of ["image/svg+xml", "image/gif", "text/html"]) assert.ok(validateLogoFile({ size: 100, type }));
});
test("Limites dimensions et surface appliquées conjointement", () => {
  for (const [w,h] of [[4096,1],[2000,4000],[1,4096]]) assert.equal(validateLogoDimensions(w,h), undefined);
  for (const [w,h] of [[4097,1],[1,4097],[3000,3000],[4096,4096],[0,100],[10.5,20]]) assert.ok(validateLogoDimensions(w,h));
});
test("En-têtes réels vérifiés, PNG/WebP animés refusés côté interface", () => {
  assert.equal(inspectLogoBytes(png), undefined);
  assert.equal(inspectLogoBytes(Uint8Array.from([255,216,255,224])), undefined);
  assert.ok(inspectLogoBytes(new TextEncoder().encode("<svg></svg>")));
  const apng = Uint8Array.from([...png.subarray(0,8),0,0,0,0,97,99,84,76,0,0,0,0]);
  assert.match(inspectLogoBytes(apng), /animés/);
  const webp = new TextEncoder().encode("RIFF0000WEBPANIM0000");
  assert.match(inspectLogoBytes(webp), /animés/);
});
test("Sélection locale et préparation : seul le fichier brut rejoint le brouillon", async () => {
  const logo = file(), env = environment();
  const preview = await createLogoPreview(logo, new AbortController().signal, env);
  assert.equal(preview.width,640); assert.equal(preview.height,320);
  assert.deepEqual(prepareGreetingDraft("  Atelier du Froid ", { status: "ready", preview }), { ok: true, draft: { name: "Atelier du Froid", logo } });
  assert.equal(env.released.length,0);
  preview.release();
});
test("Retrait/remplacement : URL libérée une seule fois, poursuite sans logo possible", async () => {
  const env = environment(), preview = await createLogoPreview(file(), new AbortController().signal, env);
  preview.release(); preview.release();
  assert.deepEqual(env.released,["blob:local-test"]);
  assert.deepEqual(prepareGreetingDraft("Atelier", { status: "empty" }), { ok: true, draft: { name: "Atelier" } });
});
test("Image non décodable ou trop grande : ressource libérée après échec", async () => {
  const oversized = environment(4097,1);
  await assert.rejects(createLogoPreview(file(),new AbortController().signal,oversized),/4 096/);
  assert.equal(oversized.released.length,1);
  const broken = environment(); broken.dimensions = async () => { throw new Error("Image illisible"); };
  await assert.rejects(createLogoPreview(file(),new AbortController().signal,broken),/illisible/);
  assert.equal(broken.released.length,1);
});
test("Lecture annulée : aucune URL créée, ou URL libérée après décodage commencé", async () => {
  const before = new AbortController(), env = environment(); before.abort();
  await assert.rejects(createLogoPreview(file(),before.signal,env),{name:"AbortError"}); assert.equal(env.released.length,0);
  const during = new AbortController(), started = environment(); started.dimensions = async () => { during.abort(); return {width:1,height:1}; };
  await assert.rejects(createLogoPreview(file(),during.signal,started),{name:"AbortError"}); assert.equal(started.released.length,1);
});
test("Lecture en cours ou logo refusé : soumission bloquée jusqu’au choix explicite", () => {
  for (const status of [{status:"loading"},{status:"error",message:"Fichier refusé"}]) {
    const result = prepareGreetingDraft("Atelier",status); assert.equal(result.ok,false); assert.equal(result.field,"logo");
  }
});
