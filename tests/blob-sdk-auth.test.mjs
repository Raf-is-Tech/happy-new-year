import test from "node:test";
import assert from "node:assert/strict";
import { AsyncLocalStorage } from "node:async_hooks";
import { Buffer, File } from "node:buffer";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { loadSource } from "./helpers/load-source.mjs";
import { createTestValidationHandler } from "./helpers/greeting-signing.mjs";

const { Response, Request, FormData, Headers, URL }=globalThis;
const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const { getLogoStorage, createLogoKey }=loadSource("src/features/creation/server/storage.ts");
const createValidationHandler=options=>createTestValidationHandler(options,"oidcunit");
const { processLogo }=loadSource("src/features/creation/server/process-logo.ts");
const original=await sharp({create:{width:32,height:16,channels:4,background:{r:180,g:120,b:60,alpha:.5}}}).png().toBuffer();
const file=()=>new File([original],"test.png",{type:"image/png"});
const processed=await processLogo(file());
const input=()=>({...processed,key:createLogoKey(),overwrite:false});
const envNames=["BLOB_STORE_ID","VERCEL_OIDC_TOKEN","VERCEL_OIDC_TOKEN_FILE","BLOB_READ_WRITE_TOKEN","VERCEL_BLOB_RETRIES"];
// Données synthétiques : seul fetch est simulé, le vrai SDK 3.0.1 construit la requête.
const oidc=suffix=>[Buffer.from(JSON.stringify({alg:"RS256",typ:"JWT"})).toString("base64url"),Buffer.from(JSON.stringify({sub:"UNIT_TEST_ONLY",exp:Math.floor(Date.now()/1000)+3600})).toString("base64url"),suffix].join(".");
const staticToken="UNIT_TEST_STATIC_FORBIDDEN";
function request(logo=file()) {
  const body=new FormData();body.append("name","Atelier de test");if(logo)body.append("logo",logo);
  return new Request("https://example.test/api/creation/validate",{method:"POST",body});
}
function setup(t,environment={},failure) {
  const previous=Object.fromEntries(envNames.map(name=>[name,process.env[name]]));
  const previousDirectory=process.cwd(),contextKey=Symbol.for("@vercel/request-context"),previousContext=globalThis[contextKey];
  const isolated=mkdtempSync(join(tmpdir(),"hny-blob-sdk-test-"));
  // Empêcher le SDK de lire/rafraîchir les identifiants CLI réels du projet pendant les tests.
  for(let directory=isolated;directory!==dirname(directory);directory=dirname(directory))assert.equal(existsSync(join(directory,".vercel")),false);
  process.chdir(isolated);delete globalThis[contextKey];
  for(const name of envNames)delete process.env[name];
  Object.assign(process.env,{VERCEL_BLOB_RETRIES:"0",...environment});
  t.after(()=>{
    process.chdir(previousDirectory);
    if(previousContext===undefined)delete globalThis[contextKey];else globalThis[contextKey]=previousContext;
    for(const name of envNames){if(previous[name]===undefined)delete process.env[name];else process.env[name]=previous[name];}
    assert.ok(resolve(isolated).startsWith(resolve(tmpdir())+sep));
    assert.ok(isolated.split(sep).at(-1).startsWith("hny-blob-sdk-test-"));
    rmSync(isolated,{recursive:true,force:true});
  });
  const calls=[];
  t.mock.method(globalThis,"fetch",async(url,init)=>{
    const target=new URL(url),headers=new Headers(init.headers);
    assert.equal(target.origin,"https://vercel.com");assert.equal(target.pathname,"/api/blob/");assert.equal(init.method,"PUT");
    calls.push({headers,body:init.body});
    if(failure==="network")throw new TypeError("fetch failed");
    if(failure)return Response.json({error:{code:"forbidden",message:"UNIT_TEST_PRIVATE_DETAIL"}},{status:403});
    const key=target.searchParams.get("pathname"),publicUrl="https://oidcunit.public.blob.vercel-storage.com/"+key;
    return Response.json({pathname:key,url:publicUrl,downloadUrl:publicUrl+"?download=1",contentType:"image/webp",contentDisposition:"inline",etag:"unit-test-etag"});
  });
  return calls;
}

test("Compatibilité : dépendance directe, lockfile et SDK installé restent exactement en 3.0.1",()=>{
  const json=path=>JSON.parse(readFileSync(join(root,path),"utf8"));
  assert.equal(json("package.json").dependencies["@vercel/blob"],"3.0.1");
  assert.equal(json("package-lock.json").packages["node_modules/@vercel/blob"].version,"3.0.1");
  assert.equal(json("node_modules/@vercel/blob/package.json").version,"3.0.1");
});
test("SDK réel : OIDC sans read-write, store normalisé et WebP serveur uniquement",async t=>{
  const token=oidc("UNIT_TEST_OIDC"),calls=setup(t,{BLOB_STORE_ID:"store_oidcunit",VERCEL_OIDC_TOKEN:token});
  const value=input(),result=await getLogoStorage().put(value);
  assert.equal(calls.length,1);assert.equal(calls[0].headers.get("authorization"),"Bearer "+token);assert.equal(calls[0].headers.get("x-vercel-blob-store-id"),"oidcunit");
  assert.equal(calls[0].headers.get("x-vercel-blob-access"),"public");assert.equal(calls[0].headers.get("x-content-type"),"image/webp");
  assert.equal(calls[0].headers.get("x-allow-overwrite"),"0");assert.equal(calls[0].headers.get("x-add-random-suffix"),"0");
  assert.deepEqual(calls[0].body,processed.data);assert.notDeepEqual(calls[0].body,original);assert.equal(result.url,"https://oidcunit.public.blob.vercel-storage.com/"+value.key);
});

for(const source of["headers","oidcToken"])test("API Vercel : OIDC depuis le contexte "+source+", sans variable de jeton",async t=>{
  const calls=setup(t,{BLOB_STORE_ID:"store_oidcunit"}),token=oidc("UNIT_TEST_REQUEST_CONTEXT");
  const context=source==="headers"?{headers:{"x-vercel-oidc-token":token}}:{oidcToken:token};
  const handler=createValidationHandler();
  globalThis[Symbol.for("@vercel/request-context")]={get:()=>context};
  assert.equal(process.env.VERCEL_OIDC_TOKEN,undefined);
  const response=await handler(request()),result=await response.json();
  assert.equal(response.status,200);assert.equal(result.ok,true);assert.equal(result.data.logo.storage.status,"stored");assert.equal(result.pageCreated,true);
  assert.equal(calls.length,1);assert.equal(calls[0].headers.get("authorization"),"Bearer "+token);
  assert.equal(calls[0].headers.get("x-vercel-blob-store-id"),"oidcunit");
  assert.deepEqual(calls[0].body,processed.data);assert.equal(JSON.stringify(result).includes(token),false);
});

test("API Vercel : requêtes concurrentes, jetons isolés et prioritaires sur la variable locale",async t=>{
  const local=oidc("UNIT_TEST_ENV_LOWER_PRIORITY"),first=oidc("UNIT_TEST_CONTEXT_FIRST"),second=oidc("UNIT_TEST_CONTEXT_SECOND");
  const calls=setup(t,{BLOB_STORE_ID:"store_oidcunit",VERCEL_OIDC_TOKEN:local}),contexts=new AsyncLocalStorage();
  const handler=createValidationHandler();
  globalThis[Symbol.for("@vercel/request-context")]={get:()=>contexts.getStore()};
  const responses=await Promise.all([first,second].map(token=>contexts.run({headers:{"x-vercel-oidc-token":token}},()=>handler(request()))));
  for(const response of responses){assert.equal(response.status,200);assert.equal((await response.json()).ok,true);}
  assert.equal(calls.length,2);
  assert.deepEqual(new Set(calls.map(call=>call.headers.get("authorization"))),new Set(["Bearer "+first,"Bearer "+second]));
});

test("API : store présent sans OIDC du runtime, un en-tête client ne suffit pas et aucun faux succès",async t=>{
  const calls=setup(t,{BLOB_STORE_ID:"store_oidcunit"}),handler=createValidationHandler();
  const forged=oidc("UNIT_TEST_UNTRUSTED_CLIENT");
  for(const withClientHeader of[false,true]){
    const input=request();if(withClientHeader)input.headers.set("x-vercel-oidc-token",forged);
    const response=await handler(input),result=await response.json();
    assert.equal(response.status,503);assert.equal(result.ok,false);assert.equal(result.error.code,"STORAGE_UNAVAILABLE");
    assert.equal("data"in result,false);assert.equal(JSON.stringify(result).includes(forged),false);
  }
  const without=await handler(request(null));assert.equal(without.status,200);assert.equal((await without.json()).data.logo,null);
  assert.equal(calls.length,0);
});

test("OIDC exclusif : token statique refusé même si le contexte Vercel contient un jeton",async t=>{
  const calls=setup(t,{BLOB_STORE_ID:"store_oidcunit",BLOB_READ_WRITE_TOKEN:staticToken});
  globalThis[Symbol.for("@vercel/request-context")]={get:()=>({oidcToken:oidc("UNIT_TEST_STATIC_CONTEXT")})};
  assert.equal(getLogoStorage(),null);
  const response=await createValidationHandler()(request());
  assert.equal(response.status,503);assert.equal((await response.json()).error.code,"STORAGE_NOT_CONFIGURED");assert.equal(calls.length,0);
});
test("OIDC exclusif : configuration mixte refusée avant tout appel SDK",async t=>{
  const calls=setup(t,{BLOB_STORE_ID:"oidcunit",VERCEL_OIDC_TOKEN:oidc("UNIT_TEST_PRIORITY"),BLOB_READ_WRITE_TOKEN:staticToken});
  assert.equal(getLogoStorage(),null);const response=await createValidationHandler()(request());
  assert.equal(response.status,503);assert.equal((await response.json()).error.code,"STORAGE_NOT_CONFIGURED");assert.equal(calls.length,0);
});
test("OIDC exclusif : aucun repli statique lorsque la paire OIDC est absente",t=>{
  const calls=setup(t,{BLOB_READ_WRITE_TOKEN:staticToken});assert.equal(getLogoStorage(),null);assert.equal(calls.length,0);
});
test("OIDC exclusif : ajout tardif d’un token statique refusé par l’adaptateur",async t=>{
  const calls=setup(t,{BLOB_STORE_ID:"store_oidcunit",VERCEL_OIDC_TOKEN:oidc("UNIT_TEST_PARTIAL")}),storage=getLogoStorage();
  process.env.BLOB_READ_WRITE_TOKEN=staticToken;await assert.rejects(storage.put(input()),/exclusivement OIDC/);assert.equal(calls.length,0);
});
test("API : absence de credentials, erreur explicite avec logo et succès sans logo, aucun réseau",async t=>{
  const calls=setup(t);assert.equal(getLogoStorage(),null);const handler=createValidationHandler();
  const response=await handler(request());assert.equal(response.status,503);assert.equal((await response.json()).error.code,"STORAGE_NOT_CONFIGURED");
  const without=await handler(request(null));assert.equal(without.status,200);assert.equal((await without.json()).data.logo,null);assert.equal(calls.length,0);
});
test("SDK réel : renouvellement du jeton lu à chaque upload, sans recréer l’adaptateur",async t=>{
  const first=oidc("UNIT_TEST_FIRST"),second=oidc("UNIT_TEST_SECOND"),calls=setup(t,{BLOB_STORE_ID:"store_oidcunit",VERCEL_OIDC_TOKEN:first});
  const storage=getLogoStorage();await storage.put(input());process.env.VERCEL_OIDC_TOKEN=second;await storage.put(input());
  assert.equal(calls[0].headers.get("authorization"),"Bearer "+first);assert.equal(calls[1].headers.get("authorization"),"Bearer "+second);
});
test("API : credentials résolus à la requête, après initialisation du handler",async t=>{
  const calls=setup(t),handler=createValidationHandler();process.env.BLOB_STORE_ID="store_oidcunit";process.env.VERCEL_OIDC_TOKEN=oidc("UNIT_TEST_LATE");
  const response=await handler(request());assert.equal(response.status,200);assert.equal((await response.json()).data.logo.storage.status,"stored");
  delete process.env.BLOB_STORE_ID;delete process.env.VERCEL_OIDC_TOKEN;
  const unavailable=await handler(request());assert.equal(unavailable.status,503);assert.equal((await unavailable.json()).error.code,"STORAGE_NOT_CONFIGURED");assert.equal(calls.length,1);
});
for(const source of["environment","request-context"])for(const failure of["forbidden","network"])test("SDK réel : échec "+failure+" via "+source+" sans faux succès ni fuite de credentials",async t=>{
  const token=oidc("UNIT_TEST_FAILURE"),calls=setup(t,{BLOB_STORE_ID:"store_oidcunit",...(source==="environment"?{VERCEL_OIDC_TOKEN:token}:{})},failure);
  if(source==="request-context")globalThis[Symbol.for("@vercel/request-context")]={get:()=>({headers:{"x-vercel-oidc-token":token}})};
  const response=await createValidationHandler()(request());assert.equal(response.status,503);const result=await response.json();
  assert.equal(result.ok,false);assert.equal(result.error.code,"STORAGE_UNAVAILABLE");assert.ok(result.error.fields.logo);assert.equal("data"in result,false);
  assert.equal(calls.length,1);assert.equal(calls[0].headers.get("authorization"),"Bearer "+token);
  for(const secret of[token,staticToken,"UNIT_TEST_PRIVATE_DETAIL"])assert.equal(JSON.stringify(result).includes(secret),false);
});
