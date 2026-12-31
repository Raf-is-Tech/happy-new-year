import type { Metadata } from "next";
import Link from "next/link";
import { CreationForm } from "@/features/creation/components/creation-form";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Créer mes vœux — Happy New Year" };

export default function CreatePage() {
  return (
    <main id="contenu" tabIndex={-1} className={styles.page}>
      <nav className={styles.navigation} aria-label="Navigation principale"><Link href="/">← Retour à l’accueil</Link><span>Happy New Year</span></nav>
      <div className={styles.sheet}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Vos vœux · 2027</p>
          <h1>Un nom.<br />Vos vœux.</h1>
          <p>Créez votre lien de vœux personnalisé, gratuitement et sans inscription.</p>
        </header>
        <CreationForm />
      </div>
    </main>
  );
}
