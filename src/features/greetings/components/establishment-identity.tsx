import { EstablishmentLogoImage } from "./establishment-logo";
import styles from "./establishment-identity.module.css";

export type EstablishmentLogo = { src: string } & ({ width: number; height: number } | { width?: never; height?: never });

export type EstablishmentIdentityProps = {
  name: string;
  logo?: EstablishmentLogo;
};

/** Présentation uniquement : les données doivent avoir été acceptées en amont. */
export function EstablishmentIdentity({ name, logo }: EstablishmentIdentityProps) {
  return (
    <div className={styles.identity}>
      {logo ? <EstablishmentLogoImage key={logo.src} logo={logo} /> : null}
      {/* Le nom visible porte l’identité ; le logo ne la répète pas à l’oral. */}
      <p className={styles.name}>{name}</p>
    </div>
  );
}
