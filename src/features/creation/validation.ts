import type { GreetingDraft, LogoSelection } from "./model";

/** Seuils d’interface A03-V (docs/05), à réutiliser et confirmer côté serveur en P03.2. */
export const creationLimits = {
  nameCharacters: 100,
  // Borne de transport/traitement, distincte de la future taille d’un lien signé.
  nameBytes: 16_384,
  logoBytes: 2_000_000,
  logoSide: 4096,
  logoPixels: 8_000_000,
  logoTypes: ["image/png", "image/jpeg", "image/webp"] as readonly string[],
};

const segments = typeof Intl.Segmenter === "function" ? new Intl.Segmenter("fr", { granularity: "grapheme" }) : null;
export function normalizeName(value: string) { return value.trim().normalize("NFC"); }
export function nameLength(value: string) {
  const name = normalizeName(value);
  // Repli conservateur pour les anciens navigateurs sans segmentation Unicode.
  return segments ? Array.from(segments.segment(name)).length : Array.from(name).length;
}

export function validateName(value: unknown): string | undefined {
  if (typeof value !== "string") return "Indiquez le nom de votre établissement.";
  if (value.length > creationLimits.nameBytes || new TextEncoder().encode(value).length > creationLimits.nameBytes) return "Le nom contient trop de données. Utilisez un nom plus court.";
  if (!normalizeName(value)) return "Indiquez le nom de votre établissement.";
  const name = normalizeName(value);
  if (/[\ud800-\udfff\ufffd]/u.test(name)) return "Le nom contient un caractère non pris en charge. Corrigez-le.";
  if (/<(?:\/?[a-z][^>]*|![^>]*|\?[^>]*)>/iu.test(name)) return "Indiquez un nom simple, sans balises HTML.";
  if (!name.replace(/[\p{Cf}\p{Mn}\p{Me}\s]/gu, "")) return "Indiquez un nom visible pour votre établissement.";
  // Préserver les écritures légitimes, notamment les caractères de liaison Unicode.
  if (/[\p{Cc}\u200b\u202a-\u202e\u2060\u2066-\u2069\ufeff]/u.test(name)) return "Retirez les retours à la ligne ou caractères invisibles du nom.";
  if (nameLength(value) > creationLimits.nameCharacters) return "Le nom doit contenir au maximum 100 caractères.";
}

export function validateLogoFile(file: Pick<File, "size" | "type">): string | undefined {
  if (file.size === 0) return "Ce fichier est vide. Choisissez une autre image.";
  if (file.size > creationLimits.logoBytes) return "Choisissez un logo de 2 Mo maximum.";
  if (file.type && !creationLimits.logoTypes.includes(file.type)) return "Choisissez une image PNG, JPEG ou WebP statique.";
}

export function validateLogoDimensions(width: number, height: number): string | undefined {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) return "Cette image ne peut pas être lue. Choisissez un autre logo.";
  if (width > creationLimits.logoSide || height > creationLimits.logoSide || width * height > creationLimits.logoPixels) return "Choisissez une image de 4 096 pixels maximum par côté et de 8 mégapixels maximum.";
}

export type DraftPreparation = { ok: true; draft: GreetingDraft } | { ok: false; field: "name" | "logo"; message: string };
export function prepareGreetingDraft(name: string, logo: LogoSelection): DraftPreparation {
  const error = validateName(name);
  if (error) return { ok: false, field: "name", message: error };
  if (logo.status === "loading") return { ok: false, field: "logo", message: "Patientez pendant la lecture du logo." };
  if (logo.status === "error") return { ok: false, field: "logo", message: "Choisissez un autre logo ou retirez-le pour continuer sans image." };
  if (logo.status === "ready") {
    const logoError = validateLogoFile(logo.preview.file) || validateLogoDimensions(logo.preview.width, logo.preview.height);
    if (logoError) return { ok: false, field: "logo", message: logoError };
    return { ok: true, draft: { name: normalizeName(name), logo: logo.preview.file } };
  }
  return { ok: true, draft: { name: normalizeName(name) } };
}
