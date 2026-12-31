import { readFileSync } from "node:fs";
import { Buffer } from "node:buffer";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const directory = dirname(fileURLToPath(import.meta.url));
const logo = (file, width, height) => ({
  src: "data:image/svg+xml;base64," + Buffer.from(readFileSync(join(directory, "logos", file))).toString("base64"),
  width,
  height,
});

/** Données réservées à Node et aux tests ; aucun import dans src/. */
export const greetingFixtures = [
  { id: "ets-sefreg", name: "ETS SEFREG", representative: "ADEOCHUN Rémi Bachir" },
  { id: "nom-court", name: "NOVA" },
  { id: "nom-long", name: "Les Artisans Réunis du Froid Commercial, de la Climatisation et de l’Électricité du Grand Littoral" },
  { id: "accents", name: "L’Atelier d’Éloïse & Cœur — Froid-Électricité" },
  { id: "logo-clair", name: "Éclat Froid", logo: logo("logo-clair.svg", 160, 160) },
  { id: "logo-sombre", name: "Atelier Minuit", logo: logo("logo-sombre.svg", 160, 160) },
  { id: "logo-large", name: "Horizon Électricité", logo: logo("logo-large.svg", 800, 100) },
  { id: "logo-haut", name: "Les Ateliers du Levant", logo: logo("logo-haut.svg", 100, 400) },
];
