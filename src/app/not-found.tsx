import { Button } from "@/components/ui/button";
import styles from "./page.module.css";

export default function NotFound() {
  return (
    <main id="contenu" className={styles.notFound} tabIndex={-1}>
      <p className={styles.brand}>Happy New Year</p>
      <h1>Cette page n’est pas disponible.</h1>
      <Button href="/" variant="secondary">Retour à l’accueil</Button>
    </main>
  );
}
