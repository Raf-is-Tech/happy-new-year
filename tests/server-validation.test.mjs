import test from "node:test";
import assert from "node:assert/strict";
import { Buffer, File } from "node:buffer";
import { randomBytes } from "node:crypto";
import { crc32 } from "node:zlib";
import { setTimeout as sleep } from "node:timers/promises";
import sharp from "sharp";
import { loadSource } from "./helpers/load-source.mjs";
import { createTestValidationHandler as createValidationHandler } from "./helpers/greeting-signing.mjs";

const { Request, Response, FormData, AbortController, ReadableStream } = globalThis;
const { processLogo, outputLimits } = loadSource("src/features/creation/server/process-logo.ts");
const { readPersonalization, requestLimits } = loadSource("src/features/creation/server/request.ts");
const { createLogoKey, getLogoStorage } = loadSource("src/features/creation/server/storage.ts");
const { submitPersonalization } = loadSource("src/features/creation/submit.ts");
const { validateName } = loadSource("src/features/creation/validation.ts");
const base = "https://example.test/api/creation/validate";
const picture = (width=120,height=60) => sharp({create:{width,height,channels:4,background:{r:42,g:80,b:120,alpha:.5}}});
const png = await picture().png().toBuffer();
function logo(data=png,type="image/png",name="test.png") { return new File([data],name,{type}); }
function request(name,file,headers={}) {
  const body=new FormData(); if(name!==undefined) body.append("name",name); if(file!==undefined) body.append("logo",file);
  return new Request(base,{method:"POST",body,headers:{origin:"https://example.test",...headers}});
}
// Confirmation fictive réservée aux tests unitaires, jamais à l’application.
const confirmedStorage = {put:async input=>({status:"stored",key:input.key,url:"https://unit-test.public.blob.vercel-storage.com/"+input.key})};
const validHandler = () => createValidationHandler({storage:confirmedStorage});

test("Serveur : nom absent, vide, blanc, non textuel, balises et contrôles refusés",async()=>{
  for(const name of [undefined,"","  ",logo(),"<b>ETS</b>","<script>alert(1)</script>","Froid\0Paris","\u200d","\ud800"]){
    const response=await validHandler()(request(name));assert.equal(response.status,422,String(name));const result=await response.json();assert.equal(result.ok,false);assert.ok(result.error.fields.name);
  }
});
test("Serveur : espaces externes et NFC, accents et écritures légitimes préservés",async()=>{
  for(const[name,expected]of[["  E\u0301lectricité & Froid  ","Électricité & Froid"],["  شركة الأمل  ","شركة الأمل"],["👨‍👩‍👧‍👦 Atelier","👨‍👩‍👧‍👦 Atelier"]]){
    const response=await validHandler()(request(name));assert.equal(response.status,200);const body=await response.json();assert.equal(body.data.name,expected);assert.equal(body.data.logo,null);assert.equal(body.pageCreated,true);
  }
});
test("Serveur : frontière des 100 graphèmes et borne de transport du nom",async()=>{
  for(const character of ["é","👨‍👩‍👧‍👦"]){assert.equal((await validHandler()(request(character.repeat(100)))).status,200);assert.equal((await validHandler()(request(character.repeat(101)))).status,422);}
  assert.ok(validateName("A"+"\u0301".repeat(9000)));
});
for(const format of["png","jpeg","webp"]){test("Logo "+format+" : vrai décodage, réencodage WebP et transparence",async()=>{
  const original=await picture()[format]().toBuffer(),processed=await processLogo(logo(original,"image/"+format,"test."+format));
  const metadata=await sharp(processed.data).metadata();assert.equal(metadata.format,"webp");assert.equal(processed.width,120);assert.equal(processed.height,60);assert.ok(processed.bytes<=300000);assert.notDeepEqual(processed.data,original);
  if(format!=="jpeg")assert.equal(metadata.hasAlpha,true);
});}
test("Extension, MIME et nom de chemin trompeurs ignorés au profit des octets",async()=>{
  for(const[name,type]of[["../../danger.html","text/html"],["image.svg","image/svg+xml"],["photo.jpeg","image/jpeg"],["sans-extension",""]]){
    const processed=await processLogo(logo(png,type,name));assert.equal((await sharp(processed.data).metadata()).format,"webp");
  }
  await assert.rejects(processLogo(logo(Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>"),"image/png","fake.png")),error=>error.status===422);
});
test("Fichiers vides, corrompus et formats non autorisés refusés",async()=>{
  const gif=await picture().gif().toBuffer();
  for(const data of[Buffer.alloc(0),Buffer.from("pas une image"),png.subarray(0,33),gif])await assert.rejects(processLogo(logo(data)),error=>error.status===422);
});
test("Images animées WebP et PNG refusées avant publication",async()=>{
  const raw=Buffer.alloc(2*4*4);for(let i=0;i<raw.length;i+=4){raw[i]=i<16?255:0;raw[i+2]=i<16?0:255;raw[i+3]=255;}
  const animation=await sharp(raw,{raw:{width:2,height:4,channels:4,pageHeight:2}}).webp({loop:0,delay:[100,100]}).toBuffer();
  assert.equal((await sharp(animation).metadata()).pages,2);
  await assert.rejects(processLogo(logo(animation,"image/webp")),error=>error.status===422);
  const apng=Buffer.concat([png.subarray(0,33),Buffer.from([0,0,0,8,97,99,84,76,0,0,0,2,0,0,0,0,0,0,0,0]),png.subarray(33)]);
  await assert.rejects(processLogo(logo(apng)),error=>error.status===422);
});
test("Taille originale, dimensions et 8 mégapixels contrôlés",async()=>{
  await assert.rejects(processLogo(logo(Buffer.alloc(2000001))),error=>error.status===413);
  for(const[w,h]of[[4097,1],[1,4097],[3000,3000]]){
    const data=await picture(w,h).png().toBuffer();assert.ok(data.length<2000000);await assert.rejects(processLogo(logo(data)),error=>error.status===422);
  }
});
test("Dimensions extrêmes dans un petit fichier : limite native avant décompression",async()=>{
  const data=Buffer.from(png);data.writeUInt32BE(100000,16);data.writeUInt32BE(100000,20);
  data.writeUInt32BE(crc32(data.subarray(12,29)),29);
  await assert.rejects(sharp(data,{limitInputPixels:8000000}).metadata(),/pixel/i);
  await assert.rejects(processLogo(logo(data)),error=>error.status===422);
});
test("Réduction à 1024 pixels, proportions conservées et aucun agrandissement",async()=>{
  const large=await processLogo(logo(await picture(2048,512).png().toBuffer()));assert.equal(large.width,1024);assert.equal(large.height,256);
  const small=await processLogo(logo(await picture(40,20).png().toBuffer()));assert.equal(small.width,40);assert.equal(small.height,20);
});
test("Orientation EXIF appliquée et EXIF/ICC/XMP retirés",async()=>{
  const source=await picture(120,60).withMetadata({orientation:6}).withExif({IFD0:{Artist:"Test privé",Copyright:"Test"}}).withXmp('<x:xmpmeta xmlns:x="adobe:ns:meta/"></x:xmpmeta>').jpeg().toBuffer();
  assert.equal((await sharp(source).metadata()).orientation,6);
  const processed=await processLogo(logo(source,"image/jpeg"));const meta=await sharp(processed.data).metadata();
  assert.equal(processed.width,60);assert.equal(processed.height,120);for(const key of["exif","icc","xmp","iptc","orientation"])assert.equal(meta[key],undefined,key);
});
test("300 Ko est une cible : une sortie plus lourde reste admise sous 1 Mo",async()=>{
  const noisy=await sharp(randomBytes(512*512*3),{raw:{width:512,height:512,channels:3}}).jpeg({quality:90}).toBuffer();
  const processed=await processLogo(logo(noisy,"image/jpeg"));
  assert.ok(processed.bytes>outputLimits.targetBytes);assert.ok(processed.bytes<=outputLimits.bytes);
  const lossless=await sharp(noisy).toColourspace("srgb").webp({lossless:true,effort:4}).toBuffer();
  assert.deepEqual(processed.data,lossless,"Le sans-perte est conservé lorsque la cible reste hors d’atteinte");
});
test("Plafond ferme de 1 Mo : refus plutôt que dégradation excessive du logo",async()=>{
  const noisy=await sharp(randomBytes(1024*1024*3),{raw:{width:1024,height:1024,channels:3}}).jpeg({quality:95}).toBuffer();assert.ok(noisy.length<2000000);
  await assert.rejects(processLogo(logo(noisy,"image/jpeg")),error=>error.status===422&&error.code==="LOGO_OUTPUT_TOO_LARGE");
});
test("API : sans token, logo refusé explicitement et parcours sans logo disponible",async()=>{
  assert.equal(getLogoStorage({}),null);assert.equal(getLogoStorage({BLOB_READ_WRITE_TOKEN:"  "}),null);
  const handler=createValidationHandler({storage:null});
  const response=await handler(request("Atelier",logo()));assert.equal(response.status,503);const result=await response.json();
  assert.equal(result.ok,false);assert.equal(result.error.code,"STORAGE_NOT_CONFIGURED");assert.match(result.error.fields.logo,/pas configuré/);assert.equal("data"in result,false);
  const without=await handler(request("  Atelier  "));assert.equal(without.status,200);assert.equal((await without.json()).data.logo,null);
  assert.equal(response.headers.get("cache-control"),"no-store");assert.equal(response.headers.get("x-content-type-options"),"nosniff");assert.equal(response.headers.has("access-control-allow-origin"),false);
});
test("API : champs dupliqués, inconnus et faux logo textuel refusés",async()=>{
  for(const[key,value]of[["name","Autre nom"],["logo","https://example.test/logo.png"],["logoReference","reference-arbitraire"]]){
    const body=new FormData();body.append("name","Atelier");body.append(key,value);const response=await validHandler()(new Request(base,{method:"POST",body}));assert.ok([400,422].includes(response.status));assert.equal((await response.json()).ok,false);
  }
  const body=new FormData();body.append("name","Atelier");body.append("logo",logo());body.append("logo",logo());assert.equal((await validHandler()(new Request(base,{method:"POST",body}))).status,400);
});
test("API : origine étrangère, type de contenu et multipart malformé refusés",async()=>{
  assert.equal((await validHandler()(request("Atelier",undefined,{origin:"https://evil.test"}))).status,403);
  assert.equal((await validHandler()(request("Atelier",undefined,{"sec-fetch-site":"cross-site"}))).status,403);
  assert.equal((await validHandler()(new Request(base,{method:"POST",headers:{"content-type":"application/json"},body:'{"name":"Atelier"}'}))).status,415);
  assert.equal((await validHandler()(new Request(base,{method:"POST",headers:{"content-type":"multipart/form-data; boundary=absent"},body:"invalide"}))).status,400);
});
test("API : origine publique légitime malgré une URL interne Next.js différente",async()=>{
  const body=new FormData();body.append("name","Atelier");
  const internal=new Request("http://localhost:3120/api/creation/validate",{method:"POST",body,headers:{host:"127.0.0.1:3120",origin:"http://127.0.0.1:3120"}});
  assert.equal((await validHandler()(internal)).status,200);
  for(const origin of["null","http://evil.test","http://example.test","https://example.test/path"]){
    const r=request("Atelier",undefined,{host:"example.test",origin});assert.equal((await validHandler()(r)).status,403);
  }
});
test("API : Content-Length et flux réel plafonnés à 3 Mo",async()=>{
  const headers={"content-type":"multipart/form-data; boundary=test","content-length":"3000001"};assert.equal((await validHandler()(new Request(base,{method:"POST",headers,body:"x"}))).status,413);
  for(const length of[undefined,"1"]){const stream=new ReadableStream({start(controller){controller.enqueue(new Uint8Array(requestLimits.bytes+1));controller.close();}});const r=new Request(base,{method:"POST",headers:{"content-type":"multipart/form-data; boundary=test",...(length?{"content-length":length}:{})},body:stream,duplex:"half"});assert.equal((await validHandler()(r)).status,413);}
});
test("API : lecture lente bornée et flux annulé",async()=>{
  let canceled=false;const body=new ReadableStream({cancel(){canceled=true;}});const r=new Request(base,{method:"POST",headers:{"content-type":"multipart/form-data; boundary=test"},body,duplex:"half"});
  await assert.rejects(readPersonalization(r,5),error=>error.status===408);assert.equal(canceled,true);
});
test("API : erreurs inattendues masquées et valeurs privées absentes des réponses",async()=>{
  const response=await createValidationHandler({processor:async()=>{throw new Error("SECRET_INTERNAL_STORAGE_PATH")}})(request("Atelier",logo()));assert.equal(response.status,500);const text=await response.text();assert.doesNotMatch(text,/SECRET_INTERNAL_STORAGE_PATH|stack|test.png/);assert.equal(JSON.parse(text).error.code,"PROCESSING_FAILED");
});
test("Stockage : clés générées, absence d’écrasement, confirmation attendue et erreur honnête",async()=>{
  const keys=new Set(Array.from({length:50},createLogoKey));assert.equal(keys.size,50);for(const key of keys)assert.match(key,/^2026-2027\/[a-f0-9-]{36}\.webp$/);
  let input;const success=createValidationHandler({storage:{put:async value=>{input=value;return confirmedStorage.put(value);}}});const response=await success(request("Atelier",logo(png,"image/png","../../danger.png")));const result=await response.json();assert.equal(result.data.logo.storage.status,"stored");assert.equal(result.data.logo.storage.url,"https://unit-test.public.blob.vercel-storage.com/"+input.key);assert.equal(input.overwrite,false);assert.doesNotMatch(input.key,/danger|\.\./);assert.equal(input.contentType,"image/webp");
  const failure=await createValidationHandler({storage:{put:async()=>{throw new Error("SECRET");}}})(request("Atelier",logo()));assert.equal(failure.status,503);assert.equal((await failure.json()).error.code,"STORAGE_UNAVAILABLE");
});
test("API : garde réelle de concurrence et libération des places après traitement",async()=>{
  const processed=await processLogo(logo());let started=0,release;const wait=new Promise(resolve=>{release=resolve;});
  const handler=createValidationHandler({storage:confirmedStorage,processor:async()=>{started++;await wait;return processed;}});const a=handler(request("A",logo())),b=handler(request("B",logo()));while(started<2)await sleep(1);
  const busy=await handler(request("C",logo()));assert.equal(busy.status,503);assert.equal(busy.headers.get("retry-after"),"2");assert.equal((await busy.json()).error.code,"SERVER_BUSY");release();assert.equal((await a).status,200);assert.equal((await b).status,200);assert.equal((await handler(request("Après"))).status,200);
});
test("API : fermeture avant lecture/décodage et parcours sans logo indépendant du stockage",async()=>{
  let called=false;const closed=createValidationHandler({enabled:()=>false,processor:async()=>{called=true;}});assert.equal((await closed(request("Atelier",logo()))).status,503);assert.equal(called,false);
  const response=await createValidationHandler({storage:{put:async()=>{throw new Error("Stockage indisponible")}}})(request("Atelier"));assert.equal(response.status,200);
});
test("Client : véritable multipart, nom et fichier conservés sans URL locale envoyée",async()=>{
  const file=logo(),signal=new AbortController().signal;let options;
  const result=await submitPersonalization({name:"Atelier",logo:file},signal,async(url,init)=>{assert.equal(url,"/api/creation/validate");options=init;return validHandler()(new Request(base,{method:init.method,body:init.body}));});
  assert.equal(result.ok,true);assert.equal(options.method,"POST");assert.equal(options.signal,signal);assert.equal(options.body.get("logo"),file);assert.deepEqual([...options.body.keys()],["name","logo"]);
});
test("Client : erreurs structurées retournées, réponse HTML ou succès incohérent refusé",async()=>{
  const signal=new AbortController().signal;
  const error=await submitPersonalization({name:""},signal,async()=>validHandler()(request("")));assert.equal(error.ok,false);assert.ok(error.error.fields.name);
  await assert.rejects(submitPersonalization({name:"A"},signal,async()=>new Response("Bad Gateway",{status:502})),/indisponible/);
  await assert.rejects(submitPersonalization({name:"A"},signal,async()=>Response.json({ok:true,status:"created",pageCreated:true,data:{name:"A",logo:null}})),/indisponible/);
});
