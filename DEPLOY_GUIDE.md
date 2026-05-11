# 📋 Déploiement Vercel - Pas à pas visuel

## 🎯 Ce que vous allez faire

```
Votre ordinateur → GitHub → Vercel → 🌐 Site en ligne
```

---

## Étape 1️⃣ : Préparer le projet

### A. Téléchargez le dossier `ressources-critiques`

Vous l'avez déjà ! C'est ce dossier que je viens de créer.

### B. Testez en local (optionnel mais recommandé)

Ouvrez un terminal dans le dossier :

```bash
npm install
npm run dev
```

Ouvrez http://localhost:5173 → Votre site devrait s'afficher !

---

## Étape 2️⃣ : Créer un repo GitHub

### A. Sur GitHub.com

1. Allez sur https://github.com/new
2. **Repository name** : `ressources-critiques`
3. **Description** : `Site de référencement de ressources critiques`
4. **Visibilité** : Public ou Private (au choix)
5. ❌ **N'initialisez PAS** avec README/gitignore (on a déjà tout)
6. Cliquez **"Create repository"**

### B. Dans votre terminal

```bash
cd ressources-critiques

# Initialiser Git
git init
git add .
git commit -m "🎉 Premier commit - site de ressources"

# Connecter au repo GitHub (remplacez VOTRE_USERNAME)
git remote add origin https://github.com/VOTRE_USERNAME/ressources-critiques.git
git branch -M main
git push -u origin main
```

✅ Votre code est maintenant sur GitHub !

---

## Étape 3️⃣ : Déployer sur Vercel

### A. Connectez GitHub à Vercel

1. Allez sur https://vercel.com
2. Cliquez **"Add New Project"**
3. Cliquez **"Import Git Repository"**
4. Si ce n'est pas déjà fait, connectez votre compte GitHub
5. Autorisez Vercel à accéder à vos repos

### B. Importez le projet

1. Trouvez `ressources-critiques` dans la liste
2. Cliquez **"Import"**

### C. Configuration (normalement auto-détectée)

Vercel remplit automatiquement :

```
Framework Preset:     Vite
Build Command:        npm run build
Output Directory:     dist
Install Command:      npm install
```

✅ **Tout est bon ? Cliquez "Deploy" !**

### D. Attendez 1-2 minutes ⏱️

Vercel va :
1. Installer les dépendances
2. Builder votre site
3. Le déployer sur le CDN mondial
4. Vous donner une URL

---

## Étape 4️⃣ : C'est en ligne ! 🎉

### Votre site est accessible à :

```
https://ressources-critiques-XXXXXXX.vercel.app
```

### Testez :

- [ ] Page d'accueil avec le switch Thématiques/Formats
- [ ] Cliquez sur une carte thématique
- [ ] Ouvrez un post
- [ ] Accédez au back-office : `/reugny.html`
- [ ] Connectez-vous avec `admin123`

---

## Étape 5️⃣ : Première mise à jour de contenu

### Via le back-office (le plus simple)

1. **Allez sur** : `https://votre-site.vercel.app/reugny.html`
2. **Connectez-vous** avec `admin123`
3. **Ajoutez un nouveau post** :
   - Cliquez "+ Nouveau Post"
   - Titre : "Test de déploiement"
   - Format : "Articles"
   - Thématiques : "Écologie"
   - Contenu : "Mon premier post sur le site !"
4. **Téléchargez** le fichier `data.json`
5. **Remplacez** `src/data.json` dans votre projet local
6. **Committez et poussez** :

```bash
git add src/data.json
git commit -m "✨ Ajout d'un nouveau post"
git push
```

7. **Vercel redéploie automatiquement** !

Rafraîchissez votre site dans 30 secondes → Votre nouveau post apparaît ! ✨

---

## Étape 6️⃣ : Domaine personnalisé (optionnel)

### Si vous avez un domaine type `ressources-critiques.fr`

1. Dashboard Vercel → Votre projet → **Settings** → **Domains**
2. Ajoutez votre domaine
3. Configurez les DNS chez votre registrar (OVH, Gandi, etc.) :

```
Type    Name    Value
A       @       76.76.21.21
CNAME   www     cname.vercel-dns.com
```

4. Attendez la propagation DNS (quelques minutes à quelques heures)
5. ✅ Votre site est accessible sur votre domaine !

---

## ⚠️ IMPORTANT : Sécurité

### Changez le mot de passe admin !

Le mot de passe `admin123` est visible dans le code source.

**Méthode 1 : Changer dans le code (rapide)**

1. Ouvrez `src/Admin.jsx`
2. Ligne 11, changez :
```javascript
const ADMIN_PASSWORD = 'MonSuperMotDePasse2024!';
```
3. Committez et poussez

**Méthode 2 : Protection Vercel (recommandée)**

1. Dashboard → Settings → **Deployment Protection**
2. Activez **"Password Protection"**
3. Définissez un mot de passe
4. Maintenant TOUT le site nécessite ce mot de passe

**Méthode 3 : Authentification complète**

Pour plusieurs admins, utilisez un service d'auth comme [Clerk](https://clerk.dev) ou [Auth0](https://auth0.com).

---

## 🔄 Workflow quotidien

### Pour ajouter/modifier du contenu :

```
1. Ouvrez le back-office
2. Éditez vos posts
3. Téléchargez data.json
4. Remplacez src/data.json localement
5. git add . && git commit -m "Mise à jour"
6. git push
7. Vercel redéploie en 30s ✨
```

### Pour modifier le design :

```
1. Éditez src/App.css localement
2. Testez avec npm run dev
3. Committez et poussez
4. Vercel redéploie
```

---

## 📊 Analytics (optionnel)

### Ajouter Vercel Analytics (gratuit)

1. Dashboard → **Analytics** → Enable
2. Dans `package.json`, ajoutez :
```json
"dependencies": {
  "@vercel/analytics": "^1.1.1"
}
```
3. Dans `src/main.jsx`, ajoutez :
```javascript
import { inject } from '@vercel/analytics';
inject();
```
4. Committez et poussez

Vous aurez des stats de trafic dans le dashboard Vercel !

---

## ✅ Checklist finale

- [ ] Site déployé sur Vercel
- [ ] Back-office accessible et fonctionnel
- [ ] Mot de passe admin changé
- [ ] Premier post de test ajouté
- [ ] Domaine personnalisé configuré (si vous en avez un)
- [ ] Analytics activé (optionnel)

---

## 🆘 Problèmes fréquents

### "Build failed" sur Vercel

**Solution** :
1. Vérifiez les logs dans le dashboard Vercel
2. Testez `npm run build` en local
3. Vérifiez que `package.json` et `vite.config.js` sont bien présents

### "Page not found" sur les routes

**Solution** :
Le fichier `vercel.json` devrait résoudre ça automatiquement.
Si le problème persiste, vérifiez que `vercel.json` est bien à la racine du projet.

### "Admin ne s'affiche pas"

**Solution** :
Assurez-vous d'accéder à `https://votre-site.vercel.app/reugny.html` (avec `.html`)

### "Les modifications ne s'affichent pas"

**Solution** :
1. Videz le cache de votre navigateur (Ctrl+Shift+R)
2. Vérifiez que le commit a bien été poussé : `git log`
3. Vérifiez le dernier déploiement dans Vercel Dashboard

---

## 🎉 Félicitations !

Votre site de ressources est maintenant :
- ✅ En ligne
- ✅ Sur un CDN mondial (ultra rapide)
- ✅ Avec SSL automatique (https)
- ✅ Déploiement automatique à chaque push
- ✅ Avec un back-office pour gérer le contenu

**Partagez-le et ajoutez du contenu ! 🚀**
