import "server-only";
import { Buffer } from "node:buffer";
import { ProcessingError } from "./errors";

export const requestLimits = { bytes: 3_000_000, readMilliseconds: 30_000, concurrent: 2 };

/** Compte le flux réel avant multipart/décodage, y compris sans Content-Length. */
async function readBody(request: Request, timeoutMs: number): Promise<Buffer> {
  const length = request.headers.get("content-length");
  if (length !== null && (!/^\d+$/.test(length) || !Number.isSafeInteger(Number(length)))) throw new ProcessingError(400, "INVALID_LENGTH", "La taille de la requête est invalide.");
  if (length !== null && Number(length) > requestLimits.bytes) {
    void request.body?.cancel().catch(() => {});
    throw new ProcessingError(413, "REQUEST_TOO_LARGE", "L’envoi dépasse la limite de 3 Mo.");
  }
  const reader = request.body?.getReader();
  if (!reader) throw new ProcessingError(400, "EMPTY_REQUEST", "La requête ne contient aucune donnée.");
  let timer: ReturnType<typeof setTimeout> | undefined;
  const abort = () => { void reader.cancel().catch(() => {}); };
  request.signal.addEventListener("abort", abort, { once: true });
  try {
    const data = await Promise.race([
      (async () => {
        const chunks: Uint8Array[] = []; let bytes = 0;
        while (true) {
          if (request.signal.aborted) throw new ProcessingError(400, "REQUEST_ABORTED", "L’envoi a été interrompu.");
          const chunk = await reader.read();
          if (chunk.done) break;
          bytes += chunk.value.byteLength;
          if (bytes > requestLimits.bytes) { abort(); throw new ProcessingError(413, "REQUEST_TOO_LARGE", "L’envoi dépasse la limite de 3 Mo."); }
          chunks.push(chunk.value);
        }
        if (length !== null && Number(length) !== bytes) throw new ProcessingError(400, "INVALID_LENGTH", "La taille de la requête est invalide.");
        return Buffer.concat(chunks, bytes);
      })(),
      new Promise<never>((_resolve, reject) => { timer = setTimeout(() => { reject(new ProcessingError(408, "REQUEST_TIMEOUT", "L’envoi a pris trop de temps. Réessayez.")); abort(); }, timeoutMs); }),
    ]);
    return data;
  } finally { clearTimeout(timer); request.signal.removeEventListener("abort", abort); }
}

export async function readPersonalization(request: Request, timeoutMs = requestLimits.readMilliseconds): Promise<{ name: unknown; logo?: File; representativeName?: unknown; representativeRole?: unknown }> {
  const origin = request.headers.get("origin");
  const url = new URL(request.url);
  // Next peut reconstruire request.url avec son hôte interne. Host porte la destination
  // publique du navigateur ; aucun X-Forwarded-Host arbitraire n’est accepté ici.
  let allowedOrigin = origin === null;
  if (origin !== null) {
    try {
      const source = new URL(origin);
      allowedOrigin = origin === source.origin && source.protocol === url.protocol && source.host === (request.headers.get("host") || url.host).toLowerCase();
    } catch { allowedOrigin = false; }
  }
  if (!allowedOrigin || request.headers.get("sec-fetch-site") === "cross-site") throw new ProcessingError(403, "ORIGIN_REFUSED", "Cet envoi n’est pas autorisé depuis cette page.");
  const contentType = request.headers.get("content-type") || "";
  if (!/^multipart\/form-data\s*;/i.test(contentType) || !/boundary=/i.test(contentType) || (request.headers.get("content-encoding") || "identity").toLowerCase() !== "identity") throw new ProcessingError(415, "UNSUPPORTED_MEDIA_TYPE", "Envoyez le nom et le logo éventuel depuis le formulaire.");
  let data: FormData;
  try {
    const bytes = await readBody(request, timeoutMs);
    data = await new Request(request.url, { method: "POST", headers: { "Content-Type": contentType }, body: new Uint8Array(bytes) }).formData();
  } catch (error) {
    if (error instanceof ProcessingError) throw error;
    throw new ProcessingError(400, "INVALID_MULTIPART", "L’envoi est illisible. Réessayez depuis le formulaire.");
  }
  const allowedFields = ["name", "logo", "representativeName", "representativeRole"];
  if ([...data.keys()].some(key => !allowedFields.includes(key)) || allowedFields.some(key => data.getAll(key).length > 1)) throw new ProcessingError(400, "UNEXPECTED_FIELDS", "Envoyez uniquement les champs prévus par le formulaire.");
  const logo = data.get("logo");
  if (logo !== null && !(logo instanceof File)) throw new ProcessingError(422, "INVALID_LOGO_FIELD", "Le logo doit être un fichier image.", { logo: "Choisissez un fichier image, ou retirez le logo." });
  return { name: data.get("name"), ...(logo === null ? {} : { logo }),
    ...(data.has("representativeName") ? { representativeName: data.get("representativeName") } : {}),
    ...(data.has("representativeRole") ? { representativeRole: data.get("representativeRole") } : {}) };
}
