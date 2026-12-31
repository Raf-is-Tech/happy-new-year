import "server-only";
import { cache } from "react";
import type { Metadata } from "next";
import { greetingContent } from "../content";
import { greetingPath } from "../link";
import { getGreetingPublicOrigin, GreetingError, verifyGreetingToken } from "./signed-greeting";

export type PublicGreetingError = "invalid" | "expired" | "unsupported" | "unavailable";
export type PublicGreetingResult =
  | { state: "ready"; greeting: { name: string; logo?: { src: string }; representative?: string; representativeRole?: string }; origin: string }
  | { state: PublicGreetingError };

/** Aucune donnée du payload rejeté, clé, date ou jeton ne rejoint les propriétés client. */
export function resolvePublicGreeting(token: unknown, environment = process.env, now = Date.now(), verify = verifyGreetingToken): PublicGreetingResult {
  try {
    const payload = verify(token, environment, now);
    const origin = getGreetingPublicOrigin(environment);
    return { state: "ready", origin, greeting: { name: payload.name, ...(payload.logo ? { logo: { src: payload.logo } } : {}),
      ...(payload.v === 2 ? { representative: payload.representative.name, ...(payload.representative.role ? { representativeRole: payload.representative.role } : {}) } : {}) } };
  } catch (error) {
    if (error instanceof GreetingError) {
      if (error.code === "INVALID_GREETING_TOKEN" || error.code === "GREETING_TOO_LARGE") return { state: "invalid" };
      if (error.code === "GREETING_EXPIRED") return { state: "expired" };
      if (error.code === "UNSUPPORTED_GREETING_CAMPAIGN") return { state: "unsupported" };
    }
    return { state: "unavailable" };
  }
}

/** Mémoïsation limitée au rendu React courant, jamais un cache persistant de liens. */
export const getPublicGreeting = cache((token: string) => resolvePublicGreeting(token));

export function publicGreetingMetadata(result: PublicGreetingResult, token: string): Metadata {
  const privacy: Metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };
  if (result.state !== "ready") return {
    ...privacy, title: "Vœux indisponibles — Happy New Year",
    description: "Ce lien de vœux n’est pas disponible.",
    openGraph: { title: "Vœux indisponibles", description: "Ce lien de vœux n’est pas disponible.", type: "website", images: [] },
  };
  const title = "Les vœux de " + result.greeting.name + " pour 2027";
  const description = "Découvrez les vœux de " + result.greeting.name + ". " + greetingContent.paragraphs[1];
  return {
    ...privacy, title, description,
    openGraph: {
      title, description, type: "website", locale: "fr_FR", siteName: "Happy New Year",
      url: new URL(greetingPath + token, result.origin).href,
      images: [{ url: new URL("/voeux/opengraph-image", result.origin).href, width: 1200, height: 630, alt: "Happy New Year — Merci pour votre confiance, 2027" }],
    },
  };
}
