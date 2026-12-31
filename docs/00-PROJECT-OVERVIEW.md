# 00 — Présentation du projet Happy New Year

**Référence :** P01.1, consolidation de P01 · **Date :** 28 décembre 2026 · **Version documentaire :** 1.1  
**Statut :** référence consolidée ; les décisions du propriétaire sont distinguées des recommandations techniques et vérifications restantes.

## 1. Vision et finalité

Happy New Year est le nom provisoire d’une plateforme gratuite de vœux professionnels pour la période 2026-2027. Elle permet à un établissement de remercier ses clients et partenaires au moyen d’une expérience numérique personnalisée, chaleureuse et soignée, mettant 2027 à l’honneur.

La finalité est relationnelle : entretenir la proximité et témoigner de la reconnaissance. La plateforme ne doit être perçue ni comme un outil publicitaire ni comme un dispositif de prospection.

## 2. Publics et valeur apportée

| Public | Besoin couvert |
| --- | --- |
| Frigoristes, techniciens en climatisation, professionnels du froid commercial et industriel | Adresser des vœux à l’identité de leur établissement, rapidement et sans compétence graphique. |
| Électriciens bâtiment et professionnels des activités techniques associées | Disposer du même parcours simple et de la même qualité visuelle. |
| Clients particuliers, entreprises et partenaires destinataires | Consulter des vœux sur mobile, directement depuis un lien, sans inscription. |

Le professionnel renseigne le nom de son établissement et, s’il le souhaite, son logo. L’extension A09-D validée après P03.4 permet aussi un nom de responsable et sa fonction, tous deux facultatifs. L’expérience commune et le message préparé assurent la cohérence éditoriale et graphique.

## 3. Décisions validées par le cadrage

- Accès gratuit, sans inscription, compte utilisateur ni authentification.
- Nom d’établissement obligatoire ; logo et signature du responsable facultatifs ; identité typographique automatique en l’absence de logo.
- Expérience graphique unique, personnalisée automatiquement ; message de vœux préparé à l’avance.
- Création d’un lien unique, partageable sur WhatsApp ou un autre canal ; consultation publique.
- Aucune base de données en V1 ; stockage externe persistant pour les logos ; données de personnalisation signées et vérifiables.
- Aucun tableau de bord, CRM, fichier de clientèle, mécanisme de récupération ou de modification des pages après création.
- Aucune dépendance obligatoire à une IA générative.
- Priorité au mobile, au soin visuel, à la lisibilité et aux performances sur smartphones modestes.
- Budget d’hébergement de **0 FCFA**, cible **Vercel Hobby**, framework **Next.js** et langage **TypeScript**, définitivement retenus par le propriétaire.
- Stockage persistant des logos dans une solution gratuite compatible avec Vercel, sous quotas vérifiés.
- Direction artistique **Midnight Celebration** : noir profond, or champagne, particules lumineuses, feux d’artifice, reflets et transitions.
- Objectifs de qualité fixés en A07 et exigences d’exploitation A08 : Open Graph, confidentialité, signalement et retrait, sans suivi publicitaire ni collecte de contacts.

Next.js et TypeScript sont des décisions définitives. React accompagne Next.js ; App Router et Tailwind CSS restent les orientations techniques de référence, à concrétiser avec des versions compatibles. Aucune migration ni offre payante n’est une alternative retenue.

**Restriction externe à prendre en compte :** Vercel réserve Hobby aux usages personnels ou non commerciaux. La destination professionnelle et la gratuité du produit n’établissent pas son admissibilité ; aucune autorisation commerciale n’a été produite. Cette réserve contractuelle ne rouvre pas la décision d’hébergement. Les sources et conséquences sont détaillées en [06, section 5](06-QUALITY-AND-DEPLOYMENT.md#5-compatibilité-et-limites-de-vercel-hobby).

## 4. Périmètre de P01 et de la V1

P01 a produit les sept documents de ce dossier. P01.1 modifie uniquement ces documents existants. Ces phases ne comportent aucune initialisation Git, installation de dépendances, création de composant, page applicative, API ou fonctionnalité métier. L’initialisation technique est l’étape suivante, hors de cette mission.

La future V1 couvre la découverte, la saisie minimale, la génération, la remise du lien et sa consultation. Elle ne prévoit ni choix de thème, ni édition du message, ni envoi de campagne, ni import de contacts, ni paiement. Ces exclusions définissent le périmètre ; elles ne constituent pas une feuille de route.

« Sans récupération » signifie qu’aucun service ne permet de retrouver un lien perdu par nom d’établissement ou par identité. Consulter un lien déjà conservé reste le fonctionnement normal du produit. « Sans base de données » n’interdit pas le stockage des fichiers logo, mais exclut un registre de pages ou une correspondance persistante entre identifiant court et données métier.

## 5. Critères de réussite

La V1 est conforme si un professionnel obtient ses vœux avec le seul nom, bénéficie d’un logo facultatif correctement traité, conserve un lien consultable depuis un autre appareil et partage une expérience lisible et fluide. Aucune connaissance technique ni identification ne doit être nécessaire. Les recettes détaillées figurent dans les documents 02 et 06.

Le budget de 0 FCFA impose de rester dans les enveloppes gratuites : pas d’option payante, d’essai temporaire utilisé comme solution durable ou de domaine à acheter obligatoirement. L’adresse Vercel fournie sera privilégiée. Une saturation peut imposer de suspendre les créations ou provoquer une indisponibilité ; une continuité illimitée ne peut être promise.

## 6. Registre des décisions

**VALIDÉE** désigne une décision explicite du propriétaire ; **À VÉRIFIER** une proposition ou une condition technique/contractuelle non encore démontrée ; **NON RETENUE** une option exclue du périmètre. Les suffixes distinguent les décisions des vérifications, sans rouvrir les choix définitifs.

| ID | Statut | Origine et décision ou vérification | Référence |
| --- | --- | --- | --- |
| A01-D | VALIDÉE | Propriétaire : Vercel Hobby, 0 FCFA, Next.js, TypeScript, sans base ni authentification, stockage gratuit. | [04](04-TECHNICAL-ARCHITECTURE.md), [06](06-QUALITY-AND-DEPLOYMENT.md). |
| A01-V | À VÉRIFIER | Technique : versions, performances réelles et adéquation de Vercel Blob aux volumes ; restriction contractuelle Hobby et admissibilité de l’usage non établies. | [06](06-QUALITY-AND-DEPLOYMENT.md). |
| A01-N | NON RETENUE | Propriétaire : migration vers Cloudflare, VPS, hébergement payant ou Vercel Pro ; aucune offre payante obligatoire. | [06](06-QUALITY-AND-DEPLOYMENT.md). |
| A02-D | VALIDÉE | Propriétaire : pages autonomes signées, vérification serveur et secret jamais exposé ; étude de HMAC-SHA-256. | [04](04-TECHNICAL-ARCHITECTURE.md), [05](05-SECURITY-AND-VALIDATION.md). |
| A02-V | PRÉCISÉE EN P03.3 | JWS compact HS256 via les API natives Node.js ; schéma et campagne versionnés, `kid` protégé, rotation configurée côté serveur et URL bornée à 4 096 caractères. Consultation et partage réel à vérifier dans les phases suivantes. | [04](04-TECHNICAL-ARCHITECTURE.md), [05](05-SECURITY-AND-VALIDATION.md). |
| A03-D | VALIDÉE | Propriétaire : vérification des fichiers côté serveur et réencodage avant publication. | [05](05-SECURITY-AND-VALIDATION.md). |
| A03-V | À VÉRIFIER | Propositions du propriétaire : nom de 1 à 100 caractères, PNG/JPEG/WebP, plafonds de 2 Mo, 4 096 × 4 096 pixels et 8 mégapixels ; sortie de 1 024 pixels et 300 Ko. Faisabilité à mesurer. | [05](05-SECURITY-AND-VALIDATION.md). |
| A04-D | VALIDÉE | Propriétaire : campagne versionnée `2026-2027`, compatibilité des anciens liens pendant la période annoncée et politique de suppression documentée. | [04](04-TECHNICAL-ARCHITECTURE.md), [06](06-QUALITY-AND-DEPLOYMENT.md). |
| A04-E | VALIDÉE EN P03.3 | Propriétaire : échéance inclusive le 28 février 2027 à 23:59:59, Africa/Porto-Novo (UTC+01:00), soit `2027-02-28T22:59:59Z`. Refus dès que l’heure serveur UTC est strictement postérieure. | [05](05-SECURITY-AND-VALIDATION.md), [06](06-QUALITY-AND-DEPLOYMENT.md). |
| A04-V | À VÉRIFIER | Calendrier opérationnel de suppression après l’échéance confirmée, délais de cache et retrait des anciennes clés/déploiements. | [06](06-QUALITY-AND-DEPLOYMENT.md). |
| A05-D | VALIDÉE | Propriétaire : limiter créations, répétitions et tailles, protéger les imports, prévoir suspension globale et signalement ; CAPTCHA non obligatoire par défaut. | [05](05-SECURITY-AND-VALIDATION.md). |
| A05-V | À VÉRIFIER | Recommandations : règle WAF Hobby, seuils, suspension par configuration et redéploiement, procédure de retrait sans registre ; contrôle du compte réel requis. | [05](05-SECURITY-AND-VALIDATION.md), [06](06-QUALITY-AND-DEPLOYMENT.md). |
| A06-D | VALIDÉE | Propriétaire : Midnight Celebration, noir profond, or champagne, particules, feux d’artifice, reflets, transitions, 2027 et typographie élégante ; priorité mobile. | [03](03-UI-UX-AND-DESIGN.md). |
| A06-V | À VÉRIFIER | Conception : texte final, composition, valeurs de couleurs, polices et intensité des effets. | [03](03-UI-UX-AND-DESIGN.md). |
| A07-D | VALIDÉE | Propriétaire : LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1, ressources ≤ 1 Mo, JavaScript ≤ 150 Ko compressés, WCAG 2.2 AA et tests mobiles. | [06](06-QUALITY-AND-DEPLOYMENT.md). |
| A07-V | À VÉRIFIER | Recette : appareils et profils précis, charge attendue, temps de création et résultats mesurés ; objectifs non encore démontrés. | [06](06-QUALITY-AND-DEPLOYMENT.md). |
| A08-D | VALIDÉE | Propriétaire : HTTPS, secrets protégés, indexation adaptée, Open Graph, aucun suivi publicitaire ni collecte de contacts, journaux minimaux, confidentialité, signalement et retrait. | [05](05-SECURITY-AND-VALIDATION.md), [06](06-QUALITY-AND-DEPLOYMENT.md). |
| A08-V | À VÉRIFIER | Exploitation : responsable, adresse de signalement, informations publiées, durée des journaux, politique précise d’indexation et aperçu WhatsApp réel. | [05](05-SECURITY-AND-VALIDATION.md), [06](06-QUALITY-AND-DEPLOYMENT.md). |
| A09-D | VALIDÉE APRÈS P03.4 | Propriétaire : raccorder le nom facultatif du responsable et sa fonction libre à la création et à la signature des vœux ; préserver les liens existants. Le partage est ajouté en P03.5 et aucun registre de liens courts n’est ajouté. | [01](01-PRODUCT-SPECIFICATIONS.md), [04](04-TECHNICAL-ARCHITECTURE.md), [05](05-SECURITY-AND-VALIDATION.md). |

Les recommandations peuvent être précisées à l’initialisation sans remettre en question les décisions du propriétaire. Les éléments conditionnant une publication conforme restent à vérifier avant mise en ligne ; P01.1 ne sollicite aucune nouvelle décision sur Vercel ou le budget.

## 7. Plan documentaire

| Document | Rôle |
| --- | --- |
| [01 — Spécifications produit](01-PRODUCT-SPECIFICATIONS.md) | Parcours, interactions et états visibles. |
| [02 — Exigences fonctionnelles](02-FUNCTIONAL-REQUIREMENTS.md) | Règles identifiées et critères d’acceptation. |
| [03 — Interface et expérience](03-UI-UX-AND-DESIGN.md) | Direction artistique, ergonomie et mobile. |
| [04 — Architecture technique](04-TECHNICAL-ARCHITECTURE.md) | Responsabilités, flux et persistance. |
| [05 — Sécurité et validation](05-SECURITY-AND-VALIDATION.md) | Intégrité des liens, fichiers et abus. |
| [06 — Qualité et déploiement](06-QUALITY-AND-DEPLOYMENT.md) | Recette, performances et exploitation. |

## 8. Revue de cohérence P01.1

- À la livraison P01.1, le parcours conservait deux entrées : nom obligatoire et logo facultatif. L’extension A09-D ajoute ensuite la signature facultative du responsable, sans autre champ obligatoire.
- Aucun document ne requiert de compte, de base de données, de registre de pages ou de serveur traditionnel à administrer.
- Le stockage objet est réservé aux logos ; la personnalisation voyage dans le lien signé, sans registre parallèle.
- La consultation publique n’est pas assimilée à une récupération de lien ni à un droit de modification.
- Les décisions définitives P01.1 remplacent les arbitrages ouverts de P01 ; les propositions d’import et de conservation conservent leur statut explicite.

Les limites documentées sont : admissibilité contractuelle Hobby non établie, disponibilité bornée par les quotas gratuits, traitement serveur léger à mesurer, longueur du lien sans raccourcisseur persistant, signature sans preuve d’identité, compatibilité des clés et logos jusqu’à l’échéance, retrait ciblé limité sans registre. Le périmètre est cohérent ; la publication et la tenue de charge ne sont pas déclarées acquises.
