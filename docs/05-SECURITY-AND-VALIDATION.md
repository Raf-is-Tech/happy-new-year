# 05 — Sécurité, validation et protection contre les abus

**Référence :** P01.1 · **Date :** 28 décembre 2026  
**Statut :** sécurité, protections et exploitation requises par le propriétaire ; mécanismes recommandés et vérifications A02-V à A08-V distingués des décisions validées.

## 1. Garanties et limites

Les données saisies, fichiers et liens reçus sont non fiables jusqu’à validation côté serveur. Les contrôles de l’interface améliorent l’expérience mais ne suffisent pas à protéger le service.

La signature atteste que les données acceptées correspondent à une émission du service et n’ont pas été altérées. Elle ne chiffre pas le lien et ne prouve ni l’identité de l’établissement, ni la propriété du logo, ni l’approbation des vœux par celui-ci. Le service anonyme ne peut empêcher entièrement une déclaration abusive d’identité.

Une page publique et un logo publié peuvent être consultés, copiés et repartagés. Aucune donnée confidentielle ne doit entrer dans le lien. L’absence de compte ne dispense pas de protéger les secrets techniques et les accès au stockage.

## 2. Signature et vérification proposées

- Étudier **HMAC-SHA-256** comme demandé en A02-D. C’est un mécanisme d’authentification symétrique des données, appelé « signature » dans le parcours produit. **Recommandation A02-V :** format standard JWS compact avec HS256, via une bibliothèque maintenue compatible Node.js, plutôt qu’une enveloppe cryptographique maison.
- Protéger un en-tête contenant l’algorithme autorisé et l’identifiant de clé, puis les données portant la version du schéma, la campagne, l’identité et l’expiration éventuelle. L’enveloppe compacte encode ses parties en Base64URL ; cet encodage est réversible et ne chiffre rien. Voir [JWS, RFC 7515](https://www.rfc-editor.org/rfc/rfc7515) et [HS256, RFC 7518, section 3.2](https://www.rfc-editor.org/rfc/rfc7518#section-3.2), consultées le 28 décembre 2026.
- Émettre et vérifier uniquement côté serveur, avec HS256 explicitement autorisé si cette recommandation est adoptée. Le lien ne décide pas librement de l’algorithme ni de la source des clés. Confier la comparaison d’authentifiants à la bibliothèque retenue.
- Protéger tous les champs déterminant le rendu et sa validité. Vérifier l’enveloppe signée avant tout rendu personnalisé, puis valider strictement le schéma et ses valeurs. Borner dès l’entrée les tailles avant décodage.
- Refuser les signatures absentes ou invalides, les versions inconnues, les structures inattendues et les dates non conformes à la politique retenue. Ne pas appliquer de valeurs de secours aux données altérées.
- Utiliser un secret aléatoire d’au moins 32 octets pour HS256, généré avec une source cryptographique du système. Le conserver dans les variables serveur Vercel, séparément entre préproduction et production, sans préfixe `NEXT_PUBLIC_`. Ne jamais l’inclure dans le navigateur, une réponse, les métadonnées ou un journal. Les droits Blob restent séparés des clés HMAC.
- Définir la rotation et la durée de conservation des clés de vérification avec A04. L’identifiant de clé ne peut sélectionner qu’une clé configurée ; aucune adresse distante ou chemin de fichier fourni par le lien n’est accepté.

Le rejeu d’un lien valide est attendu puisqu’il est public et partageable. Il n’existe pas de registre de jetons à usage unique. Une révocation individuelle native n’est pas promise ; retirer une clé de vérification invalide tous les liens qui en dépendent, sous réserve des caches à purger.

**Rotation recommandée :** ajouter une nouvelle clé sous un nouvel identifiant, l’utiliser pour les émissions suivantes et conserver les anciennes en vérification jusqu’à la fin de conservation des liens concernés. Chaque changement de variables nécessite le redéploiement documenté en 04. En cas de compromission, désactiver la clé concernée et traiter les anciens déploiements ; accepter que cela puisse interrompre des liens encore dans la période de conservation. Aucun secret de production n’est requis ni généré dans P01.1.

## 3. Validation des entrées et des logos

### 3.1 Nom de l’établissement

**Recommandation pour les règles proposées A03-V :** supprimer les espaces de début et de fin, normaliser Unicode de manière cohérente, refuser les noms vides et les caractères de contrôle incompatibles avec l’affichage. Préserver les accents, apostrophes, traits d’union et écritures légitimes. Afficher le nom comme texte échappé, jamais comme HTML interprété, y compris dans Open Graph.

La longueur visible doit être bornée séparément de la taille encodée en octets. Le même contrat s’applique à l’émission et à la vérification du lien. L’adaptation typographique ne doit pas modifier l’identité saisie.

### 3.2 Chaîne de contrôle des fichiers proposée

La validation combine liste de formats autorisés, taille du flux, type réel, décodage et dimensions. L’extension et le type MIME déclaré ne suffisent pas. Le traitement doit limiter mémoire, temps et pixels décodés, puis réencoder l’image et supprimer les métadonnées inutiles avant publication. Refuser les fichiers non décodables, les formats actifs et les animations ; ne conserver aucun original public. Les bibliothèques doivent être maintenues et exécutées avec des ressources bornées.

Les clés de stockage sont générées par le service, sans reprendre le nom de fichier fourni. Le stockage interdit l’exécution de contenu et diffuse le type réel avec une protection contre sa réinterprétation. Ces mesures suivent les principes de la [fiche OWASP sur les imports de fichiers](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html), consultée le 28 décembre 2026.

### 3.3 Seuils proposés par le propriétaire — A03-V

Ces règles sont reprises de P01.1 comme **propositions à vérifier**, sans les présenter comme définitivement validées. Convention documentaire : 1 Mo = 1 000 000 octets ; 1 Ko = 1 000 octets. Elles remplacent les unités binaires de P01.

| Contrôle | Proposition initiale pour A03 |
| --- | --- |
| Nom | De 1 à 100 caractères perçus après normalisation ; plafond en octets à établir avec A02. |
| Formats entrants | PNG, JPEG et WebP statiques ; SVG, GIF animé et formats non retenus refusés. |
| Taille du fichier entrant | Au plus 2 Mo, soit 2 000 000 octets ; plafond de requête incluant l’enveloppe d’envoi. |
| Dimensions décodées | Largeur et hauteur de 4 096 pixels maximum et surface de 8 mégapixels maximum ; appliquer les deux limites. |
| Image publiée | Réduire au plus à 1 024 pixels sur le côté long, sans agrandissement ; viser 300 Ko maximum, soit 300 000 octets, avec refus explicite si la cible ne peut être tenue. |
| Format de sortie | PNG ou WebP statique selon le besoin de transparence et la faisabilité du runtime ; choix final à confirmer. |

**Recommandations de faisabilité :** plafonner le corps multipart complet à 3 Mo, en plus du plafond fichier de 2 Mo, et borner la lecture réelle même sans en-tête de taille. Les limites Vercel sont centralisées en [06, section 5](06-QUALITY-AND-DEPLOYMENT.md#5-compatibilité-et-limites-de-vercel-hobby). Évaluer Sharp en Node.js avec limite de pixels, un seul traitement par requête et un nombre borné de tentatives de compression. Le pic mémoire et le temps CPU restent à mesurer ; les seuils d’entrée ne les garantissent pas. Toute transformation préserve les proportions et une qualité visuelle exploitable.

### 3.4 Liaison entre création et logo

Le serveur ne doit signer que la référence d’un logo validé dans le traitement de création en cours. Une URL ou une clé d’objet arbitraire transmise par le navigateur ne prouve pas qu’un contrôle a eu lieu. Aucun import depuis une adresse distante fournie par l’utilisateur n’est prévu.

Les références reçues à la consultation sont limitées à l’espace d’objets et aux origines contrôlés. Les écritures anonymes directes dans l’espace de diffusion et l’écrasement d’objets sont interdits. Les autorisations techniques d’écriture et de suppression restent exclusivement côté serveur.

## 4. Protection contre les abus : obligations et modalités recommandées

P01.1 confirme la limitation des créations, la validation serveur, la protection des imports, le contrôle de taille, la prévention des répétitions, la suspension globale et le signalement. Leur mise en œuvre doit rester gratuite, sans base de données ni serveur traditionnel.

| Risque | Mesure envisagée | Limite à arbitrer |
| --- | --- | --- |
| Créations automatisées et saturation | Règle WAF Hobby ciblant les soumissions de création, avant les Functions, puis validation serveur. | Seuil recommandé initial : 5 soumissions par minute et par IP, à tester et ajuster en A05-V ; réseaux partagés et attaques distribuées restent des limites. |
| Épuisement des enveloppes gratuites | Surveillance des usages inclus et suspension des créations avant saturation. | Pas de capacité illimitée ni d’alerte personnalisée payante ; le téléchargement direct des logos continue de consommer des quotas. |
| Contenu abusif ou usurpation | Canal de signalement et traitement manuel par le responsable du service. | Pas de vérification d’identité ni de modération automatique promises. |
| Injection de contenu dans la page | Validation et échappement des données, politique de sécurité du contenu adaptée. | Tester aussi le nom inséré dans les métadonnées de partage. |
| Lecture ou écriture non autorisée du stockage | Autorisations minimales, absence de listing public, origine de fichiers maîtrisée. | Les logos publiés restent consultables publiquement. |

Les contrôles d’origine des requêtes de création complètent la limitation de débit. Pendant une soumission, désactiver l’action de génération dans l’interface et conserver un état de traitement ; cette protection ne promet pas une déduplication globale. Aucun CAPTCHA n’est obligatoire par défaut. Une règle de limitation doit retourner un refus explicite, sans imposer de défi CAPTCHA au parcours nominal.

La documentation [WAF Vercel](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) inclut une règle de limitation sur Hobby, dans l’enveloppe de trois règles personnalisées. Les quotas et réserves sont centralisés en 06. Vérifier l’activation réelle avant de promettre ce contrôle. Les compteurs en mémoire ne sont pas globaux entre instances ; aucun service KV, Redis ou base n’est ajouté pour simuler une garantie. Les seuils WAF par source ne constituent ni un quota métier global atomique ni une preuve d’identité.

**Suspension recommandée :** fermer les créations, ou désactiver aussi la consultation et les métadonnées personnalisées en incident. Les deux modes passent par une configuration serveur de campagne et un redéploiement ; traiter aussi les anciens déploiements accessibles. La fermeture d’une page ne bloque pas automatiquement l’URL publique directe de son logo. Le délai, les règles WAF restantes et les caches doivent être inclus dans la procédure.

## 5. Confidentialité, retrait et conservation

**Obligations A08-D :** HTTPS, secrets protégés, aucun suivi publicitaire, aucune collecte de contacts, journaux techniques minimaux et informations de confidentialité. **Recommandations :** masquer jetons complets, noms et fichiers dans les journaux applicatifs ; définir la conservation des adresses réseau et traces d’infrastructure, sans prétendre que le fournisseur ne voit aucune URL. Ne pas transformer les journaux en historique des créations ni ajouter d’analytique non demandée.

Prévoir une politique de référence limitant la propagation du lien vers des tiers et une politique de sécurité du contenu restreignant scripts et images aux origines nécessaires. **Recommandation A08-V :** autoriser l’indexation de la présentation publique, mais appliquer `noindex` aux pages personnalisées, erreurs et pages suspendues, sans les inclure dans un plan de site. Ne pas bloquer par authentification ou interdiction générale les robots devant lire Open Graph. `noindex` ne rend pas une page privée et ne contrôle pas les copies ni les aperçus de messagerie. Les logos publics exigent leur propre vérification d’indexation.

### 5.1 Procédure de signalement et de retrait recommandée

1. Recevoir sur l’adresse de signalement à désigner l’URL concernée et le motif, sans demander de fichier de clientèle ni de coordonnées de destinataires.
2. Examiner manuellement le contenu et la demande ; limiter les échanges et conserver uniquement les traces opérationnelles nécessaires, hors registre applicatif de pages.
3. Si nécessaire, supprimer le logo concerné via l’outil du stockage. Cela ne retire pas le nom signé présent dans le lien.
4. Pour empêcher l’accès à une page ciblée, vérifier la possibilité d’une règle de filtrage d’URL dans les règles WAF restantes. Le nombre de règles est limité ; ce mécanisme ne constitue pas une révocation individuelle native ou généralisable.
5. Si le retrait ciblé est impossible et l’incident l’exige, suspendre globalement la consultation ou invalider la clé concernée, en exposant l’incidence sur les autres liens et les caches.
6. Vérifier l’effet sur le domaine public et les anciens déploiements, puis informer l’auteur du signalement. Ne pas promettre le rappel des copies ou aperçus déjà diffusés.

Aucun portail de suppression, modification, récupération ou modération utilisateur n’est ajouté. L’exigence de retrait opérationnel est validée ; l’étendue effective du retrait ciblé reste A05-V/A08-V.

### 5.2 Conservation et suppression

La campagne est versionnée `2026-2027`. La conservation proposée jusqu’au **28 février 2027** reste A04-V : préciser le fuseau et la borne de fin avant annonce. Pendant la période annoncée, préserver logos, clés de vérification, schémas et modèles nécessaires, sauf retrait exceptionnel ou interruption de l’offre gratuite.

**Politique recommandée :** à l’échéance confirmée, fermer les créations, présenter un état de campagne terminée, puis supprimer manuellement les objets de l’espace de campagne et retirer les clés devenues inutiles après contrôle. Documenter l’opération et ses délais ; aucune suppression planifiée n’est créée dans P01.1. Réduire préalablement les durées de cache à une valeur cohérente avec ce calendrier ; la suppression du stockage n’efface pas les copies externes. Le déroulement opérationnel est repris en 06.

Sans registre, un logo apparemment inutilisé ne peut être reconnu comme orphelin avec certitude. Ne pas supprimer sélectivement des fichiers sur cette hypothèse pendant la conservation. Un échec après stockage peut laisser un objet sans lien remis ; prévoir ce coût dans la marge des quotas.

Le responsable du service et l’adresse de signalement restent à désigner en A08-V. Les informations de confidentialité doivent couvrir les données publiées dans le lien, les logos, les traces techniques, la conservation et les demandes relatives aux contenus. L’absence de collecte de contacts clients ne signifie pas absence de traitement de données techniques ou de messages de signalement. Cette documentation ne prétend pas résoudre les obligations applicables à un pays non précisé, ni établir une autorisation commerciale sur Hobby.
