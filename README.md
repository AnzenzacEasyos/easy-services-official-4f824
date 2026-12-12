# Easy Services Global

Site vitrine bilingue FR/EN et portfolio de l'entreprise. HTML, CSS et JavaScript natifs, sans base de données, serveur applicatif ou dépendance payante.

## Publication Netlify

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/AnzenzacEasyos/easy-services-official)

- Branche de production : `main`
- Répertoire de publication : `dist`
- Commande de build : `node scripts/build-seo.cjs`
- Configuration : `netlify.toml`
- Aucune variable d'environnement nécessaire.

Sélectionner le compte Netlify Anzenzac OS et autoriser l'accès GitHub au dépôt existant. Vérifier que le plan choisi est gratuit avant publication. Les limites du plan gratuit restent applicables.

## Maintenance

- `index.html` : structure, coordonnées et formulaire.
- `styles.css` : identité visuelle et adaptation mobile.
- `app.js` : catalogue, portfolio, traductions et génération de message WhatsApp.
- `netlify.toml` : publication et en-têtes de sécurité.

Les projets sans URL confirmée sont présentés comme références, concepts ou projets en développement. Vérifier les liens et autorisations de publication avant mise en ligne. Le formulaire ouvre WhatsApp ; le visiteur confirme lui-même l'envoi.

## Domaine

Le raccordement du domaine personnalisé se fait après publication et vérification de sa disponibilité dans le compte du registrar. Conserver les enregistrements de messagerie (MX, SPF, DKIM et DMARC) existants.


## Développement premium
Branche de travail uniquement. Ne pas fusionner ni déployer avant validation. Les logos et supports proviennent de la maquette historique. Les visuels de portfolio sont des représentations typographiques, pas des captures d’écran.
## Catalogue Easy Travel Agency

La page statique `/travel/` reprend les 12 destinations du catalogue d’origine. Aucun
service de stockage, compte utilisateur ou paiement n’y est intégré. Le formulaire
prépare un message WhatsApp que le visiteur vérifie avant de l’envoyer.

Le build habituel (`node scripts/build-seo.cjs`) copie la page déjà générée. Pour
mettre à jour ses textes ou son comportement, modifier
`scripts/easy-travel/catalogue.tsx`, puis exécuter
`npm ci --prefix scripts/easy-travel` et `npm run build --prefix scripts/easy-travel`.
Inclure les fichiers régénérés dans le même commit. Les checklists sont indicatives.
