import { CelebrationFireworks } from "@/features/greetings/components/celebration-fireworks";
import { CelebrationYear } from "@/features/greetings/components/greeting-experience";
import { Button } from "@/components/ui/button";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <main id="contenu" tabIndex={-1} className={styles.home}>
      <nav className={styles.navigation} aria-label="Navigation principale"><Button href="/creer">Créer mes vœux</Button></nav>
      <CelebrationFireworks
        identity={<p className={styles.introBrand}>Happy New Year</p>}
        year={<CelebrationYear />}
        introLabel="Vœux professionnels"
        readyMessage="La présentation de Happy New Year est disponible."
      >
        <p className={styles.brand}>Happy New Year</p>
        <h1 className={styles.title}>Vos vœux professionnels</h1>
        <div className={styles.description}>
          <p>Préparez gratuitement votre page de vœux pour remercier vos clients et célébrer 2027.</p>
          <p>Sans inscription. Le nom de votre établissement et un logo si vous le souhaitez.</p>
        </div>
        <p className={styles.availability}>La création du lien à partager n’est pas encore disponible.</p>
      </CelebrationFireworks>
    </main>
  );
}
