import { greetingCampaign } from "./campaign";

/** Route publique autonome ; aucun registre ni raccourcisseur. */
export const greetingLinkLimits = { urlCharacters: 4096, tokenCharacters: 3900, payloadBytes: 2800, headerBytes: 256 };
export const greetingPath = "/voeux/";
export type CreatedGreeting = { url: string; expiresAt: typeof greetingCampaign.expiresAt };

export function isCreatedGreeting(value: unknown): value is CreatedGreeting {
  if (!value || typeof value !== "object" || !("url" in value) || typeof value.url !== "string" ||
    value.url.length > greetingLinkLimits.urlCharacters || !("expiresAt" in value) || value.expiresAt !== greetingCampaign.expiresAt) return false;
  try {
    const url = new URL(value.url), token = url.pathname.slice(greetingPath.length);
    const local = url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    return (url.protocol === "https:" || local) && !url.username && !url.password && !url.search && !url.hash &&
      url.pathname.startsWith(greetingPath) && token.length <= greetingLinkLimits.tokenCharacters &&
      /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token) && url.href === value.url;
  } catch { return false; }
}
