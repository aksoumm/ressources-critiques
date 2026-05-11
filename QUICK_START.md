# 🚀 Guide de démarrage rapide

## Installation en 3 minutes

### 1. Installer Node.js
Si vous ne l'avez pas déjà : https://nodejs.org/

### 2. Installer les dépendances
```bash
npm install
```

### 3. Lancer le site
```bash
# Frontend (site public)
npm run dev
# Ouvrez http://localhost:5173

# Back-office (admin)
npm run admin
# Ouvrez http://localhost:5173/reugny.html
```

## Workflow typique d'utilisation

### Ajouter du contenu

1. **Accédez au back-office** : `http://localhost:5173/reugny.html`
2. **Connectez-vous** avec le mot de passe (par défaut : `admin123`)
3. **Créez un nouveau post** :
   - Cliquez sur "+ Nouveau Post"
   - Remplissez le titre, format, thématiques
   - Ajoutez votre contenu (Markdown supporté)
   - Optionnel : ajoutez une image ou vidéo YouTube
4. **Téléchargez data.json** (bouton en haut)
5. **Remplacez** `src/data.json` avec le fichier téléchargé
6. **Rechargez** la page → vos modifications apparaissent !

### Modifier le contenu existant

1. Back-office → Cliquez sur un post dans la liste
2. Éditez les champs
3. Téléchargez data.json
4. Remplacez src/data.json

### Personnaliser le site

**Nom du site, tagline, contact** :
- Back-office → Onglet "Configuration"

**Couleurs et design** :
- Éditez `src/App.css`

**Ajouter des thématiques/formats** :
- Éditez `src/data.json` manuellement

## Déployer en ligne (GRATUIT)

### Netlify (Le plus simple)

1. Créez un compte sur https://netlify.com
2. "New site from Git"
3. Connectez votre repo GitHub
4. Configuration :
   - Build command : `npm run build`
   - Publish directory : `dist`
5. Deploy ! 🎉

Votre site sera accessible sur `https://votresite.netlify.app`

### Domaine personnalisé

1. Netlify Dashboard → Domain settings
2. Ajoutez votre domaine
3. Configurez les DNS selon les instructions

## FAQ technique

**Q : Comment changer le mot de passe admin ?**
R : Éditez `src/Admin.jsx`, ligne 11 : `const ADMIN_PASSWORD = 'VotreNouveauMDP';`

**Q : Puis-je avoir plusieurs admins ?**
R : Oui ! Ajoutez un système d'authentification (voir README.md section Sécurité)

**Q : Comment ajouter une vidéo YouTube ?**
R : Dans l'URL Embed, mettez : `https://www.youtube.com/embed/VIDEO_ID`

**Q : Le Markdown fonctionne comment ?**
R : Utilisez `**texte**` pour gras, `[lien](https://...)` pour les liens

**Q : Puis-je utiliser Supabase à la place des fichiers JSON ?**
R : Oui ! Remplacez les appels à `data.json` par des requêtes à l'API Supabase

## Besoin d'aide ?

- Lisez le README.md complet
- Consultez la documentation React Router : https://reactrouter.com
- Vérifiez la console du navigateur pour les erreurs

Bon développement ! 🚀
