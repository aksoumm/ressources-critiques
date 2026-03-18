# Ressources Critiques 🔥

Site de référencement de ressources critiques (livres, vidéos, podcasts, articles) organisées par thématiques et formats.

## 🎯 Fonctionnalités

- ✅ Navigation par **Thématiques** ou **Formats** (switch dynamique)
- ✅ Pages individuelles pour chaque post avec contenu riche (texte, images, vidéos YouTube)
- ✅ Page FAQ avec questions déroulantes
- ✅ Section "Comptes à suivre"
- ✅ Bouton "Post au hasard"
- ✅ Partage de lien (copier)
- ✅ **Back-office simple** pour gérer le contenu sans BDD
- ✅ Design brutaliste-éditorial inspiré de votre capture

## 🚀 Installation

### Prérequis
- Node.js 18+ installé

### Étapes

1. **Installer les dépendances**
```bash
npm install
```

2. **Lancer en développement**
```bash
# Frontend
npm run dev

# Back-office (admin)
npm run admin
```

3. **Builder pour production**
```bash
npm run build
```

Les fichiers de production seront dans le dossier `dist/`

## 📝 Gestion du contenu

### Avec le Back-Office (Recommandé)

1. Accédez à `/admin.html` (ou `npm run admin`)
2. Mot de passe par défaut : `admin123` (⚠️ **À CHANGER dans `src/Admin.jsx`**)
3. Éditez vos posts, comptes, FAQ
4. Cliquez sur "💾 Télécharger data.json"
5. Remplacez `src/data.json` dans votre projet
6. Redéployez

### Manuellement (édition directe)

Éditez directement `src/data.json` :

```json
{
  "config": {
    "siteName": "Ressources Critiques",
    "tagline": "Des ressources pour comprendre et agir",
    "contactText": "contact@votresite.fr"
  },
  "posts": [
    {
      "id": "post-001",
      "title": "Titre du post",
      "format": "bd|videos|films|podcasts|articles",
      "thematiques": ["economie", "ecologie"],
      "content": "Contenu en **Markdown**",
      "imageUrl": "https://...",
      "embedUrl": "https://youtube.com/embed/..."
    }
  ]
}
```

## 🎨 Personnalisation du design

### Couleurs et styles

Éditez `src/App.css` :

```css
:root {
  --color-bg: #f5f1eb;
  --color-text: #1a1a1a;
  --color-card-light: #e8dfd2;
  /* ... */
}
```

### Polices

Les polices actuelles :
- **Titres** : Fraunces (style VC Honey Deck)
- **Corps** : Work Sans

Pour changer, modifiez l'import dans `src/App.css` :

```css
@import url('https://fonts.googleapis.com/css2?family=VotrePolice...');
```

### Couleurs des thématiques

Dans `src/data.json`, chaque thématique a une couleur :

```json
{
  "id": "ecologie",
  "name": "Écologie",
  "color": "#b5a594"
}
```

## 🌐 Déploiement

### Option 1 : Netlify (Gratuit, Recommandé)

1. Créez un compte sur [netlify.com](https://netlify.com)
2. Connectez votre repo GitHub/GitLab
3. Configuration :
   - **Build command** : `npm run build`
   - **Publish directory** : `dist`
4. Déployez !

**Bonus** : Chaque commit déclenche un redéploiement automatique.

### Option 2 : Vercel (Gratuit)

1. Créez un compte sur [vercel.com](https://vercel.com)
2. Importez votre repo
3. Configuration détectée automatiquement
4. Déployez !

### Option 3 : GitHub Pages

1. Installez `gh-pages` :
```bash
npm install -D gh-pages
```

2. Ajoutez dans `package.json` :
```json
{
  "homepage": "https://votre-username.github.io/ressources-critiques",
  "scripts": {
    "deploy": "npm run build && gh-pages -d dist"
  }
}
```

3. Déployez :
```bash
npm run deploy
```

## 📁 Structure du projet

```
ressources-critiques/
├── src/
│   ├── App.jsx          # Application principale
│   ├── App.css          # Styles frontend
│   ├── Admin.jsx        # Back-office
│   ├── Admin.css        # Styles back-office
│   ├── main.jsx         # Entry point frontend
│   ├── admin-main.jsx   # Entry point admin
│   └── data.json        # DONNÉES DU SITE
├── index.html           # Page principale
├── admin.html           # Page admin
├── package.json
└── vite.config.js
```

## 🔒 Sécurité

### Mot de passe admin

⚠️ **IMPORTANT** : Changez le mot de passe dans `src/Admin.jsx` :

```javascript
const ADMIN_PASSWORD = 'VotreMotDePasseSecurise123!';
```

### Authentification avancée (optionnel)

Pour une vraie authentification :
1. Utilisez Netlify Functions + Auth
2. Ou passez à Supabase avec Row Level Security

## 🆘 Support

### Erreurs courantes

**"Module not found"**
```bash
npm install
```

**"Port already in use"**
```bash
# Changez le port dans vite.config.js
server: { port: 3001 }
```

**"Cannot find module './data.json'"**
```bash
# Vérifiez que data.json existe dans src/
cp data.json src/data.json
```

## 🎁 Prochaines étapes suggérées

- [ ] Ajouter une vraie authentification (Netlify Identity)
- [ ] Ajouter un CMS headless (Decap CMS, Tina CMS)
- [ ] Ajouter une barre de recherche
- [ ] Ajouter des filtres multiples
- [ ] Analytics (Plausible, Simple Analytics)
- [ ] Newsletter (Buttondown, Substack)

## 📄 Licence

Ce projet est libre d'utilisation pour votre usage personnel.

---

**Questions ?** Contactez-moi ou ouvrez une issue !
