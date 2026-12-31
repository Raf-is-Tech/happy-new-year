"use client";

import { useState } from "react";
import Image from "next/image";
import type { EstablishmentLogo } from "./establishment-identity";
import styles from "./establishment-identity.module.css";

/** Le cadre est réservé ; object-fit utilise les proportions naturelles, sans aller lire le fichier côté serveur. */
export function EstablishmentLogoImage({ logo }: { logo: EstablishmentLogo }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  const appearance = { className: styles.logo, src: logo.src, alt: "", unoptimized: true, referrerPolicy: "no-referrer" as const, onError: () => setFailed(true) };
  return <div className={styles.logoFrame} data-logo-frame="">
    {"width" in logo ? <Image {...appearance} width={logo.width} height={logo.height} /> :
      <div className={styles.logoViewport}><Image {...appearance} fill sizes="192px" /></div>}
  </div>;
}
