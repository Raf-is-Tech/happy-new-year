"use client";

import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import type { LogoSelection } from "../model";
import type { FieldErrors, ValidationSuccess } from "../contract";
import { submitPersonalization } from "../submit";
import { creationLimits, nameLength, normalizeName, prepareGreetingDraft } from "../validation";
import { LogoPicker } from "./logo-picker";
import styles from "./creation-form.module.css";

export function CreationForm() {
  const [interactive, setInteractive] = useState(false);
  const [name, setName] = useState("");
  const [logo, setLogo] = useState<LogoSelection>({ status: "empty" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [result, setResult] = useState<ValidationSuccess | null>(null);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const request = useRef<AbortController | null>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const notice = useRef<HTMLDivElement>(null);
  useEffect(() => { setInteractive(true); return () => request.current?.abort(); }, []);

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (request.current) return;
    const preparation = prepareGreetingDraft(name, logo);
    setResult(null); setGeneralError(null);
    if (!preparation.ok) {
      setErrors({ [preparation.field]: preparation.message });
      if (preparation.field === "name") nameInput.current?.focus();
      else form.current?.querySelector<HTMLInputElement>("#logo")?.focus();
      return;
    }
    const controller = new AbortController(); request.current = controller;
    const timeout = setTimeout(() => controller.abort("timeout"), 45_000);
    setErrors({}); setSubmitting(true);
    try {
      const response = await submitPersonalization(preparation.draft, controller.signal);
      if (controller.signal.aborted) return;
      if (response.ok) { setName(response.data.name); setResult(response); requestAnimationFrame(() => notice.current?.focus()); }
      else {
        setErrors(response.error.fields || {}); setGeneralError(response.error.fields ? null : response.error.message);
        requestAnimationFrame(() => { if (response.error.fields?.name) nameInput.current?.focus(); else if (response.error.fields?.logo) form.current?.querySelector<HTMLInputElement>("#logo")?.focus(); else notice.current?.focus(); });
      }
    } catch {
      if (!controller.signal.aborted || controller.signal.reason === "timeout") {
        setGeneralError(controller.signal.reason === "timeout" ? "La vérification a pris trop de temps. Réessayez ; vos informations sont conservées." : "Impossible de vérifier vos informations. Vérifiez votre connexion et réessayez.");
        requestAnimationFrame(() => notice.current?.focus());
      }
    } finally {
      clearTimeout(timeout); request.current = null;
      if (!controller.signal.aborted || controller.signal.reason === "timeout") setSubmitting(false);
    }
  }

  return (
    <form ref={form} className={styles.form} noValidate onSubmit={submit}>
      <noscript><p className={styles.help}>Activez JavaScript pour préparer vos vœux. Sans JavaScript, aucune information n’est envoyée.</p></noscript>
      <fieldset disabled={!interactive || submitting} className={styles.fields} aria-busy={submitting}>
        <legend className="sr-only">Personnaliser mes vœux</legend>
        <div className={styles.nameField}>
          <label htmlFor="establishment-name">Nom de l’établissement <span className={styles.required}>obligatoire</span></label>
          <input ref={nameInput} id="establishment-name" name="establishmentName" type="text" required
            value={name} placeholder="Ex. : Atelier du Froid" autoComplete="organization" enterKeyHint="done"
            aria-invalid={!!errors.name} aria-describedby={"name-help" + (errors.name ? " name-error" : "")}
            onChange={event => { setName(event.currentTarget.value); setResult(null); setGeneralError(null); setErrors(previous => ({ ...previous, name: undefined })); }}
            onBlur={() => setName(previous => normalizeName(previous))} />
          <div className={styles.nameHint}><p id="name-help">1 à {creationLimits.nameCharacters} caractères.</p><span aria-hidden="true">{nameLength(name)}/{creationLimits.nameCharacters}</span></div>
          {errors.name ? <p id="name-error" className={styles.error} role="alert">{errors.name}</p> : null}
        </div>
        <LogoPicker value={logo} error={errors.logo} onChange={next => { setLogo(next); setResult(null); setGeneralError(null); setErrors(previous => ({ ...previous, logo: undefined })); }} />
        <div className={styles.actions}>
          <Button type="submit" disabled={logo.status === "loading" || submitting}>{submitting ? "Vérification…" : logo.status === "loading" ? "Lecture du logo…" : "Préparer mes vœux"}</Button>
          <p className={styles.help}>Le nom sera vérifié. Le logo éventuel sera vérifié puis enregistré publiquement. Aucun lien de vœux ne sera créé.</p>
        </div>
      </fieldset>
      {submitting ? <p role="status" className={styles.progress}>Vérification de vos informations en cours…</p> : null}
      {generalError ? <div ref={notice} tabIndex={-1} className={styles.notice} role="alert"><p>{generalError}</p></div> : null}
      {result ? <div ref={notice} tabIndex={-1} className={styles.notice} role="status">
        <h2>Vos informations sont vérifiées</h2>
        <p>Le nom <strong>{result.data.name}</strong> a été vérifié{result.data.logo ? ", ainsi que votre logo" : ", sans logo"}.</p>
        {result.data.logo ? <p>Votre logo optimisé est enregistré. <a href={result.data.logo.storage.url} target="_blank" rel="noopener noreferrer">Voir le logo enregistré</a></p> : null}
        <p>Votre page et son lien ne sont pas encore créés.</p>
      </div> : null}
    </form>
  );
}
