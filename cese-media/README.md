# CESE Média Studio — V1.0.0 locale
**CENTRE ÉVANGÉLIQUE SAINTETÉ À L’ÉTERNEL KINSHASA (CESE)**
**PRÉPARER L’ÉPOUSE À LA RENCONTRE DE L’ÉPOUX.**

Première version fonctionnelle locale indépendante du site public. Elle reprend la maquette V25 (bleu nuit, or, blanc, photographie, logo, icônes Lucide, navigation mobile). Aucun compte ou réseau extérieur n’est appelé lors de la préparation d'un dossier.

## Utilisation
1. Décompresser le ZIP en conservant les fichiers ensemble.
2. Depuis le répertoire, lancer un serveur HTTP local : `python -m http.server 8080 --bind 127.0.0.1`. Python 3 requis ; ouvrir **http://127.0.0.1:8080/**. Ne pas exposer ce serveur sur le réseau.
3. Créer un contenu : culte vidéo, prédication écrite, témoignage, PDF, livre/dossier, verset ou album. Ajouter un titre, un message, les originaux, une miniature si nécessaire, puis vérifier le rendu.
4. Sauvegarder le brouillon même incomplet ou préparer le dossier après validation. La date saisie est une intention de planning, pas une programmation automatique. La prochaine diffusion est préparée, pas envoyée.
5. Dans Contenus, modifier, rechercher, retirer ou exporter en ZIP. Le ZIP contient publication.json, les fichiers originaux exacts, la miniature éventuelle et un rappel d'usage. Dans l'historique, un lien saisi manuellement reste non vérifié. Le studio ne prétend jamais avoir publié.
6. Sur un hébergement HTTPS autorisé ou en localhost, la PWA peut mettre en cache son interface et être installable lorsque le navigateur le permet. Les médias restent dans IndexedDB sur l'appareil. Un autre appareil n'y a pas accès. Les autorisations de stockage persistant sont facultatives ; une suppression des données navigateur peut effacer les brouillons.

## Formats et protections
- PDF ≤32 Mo ; JPEG/PNG/WebP ≤12 Mo par image ; MP4/MOV/WebM ≤180 Mo par vidéo.
- Jusqu'à 20 photos par album ; 200 Mo par dossier au total. Validation extension, type et signature de début de fichier (pas un antivirus ni une inspection intégrale).
- Les formulaires témoignages/galerie exigent une confirmation de consentement avant préparation. Accord parental pour les mineurs. Les brouillons peuvent rester incomplets mais ne sont pas déclarés prêts.
- Données et originaux dans IndexedDB, sans stockage de mots de passe ou jetons. Les exports ZIP sont privés et ne doivent être partagés qu'avec l'équipe autorisée. Aucun rôle ni chiffrement applicatif n'est simulé.
- Aucune connexion à la caméra, OBS, Easy Church, Facebook, TikTok ou YouTube. Hors antenne en V1.
- Pour ouvrir sur Android : hébergement HTTPS **privé et isolé** à prévoir, puis installation PWA si le navigateur le permet. Ce ZIP est un code source exécutable localement, pas un APK ni une publication en ligne.

## Comptes officiels — destinations, non intégrées
- Site public prévu : https://easybusinessos.com/cese/ (déploiement en attente)
- Facebook : page en attente de validation Meta
- YouTube : https://www.youtube.com/@cesekinshasa
- TikTok : https://www.tiktok.com/@ce..saintet.leter

## Étapes de la V2 serveur
**Aucun accès externe activé ni paiement engagé.** Étudier isolément une URL d'administration privée et le backend authentifié : utilisateurs équipe (administrateur, éditeur, lecture), stockage privé des médias, publication validée/désactivable, traitement serveur des originaux, journal d'audit et statut par destination. Stockage et API à dimensionner en fonction des vidéos ; choisir avec Chadrack un hébergement au coût acceptable et vérifier le quota gratuit avant ouverture. Ne pas déployer ce studio sur l'origine publique avec des données privées.

Pour YouTube, Facebook et TikTok : autorisation officielle séparée par plateforme, comptes exacts du CESE, accès minimal, jetons exclusivement côté serveur ; vérifier les droits, prérequis et l'approbation des applications avant intégration. Pour une future publication, recueillir l'autorisation appropriée, utiliser une file avec identifiant idempotent, et marquer comme publiée uniquement après réponse externe et vérification du résultat. La régie Easy Church/caméras reste une phase ultérieure déjà décidée.

## Tests
`python test.py` avec Python, Playwright (chromium installé), FFmpeg et ReportLab facultatif ; `CHROMIUM_EXECUTABLE` facultatif. Le script utilise un serveur local isolé, des fixtures synthétiques et un profil navigateur neuf. Il ne publie rien. Teste 34 contrôles : entrées, conservation réelle et réouverture des fichiers, aperçu PDF/vidéo/photos, accord de publication, formats, ZIP+CRC+identité binaire, comptes exacts, recherche, mobile/desktop, PWA et fonctionnement hors-ligne.
