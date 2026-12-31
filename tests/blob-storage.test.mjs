import test from "node:test";
import assert from "node:assert/strict";
import { Buffer, File } from "node:buffer";
import process from "node:process";
import sharp from "sharp";
import { loadSource } from "./helpers/load-source.mjs";
import { createTestValidationHandler, testIssuer } from "./helpers/greeting-signing.mjs";

const { Request, FormData, AbortSignal, AbortController, Response } = globalThis;
const { VercelBlobLogoStorage } = loadSource("src/features/creation/server/vercel-blob-storage.ts");
const { createLogoKey, getLogoStorage } = loadSource("src/features/creation/server/storage.ts");
const createValidationHandler=options=>createTestValidationHandler(options,"confirmed");
const { processLogo } = loadSource("src/features/creation/server/process-logo.ts");
const { submitPersonalization } = loadSource("src/features/creation/submit.ts");
const png = await sharp({create:{width:32,height:16,channels:4,background:{r:200,g:140,b:70,alpha:.5}}}).png().toBuffer();
const file = () => new File([png],"original.png",{type:"image/png"});
const processed = await processLogo(file());
const input = () => ({...processed,key:createLogoKey(),overwrite:false});
const confirmation = key => ({pathname:key,url:"https://confirmed.public.blob.vercel-storage.com/"+key,contentType:"image/webp"});
function request(logo=file()) {
  const body=new FormData();body.append("name","Atelier de test");if(logo)body.append("logo",logo);
  return new Request("https://example.test/api/creation/validate",{method:"POST",body});
}

test("Blob : store obligatoire, configuration statique refusée et résolution OIDC laissée au SDK",()=>{
  for(const environment of[{}, {VERCEL_OIDC_TOKEN:"UNIT_TEST_OIDC"},{BLOB_STORE_ID:" ",VERCEL_OIDC_TOKEN:"UNIT_TEST_OIDC"},{BLOB_READ_WRITE_TOKEN:"  "},
    {BLOB_READ_WRITE_TOKEN:"UNIT_TEST_STATIC_FORBIDDEN"},
    {BLOB_STORE_ID:"store_unit",BLOB_READ_WRITE_TOKEN:"UNIT_TEST_STATIC_FORBIDDEN"},
    {BLOB_STORE_ID:"store_unit",VERCEL_OIDC_TOKEN:"UNIT_TEST_OIDC",BLOB_READ_WRITE_TOKEN:"UNIT_TEST_STATIC_FORBIDDEN"},
  ])assert.equal(getLogoStorage(environment),null);
  for(const environment of[
    {BLOB_STORE_ID:"store_unit"},
    {BLOB_STORE_ID:"store_unit",VERCEL_OIDC_TOKEN:"UNIT_TEST_OIDC"},
    {BLOB_STORE_ID:"store_unit",VERCEL_OIDC_TOKEN:"UNIT_TEST_OIDC",BLOB_READ_WRITE_TOKEN:"  "},
  ])assert.ok(getLogoStorage(environment) instanceof VercelBlobLogoStorage);
});
test("Blob : seuls les octets réencodés sont transmis, accès public et écrasement interdit",async()=>{
  const value=input();let args;
  const storage=new VercelBlobLogoStorage(async(...values)=>{args=values;return confirmation(value.key);});
  const result=await storage.put(value);
  assert.equal(args[0],value.key);assert.equal(args[1],processed.data);assert.notDeepEqual(args[1],png);
  for(const option of["token","oidcToken","storeId"])assert.equal(option in args[2],false,"La résolution des identifiants est laissée au SDK");
  assert.equal(args[2].access,"public");assert.equal(args[2].contentType,"image/webp");
  assert.equal(args[2].addRandomSuffix,false);assert.equal(args[2].allowOverwrite,false);assert.ok(args[2].abortSignal instanceof AbortSignal);
  assert.deepEqual(result,{status:"stored",key:value.key,url:confirmation(value.key).url});
});
test("Blob : original, chemin client, dépassement et demande d’écrasement rejetés avant SDK",async()=>{
  let calls=0;const storage=new VercelBlobLogoStorage(async()=>{calls++;});
  for(const invalid of[{data:png,bytes:png.length},{key:"../../logo.webp"},{bytes:1_000_001},{overwrite:true},{contentType:"image/png"},{data:Buffer.alloc(0),bytes:0}]) {
    await assert.rejects(storage.put({...input(),...invalid}),/invalide/);
  }
  assert.equal(calls,0);
});

test("Blob : compensation limitée à l’URL confirmée, aucune option de token ni suppression par préfixe",async t=>{
  const value=input(),stored={status:"stored",key:value.key,url:confirmation(value.key).url};let args;
  const storage=new VercelBlobLogoStorage(async()=>confirmation(value.key),async(...values)=>{args=values;});
  await storage.remove(stored);assert.equal(args[0],stored.url);assert.ok(args[1].abortSignal instanceof AbortSignal);
  for(const name of["token","oidcToken","storeId"])assert.equal(name in args[1],false);
  args=undefined;
  for(const invalid of[{...stored,key:"../other"},{...stored,url:"https://example.test/logo.webp"}])await assert.rejects(storage.remove(invalid),/non autorisée/);
  const previous=process.env.BLOB_READ_WRITE_TOKEN;t.after(()=>{if(previous===undefined)delete process.env.BLOB_READ_WRITE_TOKEN;else process.env.BLOB_READ_WRITE_TOKEN=previous;});
  process.env.BLOB_READ_WRITE_TOKEN="UNIT_TEST_STATIC_FORBIDDEN";
  await assert.rejects(storage.remove(stored),/non autorisée/);assert.equal(args,undefined);
});
test("Blob : résultat absent, URL privée/étrangère, clé ou type incohérents ne confirment rien",async()=>{
  const value=input(),good=confirmation(value.key);
  for(const result of[undefined,{}, {...good,url:undefined},{...good,url:"http://confirmed.public.blob.vercel-storage.com/"+value.key},
    {...good,url:"https://example.test/"+value.key},{...good,url:"https://store.private.blob.vercel-storage.com/"+value.key},
    {...good,url:good.url+"?token=secret"},{...good,pathname:createLogoKey()},{...good,contentType:"image/png"}]) {
    await assert.rejects(new VercelBlobLogoStorage(async()=>result).put(value),/confirmation/);
  }
});
test("API : aucune réponse de succès avant confirmation effective de l’adaptateur",async()=>{
  let started,release;const began=new Promise(resolve=>{started=resolve;});const wait=new Promise(resolve=>{release=resolve;});let settled=false;
  const storage=new VercelBlobLogoStorage(async key=>{started();await wait;return confirmation(key);});
  const pending=createValidationHandler({storage})(request()).then(value=>{settled=true;return value;});
  await began;assert.equal(settled,false);release();const result=await(await pending).json();
  assert.equal(result.ok,true);assert.equal(result.pageCreated,true);assert.equal(result.data.logo.storage.url,confirmation(result.data.logo.storage.key).url);
});
test("API : panne, quota, conflit, délai et absence de confirmation ne produisent jamais de faux succès",async()=>{
  for(const failure of["network","quota","conflict","timeout","missing-receipt"]) {
    const storage=failure==="missing-receipt"?{put:async()=>undefined}:new VercelBlobLogoStorage(async()=>{throw new Error("SECRET_"+failure);});
    const response=await createValidationHandler({storage})(request());assert.equal(response.status,503);
    const result=await response.json();assert.equal(result.ok,false);assert.equal(result.error.code,"STORAGE_UNAVAILABLE");assert.ok(result.error.fields.logo);assert.equal("data"in result,false);assert.doesNotMatch(JSON.stringify(result),/SECRET_|UNIT_TEST_TOKEN/);
  }
});
test("API : images invalides refusées sans aucun appel de stockage",async()=>{
  let calls=0;const handler=createValidationHandler({storage:{put:async()=>{calls++;}}});
  for(const bytes of[Buffer.alloc(0),Buffer.from("<svg/>"),png.subarray(0,33)]) {
    const response=await handler(request(new File([bytes],"fake.png",{type:"image/png"})));assert.equal(response.status,422);assert.equal((await response.json()).ok,false);
  }
  assert.equal(calls,0);
});
test("Client : URL confirmée conservée, succès avec logo non enregistré ou URL absente refusé",async()=>{
  const key=createLogoKey(),data={name:"Atelier",logo:{format:"webp",contentType:"image/webp",width:32,height:16,bytes:100,storage:{status:"stored",key,url:confirmation(key).url}}};
  const greeting=testIssuer("confirmed").issue(data.name,data.logo.storage.url);
  const send=storage=>submitPersonalization({name:"Atelier"},new AbortController().signal,async()=>Response.json({ok:true,status:"created",pageCreated:true,greeting,data:{...data,logo:{...data.logo,storage}}}));
  assert.equal((await send(data.logo.storage)).data.logo.storage.url,confirmation(key).url);
  for(const storage of[{status:"unavailable"},{status:"stored",key},{status:"stored",key,url:"javascript:alert(1)"}]) await assert.rejects(send(storage),/indisponible/);
});
