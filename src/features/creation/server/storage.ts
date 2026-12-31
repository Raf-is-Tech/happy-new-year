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

/** Pas de repli local ou OIDC implicite : seul ce token serveur active Blob. */
export function getLogoStorage(token = process.env.BLOB_READ_WRITE_TOKEN): LogoStorage | null {
  return token?.trim() ? new VercelBlobLogoStorage(token.trim()) : null;
}
