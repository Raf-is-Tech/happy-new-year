# Happy New Year

Site Next.js de vœux professionnels, direction **Midnight Celebration**, campagne 2026–2027. La route principale est désormais l’accueil public de la plateforme. Le Grand Reveal s’y déclenche automatiquement.

Le formulaire `/creer` transmet le nom, l’éventuel logo et la signature facultative du responsable au serveur. Les images acceptées sont décodées, réencodées puis enregistrées dans un **store public Vercel Blob**, avec **OIDC exclusivement**. Le serveur remet ensuite un lien autonome **JWS HS256** après signature réelle. Sans logo, aucun accès Blob n’est nécessaire ; une configuration de signature valide reste obligatoire. **P03.4** permet d’ouvrir ce lien sur `/voeux/[token]`, sans compte : après vérification serveur, le Grand Reveal existant présente l’établissement et la signature éventuelle. **P03.5** ajoute au résultat de création la copie du lien, WhatsApp et le partage natif compatible, avec sélection manuelle en repli.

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

Sous PowerShell, utiliser `npm.cmd` si nécessaire. Ouvrir [http://localhost:3000](http://localhost:3000). Configurer les variables de signature décrites plus bas pour créer un lien ; aucun secret par défaut n’est fourni. Sans logo, aucune connexion externe n’est nécessaire. Avec logo, utiliser exclusivement les identifiants OIDC du projet connecté.

Les fichiers `.env*` locaux sont exclus de Git ; seul `.env.example`, sans secret et avec identifiant de store vide, est versionné. Aucun token statique n’y est proposé. Les dépendances installées, résultats de compilation, caches, journaux, clés privées et fichiers de connexion Vercel restent locaux. Le dossier `artifacts/` contient des rapports et captures de recette générés, conservés sur disque mais exclus du dépôt public. Les sept documents de référence et leur archive `docs.zip` sont conservés et versionnés.

## Routes et contenu public

| Adresse | Comportement réel |
| --- | --- |
| `/` | Accueil Happy New Year, Grand Reveal et accès immédiat « Créer mes vœux ». |
| `/creer` | Formulaire, aperçu local du logo et remise du lien signé après succès serveur. |
| `POST /api/creation/validate` | Contrôle du nom, configuration de signature, WebP et Blob OIDC si logo, puis émission du JWS et de l’URL complète. |
| `/voeux/[token]` | Consultation personnalisée après vérification serveur du JWS ; états distincts pour lien invalide, expiré, campagne incompatible ou indisponibilité. |
| `/voeux/opengraph-image` | Visuel commun PNG 1 200 × 630, sans nom, logo ni token. |
| `/apercu`, avec ou sans paramètres | HTTP 404 ; aucun sélecteur ou environnement de validation. |
| Autres pages inexistantes | Page 404 en français, avec retour à l’accueil. |

L’accueil présente la gratuité, l’absence d’inscription et le parcours avec nom et logo facultatif. L’action de création reste accessible pendant le Grand Reveal. Aucun établissement fictif ni identité universelle ETS SEFREG n’y est affiché. Les paramètres de scénarios ne sont plus interprétés.

Les pages de vœux valides possèdent un titre, une description et Open Graph personnalisés, avec une image commune. Les erreurs n’émettent aucune donnée personnalisée. L’indexation reste désactivée avant publication et les pages personnalisées gardent `noindex, nofollow` ; la politique SEO définitive de l’accueil reste à confirmer.

Le layout commun affiche le mini-footer **© 2027 RAFSTECH**. Son lien exact, `https://rafstech-portfolio.vercel.app/`, ouvre un nouvel onglet avec `rel="noopener noreferrer"`. Le crédit est centré, sans encadrement, avec lien champagne et focus clavier visible.

## Organisation

```text
src/
  app/
    page.tsx / page.module.css   # Accueil public animé
    layout.tsx                  # Polices locales, métadonnées, crédit commun
    not-found.tsx               # 404 publique
    creer/page.*                # Route publique de préparation
    voeux/[token]/              # Consultation serveur, 404 et erreur technique
    voeux/opengraph-image.tsx    # Image Open Graph commune, sans données personnalisées
    api/creation/validate/route.ts # Route Handler Node.js
  components/
    layout/site-credit.*       # Mini-footer RAFSTECH
    ui/button.*                 # Bouton / lien natif réutilisable
  features/greetings/
    components/                 # Modèle de vœux, identité et Grand Reveal
    celebration-sequence.ts     # Horloge et six phases
    celebration-renderer.ts     # Moteur Canvas 2D
    content.ts                  # Message commun conservé, encore à approuver
    campaign.ts / link.ts        # Borne UTC inclusive, convention de lien et limites publiques
    representative.ts           # Type partagé de la signature publique facultative
    sharing.ts                  # Message et lien WhatsApp, sans service de liens courts
    server/signed-greeting.ts   # Configuration, émission JWS HS256 et vérification serveur
    server/public-greeting.ts   # Résolution publique, données restreintes et métadonnées
  features/creation/
    components/                 # Formulaire, sélection du logo et actions de partage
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
  signed-greeting.test.mjs      # JWS, interopérabilité native/Web Crypto, échéance et compensation
  public-greeting.test.mjs      # Route, transfert des données, erreurs, métadonnées et confidentialité
  representative.test.mjs       # Champs facultatifs, API, signature v2, compatibilité v1 et affichage
  celebration-interaction.test.mjs # Ouverture immédiate, repli Canvas et budgets responsive
  sharing.test.mjs              # Message, encodage WhatsApp, lien intact et repli local
  helpers/greeting-signing.mjs  # Clés synthétiques en mémoire, horloge et configuration de test
  helpers/load-source.mjs       # Chargement en mémoire des modules réellement testés
  fixtures/greetings.mjs        # ETS SEFREG et sept cas de personnalisation
  fixtures/logos/               # Quatre SVG de test, hors des fichiers publics
docs/                           # Sept documents de référence conservés
artifacts/                      # Captures et résultats locaux, jamais servis par Next.js
```

Les anciens fichiers `src/app/apercu/` ont été supprimés. La page de démonstration du design system a été remplacée ; les composants Container et SectionHeading, devenus inutilisés, ont été retirés. Les tokens, effets, polices, bouton natif et moteur de célébration sont conservés.

## Grand Reveal et personnalisation

`CelebrationFireworks` orchestre le rideau à deux pans, les projecteurs, les confettis, les fusées et le contenu final. L’accueil utilise l’identité de la plateforme. `GreetingExperience` reste le modèle destiné aux pages de vœux d’établissements, avec `name`, `logo` facultatif, `representative` et `representativeRole` facultatifs. Aucun de ces composants ne contient d’identité d’établissement imposée.

Le message de remerciement actuel est conservé dans `content.ts`, sous réserve d’approbation éditoriale. ETS SEFREG et « Représenté par — ADEOCHUN Rémi Bachir » sont réservés à leur fixture ; cette signature n’est pas appliquée aux autres établissements.

La consultation reçoit l’URL WebP validée ; un cadre réservé et `object-fit: contain` préservent les proportions sans inventer de dimensions intrinsèques. Un logo non chargeable disparaît et le nom intégral reste affiché. Les intégrations locales depuis le code peuvent toujours fournir un chemin et ses dimensions réelles. Aucun fichier de logo fictif n’est utilisé dans le produit.

Après la demande d’accélération et d’ouverture tactile, l’horloge démarre dès l’hydratation, sans attendre les polices. Le compte à rebours 3–2–1 occupe les trois premières secondes, puis le rideau s’ouvre ; il n’y a plus trois secondes d’attente supplémentaires. Un toucher ou clic sur les rideaux, ou l’activation clavier du bouton « Ouvrir les rideaux maintenant », ouvre immédiatement sans compte à rebours restant. Le message commence à apparaître à six secondes sur le parcours automatique, ou environ trois secondes après une ouverture manuelle immédiate. Le spectacle continue derrière le texte, puis l’ambiance démarre à onze secondes de temps actif. Le texte et la signature ont un décalage de révélation raccourci. « Passer l’animation » donne toujours un accès immédiat au contenu.

Pause/reprise est disponible dès le compte à rebours. Les contrôles restent visibles pendant la lecture grâce à leur position collante, sans recouvrir le crédit en bas de page. Les onglets masqués et scènes hors écran suspendent l’horloge ; la réduction des mouvements donne directement le rendu statique. Le module Canvas est chargé séparément et n’est pas demandé lorsque ce mode statique est préféré ; son échec de chargement ou l’absence de Canvas produit le même repli lisible.

Le spectacle comporte seize départs de fusées avec fleurs, anneaux et éventails, des rubans et confettis, des orbites lumineuses et une pluie dorée. Le Canvas conserve ses plafonds : 240 ou 480 étincelles selon l’appareil, 44 ou 76 confettis, au plus 1,8 million de pixels, 30 dessins/s visés pendant le spectacle et 18 au compte à rebours ou en ambiance. Sa hauteur est bornée au premier écran plutôt qu’à toute la page, même avec un nom très long. Une dégradation automatique réduit la charge si le dessin devient coûteux. Les halos sont précalculés ; aucun son, vidéo, service distant ou bibliothèque d’animation n’est ajouté.

## Tests et limites

### Formulaire et aperçu local

Le nom est nettoyé aux extrémités et normalisé en Unicode NFC. Les espaces internes, accents, apostrophes et écritures légitimes sont conservés. Le plafond de 100 caractères porte sur les graphèmes avec `Intl.Segmenter` ; sur les anciens navigateurs qui en sont dépourvus, un comptage conservateur des points de code s’applique. Les noms vides, invisibles, mal encodés, contenant des contrôles incompatibles ou des balises HTML sont refusés. La borne de traitement du nom est de 16 384 octets UTF-8, vérifiée avant segmentation ; elle ne définit pas la future longueur d’un lien signé.

Les seuils **A03-V** repris de `docs/05` sont appliqués à l’interface et au serveur : PNG/JPEG/WebP statiques, 2 000 000 octets, 4 096 pixels par côté et 8 000 000 pixels. Les contrôles du navigateur servent à l’ergonomie ; le serveur vérifie indépendamment les fichiers.

La prévisualisation utilise une URL `blob:` locale. Le remplacement, le retrait, les erreurs et le démontage du composant libèrent ces URL ; une sélection suivante annule la lecture précédente. Le fichier original est envoyé uniquement lors de la soumission, puis seul son réencodage serveur devient public après confirmation de Blob. Aucun cookie applicatif, stockage Web ou registre n’est utilisé. Le nom et la réponse contenant l’URL restent dans l’état du formulaire jusqu’au rechargement ; le fichier confirmé reste dans Blob. Sans JavaScript, le formulaire reste désactivé avec une explication.

Le brouillon `GreetingDraft` contient `name` normalisé, l’éventuel `logo: File` et l’éventuel `representative: { name, role? }`. Il ne représente pas un lien signé. La soumission appelle le serveur avec un état de progression et un verrou immédiat contre les doubles soumissions. Les saisies et l’aperçu restent présents après erreur. Le formulaire affiche « Vos vœux sont prêts à partager » uniquement après la confirmation complète du serveur. P03.5 présente un court message au nom de l’établissement, WhatsApp, la copie du lien, le partage natif compatible et « Voir mes vœux ». Le lien intégral reste dans « Afficher le lien complet », en lecture seule et sélectionnable. Il rappelle le caractère public, non modifiable et non récupérable du lien, ainsi que la date limite. Un logo refusé doit être remplacé ou retiré volontairement.

La copie n’annonce « Lien copié » qu’après résolution de `navigator.clipboard.writeText`. En cas d’absence ou de refus, le lien se déplie, reçoit le focus et se sélectionne pour une copie manuelle. Le partage natif est proposé seulement en contexte sécurisé avec `navigator.share`, et appelé directement depuis l’action de l’utilisateur. Une annulation conserve le lien ; un succès du navigateur ne prétend pas confirmer l’envoi au destinataire. WhatsApp utilise `https://wa.me/?text=` avec le message et l’URL complète encodés ensemble ; le professionnel choisit ses contacts et confirme lui-même. Aucun appel à WhatsApp n’est effectué au chargement, aucun contact n’est lu, aucun raccourcisseur, suivi ni stockage navigateur n’est ajouté. La préparation suit les [instructions officielles WhatsApp](https://faq.whatsapp.com/425247423114725/) et les contraintes d’activation de la [Web Share API](https://www.w3.org/TR/web-share/).

Un lien HTTP local reste consultable et copiable sur l’appareil, mais le résultat explique qu’il est inaccessible aux destinataires et désactive son partage externe. Pour diffuser de vrais vœux, les créer depuis le site public avec une origine HTTPS correctement configurée. Le message préparé n’est pas une simulation de l’aperçu WhatsApp : l’image commune et les métadonnées P03.4 restent inchangées ; leur affichage dans l’application doit être vérifié sur téléphone.

**Extension A09-D validée après P03.4 :** les champs « Nom du responsable » (100 graphèmes maximum) et « Fonction » (60 maximum) sont facultatifs. La fonction libre complète un nom ; une fonction seule produit une erreur explicite. Les informations sont normalisées et validées côté client et serveur avant upload, puis signées. Elles sont publiques dans la page et l’URL. Le message final conserve son bloc « Représenté par », suivi du nom et de la fonction éventuelle ; aucune animation n’est reconstruite. Toute modification de la saisie retire le résultat périmé.

### API de création P03.3, protections P03.2 conservées

`POST /api/creation/validate`, `multipart/form-data` : un champ texte `name`, au plus un fichier `logo`, et les champs texte facultatifs `representativeName` et `representativeRole`. Les champs inconnus, dupliqués, le logo sous forme d’URL et les structures non attendues sont refusés. Les noms de fichiers, MIME et dimensions déclarés ne déterminent jamais le format accepté ni une clé de stockage.

Le corps réel est compté avant parsing multipart : **3 000 000 octets**, même sans `Content-Length`. Lecture bornée à 30 secondes, corps compressés refusés, origine étrangère refusée. Deux requêtes au maximum sont traitées simultanément **par instance** ; les suivantes reçoivent un 503 et `Retry-After: 2`. `HNY_VALIDATION_ENABLED=false` ferme la validation avant lecture du corps. Aucun CORS n’est ouvert et les réponses portent `Cache-Control: no-store`, `nosniff` et `noindex`.

Les succès HTTP 200 portent `ok: true`, `status: "created"`, `data: { name, logo, representative? }`, `greeting: { url, expiresAt }` et `pageCreated: true`. Sans logo, `logo` vaut `null`. Avec logo, format, dimensions, poids de sortie et `storage: { status: "stored", key, url }` sont retournés uniquement après confirmation de Blob. L’URL du logo est exactement celle reçue du SDK. L’URL de vœux contient le JWS réel ; aucun secret de signature, identifiant OIDC ou octet d’image n’est renvoyé. Une page « créée » désigne ici les données autonomes signées, sans fichier HTML ni enregistrement de page ; P03.4 assure leur consultation. Les erreurs portent `ok: false` et `error: { code, message, fields? }`, avec HTTP 400, 403, 408, 410, 413, 415, 422, 500 ou 503 selon le cas. Les méthodes non implémentées reçoivent le 405 natif de Next.js.

### Signature JWS HS256 et configuration P03.3

Le module `server-only` utilise `createHmac("sha256")`, `createSecretKey` et `timingSafeEqual` de Node.js. Aucune nouvelle dépendance n’est installée. En-tête protégé exact : `alg: "HS256"`, `typ: "hny+jws"`, `kid` configuré. Le payload exact **v1**, toujours émis sans responsable et accepté pour les anciens liens, est `{ v, campaign, jti, name, logo, iat, exp }`. Le payload exact **v2**, émis avec responsable, ajoute `representative: { name, role }`, avec fonction normalisée non vide ou `null`. `campaign="2026-2027"`, `jti` est un UUID serveur distinguant deux créations identiques ; `name` est normalisé, `logo` vaut l’URL WebP effectivement confirmée du seul store configuré ou `null`, et les dates sont des secondes UTC. `kid` est dans l’en-tête protégé. Aucun secret ou donnée de contact n’est inclus. **Le contenu est signé, pas chiffré : il est lisible.**

La règle centrale dans `features/greetings/campaign.ts` est confirmée par le propriétaire : **28 février 2027 à 23:59:59 inclus, Africa/Porto-Novo (UTC+01:00)**, soit `2027-02-28T22:59:59Z`. Le serveur accepte la borne exacte et refuse dès la milliseconde suivante. `exp` doit correspondre exactement à cette borne. Ce profil JWS applicatif utilise une expiration inclusive ; ce n’est pas la convention exclusive d’un JWT générique.

Variables serveur à configurer manuellement, sans préfixe `NEXT_PUBLIC_` :

| Variable | Règle |
| --- | --- |
| `GREETING_PUBLIC_ORIGIN` | Origine stable du déploiement, HTTPS en production, sans chemin, paramètres ni identifiants. HTTP localhost est accepté hors production. Ne provient jamais de Host ou X-Forwarded-Host. |
| `GREETING_SIGNING_SECRET` | 32 à 128 octets issus d’un générateur cryptographique, encodés Base64URL sans padding ; aucun mot de passe, placeholder ou secret par défaut. Conserver uniquement dans la configuration secrète serveur. |
| `GREETING_SIGNING_KEY_ID` | Identifiant courant de 1 à 32 lettres ASCII, chiffres, tirets ou underscores, par exemple `2026-2027-v1` (non secret). |
| `GREETING_VERIFICATION_KEYS` | Facultatif : objet JSON identifiant → ancienne clé secrète Base64URL, huit anciennes clés au maximum. Garder les anciennes clés jusqu’à la fin de validité, hors révocation exceptionnelle. |

Utiliser des clés distinctes pour Development, Preview et Production. Aucun vrai secret de signature n’est généré, installé ou modifié automatiquement. `.env.example` ne contient que des valeurs vides et un identifiant de clé non secret. La longueur et le refus des motifs faibles ne prouvent pas l’aléa : la génération cryptographique reste obligatoire. Les modifications de configuration Vercel nécessitent une nouvelle publication autorisée et la prise en compte des anciens déploiements.

Limites : payload ≤ 2 800 octets UTF-8, en-tête ≤ 256 octets, JWS ≤ 3 900 caractères, URL ≤ 4 096 caractères. Une séquence Unicode très chargée peut dépasser ce budget malgré moins de 100 graphèmes : erreur de nom explicite. Le vérificateur refuse les champs inattendus, JSON non compact/dupliqué, encodages non canoniques, algorithmes/types inattendus, `kid` inconnu, signature invalide, dates ou origines non conformes. Aucune clé distante n’est acceptée.

Sans configuration de signature valide, réponse **503 `SIGNING_NOT_CONFIGURED` avant upload**, y compris sans logo. Après l’échéance : **410 `GREETING_EXPIRED`** ; lien trop long : **422 `GREETING_TOO_LARGE`**. Un échec après enregistrement confirmé déclenche `LogoStorage.remove()` sur ce seul UUID ; la réponse attend le nettoyage, sans lien retourné. Si le nettoyage échoue : **503 `CREATION_CLEANUP_PENDING`**, sinon l’erreur de signature reste explicite. Une panne dont l’écriture est inconnue ou une perte de réponse après succès peut encore laisser un orphelin ; aucun registre ou nettoyage global n’est ajouté. Les tests de signature utilisent des clés synthétiques en mémoire et une horloge contrôlée. Aucun token complet, secret ni URL de vœux n’est écrit dans les logs applicatifs.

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

### Consultation publique P03.4

La route Node.js dynamique vérifie le lien avant tout rendu ou métadonnée personnalisés. Seuls le nom, l’URL du logo et la signature éventuelle du responsable sont transmis au modèle existant ; aucun payload complet, clé ou objet d’erreur ne devient une propriété client. La distinction campagne/version incompatible intervient seulement après authentification du message. HS256, les limites et l’échéance inclusive restent inchangés ; le schéma v2 est une extension explicite qui conserve la lecture v1.

Un lien invalide reçoit la 404 thématique. Les liens expirés, campagnes incompatibles et indisponibilités présentent leur propre écran sans données personnelles ; ces écrans rendus par la page App Router répondent actuellement en HTTP 200. Toutes les consultations imposent `no-store`, `noindex, nofollow` et `Referrer-Policy: no-referrer`. Les images portent aussi `referrerPolicy="no-referrer"`. La vérification et les métadonnées partagent seulement une mémoïsation React au sein du rendu courant, sans cache persistant de pages.

Les journaux de requêtes du terminal Next.js ignorent les chemins `/voeux` et les messages du navigateur ne sont pas relayés au terminal. Ce réglage ne filtre pas la trace de diagnostic interne `.next/dev/trace` : la recette y a détecté puis expurgé des URL signées de test, sans clé secrète. Ne jamais publier ou transmettre ces diagnostics bruts ; une prochaine navigation en développement peut y inscrire de nouvelles URL. Aucun outil tiers de suivi n’est ajouté. Le lien demeure nécessairement dans l’adresse, `og:url` et les données de routage Next.js ; ce n’est pas un secret chiffré. Les historiques, traces d’infrastructure et caches de messagerie exigent une vérification opérationnelle distincte, sans garantie de rappel des copies externes.

Avant mise en ligne restent à configurer séparément les clés de signature et l’origine stable par environnement, puis à réaliser la recette WhatsApp sur téléphone, les limites d’usage, la confidentialité et le signalement. P03.5 fournit désormais les actions de copie et de partage. La recette Blob réelle Development est certifiée ; les tests du contexte OIDC Vercel restent distincts de celle-ci. Aucun paramètre Vercel n’est modifié. La validation éditoriale, la recette sur appareils physiques, la construction Linux et les mesures terrain de performance restent également à réaliser. Un push Git autorisé peut déclencher le déploiement automatique configuré sur Vercel ; aucun déploiement CLI n’est lancé.

La cible est Vercel, budget d’hébergement 0 FCFA, sans base de données. Les décisions et réserves de référence restent dans les sept documents de `docs/`, notamment [04 — Architecture](docs/04-TECHNICAL-ARCHITECTURE.md) et [06 — Qualité et déploiement](docs/06-QUALITY-AND-DEPLOYMENT.md). Aucun déploiement, service provisionné ou dépôt Git n’est créé par cette intervention.
