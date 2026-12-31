"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import type { LocalLogoPreview, LogoSelection } from "../model";
import { createLogoPreview } from "../logo-preview";
import styles from "./logo-picker.module.css";

export function LogoPicker({ value, onChange, error }: { value: LogoSelection; onChange: (value: LogoSelection) => void; error?: string }) {
  const request = useRef<AbortController | null>(null);
  const preview = useRef<LocalLogoPreview | null>(null);
  const input = useRef<HTMLInputElement>(null);

  function clearResources() { request.current?.abort(); request.current = null; preview.current?.release(); preview.current = null; }
  useEffect(() => () => { request.current?.abort(); preview.current?.release(); }, []);

  async function choose(file: File) {
    clearResources();
    const controller = new AbortController(); request.current = controller;
    onChange({ status: "loading" });
    try {
      const next = await createLogoPreview(file, controller.signal);
      if (controller.signal.aborted) { next.release(); return; }
      preview.current = next;
      onChange({ status: "ready", preview: next });
    } catch (cause) {
      if (!controller.signal.aborted) {
        if (input.current) input.current.value = "";
        onChange({ status: "error", message: cause instanceof Error ? cause.message : "Impossible de lire le logo. Choisissez une autre image." });
      }
    }
  }

  const message = value.status === "error" ? value.message : error;
  return (
    <div className={styles.picker}>
      <label className={styles.label} htmlFor="logo">Logo <span>facultatif</span></label>
      <p id="logo-help" className={styles.help}>PNG, JPEG ou WebP statique · 2 Mo maximum.<br />4 096 px par côté et 8 mégapixels maximum.</p>
      <input ref={input} id="logo" type="file" accept="image/png,image/jpeg,image/webp"
        className={styles.input} aria-describedby={"logo-help logo-local" + (message ? " logo-error" : "")}
        aria-invalid={!!message} onChange={event => { const file = event.currentTarget.files?.[0]; if (file) void choose(file); }} />
      <p id="logo-local" className={styles.help}>L’aperçu est local. Le logo sera envoyé pour vérification puis enregistrement public lors de la soumission.</p>
      <div role="status" className={styles.status}>
        {value.status === "loading" ? "Lecture du logo…" : value.status === "ready" ? "Logo sélectionné pour cette préparation." : value.status === "empty" ? "Sans logo, votre nom sera mis en valeur." : ""}
      </div>
      {value.status === "ready" ? (
        <div className={styles.preview}>
          <Image src={value.preview.src} width={value.preview.width} height={value.preview.height}
            alt="Aperçu du logo sélectionné" unoptimized className={styles.image} />
        </div>
      ) : null}
      {message ? <p id="logo-error" className={styles.error} role="alert">{message}</p> : null}
      {value.status !== "empty" ? <Button variant="secondary" onClick={() => { clearResources(); onChange({ status: "empty" }); if (input.current) { input.current.value = ""; input.current.focus(); } }}>Retirer le logo</Button> : null}
    </div>
  );
}
