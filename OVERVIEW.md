# 🎯 Vue d'ensemble du projet - Ressources Critiques

## 📦 Ce que vous avez

Un site web complet de référencement de ressources avec :

### ✨ Fonctionnalités
- Navigation par **Thématiques** (Écologie, Féminisme, etc.)
- Navigation par **Formats** (BD, Vidéos, Podcasts, etc.)
- Pages de posts avec contenu riche (texte, images, vidéos YouTube)
- FAQ avec questions déroulantes
- Section "Comptes à suivre"
- Bouton "Post au hasard"
- Partage de liens
- **Back-office** pour gérer le contenu facilement

### 🎨 Design
- Palette beige/gris/noir sobre
- Typographie expressive (Fraunces + Work Sans)
- Style brutaliste-éditorial inspiré de votre capture
- Cartes colorées selon les thématiques
- Responsive mobile

### 🛠 Technologie
- **Frontend** : React 18 + React Router
- **Styling** : CSS moderne avec variables
- **Build** : Vite (ultra rapide)
- **Données** : Fichiers JSON (pas de base de données !)
- **Hébergement** : Vercel (gratuit)

---

## 🚀 Pour commencer MAINTENANT

### Étape 1 : Installation
```bash
cd ressources-critiques
npm install
```

### Étape 2 : Tester en local
```bash
npm run dev
```
Ouvrir : http://localhost:5173

### Étape 3 : Déployer sur Vercel
**Lisez DEPLOY_GUIDE.md** - C'est un guide visuel complet pas à pas !

---

## 📚 Quelle documentation lire ?

| Vous voulez... | Lisez ce fichier |
|----------------|------------------|
| **Démarrer rapidement** | QUICK_START.md |
| **Déployer sur Vercel** | DEPLOY_GUIDE.md (visuel) ou VERCEL_DEPLOY.md (détaillé) |
| **Comprendre le code** | README.md (technique) |
| **Vue d'ensemble** | OVERVIEW.md (ce fichier) |

---

## 🔄 Workflow quotidien

### Ajouter du contenu :
```
1. Ouvrir /reugny.html (mot de passe: admin123)
2. Créer/modifier des posts
3. Télécharger data.json
4. Remplacer src/data.json
5. git commit + git push
6. Vercel redéploie automatiquement ! ✨
```

---

## ⚠️ IMPORTANT

### Changez le mot de passe admin !
Le mot de passe `admin123` est visible dans le code.

**Comment faire :**
1. Ouvrir `src/Admin.jsx`
2. Ligne 11 : `const ADMIN_PASSWORD = 'VotreNouveauMDP';`
3. Committer et pousser

---

## 🎯 Commandes essentielles

```bash
npm install          # Installer les dépendances
npm run dev          # Lancer en développement
npm run admin        # Ouvrir le back-office
npm run build        # Builder pour production
```

---

*Pour plus de détails, consultez README.md et DEPLOY_GUIDE.md*
