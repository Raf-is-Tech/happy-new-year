# 02 — Exigences fonctionnelles et règles métier

**Référence :** P01.1 · **Date :** 28 décembre 2026  
**Statut :** exigences consolidées ; décisions et vérifications distinctes dans le [document 00](00-PROJECT-OVERVIEW.md#6-registre-des-décisions).

## 1. Convention de lecture

Les exigences **EF** et règles **RM** traduisent les décisions du propriétaire. Les critères expliquent leur vérification ; l’environnement imposé est Vercel Hobby, Next.js et TypeScript, à 0 FCFA. Les exigences **EP** précisent la fiabilité du parcours : les obligations confirmées par P01.1 sont signalées, tandis que leurs modalités techniques restent des recommandations.

## 2. Exigences fonctionnelles validées

| ID | Exigence | Critère d’acceptation |
| --- | --- | --- |
| EF01 | Permettre la découverte et l’entrée par « Créer mes vœux ». | La finalité relationnelle est compréhensible et l’action conduit à la saisie. |
| EF02 | Exiger le nom de l’établissement. | Un nom vide ou blanc ne produit aucun lien ; un nom conforme est utilisé sur la page. |
| EF03 | Accepter un logo facultatif avec validation stricte. | Sans fichier, la création réussit ; un fichier conforme peut être intégré ; un fichier refusé n’est pas publié. |
| EF04 | Produire une identité typographique en l’absence de logo. | Le nom reste mis en valeur sans image fournie et sans recours obligatoire à une IA. |
| EF05 | Personnaliser automatiquement une expérience graphique commune. | Deux établissements ont la même composition et les mêmes effets, adaptés à leur nom et logo éventuel. |
| EF06 | Générer automatiquement le message de vœux à partir d’un contenu éditorial préparé. | Aucun champ de rédaction libre n’est demandé ; le contenu approuvé est utilisé, sans IA générative obligatoire. |
| EF07 | Remettre un lien unique vers les vœux créés. | Le lien conserve la personnalisation lors d’une ouverture depuis un autre appareil et après redémarrage de l’environnement applicatif, pendant la durée de service retenue. |
| EF08 | Permettre au professionnel de partager le lien. | Après confirmation serveur, copie de l’URL exacte, action WhatsApp préremplie et partage natif compatible ; sélection manuelle si le presse-papiers manque ou refuse. Annulation et erreur de partage conservent le lien, aucune confirmation d’envoi fictive. Aucune transmission de contacts au service. |
| EF09 | Permettre une consultation publique. | Le destinataire ouvre les vœux sans session, compte, inscription ou authentification. |
| EF10 | Vérifier l’intégrité des données transportées par le lien. | Des données modifiées ou une signature invalide sont refusées avant affichage personnalisé. |
| EF11 | Garantir un stockage externe persistant des logos acceptés. | Une image reste accessible indépendamment du stockage temporaire d’une instance applicative. |
| EF12 | Fournir des métadonnées Open Graph. | Le serveur n’émet des métadonnées personnalisées qu’après vérification du lien ; les balises et l’image HTTPS sont accessibles sans session. |
| EF13 | Permettre la suspension globale de la campagne par l’exploitant. | Après activation et propagation de la configuration, les nouvelles créations ou toute la consultation sont bloquées selon le mode choisi ; aucun tableau de bord utilisateur. |
| EF14 | Prévoir signalement, traitement et retrait des contenus. | Un canal opérationnel et une procédure documentée existent ; les limites du retrait individuel sans registre sont explicites. |
| EF15 | Informer sur la confidentialité et maîtriser l’indexation. | Informations accessibles, absence de suivi publicitaire et de collecte de contacts ; politique appliquée aux pages publiques et erreurs. |
| EF16 | Ajouter une signature publique facultative du responsable (A09-D). | Nom et fonction sont validés puis signés ; ils apparaissent dans la signature finale. Un nom sans fonction est accepté, une fonction seule demande un nom. Les liens antérieurs restent consultables sans ce bloc. |

L’unicité de EF07 distingue les créations ; elle ne garantit pas un nom d’établissement exclusif ni un lien court. La méthode de génération est proposée dans le document 04 et reste soumise à A02.

## 3. Règles métier validées

| ID | Règle | Conséquence |
| --- | --- | --- |
| RM01 | Gratuité d’accès. | Aucun paiement ni abonnement n’intervient dans le parcours. |
| RM02 | Absence d’identité utilisateur gérée. | Aucun compte, mot de passe, adresse de récupération ou contrôle d’accès utilisateur. |
| RM03 | Saisie minimale. | Le nom d’établissement reste le seul champ obligatoire. Le logo, le nom du responsable et sa fonction sont facultatifs ; la fonction complète un nom. Extension A09-D après P03.4. |
| RM04 | Une seule expérience graphique. | Aucun catalogue, choix de thème ou outil de composition. |
| RM05 | Aucune base de données en V1. | Aucun enregistrement de pages, profils, contacts ou correspondances de liens courts. |
| RM06 | Aucune gestion de clientèle. | Aucun CRM, tableau de bord ou import de destinataires. |
| RM07 | Aucune récupération ni modification après création. | Aucun accès d’édition ou recherche de lien perdu ; les liens conservés restent consultables. |
| RM08 | Aucune IA générative obligatoire. | Le message et le traitement typographique peuvent être déterministes. |
| RM09 | Finalité relationnelle. | Aucun démarchage, argumentaire commercial ou appel à l’achat dans les vœux. |
| RM10 | Consultation ouverte sans authentification. | Le lien peut être transféré à des tiers ; il ne constitue pas une page privée. |
| RM11 | Budget et déploiement définitivement fixés. | Vercel Hobby, Next.js, TypeScript, 0 FCFA ; aucune prestation payante ni migration proposée. L’admissibilité contractuelle reste distincte de ce choix. |
| RM12 | Campagne versionnée `2026-2027`. | Les liens déjà émis restent interprétables pendant la conservation annoncée, dans les limites de disponibilité de l’offre gratuite. |
| RM13 | Direction Midnight Celebration. | Une expérience commune noir profond/or champagne met en scène 2027 avec les effets retenus, adaptée aux mobiles modestes. |

## 4. Exigences de fiabilité et modalités recommandées

| ID | Proposition | Vérification et arbitrage |
| --- | --- | --- |
| EP01 | Validation serveur confirmée par P01.1, cohérente avec l’interface. | Une requête hors interface ne contourne pas les limites ; seuils proposés A03-V. |
| EP02 | Annoncer la réussite seulement après stockage du logo éventuel et signature du lien. | Une panne de stockage ne produit pas de réussite trompeuse ; A01/A02. |
| EP03 | Offrir une issue claire aux échecs d’import et de partage. | Réessai, retrait volontaire du fichier et sélection manuelle du lien ; A06. |
| EP04 | Maintenir le message quand un logo valide à l’origine n’est plus disponible. | Repli typographique sans ressource cassée bloquante ; A06. |
| EP05 | Limitation et protection contre les répétitions confirmées par P01.1. | Limites appliquées avant traitement coûteux, sans base ajoutée ; mécanisme et seuils A05-V, aucune promesse de compteur global atomique. |
| EP06 | Compatibilité des anciens liens confirmée par P01.1. | Versions, clés, domaine et logos préservés pendant la conservation ; quota épuisé ou retrait exceptionnel peuvent empêcher la disponibilité. |

Les objectifs d’accessibilité et de performance sont **validés** par P01.1 et centralisés dans [06 — Qualité et déploiement](06-QUALITY-AND-DEPLOYMENT.md). Leur atteinte reste à mesurer. L’échéance A04-E est confirmée en P03.3 : **28 février 2027 à 23:59:59 inclus, Africa/Porto-Novo**, soit `2027-02-28T22:59:59Z`, refus à tout instant strictement postérieur. Les vérifications d’exploitation et de suppression A04-V restent distinctes.

## 5. Scénarios de recette essentiels

1. **Nom seul :** saisir un nom conforme, générer, conserver le lien et l’ouvrir depuis un autre navigateur ; retrouver le nom, l’identité typographique et le message de vœux.
2. **Nom et logo :** importer une image conforme ; vérifier son stockage externe et son rendu public après un redéploiement.
3. **Validation :** soumettre un nom vide et un fichier refusé ; obtenir des erreurs compréhensibles sans publication invalide.
4. **Partage :** transmettre le lien par WhatsApp puis par un autre canal ; retrouver la même personnalisation sans connexion.
5. **Intégrité :** vérifier qu’un lien modifié est refusé et qu’aucune personnalisation non vérifiée n’est rendue.
6. **Périmètre :** confirmer l’absence de compte, paiement, tableau de bord, modification et récupération de lien.
7. **Persistance :** confirmer l’absence de base de données et de registre métier, y compris dans le stockage objet.
8. **Exploitation :** contrôler la règle de limitation, les deux modes de suspension, l’information de confidentialité et la procédure de signalement/retrait.
9. **Aperçu :** inspecter Open Graph dans le HTML et tester WhatsApp sur mobile avec un lien valide, invalide et une campagne suspendue.

Ces scénarios constituent un plan de recette future ; aucun test applicatif n’a été exécuté dans P01 ou P01.1.
