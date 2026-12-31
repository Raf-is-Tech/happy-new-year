import { randomBytes } from "node:crypto";
import { loadSource } from "./load-source.mjs";

const { createGreetingLinkIssuer } = loadSource("src/features/greetings/server/signed-greeting.ts");
const { createValidationHandler } = loadSource("src/features/creation/server/validate.ts");
// Configuration de test en mémoire uniquement : aucune clé de production, aucun fichier .env modifié.
const syntheticSecret = randomBytes(32).toString("base64url");
export const testNow = Date.parse("2027-01-01T12:00:00Z");
export const signingEnvironment = (storeId = "unit-test") => ({
  GREETING_SIGNING_SECRET: syntheticSecret, GREETING_SIGNING_KEY_ID: "test-v1",
  GREETING_PUBLIC_ORIGIN: "https://example.test", BLOB_STORE_ID: storeId,
});
export const testIssuer = (storeId) => createGreetingLinkIssuer(signingEnvironment(storeId), () => testNow);
export const createTestValidationHandler = (options = {}, storeId) => createValidationHandler({ issuer: () => testIssuer(storeId), ...options });
