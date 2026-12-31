import { Button } from "@/components/ui/button";
import type { PublicGreetingError } from "../server/public-greeting";
import styles from "./greeting-unavailable.module.css";

const messages: Record<PublicGreetingError, { title: string; text: string }> = {
  invalid: { title: "Ce lien de vœux n’est pas valide.", text: "Il est incomplet ou ne peut pas être vérifié. Demandez à l’expéditeur de vous transmettre son lien complet." },
  expired: { title: "Cette campagne de vœux est terminée.", text: "La période de consultation de ces vœux est arrivée à son terme. Merci d’avoir partagé cette célébration." },
  unsupported: { title: "Cette campagne n’est pas prise en charge.", text: "Ce lien appartient à une campagne ou une version qui n’est pas disponible sur ce site." },
  unavailable: { title: "Les vœux sont momentanément indisponibles.", text: "Réessayez dans quelques instants. Votre lien n’a pas besoin d’être modifié." },
};

export function GreetingUnavailable({ kind }: { kind: PublicGreetingError }) {
  const message = messages[kind];
  return <main id="contenu" tabIndex={-1} className={styles.page}>
    <section className={styles.message} aria-labelledby="greeting-state-title">
      <p className={styles.brand}>Happy New Year · 2027</p>
      <h1 id="greeting-state-title">{message.title}</h1>
      <p>{message.text}</p>
      <Button href="/" variant="secondary">Retour à l’accueil</Button>
    </section>
  </main>;
}
