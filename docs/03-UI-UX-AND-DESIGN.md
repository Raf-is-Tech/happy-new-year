# 03 — Interface, expérience utilisateur et direction artistique

**Référence :** P01.1 · **Date :** 28 décembre 2026  
**Statut :** direction Midnight Celebration validée par le propriétaire ; composition, valeurs de couleurs, polices et modalités détaillées à préciser en A06-V.

## 1. Intention artistique

La direction retenue est **Midnight Celebration** : noir profond, or champagne, particules lumineuses, feux d’artifice, reflets et transitions, typographie élégante et mise en valeur de **2027**. L’expérience doit être festive, immersive et visuellement spectaculaire, tout en restant fluide sur smartphone modeste. Le choix de cette direction est définitif ; l’intensité et la réalisation des effets restent à concevoir.

La page doit dépasser l’apparence d’une carte de vœux ordinaire grâce à sa composition, sa profondeur et ses transitions. Le nom et le message restent immédiatement lisibles. Le soin graphique ne doit pas transformer la page en vitrine commerciale.

## 2. Composition commune proposée

Une composition possible articule un fond lumineux, une zone d’identité de l’établissement, une mise en scène de 2027 et le message de vœux. Cette organisation est une piste de conception, pas une maquette approuvée.

- **Identité :** logo dans une zone aux dimensions réservées, proportions conservées ; identité typographique de remplacement lorsque le logo est absent.
- **Année :** présence forte de 2027 sans reléguer l’établissement ni le texte.
- **Message :** hiérarchie courte, largeur de lecture maîtrisée et ton chaleureux.
- **Effets :** décor distinct du contenu, sans gêner l’interaction ni la lecture.

Une seule composition est déclinée automatiquement. Les noms courts, longs, accentués ou composés et les logos aux proportions variées doivent être pris en compte sans demander de réglage au professionnel.

La palette repose sur le noir profond et l’or champagne validés. Leurs valeurs exactes, les familles typographiques, la densité des effets et les contrastes restent à préciser en A06-V, sans changer cette direction. Aucune police ni bibliothèque d’animation n’est imposée. Les ressources doivent disposer de droits adaptés et être utilisables sans coût obligatoire ; leurs licences seront vérifiées avant intégration.

## 3. Ton éditorial

Le texte préparé doit remercier les clients et partenaires, exprimer des vœux pour 2027 et conserver une tonalité professionnelle de proximité. Il doit convenir aux métiers ciblés et à leurs différents destinataires, sans offre commerciale ni promesse de prestation.

Le nom saisi peut identifier l’émetteur dans le texte ou sa signature selon le choix éditorial final. Le texte définitif et les éventuelles règles d’insertion du nom restent à approuver en A06 ; aucun texte d’exemple n’est considéré comme validé.

## 4. Ergonomie de création proposée

Le nom d’établissement reste le seul champ obligatoire ; le logo reste facultatif. L’extension A09-D ajoute un groupe « Signature du responsable » facultatif : nom puis fonction libre, avec explication de leur publication et de la dépendance de la fonction au nom. Les libellés sont directs, les contraintes sont présentées avant l’import, et chaque erreur apparaît au plus près du champ concerné. Les saisies restent disponibles dans le formulaire courant après un échec, sans créer de mécanisme de récupération ultérieure.

Dans le message final, le bloc existant « Représenté par » affiche le nom puis la fonction éventuelle. Il reste dans la signature, au même moment de révélation que celle-ci ; ni l’introduction ni la chronologie ne sont reconstruites. Sans responsable, aucun bloc vide n’est ajouté. Les noms et fonctions longs se replient sans troncature, y compris à 200 %.

L’état de traitement doit être perceptible et éviter les soumissions répétées involontaires. Le résultat met le lien en évidence, explique sa conservation et indique les limites de modification et de disponibilité. Les solutions de partage et leurs replis suivent le [document 01](01-PRODUCT-SPECIFICATIONS.md).

**P03.5 :** le résultat confirmé reçoit le focus et s’intitule « Vos vœux sont prêts à partager ». Un encart présente le texte du message ; WhatsApp est l’action principale, suivi de la copie, des autres applications compatibles et de l’ouverture des vœux. Les actions sont empilées sur mobile et réparties sur deux colonnes à partir de 640 px. L’URL autonome très longue est rangée dans le volet natif « Afficher le lien complet », toujours accessible. Le repli de copie l’ouvre et sélectionne le lien. Un statut poli séparé annonce copie, annulation ou indisponibilité sans relire tout le résultat. Modifier la saisie retire le résultat précédent. La direction Midnight Celebration et la consultation ne changent pas.

## 5. Mobile et adaptation responsive

Les contraintes validées imposent une conception mobile prioritaire, entièrement responsive et adaptée aux smartphones modestes.

**Modalités proposées, à vérifier avec A07 :**

- Concevoir d’abord sur une largeur de 320 pixels CSS, puis étendre au mobile large, à la tablette et au bureau.
- Éviter le défilement horizontal, les hauteurs fixes qui coupent le texte et les actions essentielles sous un clavier masquant.
- Conserver la lisibilité lors du zoom et du changement d’orientation ; ne pas tronquer le nom sans solution de lecture complète.
- Prévoir des zones tactiles confortables et des espacements suffisants ; viser 44 × 44 pixels CSS pour les principales actions.
- Réserver l’espace du logo et des polices pour limiter les déplacements pendant le chargement.
- Tester dans les navigateurs mobiles et les vues intégrées aux applications de messagerie.

Les couleurs et effets doivent être évalués avec des logos clairs, sombres, transparents, très larges et très hauts. Aucun outil de retouche ou de recadrage utilisateur n’est ajouté au périmètre.

## 6. Mouvement, lisibilité et accessibilité

Les animations fluides et les transitions maîtrisées sont validées. Leur mise en œuvre proposée privilégie les effets légers, une densité limitée et l’arrêt des animations inutiles hors écran ou en arrière-plan. Le contenu essentiel apparaît sans attendre une séquence décorative.

Respecter la préférence de réduction des mouvements ; prévoir une présentation statique équivalente. Éviter les flashs rapides, les mouvements agressifs et les effets empêchant de lire. Si des animations prolongées le nécessitent, prévoir un moyen accessible de les arrêter. Aucun démarrage sonore n’est prévu.

**Ajustement validé après la signature du responsable :** le toucher ou clic sur les rideaux doit les ouvrir immédiatement avant la fin des trois secondes ; la même action est disponible sur un bouton natif au clavier. Sans action, le compte à rebours commence dès l’hydratation et ouvre après trois secondes, sans attente initiale additionnelle ni dépendance aux polices. Le message commence sa révélation à six secondes de temps actif, les feux continuant en arrière-plan ; le passage reste immédiat et la pause disponible dès le début. Les contrôles collants se replient sur plusieurs lignes si nécessaire et restent à l’intérieur de la scène, sans masquer le crédit.

Les effets enrichis utilisent le même moteur : seize départs de feux avec plusieurs formes, rubans, orbites et pluie dorée. La palette Midnight Celebration et les budgets de particules sont conservés ; le Canvas est limité à la hauteur du premier écran. Les nouveaux décors respectent pause, suspension et réduction des mouvements. Le mode statique ne charge pas le moteur ; une panne de ce module ou de Canvas conserve un contenu lisible.

Prévoir une structure sémantique, des libellés de formulaire, une navigation au clavier, un focus visible et des messages d’erreur perceptibles par les technologies d’assistance. Les éléments décoratifs sont ignorés par ces technologies. Un logo informatif reçoit une alternative appropriée, sans répéter inutilement le nom voisin.

La cible **WCAG 2.2 niveau AA est validée** par le propriétaire en A07-D ; sa conformité sera vérifiée à la recette. Le [W3C présente ce référentiel d’accessibilité](https://www.w3.org/WAI/standards-guidelines/wcag/) (source consultée le 28 décembre 2026). Les objectifs de performance également validés et leurs mesures figurent dans [06 — Qualité et déploiement](06-QUALITY-AND-DEPLOYMENT.md).

## 7. Livrables de conception à valider ultérieurement

La direction Midnight Celebration est acquise. La conception A06-V portera sur la composition commune, le message final, les polices et valeurs de couleurs, le traitement sans logo et les états mobiles, réduits, en erreur et suspendus. **Recommandation :** préparer ultérieurement une image Open Graph commune cohérente avec cette direction, sans générateur d’images par établissement. P01.1 décrit ces attendus sans produire de maquette, d’asset graphique ni de composant.
