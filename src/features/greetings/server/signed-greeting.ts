import "server-only";
import { Buffer } from "node:buffer";
import { createHmac, createSecretKey, randomUUID, timingSafeEqual, type KeyObject } from "node:crypto";
import { isStoredLogo } from "../../creation/contract";
import { isNormalizedRepresentative, normalizeName, validateName } from "../../creation/validation";
import type { GreetingRepresentative } from "../representative";
import { campaignDeadline, greetingCampaign, isCampaignExpired } from "../campaign";
import { greetingLinkLimits, greetingPath, isCreatedGreeting, type CreatedGreeting } from "../link";

type Environment = Readonly<Record<string, string | undefined>>;
type GreetingPayloadBase = { campaign: "2026-2027"; jti: string; name: string; logo: string | null; iat: number; exp: number };
export type GreetingPayload = GreetingPayloadBase &
  ({ v: 1; representative?: never } | { v: 2; representative: { name: string; role: string | null } });
export type GreetingLinkIssuer = { assertCanIssue(name: string, representative?: GreetingRepresentative): void; issue(name: string, logo: string | null, representative?: GreetingRepresentative): CreatedGreeting };
type KeyConfiguration = { kid: string; current: KeyObject; verification: Map<string, KeyObject>; logoOrigin: string | null };
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const keyId = /^[A-Za-z0-9_-]{1,32}$/;

export class GreetingError extends Error {
  constructor(public readonly code: "SIGNING_NOT_CONFIGURED" | "INVALID_GREETING_TOKEN" | "GREETING_EXPIRED" | "GREETING_TOO_LARGE" | "UNSUPPORTED_GREETING_CAMPAIGN", message: string) { super(message); }
}
function invalid(): never { throw new GreetingError("INVALID_GREETING_TOKEN", "Ce lien de vœux n’est pas valide."); }
function configurationError(): never { throw new GreetingError("SIGNING_NOT_CONFIGURED", "La création des liens est temporairement indisponible. Réessayez plus tard."); }
function expired(): never { throw new GreetingError("GREETING_EXPIRED", "La campagne de vœux est terminée."); }
function tooLarge(): never { throw new GreetingError("GREETING_TOO_LARGE", "Ces informations produisent un lien trop long. Raccourcissez le nom de l’établissement ou la signature du responsable."); }

function decode(segment: string, limit: number): Buffer {
  if (!/^[A-Za-z0-9_-]+$/.test(segment) || segment.length > Math.ceil(limit * 4 / 3)) invalid();
  const bytes = Buffer.from(segment, "base64url");
  if (bytes.length > limit || bytes.toString("base64url") !== segment) invalid();
  return bytes;
}
function jsonObject(segment: string, limit: number): Record<string, unknown> {
  const bytes = decode(segment, limit), text = bytes.toString("utf8");
  if (!Buffer.from(text, "utf8").equals(bytes)) invalid();
  let value: unknown;
  try { value = JSON.parse(text); } catch { invalid(); }
  // Notre profil n’accepte que le JSON compact émis par le service : rejette notamment les clés dupliquées.
  if (!value || typeof value !== "object" || Array.isArray(value) || JSON.stringify(value) !== text) invalid();
  return value as Record<string, unknown>;
}
function hasKeys(value: Record<string, unknown>, keys: string[]): boolean {
  return Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
}
function secret(value: string | undefined): KeyObject {
  if (!value || !/^[A-Za-z0-9_-]{43,171}$/.test(value)) configurationError();
  const bytes = Buffer.from(value, "base64url");
  if (bytes.length < 32 || bytes.length > 128 || bytes.toString("base64url") !== value || new Set(bytes).size < 16 ||
    /placeholder|changeme|password|example|secret/i.test(bytes.toString("utf8"))) configurationError();
  return createSecretKey(bytes);
}
function readKeys(environment: Environment): KeyConfiguration {
  const kid = environment.GREETING_SIGNING_KEY_ID;
  if (!kid || !keyId.test(kid)) configurationError();
  const current = secret(environment.GREETING_SIGNING_SECRET), verification = new Map([[kid, current]]);
  const retired = environment.GREETING_VERIFICATION_KEYS;
  if (retired) {
    if (retired.length > 4096) configurationError();
    let values: unknown;
    try { values = JSON.parse(retired); } catch { configurationError(); }
    if (!values || typeof values !== "object" || Array.isArray(values) || Object.keys(values).length > 8) configurationError();
    for (const [id, value] of Object.entries(values)) {
      if (!keyId.test(id) || verification.has(id) || typeof value !== "string") configurationError();
      verification.set(id, secret(value));
    }
  }
  const storeId = environment.BLOB_STORE_ID?.trim().replace(/^store_/, "").toLowerCase();
  const logoOrigin = storeId && /^[a-z0-9-]{1,64}$/.test(storeId) ? "https://" + storeId + ".public.blob.vercel-storage.com" : null;
  return { kid, current, verification, logoOrigin };
}
export function getGreetingPublicOrigin(environment: Environment = process.env): string {
  try {
    const value = environment.GREETING_PUBLIC_ORIGIN;
    if (!value) configurationError();
    const url = new URL(value);
    const local = environment.NODE_ENV !== "production" && url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if ((url.protocol !== "https:" && !local) || url.hostname.endsWith(".invalid") || url.username || url.password || url.search || url.hash ||
      url.pathname !== "/" || (value !== url.origin && value !== url.origin + "/")) configurationError();
    return url.origin;
  } catch { configurationError(); }
}
function validatePayload(payload: Record<string, unknown>, configuration: KeyConfiguration, now: number): GreetingPayload {
  const keys = ["v", "campaign", "jti", "name", "logo", "iat", "exp", ...(payload.v === greetingCampaign.representativeVersion ? ["representative"] : [])];
  if (!hasKeys(payload, keys) || !Number.isSafeInteger(payload.v) || typeof payload.campaign !== "string" ||
    typeof payload.jti !== "string" || !uuid.test(payload.jti) || typeof payload.name !== "string" || validateName(payload.name) || normalizeName(payload.name) !== payload.name ||
    typeof payload.iat !== "number" || !Number.isSafeInteger(payload.iat) || payload.iat < 0 || payload.iat > Math.floor(now / 1000) ||
    typeof payload.exp !== "number" || !Number.isSafeInteger(payload.exp) || payload.iat > payload.exp) invalid();
  // Classification après authentification, sans modifier l’algorithme ou accepter une autre campagne.
  if ((payload.v !== greetingCampaign.version && payload.v !== greetingCampaign.representativeVersion) || payload.campaign !== greetingCampaign.id) throw new GreetingError("UNSUPPORTED_GREETING_CAMPAIGN", "Cette campagne de vœux n’est pas prise en charge.");
  if (payload.exp !== campaignDeadline / 1000) invalid();
  if (payload.v === greetingCampaign.representativeVersion) {
    const representative = payload.representative;
    if (!representative || typeof representative !== "object" || Array.isArray(representative) ||
      !hasKeys(representative as Record<string, unknown>, ["name", "role"]) || !("name" in representative) || !("role" in representative) ||
      (representative.role !== null && typeof representative.role !== "string") ||
      !isNormalizedRepresentative({ name: representative.name, ...(representative.role === null ? {} : { role: representative.role }) })) invalid();
  }
  if (payload.logo !== null) {
    if (typeof payload.logo !== "string" || !configuration.logoOrigin) invalid();
    let url: URL;
    try { url = new URL(payload.logo); } catch { invalid(); }
    if (url.origin !== configuration.logoOrigin || !isStoredLogo({ status: "stored", key: url.pathname.slice(1), url: payload.logo })) invalid();
  }
  if (isCampaignExpired(now)) expired();
  return payload as GreetingPayload;
}
function payloadFor(name: string, logo: string | null, configuration: KeyConfiguration, now: number, representative?: GreetingRepresentative): GreetingPayload {
  if (isCampaignExpired(now)) expired();
  if (representative !== undefined && !isNormalizedRepresentative(representative)) invalid();
  const payload = validatePayload({ v: representative ? greetingCampaign.representativeVersion : greetingCampaign.version,
    campaign: greetingCampaign.id, jti: randomUUID(), name, logo, iat: Math.floor(now / 1000), exp: campaignDeadline / 1000,
    ...(representative ? { representative: { name: representative.name, role: representative.role ?? null } } : {}) }, configuration, now);
  if (Buffer.byteLength(JSON.stringify(payload), "utf8") > greetingLinkLimits.payloadBytes) tooLarge();
  return payload;
}

/** Vérification serveur : taille bornée, profil HS256/kid strict, MAC natif, puis schéma et échéance inclusive. */
export function verifyGreetingToken(token: unknown, environment: Environment = process.env, now = Date.now()): GreetingPayload {
  if (typeof token !== "string" || token.length > greetingLinkLimits.tokenCharacters) invalid();
  const parts = token.split(".");
  if (parts.length !== 3) invalid();
  const [protectedHeader, encodedPayload, signature] = parts;
  const header = jsonObject(protectedHeader, greetingLinkLimits.headerBytes);
  if (!hasKeys(header, ["alg", "typ", "kid"]) || header.alg !== "HS256" || header.typ !== "hny+jws" || typeof header.kid !== "string" || !keyId.test(header.kid)) invalid();
  const configuration = readKeys(environment), key = configuration.verification.get(header.kid);
  if (!key) invalid();
  const received = decode(signature, 32);
  if (received.length !== 32) invalid();
  const expected = createHmac("sha256", key).update(protectedHeader + "." + encodedPayload, "ascii").digest();
  if (!timingSafeEqual(expected, received)) invalid();
  return validatePayload(jsonObject(encodedPayload, greetingLinkLimits.payloadBytes), configuration, now);
}

/** Configuration contrôlée avant upload ; aucune clé de secours ni origine issue des en-têtes HTTP. */
export function createGreetingLinkIssuer(environment: Environment = process.env, clock: () => number = Date.now): GreetingLinkIssuer {
  const configuration = readKeys(environment), origin = getGreetingPublicOrigin(environment);
  const issue = (name: string, logo: string | null, representative?: GreetingRepresentative): CreatedGreeting => {
    const payload = payloadFor(name, logo, configuration, clock(), representative);
    const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "hny+jws", kid: configuration.kid })).toString("base64url");
    const input = header + "." + Buffer.from(JSON.stringify(payload)).toString("base64url");
    const token = input + "." + createHmac("sha256", configuration.current).update(input, "ascii").digest("base64url");
    const result: CreatedGreeting = { url: new URL(greetingPath + token, origin).href, expiresAt: greetingCampaign.expiresAt };
    if (!isCreatedGreeting(result)) tooLarge();
    return result;
  };
  return { assertCanIssue(name, representative) { issue(name, null, representative); }, issue };
}
