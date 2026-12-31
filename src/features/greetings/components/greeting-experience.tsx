import { greetingContent } from "../content";
import { EstablishmentIdentity, type EstablishmentIdentityProps } from "./establishment-identity";
import { CelebrationFireworks } from "./celebration-fireworks";
import styles from "./greeting-experience.module.css";

export type GreetingExperienceProps = EstablishmentIdentityProps & { representative?: string; representativeRole?: string };

export function CelebrationYear() {
  return <p className={styles.year + " champagne-text"}><span className="sr-only">Année </span>{greetingContent.year}</p>;
}

export function GreetingExperience({ name, logo, representative, representativeRole }: GreetingExperienceProps) {
  return (
    <article className={styles.experience} aria-label="Vœux de nouvelle année">
      <CelebrationFireworks
        identity={<EstablishmentIdentity name={name} logo={logo} />}
        year={<CelebrationYear />}
      >
        <header className={styles.identity}>
          <p className={styles.label}>Les vœux de</p>
          <EstablishmentIdentity name={name} logo={logo} />
        </header>
        <div className={styles.message}>
          <h1 className={styles.title}>{greetingContent.title}</h1>
          <div className={styles.prose}>
            {greetingContent.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <footer className={styles.signature}>
            <p className={styles.signatureName}>{name}</p>
            {representative ? <div className={styles.representative}><p>Représenté par</p><p>{representative}</p>{representativeRole ? <p>{representativeRole}</p> : null}</div> : null}
          </footer>
        </div>
      </CelebrationFireworks>
    </article>
  );
}
