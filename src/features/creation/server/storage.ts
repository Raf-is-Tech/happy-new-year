import "server-only";
import { randomUUID } from "node:crypto";
import type { ProcessedLogo } from "./process-logo";
import type { StoredLogo } from "../contract";
import { VercelBlobLogoStorage } from "./vercel-blob-storage";

/** L’adaptateur doit confirmer une écriture durable, sans écrasement ni original public. */
export interface LogoStorage {
  put(input: ProcessedLogo & { key: string; overwrite: false }): Promise<StoredLogo>;
}
export function createLogoKey() { return "2026-2027/" + randomUUID() + ".webp"; }

type LogoStorageEnvironment = Readonly<Record<string, string | undefined>>;

/** OIDC exclusivement : refuser une configuration statique plutôt que laisser le SDK y basculer. */
export function getLogoStorage(environment: LogoStorageEnvironment = process.env): LogoStorage | null {
  const oidcAvailable = !!environment.BLOB_STORE_ID?.trim() && !!environment.VERCEL_OIDC_TOKEN?.trim();
  const staticTokenAvailable = !!environment.BLOB_READ_WRITE_TOKEN?.trim();
  return oidcAvailable && !staticTokenAvailable ? new VercelBlobLogoStorage() : null;
}
