# 06 — Qualité, performances et déploiement

**Référence :** P01.1 · **Date :** 28 décembre 2026  
**Statut :** Vercel Hobby, budget et objectifs qualité validés par le propriétaire ; compatibilité, outils et résultats à vérifier. P01.1 ne réalise ni installation, ni test applicatif, ni déploiement.

## 1. Principes de qualité

La recette doit démontrer la conformité au [parcours produit](01-PRODUCT-SPECIFICATIONS.md) et aux [exigences identifiées](02-FUNCTIONAL-REQUIREMENTS.md). La sécurité, l’accessibilité et les performances font partie de l’expérience attendue, en particulier sur mobile modeste.

Les vérifications se concentrent sur les contrats et les risques réels. Les outils seront choisis après validation de la stack ; aucun framework de test n’est imposé par ce document.

## 2. Plan de vérification de la future V1

| Niveau | Vérifications utiles | Références |
| --- | --- | --- |
| Contrats et logique | Nom vide, normalisation, limites Unicode/octet, schéma signé, versions et expiration éventuelle. | EF02, EF10, EP01, A02/A03. |
| Sécurité fonctionnelle | Liens modifiés, signatures invalides, clé inconnue, données inattendues, référence logo non autorisée ; aucun rendu de données non vérifiées. | EF10, document 05. |
| Traitement d’images | Formats acceptés/refusés, faux type déclaré, fichiers endommagés, dimensions excessives, suppression de métadonnées et qualité de sortie. | EF03, A03. |
| Intégration | Validation → normalisation du logo → stockage confirmé → émission du lien ; échecs partiels et délais. | EF07, EF11, EP02. |
| Parcours complet | Nom seul ; nom et logo ; partage ; ouverture sur un autre appareil sans session ; maintien après redéploiement. | EF01 à EF09, EF11. |
| Robustesse | Stockage inaccessible, logo manquant, partage indisponible, double clic et réessai après erreur. | EP02 à EP04. |
| Architecture | Aucune base, table de pages, récupération de lien ou correspondance de lien court ; purge des caches sans perte de personnalisation. | RM02, RM05, RM07. |
| Exploitation | Contrôle des débits et quotas, séparation des secrets, rotation, retour arrière et cache correctement isolé entre établissements. | EP05, EP06, A01/A05. |
| Publication et contrôle de campagne | Métadonnées sans JavaScript, image publique, suspension des créations puis de la consultation, accès aux anciens déploiements et canal de signalement opérationnel. | EF12 à EF15, A05/A08. |

Les essais de signature vérifient le bon usage de mécanismes établis et l’interopérabilité de la bibliothèque retenue. Les tests de charge restent sur des environnements maîtrisés, dans les limites du fournisseur.

## 3. Performances et appareils

Les objectifs suivants sont **VALIDÉS par le propriétaire en A07-D** ; leur atteinte reste à vérifier, sans résultats mesurés à ce stade. Convention : 1 Mo = 1 000 000 octets ; 1 Ko = 1 000 octets.

| Indicateur | Objectif validé | Mesure |
| --- | --- | --- |
| LCP | ≤ 2,5 secondes | Chargement du contenu principal. |
| INP | ≤ 200 millisecondes | Réactivité des interactions. |
| CLS | ≤ 0,1 | Stabilité de la composition. |
| Ressources initiales de la page de vœux | ≤ 1 Mo transféré, y compris le logo | Vérifier HTML, CSS, scripts, polices et images nécessaires à l’affichage initial. |
| JavaScript initial de consultation | ≤ 150 Ko compressés | Vérifier les ressources JavaScript effectivement chargées à l’ouverture. |

Les seuils LCP, INP et CLS suivent les recommandations des [Core Web Vitals de Google](https://web.dev/articles/vitals), consultées le 28 décembre 2026. La référence terrain est le 75e percentile, séparément sur mobile et bureau ; des essais de laboratoire ne suffisent pas à établir ce percentile réel.

Pour la recette initiale, consigner appareil, navigateur, largeur, profil réseau, ralentissement CPU et résultats des mesures répétées. Proposer un smartphone Android modeste, un iPhone sous Safari et les vues intégrées de WhatsApp, puis compléter par les navigateurs de bureau. Modèles, versions et nombre d’essais sont à arrêter en A07. Les interactions doivent être réellement exercées ; un score de chargement seul ne prouve pas la réactivité.

Privilégier un contenu visible rapidement, des ressources décoratives légères, des images dimensionnées et des polices limitées. Les effets doivent se réduire sur les appareils contraints et respecter la préférence de réduction des mouvements. Le mode statique doit conserver l’identité et le message.

Le volume de créations, de consultations simultanées, les pointes de fin d’année et la latence acceptable de génération restent à chiffrer en A07. Aucune capacité de charge n’est garantie avant mesure sur l’environnement réel. La mesure ne requiert pas l’ajout d’une collecte utilisateur ou d’une base d’analytique dans la V1.

## 4. Accessibilité et recette visuelle

La cible **WCAG 2.2 niveau AA est validée en A07-D**, sur le formulaire, le résultat et la page publique. Associer contrôles automatisés et vérifications manuelles : clavier, focus visible, lecteur d’écran, erreurs de formulaire, contraste, zoom, petits écrans et réduction des mouvements.

Vérifier le contraste du texte, y compris sur les effets lumineux ; viser au moins 4,5:1 pour le texte courant et 3:1 pour le grand texte selon les définitions du référentiel. Vérifier également le contraste des éléments d’interface pertinents. Les animations ne doivent pas masquer le contenu ; prévoir leur arrêt quand requis. Le [référentiel W3C](https://www.w3.org/WAI/standards-guidelines/wcag/), consulté le 28 décembre 2026, fait autorité sur les critères détaillés.

La recette visuelle couvre Midnight Celebration, les noms longs et accentués, l’absence de logo, la transparence, les fonds clairs et sombres, les proportions extrêmes et l’image indisponible. Open Graph est requis : contrôler les balises du HTML serveur, les adresses HTTPS, l’accès sans session et l’absence de données personnalisées sur lien invalide, expiré ou suspendu. Une image commune suffit ; aucun générateur d’images personnalisées n’est imposé.

Tester réellement l’aperçu sur WhatsApp Android et iOS avec un nouveau lien, puis son ouverture dans la vue intégrée. La [documentation Next.js des métadonnées](https://nextjs.org/docs/app/api-reference/functions/generate-metadata) explique le traitement des robots limités au HTML ; vérifier la présence des balises sans exécuter le JavaScript de la page. L’[aide officielle WhatsApp](https://faq.whatsapp.com/445453537819972/?cms_platform=iphone) indique que les aperçus peuvent être désactivés. Leur présence n’est donc pas une garantie universelle ; conserver un partage fonctionnel par lien seul. Les aperçus déjà conservés par une messagerie peuvent survivre à un retrait.

## 5. Compatibilité et limites de Vercel Hobby

**Vérification des sources officielles : 28 décembre 2026.** Ce relevé ne constitue ni un audit du compte Vercel du propriétaire ni un essai d’exécution. Aucun service, stockage ou règle n’a été provisionné. Les quotas doivent être revérifiés dans le compte avant publication et surveillés ensuite.

### 5.1 Cible définitive et restriction d’usage

**Décision VALIDÉE du propriétaire :** Vercel Hobby, Next.js, TypeScript et budget de 0 FCFA. Aucune migration, offre payante ou période d’essai servant de solution durable n’est retenue. Utiliser l’adresse HTTPS fournie par Vercel ; aucun achat de domaine n’est requis.

L’intégration [Next.js sur Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs) prend en charge App Router et le rendu serveur : pas d’incompatibilité de principe identifiée pour la V1. Les versions, la construction et les consommations réelles sont **À VÉRIFIER**.

Les [conditions Vercel, section 4](https://vercel.com/legal/terms) limitent Hobby aux usages personnels ou non commerciaux. **L’admissibilité de ce service destiné aux professionnels n’est pas établie** ; ni l’absence de paiement ni le positionnement relationnel ne valent autorisation. Aucune adaptation technique ne résout cette restriction. Vérifier la qualification de l’usage auprès des conditions applicables avant publication, sans rouvrir le choix d’hébergement ni inventer une dérogation.

### 5.2 Fonctions, imports et ressources incluses

| Limite documentée | Valeur Hobby relevée | Conséquence pour la conception |
| --- | --- | --- |
| Corps de requête d’une Function | 4,5 MB par défaut ; l’extension publiée n’est pas disponible sur Hobby | Proposition : fichier ≤ 2 Mo et corps multipart ≤ 3 Mo ; pas de contournement du plafond. |
| Mémoire / CPU d’une Function | 2 GB / 1 vCPU | Mesurer mémoire et concurrence de réencodage en Node.js. |
| Durée sous Fluid Compute | Jusqu’à 300 secondes | Plafond de plateforme, sans promesse de latence ni budget à consommer par image. |
| Server Actions Next.js | Corps limité par défaut à 1 MB | Recommandation : Route Handler pour cet import, sans dépendre de la limite par défaut des Actions. |

Sources : [limites des Functions](https://vercel.com/docs/functions/limitations) et [limite des Server Actions](https://nextjs.org/docs/app/api-reference/config/next-config-js/serverActions).

L’[offre Hobby](https://vercel.com/docs/plans/hobby) indique notamment 4 heures de CPU actif, 360 GB-heures de mémoire provisionnée, 1 000 000 d’invocations et 100 GB de transfert rapide inclus ; ces enveloppes ne sont pas dédiées aux seuls imports. L’optimisation d’images est elle aussi limitée, avec 5 000 transformations incluses. Ne pas ajouter une transformation à chaque consultation si les logos sont déjà normalisés.

**Évaluation documentaire :** le flux proposé est compatible en taille ; un traitement borné de 8 mégapixels paraît réalisable, sans preuve de consommation. Évaluer Sharp en Node.js, la présence de ses binaires Linux dans la construction, le temps CPU, le démarrage à froid et les pointes de concurrence. Le [guide d’installation Sharp](https://sharp.pixelplumbing.com/install/) décrit ses plateformes et les contraintes de construction croisée. P01.1 ne réalise aucun prototype ni benchmark.

**Adaptations gratuites recommandées :** un fichier par requête, nombre borné de tentatives de compression, lecture plafonnée, petit résultat normalisé et limitation du débit. En cas d’impossibilité de traiter un logo, refuser proprement et proposer une nouvelle image ou un choix explicite de poursuite sans logo ; ne pas publier un original non validé. Réduire la charge ou suspendre les créations si nécessaire, sans ajouter un service payant.

### 5.3 Stockage de logos recommandé : Vercel Blob Hobby

**Statut : À VÉRIFIER pour adoption**, gratuité incluse et limites vérifiées sur documentation. Le [barème officiel Blob](https://vercel.com/docs/vercel-blob/usage-and-pricing) indique :

| Ressource | Inclusion Hobby relevée |
| --- | --- |
| Stockage | 1 GB/mois selon la mesure de stockage Vercel. |
| Opérations simples | 10 000. |
| Opérations avancées | 2 000, dont les écritures et opérations d’administration concernées. |
| Transfert Blob | 10 GB. |

L’offre est gratuite dans ces limites, avec perte d’accès à Blob en cas de dépassement et attente annoncée de 30 jours, sans facturation de dépassement. Les requêtes CDN et transferts d’origine consomment aussi les enveloppes correspondantes. Réserver une marge pour essais, listes et échecs partiels ; ne pas déduire une capacité garantie du seul stockage disponible.

Le stockage est distinct de la construction de l’application : conserver l’espace et ses références à chaque déploiement. Le [stockage public Blob](https://vercel.com/docs/vercel-blob/public-storage) sert directement les images ; ses durées de cache doivent être choisies selon la conservation et le retrait, pas laissées implicitement sans examen. La présence d’un logo après redéploiement et les effets d’une suppression restent des recettes obligatoires.

Aucun autre fournisseur de stockage n’est présenté comme gratuit sans vérification. Aucune base, registre de pages ou correspondance de liens n’est créé dans Blob. Le trafic direct d’un logo peut épuiser le quota même si aucune création n’a lieu ; fermer les créations ne supprime pas ce risque. Pas de bascule automatique vers une option payante.

### 5.4 Débit, soumissions répétées et suspension

Le [WAF Vercel](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) prévoit sur Hobby **une règle de limitation**, comprise dans **trois règles personnalisées**, un algorithme à fenêtre fixe et **1 000 000 de requêtes autorisées incluses**. Les fenêtres documentées vont de 10 secondes à 10 minutes. Cela fournit une piste gratuite pour protéger les soumissions avant les Functions, sans base applicative.

**Recommandation :** appliquer la règle à l’unique traitement de création, avec le seuil initial A05-V décrit en 05 et un refus explicite. Vérifier le comptage, le comportement au quota et l’absence d’option facturée dans le compte. Préserver les robots Open Graph sur les lectures publiques. La limitation par source et les protections d’interface ne garantissent pas une déduplication mondiale ou un quota global atomique ; une attaque distribuée reste possible.

La suspension par variables serveur et redéploiement reste sans base. D’après les [variables d’environnement Vercel](https://vercel.com/docs/environment-variables), les déploiements existants gardent leurs anciennes valeurs. Inventorier leurs URL et traiter leur accès lors d’une suspension ou rotation ; le domaine principal seul ne suffit pas à établir une suspension complète. Un blocage WAF d’incident dépend des règles restantes disponibles.

### 5.5 Incompatibilités et limites identifiées

| Point | Constat | Adaptation compatible avec le budget |
| --- | --- | --- |
| Usage professionnel et conditions Hobby | Admissibilité contractuelle non établie ; aucune autorisation commerciale présumée. | Pas de solution technique ; documenter cette réserve et vérifier l’usage avant publication. |
| Stockage local des logos | Ne répond pas à la persistance après déploiement. | Blob Hobby sous ses inclusions, adoption encore à confirmer. |
| Import de 2 Mo via Server Action par défaut | Dépasse sa limite de corps par défaut. | Route Handler Node.js et corps multipart borné. |
| Stockage, trafic et créations illimités | Incompatibles avec les enveloppes gratuites. | Petites images, WAF inclus, surveillance et suspension avant saturation ; disponibilité continue non garantie. |
| Retrait individuel systématique et compteur global sans état | Absents du lien autonome ; les règles WAF restantes sont limitées. | Procédure manuelle bornée et suspension globale si nécessaire ; aucune base ajoutée. |
| Aperçu WhatsApp toujours présent | Dépend du client et de ses réglages. | Open Graph serveur et recette réelle ; garder le lien partageable sans aperçu. |

Les adaptations proposées conservent le parcours validé, la gratuité et Vercel. Elles ne promettent ni quota illimité, ni compatibilité contractuelle, ni performances déjà mesurées.

## 6. Stratégie de déploiement future

1. Appliquer les décisions définitives P01.1 et vérifier les réserves restantes, notamment admissibilité Hobby, quotas du compte, import, conservation et procédures ; mettre à jour le registre sans rouvrir Vercel ou le budget.
2. Dans une phase ultérieure autorisant le développement, retenir les versions compatibles et préparer les contrôles statiques, tests utiles et construction applicative.
3. Configurer une préproduction isolée sur l’offre retenue : secrets et stockage distincts, liens non acceptés par la production, consommations d’essai prises dans l’enveloppe gratuite disponible.
4. Valider le parcours complet sur le runtime cible, les quotas, les métadonnées de partage et les appareils retenus.
5. Avant publication, vérifier l’adresse Vercel HTTPS stable, les droits de stockage, les origines, les règles de cache, Open Graph, l’absence de protection d’accès sur les pages publiques, les informations de confidentialité et la politique A04 ; aucun achat de domaine requis.
6. Effectuer une recette de mise en ligne puis une ouverture de lien depuis un appareil externe, sans session préexistante.

La mise en production doit préserver les liens déjà diffusés. Conserver les versions de schéma, les modèles et les clés nécessaires pendant la durée promise. Un retour à une version antérieure doit être testé avec les liens émis entre-temps ; une rotation de clés ou une suppression de logo n’est pas annulée par un simple retour arrière applicatif.

## 7. Exploitation et fin de campagne

**Obligations validées :** HTTPS, secrets protégés, indexation adaptée, Open Graph, aucun suivi publicitaire ni collecte de contacts, journaux minimaux, confidentialité, signalement et retrait. Les coordonnées d’exploitation et les durées de traces restent A08-V.

**Recommandation :** suivre les erreurs, imports refusés, indisponibilités et usages des enveloppes dans les outils inclus Vercel, sans ajouter de service d’analytique ou d’alerte payant. Consulter les notifications disponibles, réserver une marge et fermer les créations avant saturation ; aucune surveillance instantanée ou coupure applicative automatique sur quota métier global n’est démontrée. Les protections d’infrastructure peuvent interrompre l’accès ; la compatibilité des anciens liens ne garantit pas leur disponibilité quand les quotas sont épuisés.

La suspension recommandée distingue fermeture des créations et arrêt complet de campagne. Modifier la configuration, redéployer, traiter les anciens déploiements encore accessibles et vérifier domaine principal, URL de déploiement et métadonnées. Si nécessaire, appliquer un blocage WAF dans les règles disponibles. La procédure de signalement/retrait est détaillée en [05](05-SECURITY-AND-VALIDATION.md#51-procédure-de-signalement-et-de-retrait-recommandée) ; elle ne constitue ni compte ni tableau de bord.

**Campagne VALIDÉE : `2026-2027`. Échéance A04-E CONFIRMÉE en P03.3 : 28 février 2027 à 23:59:59 inclus, Africa/Porto-Novo (UTC+01:00)**, soit `2027-02-28T22:59:59Z`. Le serveur utilise l’heure UTC à la milliseconde : accepter la borne exacte, refuser dès que `now` est strictement supérieur. Cette règle est centralisée dans `features/greetings/campaign.ts` et appliquée par le vérificateur JWS ; aucun autre fuseau local du serveur n’intervient. Les versions et anciennes clés nécessaires restent disponibles jusqu’à cette borne ; aucun nettoyage anticipé de logos supposés orphelins.

**Politique de suppression recommandée, après fixation de l’échéance :**

1. Avant la fin, informer de la durée effective, vérifier l’inventaire des objets de campagne et adapter les durées de cache à la politique de retrait.
2. À la borne confirmée, fermer les créations et afficher un état de campagne terminée pour les liens ; faire converger éventuelle expiration signée et configuration serveur.
3. Après contrôle des engagements et retraits en cours, supprimer manuellement les objets de l’espace `2026-2027`, vérifier la suppression et retirer les clés devenues inutiles. Conserver uniquement les traces minimales selon leur durée définie.
4. Vérifier les anciens déploiements et l’état des origines ; documenter les délais de cache et l’impossibilité de rappeler des copies ou aperçus tiers.

La suppression ne nécessite pas de registre de pages : elle porte sur l’espace de campagne. Aucune tâche planifiée n’est créée dans P01.1. Le calendrier d’exécution et les garanties de retrait ciblé restent à vérifier ; aucune suppression instantanée universelle n’est promise.

## 8. Contrôle de livraison documentaire P01.1

La revue des sept documents confirme le périmètre exclusivement documentaire, le parcours minimal, l’absence de base et l’intégration des décisions P01.1. Le registre distingue VALIDÉE, À VÉRIFIER et NON RETENUE ; il sépare les décisions du propriétaire des recommandations techniques. Les neuf points techniques demandés sont couverts : App Router, stockage gratuit, traitement d’images, persistance, HMAC, WhatsApp, absence de base, suspension et limitation des abus.

Cette phase a uniquement modifié les sept fichiers Markdown existants. Elle n’a produit aucun composant, page Next.js, route applicative ou fonctionnalité métier, et n’a déclenché ni initialisation Git, ni installation, ni déploiement. Les tests décrits sont futurs ; les sources officielles vérifiées ne remplacent pas une preuve d’exécution sur le compte retenu. La documentation consolidée fait référence pour l’initialisation technique suivante, sans la commencer.

## 9. Livraison P03.3 et contrôles avant sa publication

Les contrôles P03.2 ont été rejoués avant modification : typecheck, lint, 78 tests réussis dont la recette OIDC réelle (aucun ignoré), puis build. Les commits P03.2 existent déjà sur `origin main`, notamment `872e2b2` et le correctif de contexte OIDC `f703ceb` ; aucun commit vide, réécriture ou nouveau push n’est nécessaire pour les finaliser. La mention de `BLOB_READ_WRITE_TOKEN` dans le code correspond à son interdiction et aux tests de refus, pas à une valeur secrète ni à un repli accepté.

Avant toute publication P03.3 autorisée, configurer séparément par environnement `GREETING_PUBLIC_ORIGIN`, `GREETING_SIGNING_KEY_ID` et la variable secrète `GREETING_SIGNING_SECRET`. L’objet secret `GREETING_VERIFICATION_KEYS` est facultatif pour la rotation. Utiliser un générateur cryptographique pour les clés, conserver leur valeur hors dépôt et hors logs, ne pas partager les clés Preview et Production. Aucun secret réel de signature n’est provisionné par cette phase. Sans configuration valide, les créations échouent explicitement avant l’upload, y compris sans logo ; le build n’exige pas de clé.

Rejouer les tests JWS natifs et Web Crypto, les erreurs de stockage/signature, la compensation et ses échecs, la borne exacte et `+1 ms`, puis typecheck, lint et build. Les tests du contexte OIDC gardent leur HTTP simulé distinct de la recette Blob réelle. Les rapports de recette restent dans `artifacts/`, ignoré par Git. Aucun token ou lien réel n’est imprimé dans ces preuves.

À la livraison P03.3, la route publique `/voeux/[token]` était réservée sans rendu ; la section suivante décrit sa réalisation P03.4. Copie et partage restent aux phases suivantes. Aucun déploiement ni changement des paramètres Vercel n’est effectué. Attention : un futur push peut déclencher automatiquement un déploiement Git même si un contrôle de configuration semblait l’interdire ; vérifier ce comportement avant toute publication soumise à une interdiction de déploiement.

## 10. Recette locale P03.4

Les tests Node passent de 101 à **114 réussites, aucun ignoré**, dont la recette réelle Blob OIDC avec suppression de son seul UUID. Les treize tests de consultation couvrent le vérificateur réel, les propriétés du Grand Reveal, les états d’erreur, les métadonnées et les politiques de confidentialité. Typecheck, lint et build sont également exécutés ; les preuves locales restent dans `artifacts/p034/`, ignoré par Git.

Une navigation réelle Edge valide le formulaire local `/creer`, la création avec et sans logo, puis l’ouverture de son véritable lien personnalisé sans authentification. La variante compilée est testée sur un serveur local isolé, avec la même clé locale et une origine HTTPS de test uniquement dans l’environnement du processus ; aucun réglage Vercel ou fichier de production n’est modifié. Un second processus dont l’horloge est contrôlée à la borne `+1 ms` vérifie le véritable écran expiré sans changer le token ou l’horloge système. La 404 invalide est vérifiée en HTTP et dans le navigateur.

Largeurs contrôlées : **320, 360, 390, 568, 768 et 1 440 px**, introduction et contenu. Nom de 100 caractères intégral, absence de débordement horizontal, agrandissement du texte à 200 %, navigation clavier et focus, passage/pause/reprise de l’animation, réduction des mouvements et consultation sans JavaScript sont vérifiés. Trois petits logos PNG portrait, carré et paysage passent par le pipeline serveur réel et Blob ; le navigateur charge leur WebP et conserve leurs proportions. Le repli après échec de chargement garde le nom. Les objets créés pour ces recettes, y compris le contrôle complémentaire du transfert JavaScript avec logo, sont supprimés individuellement et leur absence confirmée par `head()`.

Sur une connexion simulée à 200 000 octets/s et 150 ms de latence, la consultation compilée sans logo atteint son état lisible statique en environ **1,63 s**, avec environ **232 Ko transférés au total**. Une mesure distincte des sept scripts réellement chargés, avec puis sans un petit logo, relève **147 119 octets compressés** dans les deux cas, sous la cible de 150 Ko. Les ratios des couleurs de texte sur les fonds sémantiques testés sont au moins **6,95:1** ; celui de la bordure interactive sur la surface est **5,06:1**. Ces mesures locales ne certifient ni le temps de transfert de tous les logos acceptés, ni les contrastes à chaque image des effets lumineux, ni les Core Web Vitals au 75e percentile, ni une conformité WCAG complète.

La confidentialité vérifiée comprend `no-referrer`, `no-store`, `noindex`, l’absence de secret dans le HTML et les bundles client, et l’absence de lien signé dans les sorties capturées des serveurs de recette. Le diagnostic interne `.next/dev/trace` a toutefois retenu des URL de navigation avant nettoyage : ce fichier local ignoré doit être contrôlé avant tout export, indépendamment du filtre de terminal. Cette limite et les traces d’infrastructure sont détaillées en 05 ; ne pas annoncer une absence universelle de journalisation des URL.

Restent la recette sur appareils physiques et WhatsApp, le runtime Vercel/Linux, les mesures terrain et les contrôles opérationnels avant publication. P03.5 (copie/partage) n’est pas commencée ; aucun commit, push, déploiement ou secret de production n’est créé.

## 11. Extension A09-D : recette de la signature du responsable

Après accord du propriétaire, les deux champs facultatifs sont raccordés au formulaire, à l’API, au schéma signé v2 et au bloc existant de signature du Grand Reveal. Les anciens liens v1 restent acceptés ; les créations sans responsable restent en v1. Aucune clé, méthode de signature, date d’expiration, configuration Blob ou fonctionnalité de partage n’est modifiée.

Les **128 tests passent, aucun ignoré** : les 114 précédents restent couverts et 14 tests supplémentaires vérifient saisies facultatives, normalisation, limites de 100/60 graphèmes, refus des fichiers/balises/doublons, fonction seule, précontrôle de taille avant upload, émission avec et sans logo, schéma v2 strict, altération du responsable, expiration, compatibilité v1, contrat client et rendu serveur. Les tests de version inconnue emploient désormais v3 puisque v2 est explicitement prise en charge. Typecheck, lint et build passent.

Une recette Edge réelle sur `/creer` vérifie le refus d’une fonction sans nom et son focus, la normalisation, la disparition du résultat après édition, puis l’ouverture des liens générés avec et sans logo. Le logo de recette passe par Sharp et Blob OIDC, son WebP public répond en HTTP 200 ; ce seul objet est ensuite supprimé et son absence confirmée. Le format v1 est également ouvert dans le navigateur sans bloc responsable. Les six largeurs 320, 360, 390, 568, 768 et 1 440 px conservent le nom de 100 caractères et la fonction de 60 caractères intégralement, sans débordement, y compris à 200 %. Le formulaire est vérifié à 320 px et 200 %.

Les preuves sans URL ni secret sont dans `artifacts/p034/representative-tests.tap`, `representative-browser.json`, `representative-build.txt` et la capture locale `representative-signature.png`. Le profil temporaire Edge est supprimé après une seconde tentative de nettoyage sous Windows. Les réserves sur les diagnostics Next.js, les appareils physiques et WhatsApp restent applicables. Les URL existantes ne sont pas modifiées et ne peuvent acquérir rétroactivement un responsable : créer un nouveau lien pour ajouter cette signature. Aucun raccourcisseur n’est ajouté ; P03.5 reste à réaliser.

## 12. Recette de l’ouverture tactile et des animations enrichies

La demande suivante du propriétaire autorise l’ouverture au toucher avant trois secondes et davantage d’animations adaptées aux petits écrans. Le compte à rebours n’est plus précédé d’une attente de trois secondes, et ne dépend plus de la disponibilité des polices. Le même moteur est réutilisé avec seize départs, plusieurs formes de feux, orbites et pluie dorée, sans augmenter les plafonds de particules. La surface Canvas est bornée à la hauteur visible et à 1 800 000 pixels, y compris avec une page très longue ; des contrôles collants restent accessibles pendant la lecture et libèrent le crédit en bas de page.

Les **132 tests passent, aucun ignoré**, dont la recette Blob OIDC réelle. Quatre tests supplémentaires couvrent l’ouverture immédiate sans retour en arrière, la commande native rendue côté serveur, l’absence de Canvas et les plafonds de dimensions sur téléphone, bureau et paysage à DPR 3. Les frontières de la nouvelle chronologie remplacent celles de l’ancienne ; les autres tests restent conservés. Typecheck, lint et build passent.

La recette Edge utilise de véritables liens générés par l’API locale et un build compilé servi sur un port isolé. Sur le même profil à 200 000 octets/s et 150 ms de latence, le début de révélation du message passe d’environ **14,87 s à 7,90 s depuis la navigation**. Le compte à rebours commence désormais dès la préparation de l’interface : ouverture mesurée **3 005 ms** plus tard, message **6 004 ms** plus tard. Il s’agit du début de la révélation, pas d’un score LCP ni d’une garantie de chargement réseau ; le premier accès en développement peut aussi compiler la route. Les scripts chargés, moteur compris, représentent **148 294 octets compressés**, sous la cible de 150 Ko.

En retenant volontairement les requêtes de polices, le navigateur confirme que l’interface est déjà active ; un véritable toucher ouvre en **55 ms** dans cette mesure, avant l’expiration du compte à rebours et avant le retour des polices. L’activation Tab/Entrée, le focus visible puis son transfert, pause/reprise dès le compte à rebours et pendant le spectacle, l’arrêt des animations CSS et le passage avec focus sur le contenu sont vérifiés. Le mode réduit n’effectue pas la requête du module décoratif ; l’indisponibilité de Canvas et le refus de téléchargement de ce module déclenchent un repli statique lisible. La consultation sans JavaScript et l’accès natif à `/creer` depuis l’accueil passent également.

Les largeurs **320, 360, 390, 568, 768 et 1 440 px** sont contrôlées avec noms longs, responsable et texte à 200 %, sans débordement horizontal. Le paysage **568 × 320** est testé avec un véritable petit logo réencodé et stocké via le pipeline serveur ; son seul UUID est supprimé puis son absence confirmée. Les contrôles gardent une hauteur minimale de 44 px et le crédit reste cliquable. Les profils Edge temporaires sont supprimés. Les preuves locales sans URL signée sont dans `artifacts/p034/motion-before.json`, `motion-after.json`, `motion-tests.tap`, `motion-build.txt` et les captures `motion-*-reveal.png`.

Ces mesures ne certifient pas les appareils physiques, les vues WhatsApp, les contrastes à chaque image du spectacle, les performances Vercel ni les Core Web Vitals au 75e percentile. Les clés, l’origine locale, la configuration Vercel, les liens et le parcours de création restent inchangés. Aucun commit, push, déploiement ou travail P03.5 n’est effectué.

## 13. P03.5 — Copie et présentation du partage

Le résultat confirmé propose un message au nom de l’établissement, WhatsApp, la copie de l’URL et les autres applications compatibles. L’URL complète reste accessible dans un volet natif ; elle n’est ni raccourcie ni remplacée. Le focus sur le résultat est effectué après son montage React, afin d’éviter une course avec le rendu. Les cinq nouveaux tests portent sur la conservation de l’URL, l’encodage d’un seul paramètre WhatsApp, le rendu accessible sans API navigateur, les liens locaux et l’échappement des noms. Les **137 tests passent, aucun ignoré**, dont l’upload Blob OIDC réel, HTTP, WebP, anti-écrasement et nettoyage. Typecheck, lint et build passent également.

La recette Edge sur un build local isolé vérifie la création via le vrai formulaire avec et sans logo, le focus, la copie réelle dans le presse-papiers avec comparaison exacte, le repli manuel après refus ou absence d’API, et le retrait du résultat après modification du nom. Les états annulation, erreur et remise au système de partage, ainsi que l’activation utilisateur et le verrou pendant une promesse en cours, sont contrôlés avec une implémentation de `navigator.share` de test dans le navigateur ; ils ne prouvent pas une remise à une application mobile réelle. L’absence d’API masque son bouton. Les liens locaux ne proposent pas de partage externe. L’URL WhatsApp préparée est inspectée sans ouvrir WhatsApp ni envoyer de message.

Largeurs : **320, 360, 390, 568, 768 et 1 440 px**, avec texte à 100 % puis 200 %, sans débordement horizontal ; les actions gardent au moins 44 px de hauteur. Le nom de 100 caractères reste intégral. Le logo réel utilisé dans la recette suit Sharp et Blob ; son seul objet est supprimé puis son absence confirmée. Les profils temporaires sont retirés et les sorties du serveur contrôlées sans afficher de secret ou de lien signé. Les preuves locales restent dans `artifacts/p035/`, ignoré par Git.

La recette physique WhatsApp et son aperçu Open Graph restent à effectuer avec des vœux créés depuis une origine publique HTTPS correctement configurée. Aucun état ne promet un envoi ou une réception certifiés par l’application. Aucun secret de production, paramètre Vercel, raccourcisseur ou nouvelle persistance n’est ajouté. Le propriétaire autorise ensuite le commit et le push des phases locales validées ; un push peut déclencher l’intégration Git Vercel existante, sans déploiement CLI.
