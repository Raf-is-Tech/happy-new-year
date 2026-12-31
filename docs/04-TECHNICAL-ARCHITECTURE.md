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
- **A04 :** la campagne est `2026-2027` ; la conservation jusqu’au 28 février 2027 est proposée. La borne annoncée devra être cohérente avec le domaine, les clés de vérification, les modèles et logos ; conserver les versions déjà émises pendant cette période.
- **A04 :** sans registre de pages, il n’est pas possible de distinguer de façon fiable les logos liés à un lien conservé des objets issus d’une création abandonnée. Un nettoyage automatique ciblant les seuls « orphelins » ne peut être promis. Retenir une politique de conservation globale adaptée à la campagne, ou arbitrer autrement sans ajouter de registre implicite.
- **A05 :** la révocation individuelle et la déduplication persistante ne sont pas fournies nativement. Les options de retrait opérationnel et leurs limites doivent être validées.
- **A01/A05 :** la gratuité est bornée par les quotas vérifiés. Les protections d’infrastructure ne doivent pas introduire une base, un service payant ou un registre métier déguisé. Leur activation sur le compte réel et leur efficacité restent à tester.

Les règles de sécurité détaillées sont centralisées dans [05 — Sécurité et validation](05-SECURITY-AND-VALIDATION.md).
