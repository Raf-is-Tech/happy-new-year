import "server-only";
import { isStoredLogo, type ValidationResponse, type ValidatedLogo } from "../contract";
import { normalizeName, validateName } from "../validation";
import { ProcessingError } from "./errors";
import { processLogo } from "./process-logo";
import { readPersonalization, requestLimits } from "./request";
import { createLogoKey, getLogoStorage, type LogoStorage } from "./storage";

function response(payload: ValidationResponse, status = 200, retry = false) {
  return Response.json(payload, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex, nofollow", ...(retry ? { "Retry-After": "2" } : {}) } });
}

/** Garde de concurrence locale réelle ; ne remplace pas une limitation WAF globale. */
export function createValidationHandler({ processor = processLogo, storage, enabled = () => process.env.HNY_VALIDATION_ENABLED !== "false" }:
  { processor?: typeof processLogo; storage?: LogoStorage | null; enabled?: () => boolean } = {}) {
  let active = 0;
  return async function validate(request: Request): Promise<Response> {
    if (!enabled()) return response({ ok: false, error: { code: "VALIDATION_CLOSED", message: "La vérification est temporairement indisponible. Réessayez plus tard." } }, 503);
    if (active >= requestLimits.concurrent) return response({ ok: false, error: { code: "SERVER_BUSY", message: "Le service est occupé. Réessayez dans quelques instants." } }, 503, true);
    active++;
    try {
      const input = await readPersonalization(request);
      const nameError = validateName(input.name);
      if (nameError) throw new ProcessingError(422, "INVALID_NAME", nameError, { name: nameError });
      const name = normalizeName(input.name as string);
      let logo: ValidatedLogo | null = null;
      if (input.logo) {
        const processed = await processor(input.logo);
        // Résolution par requête : ne pas figer l’état OIDC lors du chargement du module.
        const logoStorage = storage === undefined ? getLogoStorage() : storage;
        if (!logoStorage) {
          const message = "L’enregistrement des logos n’est pas configuré. Réessayez plus tard ou retirez le logo pour continuer sans logo.";
          throw new ProcessingError(503, "STORAGE_NOT_CONFIGURED", message, { logo: message });
        }
        const key = createLogoKey();
        try {
          const stored = await logoStorage.put({ ...processed, key, overwrite: false });
          if (!isStoredLogo(stored, key)) throw new Error("Confirmation de stockage absente ou invalide.");
          logo = { format: processed.format, contentType: processed.contentType, width: processed.width, height: processed.height, bytes: processed.bytes, storage: stored };
        } catch {
          const message = "L’enregistrement du logo n’a pas pu être confirmé. Réessayez ou retirez-le pour continuer sans logo.";
          throw new ProcessingError(503, "STORAGE_UNAVAILABLE", message, { logo: message });
        }
      }
      return response({ ok: true, status: "validated", data: { name, logo }, pageCreated: false });
    } catch (error) {
      if (error instanceof ProcessingError) return response({ ok: false, error: { code: error.code, message: error.message, ...(error.fields ? { fields: error.fields } : {}) } }, error.status);
      return response({ ok: false, error: { code: "PROCESSING_FAILED", message: "La vérification a échoué. Vos informations sont conservées dans le formulaire ; réessayez." } }, 500);
    } finally { active--; }
  };
}
