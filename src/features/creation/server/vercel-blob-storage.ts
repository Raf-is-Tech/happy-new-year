import "server-only";
import { del, put } from "@vercel/blob";
import { isLogoKey, isStoredLogo, type StoredLogo } from "../contract";
import { outputLimits, type ProcessedLogo } from "./process-logo";
import type { LogoStorage } from "./storage";

/** Seul le résultat WebP du processeur serveur entre dans cet adaptateur. */
export class VercelBlobLogoStorage implements LogoStorage {
  constructor(private readonly upload: typeof put = put, private readonly deleteBlob: typeof del = del) {}

  /** Compensation du seul objet confirmé pendant la requête ; aucune suppression par préfixe. */
  async remove(logo: StoredLogo): Promise<void> {
    if (process.env.BLOB_READ_WRITE_TOKEN?.trim() || !isStoredLogo(logo)) throw new Error("Suppression de logo non autorisée.");
    await this.deleteBlob(logo.url, { abortSignal: AbortSignal.timeout(10_000) });
  }

  async put(input: ProcessedLogo & { key: string; overwrite: false }): Promise<StoredLogo> {
    // Le SDK possède un repli statique implicite : l’interdire, même si la configuration change après la création de l’adaptateur.
    if (process.env.BLOB_READ_WRITE_TOKEN?.trim()) throw new Error("Le stockage accepte exclusivement OIDC. Retirez la configuration statique.");
    if (input.overwrite !== false || input.format !== "webp" || input.contentType !== "image/webp" ||
      input.bytes !== input.data.length || input.bytes === 0 || input.bytes > outputLimits.bytes ||
      input.data.toString("ascii", 0, 4) !== "RIFF" || input.data.toString("ascii", 8, 12) !== "WEBP" ||
      !isLogoKey(input.key)) {
      throw new Error("Résultat WebP ou clé de stockage invalide.");
    }
    const result = await this.upload(input.key, input.data, {
      access: "public",
      contentType: "image/webp",
      addRandomSuffix: false,
      allowOverwrite: false,
      abortSignal: AbortSignal.timeout(20_000),
    });
    const stored = result && { status: "stored" as const, key: result.pathname, url: result.url };
    if (result?.contentType !== "image/webp" || !isStoredLogo(stored, input.key)) {
      throw new Error("Le stockage n’a pas retourné une confirmation publique valide.");
    }
    return stored;
  }
}
