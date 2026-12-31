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

La campagne est versionnée `2026-2027`. La borne A04-E est confirmée en P03.3 : **28 février 2027 à 23:59:59 inclus, Africa/Porto-Novo (UTC+01:00)**, soit `2027-02-28T22:59:59Z`. `features/greetings/campaign.ts` centralise cet instant. La validation serveur compare l’heure UTC en millisecondes et refuse uniquement lorsque `now > deadline` : l’instant exact est accepté, la milliseconde suivante refusée. Pendant la période annoncée, préserver logos, clés de vérification, schémas et modèles nécessaires, sauf retrait exceptionnel ou interruption de l’offre gratuite.

**Politique recommandée :** à l’échéance confirmée, fermer les créations, présenter un état de campagne terminée, puis supprimer manuellement les objets de l’espace de campagne et retirer les clés devenues inutiles après contrôle. Documenter l’opération et ses délais ; aucune suppression planifiée n’est créée dans P01.1. Réduire préalablement les durées de cache à une valeur cohérente avec ce calendrier ; la suppression du stockage n’efface pas les copies externes. Le déroulement opérationnel est repris en 06.

Sans registre, un logo apparemment inutilisé ne peut être reconnu comme orphelin avec certitude. Ne pas supprimer sélectivement des fichiers sur cette hypothèse pendant la conservation. Un échec après stockage peut laisser un objet sans lien remis ; prévoir ce coût dans la marge des quotas.

Le responsable du service et l’adresse de signalement restent à désigner en A08-V. Les informations de confidentialité doivent couvrir les données publiées dans le lien, les logos, les traces techniques, la conservation et les demandes relatives aux contenus. L’absence de collecte de contacts clients ne signifie pas absence de traitement de données techniques ou de messages de signalement. Cette documentation ne prétend pas résoudre les obligations applicables à un pays non précisé, ni établir une autorisation commerciale sur Hobby.

## 6. Profil JWS effectivement implémenté en P03.3

Les API cryptographiques natives Node.js assurent HMAC-SHA-256 et la comparaison à temps constant de MAC de 32 octets ; aucun algorithme HMAC n’est réimplémenté. Le vérificateur impose HS256, le type `hny+jws`, un `kid` connu et un schéma exact. Les trois segments Base64URL doivent être canoniques, sans padding ; le profil n’accepte que des objets JSON compacts, sans champs inattendus ni clés dupliquées. La taille totale est bornée avant décodage et le payload est interprété après authentification. Les noms sont revalidés et doivent déjà être normalisés ; les logos sont limités au WebP UUID de campagne du seul store configuré. Aucun import de logo distant n’est effectué.

`iat` et `exp` sont des secondes UTC entières ; `exp` vaut exactement la borne centrale de campagne. `iat` futur, version/campagne inconnue et expiration différente sont refusés. **Il s’agit d’un profil JWS applicatif, pas d’un JWT générique** : `exp` est inclusif selon la décision du propriétaire, à la différence de la convention d’expiration exclusive des JWT. La comparaison porte sur `now` en millisecondes contre `exp * 1000`, sans arrondi ni tolérance qui prolongerait la campagne.

`GREETING_SIGNING_SECRET` doit encoder en Base64URL sans padding **32 à 128 octets aléatoires**. Absence, encodage incorrect et motifs manifestement faibles sont refusés ; ce contrôle ne prouve pas l’entropie. Produire la valeur avec un générateur cryptographique, jamais à partir d’un mot de passe. Aucun secret n’est généré ou ajouté aux fichiers locaux par l’implémentation. Les tests utilisent uniquement des clés synthétiques aléatoires en mémoire.

`GREETING_SIGNING_KEY_ID` désigne la clé courante. Pour une rotation, configurer une nouvelle clé et un nouvel identifiant, et conserver les anciennes dans la variable secrète serveur `GREETING_VERIFICATION_KEYS` (objet JSON identifiant → secret Base64URL, huit anciennes clés au maximum). Les identifiants ne peuvent sélectionner qu’une entrée de cette configuration locale ; aucune URL ou lecture de fichier n’est autorisée par `kid`. Retirer une ancienne clé invalide les liens correspondants. Préserver les anciennes clés jusqu’à l’échéance, hors incident exceptionnel, et traiter aussi les anciens déploiements.

Aucun secret, JWS complet ou URL de vœux n’est écrit par les journaux applicatifs. P03.3 remet l’URL dans la réponse de succès et l’état local du formulaire, sans Web Storage. P03.4 ajoute sa consultation et ses métadonnées selon les règles ci-dessous. L’infrastructure et les messageries peuvent conserver les URL indépendamment de l’application.

## 7. Consultation publique P03.4

La vérification reste dans des modules `server-only`. La page transmet seulement le nom validé, l’URL publique du logo et, après A09-D, le nom et la fonction validés du responsable au Grand Reveal ; aucune clé, jeton OIDC, date, identifiant interne, payload complet ou erreur technique ne devient une propriété de ce composant. Une campagne/version incompatible n’est distinguée qu’après validation de la signature. Un contenu rejeté ne personnalise ni HTML visible ni métadonnées.

La route utilise `Cache-Control: private, no-store, max-age=0` (Next.js peut renforcer cette valeur), `X-Robots-Tag: noindex, nofollow`, `X-Content-Type-Options: nosniff` et `Referrer-Policy: no-referrer`, également déclarée en métadonnées. Les images ont explicitement `referrerPolicy="no-referrer"`. Les journaux de requêtes Next.js ignorent `/voeux` ; le transfert des messages navigateur vers le terminal est désactivé. Aucun logger, script tiers ou analytique n’est ajouté.

**Limite constatée :** le filtre de journalisation concerne le terminal de développement, pas le diagnostic interne `.next/dev/trace`. La recette réelle a trouvé des URL JWS dans ce fichier, sans valeur de clé ni identifiant OIDC ; les URL de test ont été expurgées. Le fichier et tout `.next/` sont ignorés par Git. Une nouvelle navigation en développement peut recréer ces traces : ne pas partager de diagnostic brut, contrôler les traces avant export et traiter séparément les journaux d’hébergement. Aucun mécanisme interne de Next.js n’est détourné pour promettre une absence universelle de traces.

Le token reste dans l’adresse nécessaire à la consultation, `og:url` et les données internes de routage Next.js. Il n’est jamais affiché dans le message ou les écrans d’erreur. Le visuel Open Graph commun ne contient aucune donnée personnalisée et son adresse ne comporte aucun token. Les historiques navigateur, journaux d’hébergement/proxy et caches de messagerie sont hors contrôle de ces en-têtes : vérifier leur politique avant diffusion, sans prétendre supprimer les copies existantes. Le logo public peut demeurer dans un cache CDN après suppression.

Sans JavaScript, le contenu serveur validé reste consultable grâce au repli existant du Grand Reveal ; avec réduction des mouvements, le rendu est statique. La disparition d’un logo inaccessible conserve l’identité textuelle. Aucun import externe arbitraire ni nouvelle méthode de signature n’est ajouté.

## 8. Signature publique du responsable, extension A09-D

Le nom du responsable est facultatif, limité à 100 graphèmes ; sa fonction libre est facultative, limitée à 60 graphèmes et nécessite un nom. Les deux champs réutilisent les contrôles Unicode et de texte visible du nom d’établissement : borne de traitement de 16 384 octets, refus du texte mal encodé, des balises HTML et contrôles incompatibles, normalisation NFC. Les fichiers dans ces champs et les doublons multipart sont refusés. La validation serveur précède l’upload. Le client explique que ces données sont publiques et lisibles dans le lien ; elles ne constituent ni un compte ni une identité vérifiée.

Les anciens liens v1 restent acceptés avec leur schéma exact. Les liens avec responsable utilisent v2 et un objet exact `{ name, role }` avec fonction `null` si absente. Tout ajout, retrait ou changement du nom ou de la fonction invalide la signature existante ; le serveur vérifie toujours la MAC avant d’interpréter le payload. Les champs signés doivent être déjà normalisés ; aucun nettoyage de secours ne rend acceptable un payload altéré. L’algorithme, les clés, la règle d’expiration et les limites du JWS restent inchangés. La nouvelle information n’est pas ajoutée à Open Graph.

## 12. P03.5 — Partage à l’initiative du professionnel

Les actions utilisent uniquement le nom et l’URL déjà confirmés. Le message entier est encodé dans un seul paramètre `text` sur l’origine fixe `https://wa.me/`, sans numéro imposé, collecte de contacts, raccourcisseur ni script tiers. Aucun envoi, accès au presse-papiers ou appel au partage natif n’est déclenché au chargement. Le clic WhatsApp transmet nécessairement ce lien public à WhatsApp ; le navigateur partage les données avec l’application explicitement choisie. Les liens externes n’envoient pas de référent. Aucun secret ou identifiant OIDC n’est utilisé dans cette préparation.

Les erreurs navigateur ne sont ni journalisées ni montrées brutes. La copie n’est annoncée réussie qu’après résolution de l’API ; la remise au système de partage n’atteste pas la réception par les contacts. Le lien est toujours récupérable manuellement dans le résultat courant. Aucune persistance dans `localStorage`, aucun suivi d’ouverture, compte ou stockage métier supplémentaire n’est introduit. Les limites de traces Next.js et de caches tiers documentées plus haut restent applicables.
