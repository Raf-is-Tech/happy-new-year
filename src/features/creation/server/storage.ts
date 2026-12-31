import "server-only";
import { randomUUID } from "node:crypto";
import type { ProcessedLogo } from "./process-logo";
import type { StoredLogo } from "../contract";
import { VercelBlobLogoStorage } from "./vercel-blob-storage";

/** L’adaptateur doit confirmer une écriture durable, sans écrasement ni original public. */
export interface LogoStorage {
  put(input: ProcessedLogo & { key: string; overwrite: false }): Promise<StoredLogo>;
  remove(logo: StoredLogo): Promise<void>;
}
export function createLogoKey() { return "2026-2027/" + randomUUID() + ".webp"; }

type LogoStorageEnvironment = Readonly<Record<string, string | undefined>>;

/** OIDC exclusivement : refuser une configuration statique plutôt que laisser le SDK y basculer. */
export function getLogoStorage(environment: LogoStorageEnvironment = process.env): LogoStorage | null {
  // Sur Vercel, le SDK lit le jeton dans le contexte de la requête, pas nécessairement dans process.env.
  // Ne pas lire ni mémoriser le jeton ici : le SDK le résout et le vérifie au moment de put().
  const storeAvailable = !!environment.BLOB_STORE_ID?.trim();
  const staticTokenAvailable = !!environment.BLOB_READ_WRITE_TOKEN?.trim();
  return storeAvailable && !staticTokenAvailable ? new VercelBlobLogoStorage() : null;
}
