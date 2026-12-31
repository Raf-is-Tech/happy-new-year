"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { createGreetingShare } from "@/features/greetings/sharing";
import styles from "./greeting-share.module.css";

export function GreetingShare({ name, url }: { name: string; url: string }) {
  const share = createGreetingShare(name, url);
  const [ready, setReady] = useState(false);
  const [nativeAvailable, setNativeAvailable] = useState(false);
  const [busy, setBusy] = useState<"copy" | "share" | null>(null);
  const [status, setStatus] = useState("");
  const pending = useRef(false);
  const details = useRef<HTMLDetailsElement>(null);
  const link = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setReady(true);
    setNativeAvailable(window.isSecureContext && typeof navigator.share === "function");
  }, []);

  function manualSelection() {
    if (details.current) details.current.open = true;
    link.current?.focus();
    link.current?.select();
    setStatus("La copie automatique est indisponible. Le lien est sélectionné : utilisez la commande Copier de votre appareil.");
  }

  async function copy() {
    if (pending.current) return;
    pending.current = true; setBusy("copy"); setStatus("");
    try {
      if (!window.isSecureContext || typeof navigator.clipboard?.writeText !== "function") { manualSelection(); return; }
      await navigator.clipboard.writeText(url);
      setStatus("Lien copié. Vous pouvez le coller dans votre message.");
    } catch { manualSelection(); }
    finally { pending.current = false; setBusy(null); }
  }

  async function nativeShare() {
    if (pending.current) return;
    pending.current = true; setBusy("share"); setStatus("");
    try {
      // Appel direct dans l’activation utilisateur, sans requête ni attente préalable.
      await navigator.share({ title: share.title, text: share.text, url });
      setStatus("Demande transmise à l’application choisie. Vérifiez l’envoi dans cette application.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") setStatus("Partage annulé. Votre lien reste disponible.");
      else setStatus("Le partage de l’appareil est indisponible. Utilisez WhatsApp ou copiez le lien.");
    } finally { pending.current = false; setBusy(null); }
  }

  return <section className={styles.share} aria-label="Partager vos vœux">
    <div className={styles.preview}>
      <p className={styles.caption}>Votre message de partage</p>
      <p className={styles.message}>{share.text}</p>
      <p className={styles.hint}>Votre lien personnel sera ajouté à ce message.</p>
    </div>
    {share.local ? <p className={styles.hint}>Ce lien est local et ne peut pas être ouvert par vos destinataires. Créez vos vœux depuis le site public pour les partager.</p> : null}
    <div className={styles.actions}>
      {share.local ? <Button disabled>Partager sur WhatsApp</Button> :
        <Button href={share.whatsappUrl} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer"
          onClick={() => setStatus("WhatsApp s’ouvre dans un autre onglet ou dans l’application. Choisissez vos destinataires et confirmez l’envoi ; sinon, copiez le lien.")}>Partager sur WhatsApp</Button>}
      <Button variant="secondary" onClick={copy} disabled={!ready || busy !== null}>{busy === "copy" ? "Copie…" : "Copier le lien"}</Button>
      {nativeAvailable && !share.local ? <Button variant="secondary" onClick={nativeShare} disabled={busy !== null}>{busy === "share" ? "Ouverture…" : "Autres applications"}</Button> : null}
      <Button variant="secondary" href={url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Voir mes vœux</Button>
    </div>
    <p className={styles.hint}>Vous choisissez les destinataires et confirmez l’envoi. L’aperçu dans WhatsApp dépend de l’application et de ses réglages.</p>
    <p className={styles.status} role="status" aria-live="polite" aria-atomic="true">{status}</p>
    <details ref={details} className={styles.details}>
      <summary>Afficher le lien complet</summary>
      <label htmlFor="greeting-url">Votre lien à conserver</label>
      <textarea ref={link} id="greeting-url" className={styles.link} rows={4} readOnly value={url}
        aria-describedby="greeting-link-help" onFocus={event => event.currentTarget.select()} />
    </details>
    <p id="greeting-link-help" className={styles.hint}>Conservez votre lien : il est public, non modifiable et ne pourra pas être retrouvé si vous le perdez.</p>
  </section>;
}
