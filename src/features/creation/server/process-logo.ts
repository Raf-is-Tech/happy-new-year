import "server-only";
import { Buffer } from "node:buffer";
import sharp, { type SharpOptions } from "sharp";
import { creationLimits, validateLogoDimensions } from "../validation";
import { inspectLogoBytes } from "../logo-format";
import { logoError, ProcessingError } from "./errors";

export const outputLimits = { side: 1024, targetBytes: 300_000, bytes: 1_000_000, secondsPerAttempt: 5 };
export type ProcessedLogo = { data: Buffer; width: number; height: number; bytes: number; contentType: "image/webp"; format: "webp" };

export async function processLogo(file: File): Promise<ProcessedLogo> {
  // L’extension, le MIME, le nom et toute dimension client sont délibérément ignorés.
  if (file.size === 0) throw logoError("Ce fichier est vide. Choisissez une autre image.");
  if (file.size > creationLimits.logoBytes) throw new ProcessingError(413, "LOGO_TOO_LARGE", "Choisissez un logo de 2 Mo maximum.", { logo: "Choisissez un logo de 2 Mo maximum." });
  const input = Buffer.from(await file.arrayBuffer());
  const formatError = inspectLogoBytes(input);
  if (formatError) throw logoError(formatError, "LOGO_FORMAT_REFUSED");
  const options: SharpOptions = { failOn: "warning", limitInputPixels: creationLimits.logoPixels, limitInputChannels: 4, unlimited: false, sequentialRead: true };
  try {
    const metadata = await sharp(input, options).timeout({ seconds: outputLimits.secondsPerAttempt }).metadata();
    if (!metadata.format || !["png", "jpeg", "webp"].includes(metadata.format) || (metadata.pages ?? 1) !== 1) throw logoError("Choisissez une image PNG, JPEG ou WebP statique.");
    const dimensionsError = validateLogoDimensions(metadata.width ?? 0, metadata.height ?? 0);
    if (dimensionsError) throw logoError(dimensionsError, "LOGO_DIMENSIONS_REFUSED");
    // Deux essais bornés : sans perte, puis quasi sans perte à qualité 90. Aucun écrasement de qualité pour forcer le poids.
    let lossless: ProcessedLogo | undefined;
    for (const nearLossless of [false, true]) {
      const { data, info } = await sharp(input, options).autoOrient().toColourspace("srgb")
        .resize({ width: outputLimits.side, height: outputLimits.side, fit: "inside", withoutEnlargement: true })
        .webp(nearLossless ? { nearLossless: true, quality: 90, alphaQuality: 100, effort: 4 } : { lossless: true, effort: 4 })
        .timeout({ seconds: outputLimits.secondsPerAttempt }).toBuffer({ resolveWithObject: true });
      const processed: ProcessedLogo = { data, width: info.width, height: info.height, bytes: data.length, contentType: "image/webp", format: "webp" };
      if (data.length <= outputLimits.targetBytes) return processed;
      if (!nearLossless) lossless = processed;
      else {
        // Si la cible reste hors d’atteinte, préférer le sans-perte sous le plafond ferme.
        if (lossless && lossless.bytes <= outputLimits.bytes) return lossless;
        if (processed.bytes <= outputLimits.bytes) return processed;
      }
    }
    throw logoError("Ce logo dépasse 1 Mo après optimisation sans perte excessive. Choisissez une image plus simple.", "LOGO_OUTPUT_TOO_LARGE");
  } catch (error) {
    if (error instanceof ProcessingError) throw error;
    throw logoError("Cette image est illisible ou dépasse les limites de traitement. Choisissez un autre logo.");
  }
}
