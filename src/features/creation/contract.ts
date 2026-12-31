import type { CreatedGreeting } from "../greetings/link";
import type { GreetingRepresentative } from "../greetings/representative";

export type FieldErrors = { name?: string; logo?: string; representativeName?: string; representativeRole?: string };
export type StoredLogo = { status: "stored"; key: string; url: string };
export function isLogoKey(key: string): boolean {
  return /^2026-2027\/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.webp$/.test(key);
}

/** La confirmation conserve l’URL publique Blob, sans la reconstruire depuis la clé. */
export function isStoredLogo(value: unknown, expectedKey?: string): value is StoredLogo {
  if (!value || typeof value !== "object" || !("status" in value) || value.status !== "stored" ||
    !("key" in value) || typeof value.key !== "string" || !("url" in value) || typeof value.url !== "string") return false;
  if (!isLogoKey(value.key) ||
    (expectedKey !== undefined && value.key !== expectedKey)) return false;
  try {
    const url = new URL(value.url);
    return url.protocol === "https:" && /^[a-z0-9-]+\.public\.blob\.vercel-storage\.com$/.test(url.hostname) &&
      url.pathname === "/" + value.key && !url.port && !url.username && !url.password && !url.search && !url.hash;
  } catch { return false; }
}

export type ValidatedLogo = {
  format: "webp";
  contentType: "image/webp";
  width: number;
  height: number;
  bytes: number;
  storage: StoredLogo;
};
export type ValidationSuccess = {
  ok: true;
  status: "created";
  data: { name: string; logo: ValidatedLogo | null; representative?: GreetingRepresentative };
  greeting: CreatedGreeting;
  pageCreated: true;
};
export type ValidationFailure = { ok: false; error: { code: string; message: string; fields?: FieldErrors } };
export type ValidationResponse = ValidationSuccess | ValidationFailure;
