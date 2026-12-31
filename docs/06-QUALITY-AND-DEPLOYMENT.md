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

**Campagne VALIDÉE : `2026-2027`. Échéance proposée : 28 février 2027 inclus.** Le fuseau, l’heure de fin et l’éventuelle expiration signée doivent être confirmés avant annonce. Les versions et anciennes clés nécessaires restent disponibles jusqu’à cette borne ; aucun nettoyage anticipé de logos supposés orphelins.

**Politique de suppression recommandée, après fixation de l’échéance :**

1. Avant la fin, informer de la durée effective, vérifier l’inventaire des objets de campagne et adapter les durées de cache à la politique de retrait.
2. À la borne confirmée, fermer les créations et afficher un état de campagne terminée pour les liens ; faire converger éventuelle expiration signée et configuration serveur.
3. Après contrôle des engagements et retraits en cours, supprimer manuellement les objets de l’espace `2026-2027`, vérifier la suppression et retirer les clés devenues inutiles. Conserver uniquement les traces minimales selon leur durée définie.
4. Vérifier les anciens déploiements et l’état des origines ; documenter les délais de cache et l’impossibilité de rappeler des copies ou aperçus tiers.

La suppression ne nécessite pas de registre de pages : elle porte sur l’espace de campagne. Aucune tâche planifiée n’est créée dans P01.1. Le calendrier d’exécution et les garanties de retrait ciblé restent à vérifier ; aucune suppression instantanée universelle n’est promise.

## 8. Contrôle de livraison documentaire P01.1

La revue des sept documents confirme le périmètre exclusivement documentaire, le parcours minimal, l’absence de base et l’intégration des décisions P01.1. Le registre distingue VALIDÉE, À VÉRIFIER et NON RETENUE ; il sépare les décisions du propriétaire des recommandations techniques. Les neuf points techniques demandés sont couverts : App Router, stockage gratuit, traitement d’images, persistance, HMAC, WhatsApp, absence de base, suspension et limitation des abus.

Cette phase a uniquement modifié les sept fichiers Markdown existants. Elle n’a produit aucun composant, page Next.js, route applicative ou fonctionnalité métier, et n’a déclenché ni initialisation Git, ni installation, ni déploiement. Les tests décrits sont futurs ; les sources officielles vérifiées ne remplacent pas une preuve d’exécution sur le compte retenu. La documentation consolidée fait référence pour l’initialisation technique suivante, sans la commencer.
