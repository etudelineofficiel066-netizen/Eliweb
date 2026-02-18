# Instructions pour le déploiement sur Render

Cette application est prête à être déployée sur [Render](https://render.com/).

## Étapes de déploiement

1. **Créer un Web Service** sur Render.
2. **Connecter votre dépôt GitHub**.
3. **Paramètres du service :**
   - **Environment :** `Node`
   - **Build Command :** `npm install && npm run build`
   - **Start Command :** `npm run start` (ou `node dist/index.js` après le build)
4. **Variables d'environnement :**
   - `DATABASE_URL` : Votre URL de connexion PostgreSQL (Render en fournit une si vous créez une base de données chez eux).
   - `SESSION_SECRET` : Une chaîne aléatoire longue pour sécuriser les sessions.
   - `NODE_ENV` : `production`

## Base de données
Utilisez le service PostgreSQL de Render et copiez l'URL interne de la base de données dans la variable `DATABASE_URL` de votre Web Service.
