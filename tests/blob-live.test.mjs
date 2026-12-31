import test from "node:test";
import assert from "node:assert/strict";
import { Buffer, File } from "node:buffer";
import process from "node:process";
import nextEnv from "@next/env";
import { head, del } from "@vercel/blob";
import sharp from "sharp";
import { loadSource } from "./helpers/load-source.mjs";

const { Request, FormData, fetch, AbortSignal } = globalThis;
nextEnv.loadEnvConfig(process.cwd(),true,{info(){},error(){}});
const token=process.env.BLOB_READ_WRITE_TOKEN?.trim();
const confirmedTestStore=process.env.HNY_BLOB_TEST_STORE==="true";
const skip=!token?"BLOB_READ_WRITE_TOKEN absent : aucun upload réel effectué":!confirmedTestStore?"Store de test à confirmer avec HNY_BLOB_TEST_STORE=true":"";

test("Blob réel : API, URL publique, octets WebP, anti-écrasement et nettoyage du seul fichier de test",{skip:skip||false,timeout:90_000},async t=>{
  const { createValidationHandler }=loadSource("src/features/creation/server/validate.ts");
  const { VercelBlobLogoStorage }=loadSource("src/features/creation/server/vercel-blob-storage.ts");
  const { processLogo }=loadSource("src/features/creation/server/process-logo.ts");
  const { isStoredLogo }=loadSource("src/features/creation/contract.ts");
  const image=await sharp({create:{width:32,height:16,channels:4,background:{r:180,g:120,b:60,alpha:.5}}}).png().toBuffer();
  const file=new File([image],"recette.png",{type:"image/png"});
  const processed=await processLogo(file),storage=new VercelBlobLogoStorage(token);
  const body=new FormData();body.append("name","Recette technique Blob");body.append("logo",file);
  let stored;
  try {
    const response=await createValidationHandler({storage})(new Request("https://example.test/api/creation/validate",{method:"POST",body}));
    const result=await response.json();assert.equal(response.status,200);assert.equal(result.ok,true);assert.equal(result.pageCreated,false);
    stored=result.data.logo.storage;assert.ok(isStoredLogo(stored));
    t.after(async()=>{
      try { await del(stored.url,{token,abortSignal:AbortSignal.timeout(15_000)});t.diagnostic("Fichier UUID créé par cette recette supprimé ; le cache CDN peut subsister."); }
      catch { throw new Error("Nettoyage du fichier de recette non confirmé : retirer uniquement son URL de test dans le dashboard Blob."); }
    });
    t.diagnostic("URL réellement confirmée : "+stored.url);
    const metadata=await head(stored.url,{token,abortSignal:AbortSignal.timeout(15_000)});
    assert.equal(metadata.url,stored.url);assert.equal(metadata.pathname,stored.key);assert.equal(metadata.contentType,"image/webp");assert.equal(metadata.size,processed.bytes);
    const publicResponse=await fetch(stored.url,{redirect:"error",signal:AbortSignal.timeout(15_000)});
    assert.equal(publicResponse.status,200);assert.match(publicResponse.headers.get("content-type"),/^image\/webp/);
    const downloaded=Buffer.from(await publicResponse.arrayBuffer());assert.deepEqual(downloaded,processed.data);
    assert.equal((await sharp(downloaded).metadata()).format,"webp");
    await assert.rejects(storage.put({...processed,key:stored.key,overwrite:false}));
  } catch {
    // Les erreurs brutes du SDK ou de fetch peuvent porter des informations de connexion.
    throw new Error("Recette réelle Blob échouée : vérifier la configuration du store de test, l’accès public et le réseau. Aucun succès réel n’est certifié.");
  }
});
