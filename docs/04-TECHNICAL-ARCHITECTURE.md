# 04 — Architecture technique cible

**Référence :** P01.1 · **Date :** 28 décembre 2026  
**Statut :** Vercel Hobby, 0 FCFA, Next.js et TypeScript validés ; modalités recommandées et preuves de faisabilité encore à établir selon le registre du document 00.

## 1. Contraintes et orientation de stack

La V1 doit fonctionner sans base de données, authentification, registre de pages ou backend traditionnel à administrer. Les logos nécessitent un stockage externe persistant. Les données permettant de personnaliser une page doivent être signées et vérifiables.

| Technologie et statut | Responsabilité cible |
| --- | --- |
| Next.js validé, App Router recommandé | Organisation de l’interface, rendu des pages et traitements serveur légers intégrés aux Vercel Functions. |
| React | Composition de l’expérience et interactions nécessaires. |
| TypeScript validé | Contrats de données et vérification statique ; ne remplace pas la validation à l’exécution. |
| Tailwind CSS | Mise en forme responsive et système visuel commun. |

L’hébergement est définitivement Vercel Hobby. L’[intégration officielle Next.js sur Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs) prend en charge App Router et le rendu serveur via Functions (consultée le 28 décembre 2026). La compatibilité de principe est établie ; les versions et la construction exacte restent à vérifier. Aucun adaptateur tiers, runtime Edge obligatoire ou changement de framework n’est nécessaire à la proposition. Aucune dépendance n’est installée en P01.1.

## 2. Principe proposé : lien autonome et stockage objet

La page personnalisée est un rendu du modèle commun à partir des données vérifiées du lien. Il n’est pas nécessaire de créer un fichier HTML ni une ligne persistante par établissement.

```mermaid
flowchart TD
    A[Professionnel : nom et logo facultatif] --> B[Traitement serveur léger de création]
    B --> C[Validation du nom et du fichier]
    C -->|Logo présent| D[Stockage externe du logo validé]
    C -->|Sans logo| E[Construction des données signées]
    D --> E
    E --> F[Lien autonome remis au professionnel]
    F --> G[Partage par le professionnel]
    G --> H[Vérification serveur du lien]
    H --> I[Rendu du modèle commun de vœux]
    D --> I
```

Le traitement serveur est indispensable à la protection des secrets et à la validation fiable des imports. **Recommandation :** utiliser des Route Handlers App Router en runtime Node.js sur Vercel Functions, avec un seul traitement d’image par création. Cela ne nécessite pas de serveur métier autonome. Un export entièrement statique ne suffit pas à cette architecture.

Le fichier de 2 Mo proposé et l’enveloppe multipart doivent rester sous un plafond applicatif borné, lui-même inférieur à la limite Hobby. Les Server Actions ont une limite de corps distincte par défaut ; privilégier ici le Route Handler, sans augmenter les plafonds de la plateforme. Les valeurs vérifiées et sources sont centralisées en [06, section 5](06-QUALITY-AND-DEPLOYMENT.md#5-compatibilité-et-limites-de-vercel-hobby).

### 2.1 Flux de création proposé

1. Vérifier l’état de campagne et les restrictions de débit ; recevoir ensemble le nom et l’éventuel fichier, avec des limites de requête et de flux.
2. Valider le nom ; si un logo est fourni, le contrôler et le normaliser côté serveur.
3. Enregistrer uniquement le logo réencodé sous une clé objet générée par le service, dans un espace de campagne `2026-2027`, sans écrasement d’un objet existant.
4. Après confirmation du stockage, construire les données de personnalisation et émettre leur signature avec une bibliothèque éprouvée.
5. Remettre le lien complet ; aucune entrée de page n’est enregistrée.

Sans logo, les étapes de traitement et d’écriture de fichier sont omises. Le nom reste contrôlé et le lien signé. Une émission sans logo ne doit pas dépendre de la disponibilité du service de stockage.

### 2.2 Flux de consultation proposé

Le serveur vérifie que la consultation est active, limite la taille du lien, vérifie sa signature, sa version, la campagne `2026-2027` et sa structure, puis rend Midnight Celebration avec les seules données acceptées. Le navigateur charge ensuite le logo depuis l’origine de fichiers autorisée. Une image manquante peut déclencher le repli typographique proposé, sans accepter un lien falsifié.

## 3. Contrat de données proposé

Le propriétaire demande l’étude de **HMAC-SHA-256**, avec schéma versionné, identifiant de clé, données Base64URL, vérification serveur, expiration éventuelle et rotation. **Recommandation A02-V :** employer une enveloppe standard JWS compacte avec HS256 et une bibliothèque maintenue ; la bibliothèque et le schéma précis ne sont pas encore arrêtés. Le contrat proposé comprend :

| Élément | Finalité |
| --- | --- |
| Version du schéma | Valider et faire évoluer le format sans interprétation ambiguë. |
| Identifiant aléatoire de création | Distinguer les créations sans registre ; son unicité est probabiliste, pas une contrainte de base de données. |
| Nom normalisé | Fournir l’identité textuelle et le repli typographique. |
| Référence interne du logo, facultative | Désigner uniquement un objet validé dans le stockage autorisé. |
| Campagne `2026-2027` et version du modèle | Identifier le contexte et préserver le rendu commun approuvé lors des déploiements. |
| Émission et expiration éventuelle | Appliquer la politique de disponibilité retenue en A04. |
| Identifiant de clé et signature | Permettre la vérification avec le jeu de clés géré côté serveur. |

Les métadonnées dont dépend l’interprétation doivent être protégées par le format signé retenu. L’identifiant de clé fait partie de l’en-tête protégé ; la version du schéma appartient aux données signées. Le lien ne transporte ni image encodée, ni secret, ni coordonnées de clients. Il reste publiquement lisible : Base64URL est un encodage, et HMAC garantit l’intégrité/authenticité technique des données, sans confidentialité ni preuve d’identité commerciale.

La longueur dépend du nom, de la référence logo et de l’enveloppe signée. Une limite de nom et une limite totale d’URL doivent être validées ensemble et testées dans WhatsApp et les intermédiaires HTTP. **Recommandation :** un jeton en paramètre ou segment d’URL, jamais seulement après `#`, pour permettre le rendu et Open Graph côté serveur. Aucun raccourcisseur ou service tiers de liens n’est introduit : une correspondance persistante contredirait la V1 sans registre.

## 4. Persistance et séparation des responsabilités

| Élément | Lieu proposé | Limite |
| --- | --- | --- |
| Modèle graphique et message approuvé | Code et ressources de l’application future | Pas de modèle personnalisé sauvegardé par établissement. |
| Personnalisation et signature | Lien conservé et partagé par le professionnel | Aucun registre serveur permettant de retrouver les liens. |
| Logo normalisé | Stockage objet externe persistant | Aucun nom, jeton ou document de page sauvegardé comme registre parallèle. |
| Secrets et clés de signature | Gestion sécurisée de configuration de l’hébergeur | Jamais dans le navigateur, le lien ou les ressources publiques. |
| Journaux techniques minimaux | Infrastructure d’exploitation | Finalité technique, durée limitée, pas d’historique métier des créations. |

Le système de fichiers local d’une instance ne peut servir de stockage durable. Les caches ne sont jamais une source de vérité ; une page doit pouvoir être reconstruite depuis le lien et le modèle après leur purge. **Recommandation :** aucun cache partagé du rendu personnalisé par défaut, pour simplifier suspension et rotation ; les ressources communes et logos peuvent être mis en cache avec une durée cohérente avec le retrait et la conservation. Ne jamais réutiliser les données d’un établissement pour un autre lien.

## 5. Intégration Vercel et responsabilités isolées

**Recommandation :** isoler écriture/lecture des logos, validation, signature et configuration de campagne dans des responsabilités distinctes, tout en utilisant l’intégration native Next.js/Vercel. Cette séparation facilite les tests sans préparer ni proposer une migration d’hébergement.

### 5.1 Stockage gratuit des logos

**Recommandation à vérifier : Vercel Blob public sur Hobby.** Ce service objet reste distinct des déploiements applicatifs et répond au besoin de persistance si le même espace et sa configuration sont conservés. Il ne sert qu’aux images normalisées, jamais à des documents de pages, listes de liens ou compteurs métier. Les inclusions, conditions et interruptions possibles sont chiffrées en [06](06-QUALITY-AND-DEPLOYMENT.md#5-compatibilité-et-limites-de-vercel-hobby) ; « gratuit » signifie sous quotas et sous les conditions Hobby, sans autorisation commerciale présumée.

Les droits d’écriture restent serveur ; le navigateur ne reçoit que la référence de diffusion du logo. La préproduction utilise un espace séparé, en tenant compte de l’enveloppe disponible du compte. Un redéploiement ne doit ni recréer ni supprimer le stockage ; une recette vérifiera la persistance effective. Une configuration d’origine stable résout la référence signée sans table de correspondance.

### 5.2 Traitement d’images

**Recommandation :** évaluer Sharp en runtime Node.js, avant toute publication d’image. Son [installation officielle](https://sharp.pixelplumbing.com/install/) prévoit des binaires Linux ; leur présence dans la construction Vercel, notamment après un travail local sous Windows, devra être vérifiée. Ne pas assimiler l’optimisation d’affichage de Next.js à la validation et au réencodage sécurisés d’un import.

Les limites de A03 rendent un traitement borné plausible, sans démontrer son temps CPU ni son pic mémoire. Limiter les tentatives de compression et la concurrence ; refuser proprement le fichier si la sortie conforme ne peut être produite. Si la charge excède l’enveloppe gratuite, réduire les ressources décoratives, limiter le débit et suspendre temporairement les imports, avec poursuite sans logo uniquement sur choix explicite de l’utilisateur. Aucun original non contrôlé ne doit être publié comme solution de repli.

### 5.3 Open Graph et WhatsApp

Open Graph est requis. **Recommandation :** utiliser les métadonnées serveur natives de Next.js, après la même vérification que le rendu, avec titre et description textuels et image statique commune. Les champs `og:title`, `og:type`, `og:url` et `og:image` suivent le [protocole Open Graph](https://ogp.me/). L’URL de page conserve le jeton nécessaire ; celle de l’image est absolue et publique. Aucun générateur d’images personnalisées n’est requis.

Next.js distingue les robots limités au HTML pour l’émission des métadonnées ; inspecter le HTML et tester le client WhatsApp réel avant de modifier ce comportement ([documentation des métadonnées](https://nextjs.org/docs/app/api-reference/functions/generate-metadata)). Un lien invalide, expiré ou suspendu n’émet aucune donnée personnalisée. Aucun blocage global des robots de partage ou accès protégé Vercel ne doit empêcher l’aperçu public.

### 5.4 Suspension globale sans base

**Recommandation :** configuration serveur pour la campagne `2026-2027`, avec deux états distincts : création autorisée et consultation autorisée. Contrôler ces états avant les traitements coûteux et les métadonnées personnalisées. Modifier une variable Vercel exige un redéploiement ; les anciens déploiements gardent leurs valeurs ([variables d’environnement Vercel](https://vercel.com/docs/environment-variables)). La procédure doit donc aussi traiter leurs adresses encore accessibles ; aucune suspension instantanée de tous les liens n’est promise.

Les réglages ne forment pas un registre de pages. Une règle WAF de blocage sur le traitement de création peut compléter la suspension en incident, sous réserve des règles gratuites disponibles. Les copies et aperçus déjà mis en cache dans une messagerie ne peuvent être rappelés.

Les limites et adaptations gratuites sont centralisées dans [06 — Qualité et déploiement](06-QUALITY-AND-DEPLOYMENT.md#5-compatibilité-et-limites-de-vercel-hobby). Vercel est choisi ; Vercel Blob et Sharp sont des recommandations évaluées sur documentation, sans compte inspecté, service provisionné, dépendance installée ni faisabilité mesurée en P01.1.

## 6. Limites et décisions préalables

- **A02 :** la signature empêche l’acceptation de données altérées ; elle ne vérifie pas l’identité réelle de l’établissement.
- **A04-E confirmée en P03.3 :** la campagne est `2026-2027` ; la validité va jusqu’au 28 février 2027 à 23:59:59 inclus, Africa/Porto-Novo, soit `2027-02-28T22:59:59Z`. Comparaison UTC à la milliseconde, refus strictement après la borne. Conserver domaine, clés, modèles et logos pendant cette période.
- **A04 :** sans registre de pages, il n’est pas possible de distinguer de façon fiable les logos liés à un lien conservé des objets issus d’une création abandonnée. Un nettoyage automatique ciblant les seuls « orphelins » ne peut être promis. Retenir une politique de conservation globale adaptée à la campagne, ou arbitrer autrement sans ajouter de registre implicite.
- **A05 :** la révocation individuelle et la déduplication persistante ne sont pas fournies nativement. Les options de retrait opérationnel et leurs limites doivent être validées.
- **A01/A05 :** la gratuité est bornée par les quotas vérifiés. Les protections d’infrastructure ne doivent pas introduire une base, un service payant ou un registre métier déguisé. Leur activation sur le compte réel et leur efficacité restent à tester.

Les règles de sécurité détaillées sont centralisées dans [05 — Sécurité et validation](05-SECURITY-AND-VALIDATION.md).

## 7. Mise en œuvre P03.3 : émission des liens

`POST /api/creation/validate` conserve le multipart et les protections P03.2. Après validation du nom, la configuration de signature et la longueur du lien sont contrôlées avant le traitement du logo. Le WebP éventuel est ensuite enregistré via OIDC ; seule son URL publique réellement confirmée est signée. La réponse passe à `status: "created"`, `pageCreated: true`, `greeting: { url, expiresAt }`, avec les données validées existantes. Aucun HTML ni registre de pages n’est persisté.

La convention publique choisie, faute de chemin plus précis imposé dans les documents, est **`/voeux/[token]`**, un segment JWS compact. À la livraison P03.3, seul le lien complet sélectionnable était fourni ; la consultation, ajoutée en P03.4 ci-dessous, réutilise ce contrat sans changer le format signé. Copie automatique et partage natif restent aux phases suivantes.

Le profil est défini dans `features/greetings/server/signed-greeting.ts`, marqué `server-only`, avec HMAC-SHA-256 natif Node.js (`createHmac`, `createSecretKey`) et comparaison `timingSafeEqual`. L’en-tête protégé exact contient `alg: "HS256"`, `typ: "hny+jws"` et le `kid` configuré. Le payload exact contient `v`, `campaign`, `jti`, `name`, `logo`, `iat`, `exp`. Le UUID `jti` distingue deux créations identiques à la même seconde conformément à EF07 ; `kid` n’est pas dupliqué dans le payload. `logo` vaut l’URL du WebP du store configuré, ou `null`. Aucun secret ni contact ne voyage dans ces données lisibles.

L’origine finale vient uniquement de `GREETING_PUBLIC_ORIGIN`, jamais de Host ou X-Forwarded-Host. HTTPS est obligatoire en production ; HTTP de boucle locale est accepté hors production. Payload ≤ 2 800 octets UTF-8, en-tête ≤ 256 octets, jeton ≤ 3 900 caractères et URL complète ≤ 4 096 caractères. Un nom valide de 100 graphèmes peut encore dépasser cette enveloppe avec des séquences Unicode complexes : erreur explicite avant upload lorsque détectable ; compensation ciblée si l’ajout du logo fait dépasser l’enveloppe après écriture.

Si la signature, la construction finale ou une interruption connue échoue après confirmation du logo, le serveur attend `LogoStorage.remove()` sur ce seul objet UUID, sans listing ni suppression par préfixe. Si cette compensation échoue, `CREATION_CLEANUP_PENDING` indique un nettoyage non confirmé, sans donner de faux succès. Une écriture dont l’issue reste inconnue ou une perte réseau après succès peut encore laisser un objet orphelin ; aucun registre ou ramasse-miettes permanent n’est introduit.

## 8. Mise en œuvre P03.4 : consultation publique

`app/voeux/[token]/page.tsx` est une page serveur Node.js, dynamique à chaque requête. Les paramètres Next.js sont attendus, puis `server/public-greeting.ts` appelle le vérificateur P03.3. Aucune personnalisation n’est rendue avant vérification. La résolution retourne uniquement l’identité validée `{ name, logo?: { src }, representative?, representativeRole? }` au `GreetingExperience` existant (les deux derniers champs sont ajoutés par A09-D). Métadonnées et page partagent une mémoïsation React limitée au rendu courant ; ni registre, ni cache persistant, ni appel Blob de vérification à chaque lecture ne sont ajoutés.

Le vérificateur conserve le profil HS256, ses bornes et ses contrôles. Après signature correcte seulement, une version ou campagne inconnue produit un état public distinct. Signature invalide, `kid` inconnu, payload malformé et lien altéré donnent la même 404 thématique ; expiration, campagne incompatible et panne ont des écrans propres (HTTP 200 pour ces états de page). L’erreur technique ne rend ni détail interne ni objet d’exception.

Le même Grand Reveal reçoit l’identité dans l’introduction et le message final ; sa chronologie et ses contrôles sont conservés. L’image validée utilise un cadre réservé, `object-fit: contain`, sans optimisation distante supplémentaire. Si son chargement échoue, le cadre disparaît et le nom complet reste présent. La création propose désormais un lien natif « Voir mes vœux ».

`generateMetadata` utilise uniquement la résolution validée pour le titre, la description et Open Graph. `app/voeux/opengraph-image.tsx` génère à la construction un visuel commun 1 200 × 630, sans identité ni token ; aucune génération personnalisée ou requête à un service tiers n’intervient. Les pages rejetées reçoivent des métadonnées neutres. Les politiques de confidentialité appliquées à cette route sont précisées en 05.

## 9. Extension A09-D : signature du responsable

Le multipart accepte désormais les champs texte facultatifs `representativeName` et `representativeRole`, avec refus des doublons et des champs inconnus. Le nom et la fonction sont normalisés en NFC puis validés avant toute lecture d’image coûteuse ou écriture Blob. Le contrat de succès ajoute `data.representative?: { name, role? }` ; le brouillon et le client suivent le même type. Une édition retire le résultat périmé.

La signature HS256 et la gestion des clés restent identiques. Sans responsable, l’émetteur continue de produire le payload exact **v1** `{ v, campaign, jti, name, logo, iat, exp }`. Avec responsable, le payload exact **v2** ajoute `representative: { name, role }`, où `role` vaut une chaîne normalisée non vide ou `null`. Le vérificateur accepte explicitement ces deux schémas ; aucun champ de responsable n’est toléré en v1, aucun objet incomplet ni champ supplémentaire en v2. Les versions inconnues restent refusées. Le composant reçoit seulement le nom et la fonction validés ; les métadonnées restent centrées sur l’établissement.

Les clés, l’origine, la campagne, l’expiration inclusive et les plafonds de taille ne changent pas. Le budget inclut le responsable dès le précontrôle sans logo ; le contrôle final et la compensation restent actifs après upload. Les anciens liens ne sont ni modifiés ni migrés. Le lien autonome peut être plus long avec cette signature ; aucun raccourcisseur ni registre n’est créé. Les boutons de partage sont ajoutés séparément en P03.5, ci-dessous.

## 11. P03.5 — Remise et partage du lien

`sharing.ts` prépare uniquement un titre, un texte et `https://wa.me/?text=` avec `encodeURIComponent` du message complet. L’URL signée confirmée est conservée intégralement ; aucune génération serveur ou nouvelle route n’est nécessaire. `greeting-share.tsx` reçoit seulement le nom et l’URL issus du résultat validé ; les API navigateur sont utilisées dans les actions client, sans import serveur. Son état est réinitialisé avec le résultat.

La copie attend la promesse du presse-papiers. Un échec déclenche le volet et la sélection manuelle, sans `execCommand`. La disponibilité du partage natif est détectée après hydratation, en contexte sécurisé ; son appel direct conserve l’activation utilisateur. Un verrou immédiat et des boutons désactivés évitent les appels natifs concurrents. Annulation, erreur et remise à l’application ont des textes distincts ; aucun accusé de réception destinataire n’est inventé. WhatsApp reste un lien natif ouvrant un autre contexte avec `noopener noreferrer` et `no-referrer`, sans service tiers appelé au rendu. Les liens HTTP locaux sont exclus du partage externe, sans modifier leur création.

Références : [WhatsApp, message prérempli sans numéro](https://faq.whatsapp.com/425247423114725/) ; [Web Share, activation utilisateur et erreurs](https://www.w3.org/TR/web-share/). La recette WhatsApp réelle est distincte des tests d’encodage et des tests navigateur contrôlant l’API native.

## 10. Ouverture tactile et accélération du Grand Reveal

La même expérience, à l’accueil et sur les pages de vœux, dispose d’un bouton natif transparent couvrant les rideaux. Un toucher, un clic ou une activation clavier avance l’unique horloge jusqu’à `REVEAL`, sans la rembobiner si elle est déjà ouverte. L’ouverture automatique conserve seulement trois secondes de compte à rebours, dès l’hydratation ; l’attente préalable et le blocage sur `document.fonts.ready` sont supprimés. Le message commence sa révélation à six secondes et l’ambiance à onze secondes de temps actif. Après ouverture manuelle immédiate, le message commence environ trois secondes plus tard ; « Passer l’animation » reste immédiat.

Le moteur Canvas est importé séparément, sans bloquer les commandes ni le compte à rebours. Il n’est pas chargé lors d’une préférence de rendu statique. Une absence de Canvas ou une erreur de chargement du module conduit au contenu statique. Le Canvas ne couvre que le premier écran, conserve les plafonds de particules et de pixels, et redimensionne les positions existantes lors d’une rotation. Les seize départs et les nouvelles formes utilisent les mêmes tableaux bornés ; les orbites et la pluie dorée sont des décors CSS, sans dépendance ou média supplémentaire.

Tous les nouveaux effets suivent la pause et la suspension existantes. Pause est disponible dès le compte à rebours ; les contrôles collants restent dans les limites de la scène et ne masquent pas le crédit commun. Le bouton d’ouverture transfère le focus au contrôle de passage lorsqu’il disparaît. L’API, le format des liens, la validation serveur et les métadonnées ne sont pas modifiés par cette évolution visuelle.
