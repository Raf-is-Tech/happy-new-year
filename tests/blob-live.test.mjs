import test from "node:test";
import assert from "node:assert/strict";
import { Buffer, File } from "node:buffer";
import process from "node:process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import nextEnv from "@next/env";
import { head, BlobNotFoundError } from "@vercel/blob";
import sharp from "sharp";
import { loadSource } from "./helpers/load-source.mjs";
import { createTestValidationHandler, signingEnvironment, testNow } from "./helpers/greeting-signing.mjs";

const { Request, FormData, AbortSignal, Headers, URL } = globalThis;
nextEnv.loadEnvConfig(process.cwd(),true,{info(){},error(){}});
const { getLogoStorage }=loadSource("src/features/creation/server/storage.ts");
const storage=getLogoStorage();
const confirmedLiveTest=process.env.HNY_BLOB_LIVE_TEST==="true";
const skip=!storage?"Configuration OIDC exclusive absente ou invalide : aucun upload réel effectué":!confirmedLiveTest?"Recette distante à activer explicitement avec HNY_BLOB_LIVE_TEST=true":"";

test("Blob réel : API, URL publique, octets WebP, anti-écrasement et nettoyage du seul fichier de test",{skip:skip||false,timeout:90_000},async t=>{
  const { processLogo }=loadSource("src/features/creation/server/process-logo.ts");
  const { isStoredLogo }=loadSource("src/features/creation/contract.ts");
  const { verifyGreetingToken }=loadSource("src/features/greetings/server/signed-greeting.ts");
  const image=await sharp({create:{width:32,height:16,channels:4,background:{r:180,g:120,b:60,alpha:.5}}}).png().toBuffer();
  const file=new File([image],"recette.png",{type:"image/png"});
  const processed=await processLogo(file);
  const body=new FormData();body.append("name","Recette technique Blob");body.append("logo",file);
  let stored;
  const report={authentication:"OIDC",staticTokenPresent:!!process.env.BLOB_READ_WRITE_TOKEN?.trim(),providerRequests:[],creationHttpStatus:null,creationErrorCode:null,uploadConfirmed:false,linkSignedAndVerified:false,httpStatus:null,webpValid:false,bytesMatch:false,uuidValid:false,overwriteRejected:false,cleanupConfirmed:false,absenceAfterCleanupConfirmed:false};
  const originalFetch=globalThis.fetch;
  // Observation uniquement : chaque requête passe au vrai fetch, sans réponse simulée.
  globalThis.fetch=async(url,options)=>{
    const target=new URL(typeof url==="string"||url instanceof URL?url:url.url);
    if(target.origin!=="https://vercel.com"||!target.pathname.startsWith("/api/blob"))return originalFetch(url,options);
    const headers=new Headers(options?.headers),token=process.env.VERCEL_OIDC_TOKEN,storeId=process.env.BLOB_STORE_ID?.replace(/^store_/,"");
    const oidcUsed=!!token&&headers.get("authorization")==="Bearer "+token;
    const correctStore=headers.get("x-vercel-blob-store-id")===storeId;
    if(!oidcUsed||!correctStore||process.env.BLOB_READ_WRITE_TOKEN?.trim())throw new Error("Authentification OIDC exclusive non confirmée avant envoi.");
    const response=await originalFetch(url,options);
    let errorCode=null;
    if(!response.ok){try{const data=await response.clone().json();if(/^[a-z_]+$/.test(data.error?.code||""))errorCode=data.error.code;}catch{ /* Aucun détail brut du fournisseur dans le rapport. */ }}
    report.providerRequests.push({method:options?.method||"GET",status:response.status,oidcUsed,correctStore,errorCode});
    return response;
  };
  t.after(async()=>{
    try {
      if(stored){
        await storage.remove(stored);report.cleanupConfirmed=true;
        try{await head(stored.url,{abortSignal:AbortSignal.timeout(15_000)});}
        catch(error){if(error instanceof BlobNotFoundError)report.absenceAfterCleanupConfirmed=true;else throw error;}
        t.diagnostic("Suppression du seul UUID de recette confirmée par Blob ; le cache public peut subsister.");
      }
    }catch{throw new Error("Nettoyage ou vérification du nettoyage non confirmé : inspecter le seul fichier UUID créé par cette recette dans le dashboard Blob.");}
    finally{
      globalThis.fetch=originalFetch;
      const directory=join(process.cwd(),"artifacts/p032-oidc-certification");mkdirSync(directory,{recursive:true});
      writeFileSync(join(directory,"certification.json"),JSON.stringify(report,null,2));
    }
  });
  try {
    assert.equal(report.staticTokenPresent,false);
    const response=await createTestValidationHandler({storage},process.env.BLOB_STORE_ID?.replace(/^store_/,""))(new Request("https://example.test/api/creation/validate",{method:"POST",body}));
    const result=await response.json();report.creationHttpStatus=response.status;report.creationErrorCode=/^[A-Z_]+$/.test(result.error?.code||"")?result.error.code:null;assert.equal(response.status,200);assert.equal(result.ok,true);assert.equal(result.pageCreated,true);
    stored=result.data.logo.storage;assert.ok(isStoredLogo(stored));
    report.uploadConfirmed=true;report.uuidValid=/^2026-2027\/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.webp$/.test(stored.key);assert.equal(report.uuidValid,true);
    const signed=verifyGreetingToken(new URL(result.greeting.url).pathname.slice("/voeux/".length),signingEnvironment(process.env.BLOB_STORE_ID?.replace(/^store_/,"")),testNow);
    report.linkSignedAndVerified=signed.name===result.data.name&&signed.logo===stored.url;assert.equal(report.linkSignedAndVerified,true);
    assert.equal(new URL(stored.url).hostname,process.env.BLOB_STORE_ID.replace(/^store_/,"").toLowerCase()+".public.blob.vercel-storage.com");
    t.diagnostic("URL publique réellement confirmée par Blob (valeur non affichée).");
    const metadata=await head(stored.url,{abortSignal:AbortSignal.timeout(15_000)});
    assert.equal(metadata.url,stored.url);assert.equal(metadata.pathname,stored.key);assert.equal(metadata.contentType,"image/webp");assert.equal(metadata.size,processed.bytes);
    const publicResponse=await globalThis.fetch(stored.url,{redirect:"error",signal:AbortSignal.timeout(15_000)});
    report.httpStatus=publicResponse.status;
    assert.equal(publicResponse.status,200);assert.match(publicResponse.headers.get("content-type"),/^image\/webp/);
    const downloaded=Buffer.from(await publicResponse.arrayBuffer());assert.deepEqual(downloaded,processed.data);report.bytesMatch=true;
    const decoded=await sharp(downloaded).raw().toBuffer({resolveWithObject:true});assert.equal(decoded.info.width,processed.width);assert.equal(decoded.info.height,processed.height);
    assert.equal((await sharp(downloaded).metadata()).format,"webp");report.webpValid=true;
    await assert.rejects(storage.put({...processed,key:stored.key,overwrite:false}),error=>/already exists|already_exists|overwrite|precondition/i.test(error.message));report.overwriteRejected=true;
  } catch {
    // Les erreurs brutes du SDK ou de fetch peuvent porter des informations de connexion.
    throw new Error("Recette réelle Blob échouée : vérifier la configuration du store de test, l’accès public et le réseau. Aucun succès réel n’est certifié.");
  }
});
