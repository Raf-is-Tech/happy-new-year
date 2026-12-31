import type { GreetingDraft } from "./model";
import { isStoredLogo, type ValidationResponse } from "./contract";
import { isCreatedGreeting } from "../greetings/link";
import { isNormalizedRepresentative, validateName, normalizeName } from "./validation";

function isResponse(value: unknown): value is ValidationResponse {
  if (!value || typeof value !== "object" || !("ok" in value)) return false;
  if (value.ok === false && "error" in value && value.error && typeof value.error === "object") {
    const error = value.error;
    return "message" in error && typeof error.message === "string" && "code" in error && typeof error.code === "string" &&
      (!("fields" in error) || (!!error.fields && typeof error.fields === "object" && Object.entries(error.fields).every(([key, text]) => ["name", "logo", "representativeName", "representativeRole"].includes(key) && typeof text === "string")));
  }
  if (value.ok !== true || !("status" in value) || value.status !== "created" || !("pageCreated" in value) || value.pageCreated !== true ||
    !("greeting" in value) || !isCreatedGreeting(value.greeting) || !("data" in value) || !value.data || typeof value.data !== "object") return false;
  const data = value.data;
  if (!("name" in data) || typeof data.name !== "string" || validateName(data.name) || normalizeName(data.name) !== data.name || !("logo" in data)) return false;
  if ("representative" in data && !isNormalizedRepresentative(data.representative)) return false;
  if (data.logo === null) return true;
  if (!data.logo || typeof data.logo !== "object") return false;
  const logo = data.logo;
  return "format" in logo && logo.format === "webp" && "contentType" in logo && logo.contentType === "image/webp" &&
    ["width", "height", "bytes"].every(key => key in logo && Number.isSafeInteger((logo as Record<string, unknown>)[key]) && Number((logo as Record<string, unknown>)[key]) > 0) &&
    "storage" in logo && isStoredLogo(logo.storage);
}

export async function submitPersonalization(draft: GreetingDraft, signal: AbortSignal, send: typeof fetch = fetch): Promise<ValidationResponse> {
  const body = new FormData(); body.append("name", draft.name);
  if (draft.representative) {
    body.append("representativeName", draft.representative.name);
    if (draft.representative.role) body.append("representativeRole", draft.representative.role);
  }
  if (draft.logo) body.append("logo", draft.logo);
  const response = await send("/api/creation/validate", { method: "POST", body, signal, credentials: "same-origin", cache: "no-store", redirect: "error" });
  if (!response.headers.get("content-type")?.includes("application/json")) throw new Error("La vérification est indisponible. Réessayez dans quelques instants.");
  const payload: unknown = await response.json();
  if (!isResponse(payload) || response.ok !== payload.ok) throw new Error("La vérification est indisponible. Réessayez dans quelques instants.");
  return payload;
}
