import Image from "next/image";
import styles from "./establishment-identity.module.css";

export type EstablishmentLogo = {
  src: string;
  width: number;
  height: number;
};

export type EstablishmentIdentityProps = {
  name: string;
  logo?: EstablishmentLogo;
};

/** Présentation uniquement : les données doivent avoir été acceptées en amont. */
export function EstablishmentIdentity({ name, logo }: EstablishmentIdentityProps) {
  return (
    <div className={styles.identity}>
      {logo ? (
        <div className={styles.logoFrame} data-logo-frame="">
          <Image
            className={styles.logo}
            src={logo.src}
            width={logo.width}
            height={logo.height}
            alt=""
            unoptimized
          />
        </div>
      ) : null}
      {/* Le nom visible porte l’identité ; le logo ne la répète pas à l’oral. */}
      <p className={styles.name}>{name}</p>
    </div>
  );
}
