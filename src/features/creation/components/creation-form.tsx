"use client";

import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import type { LogoSelection } from "../model";
import type { FieldErrors, ValidationSuccess } from "../contract";
import { submitPersonalization } from "../submit";
import { creationLimits, nameLength, normalizeName, prepareGreetingDraft } from "../validation";
import { LogoPicker } from "./logo-picker";
import { GreetingShare } from "./greeting-share";
import styles from "./creation-form.module.css";

export function CreatedGreetingResult({ result }: { result: ValidationSuccess }) {
  return <>
    <h2 id="created-greeting-title">Vos vœux sont prêts à partager</h2>
    <p>Les vœux de <strong>{result.data.name}</strong> ont leur lien signé{result.data.logo ? ", avec votre logo enregistré" : ", sans logo"}.</p>
    {result.data.representative ? <p>Représenté par <strong>{result.data.representative.name}</strong>{result.data.representative.role ? " — " + result.data.representative.role : ""}.</p> : null}
    <GreetingShare key={result.greeting.url} name={result.data.name} url={result.greeting.url} />
    <p>Validité jusqu’au 28 février 2027 à 23:59:59, heure de Porto-Novo (UTC+01:00), sous réserve de disponibilité du service.</p>
  </>;
}

export function CreationForm() {
  const [interactive, setInteractive] = useState(false);
  const [name, setName] = useState("");
  const [representativeName, setRepresentativeName] = useState("");
  const [representativeRole, setRepresentativeRole] = useState("");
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
  useEffect(() => { if (result) notice.current?.focus(); }, [result]);

  function focusField(field: keyof FieldErrors) {
    if (field === "name") nameInput.current?.focus();
    else form.current?.querySelector<HTMLInputElement>({ logo: "#logo", representativeName: "#representative-name", representativeRole: "#representative-role" }[field])?.focus();
  }

  function changeRepresentative(field: "name" | "role", value: string) {
    if (field === "name") setRepresentativeName(value); else setRepresentativeRole(value);
    setResult(null); setGeneralError(null);
    setErrors(previous => ({ ...previous, representativeName: undefined, representativeRole: undefined }));
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (request.current) return;
    const preparation = prepareGreetingDraft(name, logo, representativeName, representativeRole);
    setResult(null); setGeneralError(null);
    if (!preparation.ok) {
      setErrors({ [preparation.field]: preparation.message });
      focusField(preparation.field);
      return;
    }
    const controller = new AbortController(); request.current = controller;
    const timeout = setTimeout(() => controller.abort("timeout"), 45_000);
    setErrors({}); setSubmitting(true);
    try {
      const response = await submitPersonalization(preparation.draft, controller.signal);
      if (controller.signal.aborted) return;
      if (response.ok) {
        setName(response.data.name); setRepresentativeName(response.data.representative?.name ?? ""); setRepresentativeRole(response.data.representative?.role ?? "");
        setResult(response);
      }
      else {
        setErrors(response.error.fields || {}); setGeneralError(response.error.fields ? null : response.error.message);
        requestAnimationFrame(() => {
          const field = (["name", "representativeName", "representativeRole", "logo"] as const).find(key => response.error.fields?.[key]);
          if (field) focusField(field); else notice.current?.focus();
        });
      }
    } catch {
      if (!controller.signal.aborted || controller.signal.reason === "timeout") {
        setGeneralError(controller.signal.reason === "timeout" ? "La création a pris trop de temps. Réessayez ; vos informations sont conservées." : "Impossible de créer le lien. Vérifiez votre connexion et réessayez.");
        requestAnimationFrame(() => notice.current?.focus());
      }
    } finally {
      clearTimeout(timeout); request.current = null;
      if (!controller.signal.aborted || controller.signal.reason === "timeout") setSubmitting(false);
    }
  }

  return (
    <form ref={form} className={styles.form} noValidate onSubmit={submit}>
      <noscript><p className={styles.help}>Activez JavaScript pour créer vos vœux. Sans JavaScript, aucune information n’est envoyée.</p></noscript>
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
        <fieldset className={styles.signatureFields} aria-describedby="representative-help">
          <legend>Signature du responsable <span className={styles.required}>facultative</span></legend>
          <p id="representative-help" className={styles.help}>Ces informations seront publiques dans les vœux et le lien. Laissez ces champs vides pour signer uniquement au nom de l’établissement.</p>
          <div className={styles.nameField}>
            <label htmlFor="representative-name">Nom du responsable <span className={styles.required}>facultatif</span></label>
            <input id="representative-name" name="representativeName" type="text" autoComplete="name" value={representativeName}
              placeholder="Ex. : Rémi Bachir" aria-invalid={!!errors.representativeName}
              aria-describedby={"representative-name-help" + (errors.representativeName ? " representative-name-error" : "")}
              onChange={event => changeRepresentative("name", event.currentTarget.value)} onBlur={() => setRepresentativeName(previous => normalizeName(previous))} />
            <p id="representative-name-help" className={styles.help}>{creationLimits.representativeNameCharacters} caractères maximum.</p>
            {errors.representativeName ? <p id="representative-name-error" className={styles.error} role="alert">{errors.representativeName}</p> : null}
          </div>
          <div className={styles.nameField}>
            <label htmlFor="representative-role">Fonction <span className={styles.required}>facultative</span></label>
            <input id="representative-role" name="representativeRole" type="text" autoComplete="organization-title" value={representativeRole}
              placeholder="Ex. : Promoteur, chef d’atelier, directrice…" aria-invalid={!!errors.representativeRole}
              aria-describedby={"representative-role-help" + (errors.representativeRole ? " representative-role-error" : "")}
              onChange={event => changeRepresentative("role", event.currentTarget.value)} onBlur={() => setRepresentativeRole(previous => normalizeName(previous))} />
            <p id="representative-role-help" className={styles.help}>{creationLimits.representativeRoleCharacters} caractères maximum. Complète le nom du responsable.</p>
            {errors.representativeRole ? <p id="representative-role-error" className={styles.error} role="alert">{errors.representativeRole}</p> : null}
          </div>
        </fieldset>
        <LogoPicker value={logo} error={errors.logo} onChange={next => { setLogo(next); setResult(null); setGeneralError(null); setErrors(previous => ({ ...previous, logo: undefined })); }} />
        <div className={styles.actions}>
          <Button type="submit" disabled={logo.status === "loading" || submitting}>{submitting ? "Création…" : logo.status === "loading" ? "Lecture du logo…" : "Créer mes vœux"}</Button>
          <p className={styles.help}>Le nom et la signature éventuelle seront vérifiés. Le logo éventuel sera vérifié puis enregistré publiquement avant la génération de votre lien signé.</p>
        </div>
      </fieldset>
      {submitting ? <p role="status" className={styles.progress}>Vérification et création de votre lien en cours…</p> : null}
      {generalError ? <div ref={notice} tabIndex={-1} className={styles.notice} role="alert"><p>{generalError}</p></div> : null}
      {result ? <div ref={notice} tabIndex={-1} className={styles.notice} role="region" aria-labelledby="created-greeting-title">
        <CreatedGreetingResult result={result} />
      </div> : null}
    </form>
  );
}
