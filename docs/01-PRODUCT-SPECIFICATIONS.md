# 01 — Spécifications produit

**Référence :** P01.1 · **Date :** 28 décembre 2026  
**Statut :** parcours et décisions du propriétaire intégrés ; modalités non imposées signalées comme recommandations. Voir le [registre des décisions](00-PROJECT-OVERVIEW.md#6-registre-des-décisions).

## 1. Acteurs

Le **professionnel créateur** produit les vœux de son établissement sans compte. Le **destinataire** ouvre le lien public sans inscription. Une même personne peut tenir les deux rôles ; aucun rôle utilisateur n’est enregistré.

## 2. Parcours nominal

| Étape | Action ou résultat attendu |
| --- | --- |
| 1. Découverte | Une présentation expose la finalité relationnelle, la gratuité et l’absence d’inscription. |
| 2. Entrée | Le professionnel active « Créer mes vœux ». |
| 3. Nom | Il renseigne le nom de son établissement, seul champ obligatoire. |
| 4. Identité facultative | Il peut préciser le nom du responsable et sa fonction (A09-D), puis importer un logo, ou poursuivre sans ces informations. |
| 5. Génération | Après validation, la plateforme applique automatiquement l’identité à Midnight Celebration et génère le message à partir du contenu éditorial préparé. |
| 6. Remise du lien | Le professionnel reçoit un lien unique et est invité à le conserver : aucun service de récupération n’est prévu. |
| 7. Partage | Il partage lui-même le lien sur WhatsApp ou un autre canal. |
| 8. Consultation | Les destinataires découvrent les vœux personnalisés directement, sans authentification. |

Ce parcours n’impose pas huit écrans : le nombre d’écrans et leur regroupement relèvent de la conception de l’interface (A06).

## 3. Interactions et contenus

### 3.1 Découverte et saisie

Le formulaire expose clairement le caractère facultatif du logo et les contraintes d’import une fois A03 validé. Il ne demande ni adresse électronique, ni téléphone, ni informations sur les clients. Aucun choix de thème ou champ d’édition du texte n’est prévu.

**Extension A09-D validée après P03.4 :** « Nom du responsable » est facultatif (100 graphèmes maximum) ; « Fonction » est un texte libre facultatif (60 graphèmes maximum), par exemple promoteur, chef d’atelier ou directrice. La fonction complète un nom ; si elle est renseignée seule, inviter à compléter le nom ou vider les deux champs. Les limites chiffrées sont des modalités d’implémentation. Ces informations sont publiques dans la page et le lien signé ; la saisie les annonce comme telles. Sans responsable, seule l’identité de l’établissement signe les vœux.

**Modalité proposée :** un formulaire unique et une action de génération. Avant soumission, le fichier peut être retiré ou remplacé. Cela ne constitue pas une modification de page déjà créée.

### 3.2 Génération et résultat

Le nom, la signature éventuelle du responsable et le logo éventuel sont validés côté serveur. La réussite signifie qu’un lien signé a été émis et, si un logo est présent, que son stockage persistant est confirmé. Sans logo, l’identité typographique est déduite du nom sans IA obligatoire.

**Modalités réalisées en P03.5 :** le résultat de création présente un message court au nom de l’établissement, une action WhatsApp, la copie du lien et le partage natif si le navigateur le permet. Le lien complet est accessible dans un volet dépliable. Un refus ou une absence de presse-papiers ouvre ce volet et sélectionne le texte ; les actions de consultation et de partage demeurent disponibles. Annuler le partage natif n’est pas une erreur de création. La plateforme n’envoie aucun message à la place du professionnel et n’accède à aucun contact. L’envoi reste à confirmer dans l’application choisie ; aucun état ne prétend certifier la remise au destinataire.

Le message WhatsApp contient l’URL signée exacte ; aucun lien court ni registre n’est ajouté. Le message préparé dans le formulaire ne promet pas l’apparence de la carte WhatsApp. Un lien HTTP local est signalé comme inaccessible aux destinataires : sa copie et son ouverture restent possibles, son partage externe est désactivé. Les vœux à diffuser doivent être créés sur le site public.

La remise du lien précise que la page est publique, qu’elle ne peut pas être modifiée après création et que le lien doit être conservé. La campagne est `2026-2027` ; l’échéance confirmée en P03.3 est le **28 février 2027 à 23:59:59 inclus, Africa/Porto-Novo (UTC+01:00)**, soit `2027-02-28T22:59:59Z`. Les liens sont refusés dès que l’horloge serveur est strictement postérieure à cet instant. Aucune disponibilité perpétuelle ou indépendante des quotas gratuits n’est promise.

### 3.3 Page de vœux publique

La page met en valeur l’établissement, le message préparé et le chiffre 2027 dans l’expérience Midnight Celebration : noir profond, or champagne, particules, feux d’artifice et reflets. Le logo est intégré sans déformation ; en son absence, le nom bénéficie d’un traitement typographique élégant. Le texte final reste à approuver en A06-V, sans rendre le choix artistique à nouveau ouvert.

La consultation n’expose aucun outil de gestion, formulaire commercial, publicité ou obligation de s’inscrire. Aucun son, compte à rebours, catalogue de modèles ou autre fonctionnalité supplémentaire n’est demandé dans P01.

### 3.4 Partage, information et exploitation

Les métadonnées Open Graph sont requises par P01.1. **Recommandation :** titre et description personnalisés après vérification du lien, image de partage commune à la campagne et adresses HTTPS absolues. Le lien complet doit être accessible au serveur, sans dépendre d’un fragment d’URL ni de JavaScript exécuté dans le navigateur. L’aperçu WhatsApp est à tester ; son affichage dépend aussi de l’application et des réglages de l’expéditeur.

Prévoir des informations de confidentialité et un moyen de signaler une page ou un logo. **Recommandation :** une adresse de signalement exploitée manuellement, sans compte, tableau de bord ni formulaire de contacts clients. L’adresse et le responsable restent à renseigner en A08-V.

La suspension globale de la campagne est une capacité requise. **Recommandation :** distinguer la fermeture des nouvelles créations, notamment avant épuisement des quotas, d’une suspension complète de la consultation pour incident. Ce contrôle appartient à l’exploitant via la configuration d’hébergement ; il ne crée aucun écran d’administration professionnel.

## 4. États et cas d’erreur

Les comportements suivants sont des **propositions de traitement**, à reprendre lors de la conception détaillée.

| Situation | Comportement attendu |
| --- | --- |
| Nom vide ou constitué uniquement d’espaces | Refus de génération, erreur près du champ et conservation des autres saisies dans le formulaire courant. |
| Nom ou fichier hors limites A03 | Erreur explicite et correction possible avant génération. |
| Logo refusé | Aucune publication du fichier ; possibilité de choisir un autre fichier ou de continuer volontairement sans logo. |
| Import ou stockage indisponible | Ne pas annoncer de réussite avec logo ; permettre une nouvelle tentative ou le retrait volontaire du fichier. |
| Traitement en cours | État de progression compréhensible et prévention des doubles clics dans l’interface. |
| Échec de génération | Retour exploitable sans détail interne ; possibilité de réessayer. |
| Copie ou application de partage indisponible | Présentation du lien sous forme de texte sélectionnable. |
| Lien incomplet, falsifié ou non pris en charge | État d’indisponibilité explicite ; ne pas afficher les données non vérifiées. |
| Lien expiré, si une expiration est retenue | Message d’expiration ; aucune récupération ni réactivation automatique. |
| Logo devenu indisponible sur un lien valide | Repli proposé sur l’identité typographique, sans masquer le message. |
| Animations réduites ou appareil limité | Présentation sobre et lisible du même contenu. |
| Création limitée ou campagne fermée aux nouvelles créations | Message explicite et aucun traitement coûteux ; les liens existants restent consultables si la consultation est active et les ressources disponibles. |
| Campagne totalement suspendue | Message commun d’indisponibilité, sans personnalisation ni aperçu personnalisé nouvellement émis. |
| Aperçu WhatsApp absent | Le lien demeure utilisable ; ne pas annoncer le partage comme échoué pour ce seul motif. |

La prévention du double clic ne promet pas une unicité globale des soumissions. Une nouvelle tentative peut produire un autre lien ; aucune déduplication persistante n’est prévue.

## 5. Limites explicites

Le nom et le logo sont déclaratifs : la plateforme ne vérifie pas l’identité du professionnel ni ses droits sur une marque. Un lien signé atteste l’intégrité des données émises par le service, sans certifier l’établissement représenté.

La possession du lien permet uniquement sa consultation et son partage. Il n’existe ni lien d’administration, ni modification après création, ni recherche par nom pour retrouver une page. Créer à nouveau des vœux ne remplace pas les liens déjà diffusés.

Les critères d’acceptation vérifiables sont centralisés dans [02 — Exigences fonctionnelles](02-FUNCTIONAL-REQUIREMENTS.md) ; les traitements techniques sont décrits dans [04 — Architecture](04-TECHNICAL-ARCHITECTURE.md).
