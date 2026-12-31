/** Lecture bornée des en-têtes pour l’UX ; ne remplace pas les contrôles serveur. */
export function inspectLogoBytes(bytes: Uint8Array): string | undefined {
  const text = (offset: number, length: number) => String.fromCharCode(...bytes.subarray(offset, offset + length));
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length >= 8 && bytes[0] === 137 && text(1, 3) === "PNG" && bytes[4] === 13 && bytes[5] === 10 && bytes[6] === 26 && bytes[7] === 10) {
    for (let offset = 8; offset + 12 <= bytes.length;) {
      const length = view.getUint32(offset);
      if (text(offset + 4, 4) === "acTL") return "Les logos animés ne sont pas acceptés. Choisissez une image statique.";
      if (length > bytes.length - offset - 12) break;
      offset += length + 12;
    }
    return;
  }
  if (bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return;
  if (bytes.length >= 12 && text(0, 4) === "RIFF" && text(8, 4) === "WEBP") {
    for (let offset = 12; offset + 8 <= bytes.length;) {
      const chunk = text(offset, 4), length = view.getUint32(offset + 4, true);
      if (chunk === "ANIM" || chunk === "ANMF" || (chunk === "VP8X" && length >= 1 && offset + 8 < bytes.length && (bytes[offset + 8] & 2))) return "Les logos animés ne sont pas acceptés. Choisissez une image statique.";
      if (length > bytes.length - offset - 8) break;
      offset += 8 + length + (length % 2);
    }
    return;
  }
  return "Ce fichier n’est pas une image PNG, JPEG ou WebP lisible.";
}

