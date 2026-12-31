# Happy New Year

Site Next.js de vœux professionnels, direction **Midnight Celebration**, campagne 2026–2027. La route principale est désormais l’accueil public de la plateforme. Le Grand Reveal s’y déclenche automatiquement.

Le formulaire `/creer` transmet le nom et l’éventuel logo à la validation serveur **P03.2-FINAL**. Les images acceptées sont décodées, réencodées puis enregistrées dans un **store public Vercel Blob**, avec **OIDC exclusivement**. Sans identifiants OIDC complets, seul le parcours sans logo réussit ; aucun stockage n’est simulé. Aucune page ni aucun lien de vœux n’est créé. Le modèle de vœux personnalisés reste disponible dans le code et testé.

## Démarrage et contrôles

Node.js 22.13.0 ou ultérieur dans la branche 22.x et npm ≥ 10.9.7. Les versions restent verrouillées. **Sharp 0.35.6** assure le traitement serveur ; **`@vercel/blob` 3.0.1**, dépendance directe, assure le stockage. Le SDK et le token restent exclusivement côté serveur.

```sh
npm ci
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
```

Sous PowerShell, utiliser `npm.cmd` si nécessaire. Ouvrir [http://localhost:3000](http://localhost:3000). Sans logo, aucune connexion externe n’est nécessaire. Avec logo, utiliser exclusivement les identifiants OIDC du projet connecté.

Les fichiers `.env*` locaux sont exclus de Git ; seul `.env.example`, sans secret et avec identifiant de store vide, est versionné. Aucun token statique n’y est proposé. Les dépendances installées, résultats de compilation, caches, journaux, clés privées et fichiers de connexion Vercel restent locaux. Le dossier `artifacts/` contient des rapports et captures de recette générés, conservés sur disque mais exclus du dépôt public. Les sept documents de référence et leur archive `docs.zip` sont conservés et versionnés.

## Routes et contenu public

| Adresse | Comportement réel |
| --- | --- |
| `/` | Accueil Happy New Year, Grand Reveal et accès immédiat « Créer mes vœux ». |
| `/creer` | Formulaire, aperçu local du logo et validation serveur des données. |
| `POST /api/creation/validate` | Contrôle du nom, réencodage et enregistrement Blob du logo ; JSON structuré avec URL publique confirmée, sans lien de vœux. |
| `/apercu`, avec ou sans paramètres | HTTP 404 ; aucun sélecteur ou environnement de validation. |
| Autres pages inexistantes | Page 404 en français, avec retour à l’accueil. |

L’accueil présente la gratuité, l’absence d’inscription et le parcours avec nom et logo facultatif. L’action de création reste accessible pendant le Grand Reveal. L’indisponibilité de la génération du lien est explicite. Aucun établissement fictif ni identité universelle ETS SEFREG n’y est affiché. Les paramètres de scénarios ne sont plus interprétés.

Les métadonnées décrivent le produit. L’indexation reste désactivée avant publication ; la politique SEO définitive et Open Graph des pages personnalisées restent à finaliser.

Le layout commun affiche le mini-footer **© 2027 RAFSTECH**. Son lien exact, `https://rafstech-portfolio.vercel.app/`, ouvre un nouvel onglet avec `rel="noopener noreferrer"`. Le crédit est centré, sans encadrement, avec lien champagne et focus clavier visible.

## Organisation

```text
src/
  app/
    page.tsx / page.module.css   # Accueil public animé
    layout.tsx                  # Polices locales, métadonnées, crédit commun
    not-found.tsx               # 404 publique
    creer/page.*                # Route publique de préparation
    api/creation/validate/route.ts # Route Handler Node.js
  components/
    layout/site-credit.*       # Mini-footer RAFSTECH
    ui/button.*                 # Bouton / lien natif réutilisable
  features/greetings/
    components/                 # Modèle de vœux, identité et Grand Reveal
    celebration-sequence.ts     # Horloge et six phases
    celebration-renderer.ts     # Moteur Canvas 2D
    content.ts                  # Message commun conservé, encore à approuver
  features/creation/
    components/                 # Formulaire et sélection du logo
    model.ts                    # Brouillon local, fichier original facultatif
    validation.ts               # Règles d’interface A03-V
    logo-preview.ts             # Lecture locale, annulation et libération des URL
    logo-format.ts              # Filtre de formats/animations commun à l’interface et au serveur
    contract.ts / submit.ts     # Réponse API typée et envoi multipart du formulaire
    server/                     # Entrée bornée, Sharp, orchestration, interface et adaptateur Vercel Blob
  styles/                       # Tokens, effets et deux polices locales
tests/
  greetings.test.mjs            # Tests Node, sans route ni dépendance supplémentaire
  creation.test.mjs             # Nom, préparation, fichiers et ressources locales
  server-validation.test.mjs    # Vrai décodeur, API, limites, erreurs et raccordement client
  blob-storage.test.mjs         # Adaptateur, confirmation, URL et échecs ; doubles de test explicites
  blob-sdk-auth.test.mjs        # SDK 3.0.1 installé, OIDC exclusif, refus statique et renouvellement ; HTTP simulé
  blob-live.test.mjs            # Recette réelle OIDC explicitement activée ; un seul UUID, nettoyé ensuite
  helpers/load-source.mjs       # Chargement en mémoire des modules réellement testés
  fixtures/greetings.mjs        # ETS SEFREG et sept cas de personnalisation
  fixtures/logos/               # Quatre SVG de test, hors des fichiers publics
docs/                           # Sept documents de référence conservés
artifacts/                      # Captures et résultats locaux, jamais servis par Next.js
```

Les anciens fichiers `src/app/apercu/` ont été supprimés. La page de démonstration du design system a été remplacée ; les composants Container et SectionHeading, devenus inutilisés, ont été retirés. Les tokens, effets, polices, bouton natif et moteur de célébration sont conservés.

## Grand Reveal et personnalisation

`CelebrationFireworks` orchestre le rideau à deux pans, les projecteurs, les confettis, les fusées et le contenu final. L’accueil utilise l’identité de la plateforme. `GreetingExperience` reste le modèle destiné aux pages de vœux d’établissements, avec `name`, `logo` facultatif et `representative` facultatif. Aucun de ces composants ne contient d’identité d’établissement imposée.

Le message de remerciement actuel est conservé dans `content.ts`, sous réserve d’approbation éditoriale. ETS SEFREG et « Représenté par — ADEOCHUN Rémi Bachir » sont réservés à leur fixture ; cette signature n’est pas appliquée aux autres établissements.

Pour intégrer ultérieurement un logo officiel depuis le code : ajouter le véritable fichier sous `public/logos/`, puis fournir son chemin et ses dimensions réelles à la propriété `logo`. Sans logo, le nom reste l’identité principale. `object-fit: contain` préserve les proportions. Aucun fichier de logo fictif n’est utilisé dans le produit.

La chronologie en temps actif reste : attente 0–3 s, compte à rebours 3–2–1 jusqu’à 6 s, ouverture jusqu’à 8,4 s, spectacle jusqu’à 13,2 s, révélation du contenu jusqu’à 16,8 s, puis ambiance discrète. Les onglets masqués et scènes hors écran suspendent l’horloge. « Passer l’animation », pause/reprise et repli statique pour réduction des mouvements restent disponibles.

Le Canvas conserve ses plafonds : 240 ou 480 étincelles selon l’appareil, 44 ou 76 confettis, environ 1,8 million de pixels au maximum, 30 dessins/s visés pendant le spectacle et 18 en ambiance. Une dégradation automatique réduit la charge si le dessin devient coûteux. Les halos sont précalculés ; aucun son, vidéo, service distant ou bibliothèque d’animation n’est ajouté.

## Tests et limites

### Formulaire et aperçu local

Le nom est nettoyé aux extrémités et normalisé en Unicode NFC. Les espaces internes, accents, apostrophes et écritures légitimes sont conservés. Le plafond de 100 caractères porte sur les graphèmes avec `Intl.Segmenter` ; sur les anciens navigateurs qui en sont dépourvus, un comptage conservateur des points de code s’applique. Les noms vides, invisibles, mal encodés, contenant des contrôles incompatibles ou des balises HTML sont refusés. La borne de traitement du nom est de 16 384 octets UTF-8, vérifiée avant segmentation ; elle ne définit pas la future longueur d’un lien signé.

Les seuils **A03-V** repris de `docs/05` sont appliqués à l’interface et au serveur : PNG/JPEG/WebP statiques, 2 000 000 octets, 4 096 pixels par côté et 8 000 000 pixels. Les contrôles du navigateur servent à l’ergonomie ; le serveur vérifie indépendamment les fichiers.

La prévisualisation utilise une URL `blob:` locale. Le remplacement, le retrait, les erreurs et le démontage du composant libèrent ces URL ; une sélection suivante annule la lecture précédente. Le fichier original est envoyé uniquement lors de la soumission, puis seul son réencodage serveur devient public après confirmation de Blob. Aucun cookie applicatif, stockage Web ou registre n’est utilisé. Le nom et la réponse contenant l’URL restent dans l’état du formulaire jusqu’au rechargement ; le fichier confirmé reste dans Blob. Sans JavaScript, le formulaire reste désactivé avec une explication.

Le brouillon `GreetingDraft` contient uniquement `name` normalisé et l’éventuel `logo: File`. Il ne représente pas un lien signé. La soumission appelle le serveur avec un état de progression et un verrou immédiat contre les doubles soumissions. Les saisies et l’aperçu restent présents après erreur. Le formulaire distingue « informations vérifiées » de « page créée » et affiche « Voir le logo enregistré » uniquement après confirmation. Un logo refusé doit être remplacé ou retiré volontairement.

### API P03.2

`POST /api/creation/validate`, `multipart/form-data` : un champ texte `name` et au plus un fichier `logo`. Les champs inconnus, dupliqués, le logo sous forme d’URL et les structures non attendues sont refusés. Les noms de fichiers, MIME et dimensions déclarés ne déterminent jamais le format accepté ni une clé de stockage.

Le corps réel est compté avant parsing multipart : **3 000 000 octets**, même sans `Content-Length`. Lecture bornée à 30 secondes, corps compressés refusés, origine étrangère refusée. Deux requêtes au maximum sont traitées simultanément **par instance** ; les suivantes reçoivent un 503 et `Retry-After: 2`. `HNY_VALIDATION_ENABLED=false` ferme la validation avant lecture du corps. Aucun CORS n’est ouvert et les réponses portent `Cache-Control: no-store`, `nosniff` et `noindex`.

Les succès HTTP 200 portent `ok: true`, `status: "validated"`, `data: { name, logo }` et `pageCreated: false`. Sans logo, `logo` vaut `null`. Avec logo, format, dimensions, poids de sortie et `storage: { status: "stored", key, url }` sont retournés uniquement après confirmation de Blob. `url` est exactement l’URL reçue du SDK, conservée dans le contrat et le formulaire ; aucune URL n’est reconstruite depuis un domaine supposé. Le token et les octets d’image ne figurent jamais dans la réponse. Les erreurs portent `ok: false` et `error: { code, message, fields? }`, avec HTTP 400, 403, 408, 413, 415, 422, 500 ou 503 selon le cas. Les méthodes non implémentées reçoivent le 405 natif de Next.js.

Le décodeur Sharp utilise `failOn: "warning"`, 8 mégapixels maximum, 4 canaux maximum et conserve ses protections natives. Le filtre de formats est appliqué avant décodage pour exclure les formats actifs. Les animations PNG/WebP détectées et les images multipages sont refusées. L’orientation EXIF est appliquée, la sortie est convertie en sRGB et les métadonnées ne sont pas conservées. Sortie **WebP statique**, côté long ≤ 1 024 pixels, sans agrandissement ni déformation. **300 000 octets est une cible d’optimisation ; 1 000 000 octets est le plafond ferme de sortie**, pour borner stockage et transfert sans imposer une compression agressive aux logos complexes. Premier essai sans perte ; s’il dépasse la cible, second essai quasi sans perte, qualité 90 et alpha 100. Si aucun essai n’atteint la cible, le sans-perte est préféré lorsqu’il respecte le plafond ; sinon le quasi sans-perte est accepté sous ce plafond, puis refus explicite au-delà. Aucune réduction supplémentaire de qualité n’est tentée. Chaque essai possède une limite native de 5 secondes ; la file d’attente native n’entre pas dans ce délai. Aucun original n’est publié, ni écrit sur disque par l’application. Les limites de sécurité d’entrée A03-V restent inchangées.

La garde de concurrence protège les ressources d’une instance ; elle n’est ni un quota global ni une protection complète contre des requêtes réparties. La limitation WAF et la suspension opérationnelle des anciens déploiements restent à activer et vérifier sur le compte avant publication. Les limites applicatives ne remplacent pas celles de l’infrastructure : [limites des Functions](https://vercel.com/docs/functions/limitations). Les tests locaux ne constituent pas un benchmark du runtime Linux Vercel.

### Stockage persistant Vercel Blob

Vercel Blob est retenu pour P03.2-FINAL. `LogoStorage.put` retourne une confirmation typée et l’adaptateur `VercelBlobLogoStorage` utilise le SDK officiel exclusivement dans un module `server-only`. La clé `2026-2027/<UUID-v4>.webp` est générée avec `randomUUID()` côté serveur, indépendamment du nom original. L’upload reçoit le seul WebP réencodé, `access: "public"`, `contentType: "image/webp"`, `allowOverwrite: false`, `addRandomSuffix: false` et un signal d’annulation à 20 secondes. L’URL HTTPS publique, le type et le pathname retournés sont contrôlés avant toute réponse de succès. Les options correspondent à la [référence officielle du SDK](https://vercel.com/docs/vercel-blob/using-blob-sdk).

**Authentification OIDC exclusive :** l’adaptateur ne passe aucune option `token`, `oidcToken` ou `storeId` à `put()`. Le SDK résout lui-même le jeton OIDC avec `BLOB_STORE_ID`. Sur Vercel, le jeton provient du contexte de la requête (`x-vercel-oidc-token` ou champ `oidcToken`) ; `process.env.VERCEL_OIDC_TOKEN` n’est pas obligatoire. En local, le SDK sait notamment utiliser cette variable. L’application ne lit aucun en-tête de jeton fourni directement par le client. Le repli statique que propose le SDK est interdit par l’application : une configuration contenant un `BLOB_READ_WRITE_TOKEN` non vide est refusée avant upload, même si le token statique apparaît après création de l’adaptateur. Aucun jeton n’est mémorisé dans celui-ci. La configuration du store est vérifiée à chaque requête avec logo, après réencodage, puis le SDK résout l’authentification lors de `put()`. La compatibilité a été vérifiée avec le SDK **3.0.1 réellement installé**, puis par un upload réel OIDC local confirmé par Blob. Les tests du contexte Vercel utilisent le vrai SDK avec HTTP simulé ; ils ne certifient pas un upload en production. [Authentification officielle du SDK](https://vercel.com/docs/vercel-blob/using-blob-sdk#authentication), [contexte OIDC des fonctions Vercel](https://vercel.com/docs/oidc/reference#other-cloud-providers).

Sans `BLOB_STORE_ID`, ou en présence d’un token statique, `getLogoStorage()` retourne `null` : un nom sans logo reste validable, un logo valide reçoit **503 `STORAGE_NOT_CONFIGURED`**, avec un message explicite sur le champ logo. Quand le store est configuré, l’adaptateur est créé sans exiger de jeton dans `process.env` : cela ne confirme ni l’authentification ni un upload. L’absence de jeton OIDC accessible au SDK, une panne, un accès OIDC refusé, un token invalide, un store privé, un quota atteint, un conflit ou une confirmation invalide donnent **503 `STORAGE_UNAVAILABLE`**. Aucun échec OIDC ne doit déclencher de bascule vers une autre authentification. Les détails du SDK et les secrets ne sont pas renvoyés. Aucun repli sur disque, en mémoire ou sur une URL fictive. Une coupure après écriture peut laisser un fichier orphelin sans confirmation reçue : l’application ne prétend pas connaître l’issue distante et n’annonce aucun succès. Une nouvelle soumission génère un nouvel UUID ; aucune déduplication ni suppression automatique des logos des utilisateurs n’est développée à cette phase.

#### Configuration manuelle dans Vercel

1. Le store `happy-new-year-logos` est déclaré connecté au projet Vercel `happy-new-year` avec OIDC. Son accès doit être **Public**, conformément à l’upload des logos publics ; aucun nouveau store n’est créé par cette correction. [Configuration d’un store public](https://vercel.com/docs/vercel-blob/public-storage#creating-a-public-blob-store).
2. Development, Preview et Production sont déclarés connectés. OIDC utilise `BLOB_STORE_ID` et le jeton fourni par Vercel dans le contexte de la requête en production, ou notamment via `VERCEL_OIDC_TOKEN` en local ; aucun token statique ne doit être configuré. Ne pas créer manuellement de variable de jeton pour la production. Si la connexion Vercel fournit encore `BLOB_READ_WRITE_TOKEN`, retirer cet ajout dans **Projects → ⋯ → Update Project Connection**, puis vérifier les variables des environnements concernés avant une future publication du code strict.
3. En local, le dépôt est déjà lié par `.vercel/repo.json`. Utiliser `npx vercel env pull .env.local` pour Development en préservant les autres valeurs locales. Ne jamais afficher les valeurs récupérées. Lors de cette certification, la CLI a aussi renvoyé une valeur statique : elle a été exclue du fichier final et n’a jamais été utilisée pour l’upload. Ne copier aucun jeton dans le code ou `.env.example` et ne jamais préfixer ces identifiants par `NEXT_PUBLIC_`.
4. Exécuter la recette réelle ci-dessous uniquement sur un store explicitement autorisé pour l’essai. Elle écrit un seul petit fichier sous un nouvel UUID, puis le nettoie. Sans paire OIDC valide, le logo reçoit une erreur explicite ; le parcours sans logo reste indépendant de Blob.
5. Vérifier la connexion et les autorisations OIDC de l’environnement Production avant une future mise en ligne autorisée. **La recette locale ne déclenche aucun déploiement.**

Le budget cible reste **0 FCFA** : vérifier les enveloppes réellement disponibles et les réglages du compte dans le dashboard avant ouverture publique. Aucun forfait payant n’est activé par le code. Les limites d’entrée et la garde locale ne constituent pas un quota global de Blob. [Consommation et quotas Blob](https://vercel.com/docs/vercel-blob/usage-and-pricing).

#### Recette réelle sur un store de test

`npm test` couvre les contrôles locaux et passe explicitement la recette distante en « ignorée » si le store n’est pas configuré, si un token statique est présent ou si l’essai réel n’est pas activé. Si la recette est activée mais qu’aucun jeton OIDC n’est accessible au SDK, elle échoue sans certifier de succès. Les doubles et réponses HTTP simulées des autres tests n’attestent jamais un upload distant. Le test distant observe les appels SDK en transmettant chaque requête au véritable `fetch`, sans simuler leurs réponses.

Après avoir vérifié le store ciblé et la paire OIDC exclusive, activer volontairement la recette réelle, sous PowerShell :

```powershell
$env:HNY_BLOB_LIVE_TEST = "true"
node --test tests/blob-live.test.mjs
Remove-Item Env:HNY_BLOB_LIVE_TEST
```

Cette recette appelle le véritable traitement serveur et l’adaptateur officiel, contrôle la réponse API, l’URL publique exacte, les métadonnées Blob et un téléchargement HTTP sans authentification. `put()`, `head()` et `del()` utilisent tous la résolution automatique du SDK. Elle compare les octets téléchargés au WebP réencodé et vérifie le refus d’une seconde écriture sur la même clé. Elle supprime ensuite uniquement son fichier UUID de test ; un cache CDN peut subsister. Si l’écriture n’a pas pu être confirmée, inspecter le store de test pour un éventuel orphelin. Ne jamais substituer les identifiants de production pour cette recette.

**Certification réelle du 30 décembre 2026 :** paire OIDC Development récupérée, aucun token statique dans l’environnement local final. L’identifiant du store correspond à `happy-new-year-logos`, région `cdg1`. Écriture réelle confirmée par Blob, téléchargement public HTTP 200, WebP décodé et octets identiques à la sortie du processeur serveur. Clé UUID valide, seconde écriture refusée. Suppression confirmée puis métadonnées en 404. Les preuves sans valeurs de secrets se trouvent localement dans `artifacts/p032-oidc-certification/certification.json` ; l’URL n’y est pas enregistrée. Cette certification ne constitue aucun déploiement.

Les tests Node rendent les vrais composants en mémoire avec React : huit identités, noms intégraux, logos facultatifs et proportions déclarées, signatures, texte commun, accueil neutre, crédit et chronologie. Les CSS Modules y sont nommés sans rendu graphique ; la recette de navigateur complète ces tests pour la présentation et les interactions.

Les fixtures et leurs images sont exclusivement chargées par les tests. Elles ne sont importées par aucun module de `src/` et ne possèdent aucune route publique. Les anciennes captures dans `artifacts/` sont des archives de recette.

Avant mise en ligne restent à vérifier : l’absence de token statique injecté dans Preview/Production avec l’adaptateur OIDC strict, puis la génération sécurisée des liens (P03.3), la consultation personnalisée (P03.4), copie/partage, Open Graph, limites d’usage, confidentialité et signalement. La recette Blob réelle Development est certifiée. P03.3 n’est pas commencée. La validation éditoriale, la recette sur appareils physiques, la construction Linux et les mesures terrain de performance restent également à réaliser.

La cible est Vercel, budget d’hébergement 0 FCFA, sans base de données. Les décisions et réserves de référence restent dans les sept documents de `docs/`, notamment [04 — Architecture](docs/04-TECHNICAL-ARCHITECTURE.md) et [06 — Qualité et déploiement](docs/06-QUALITY-AND-DEPLOYMENT.md). Aucun déploiement, service provisionné ou dépôt Git n’est créé par cette intervention.
