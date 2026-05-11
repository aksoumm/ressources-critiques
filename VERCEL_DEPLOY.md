# 🚀 Guide de déploiement sur Vercel

Vous utilisez déjà Vercel ? Parfait ! Voici comment déployer votre site de ressources en quelques minutes.

## Méthode 1 : Déploiement depuis GitHub (Recommandé)

### Étape 1 : Pousser le code sur GitHub

```bash
# Dans le dossier ressources-critiques
git init
git add .
git commit -m "Initial commit - Site de ressources critiques"

# Créez un nouveau repo sur GitHub puis :
git remote add origin https://github.com/VOTRE_USERNAME/ressources-critiques.git
git push -u origin main
```

### Étape 2 : Connecter à Vercel

1. Allez sur [vercel.com](https://vercel.com)
2. Cliquez sur **"Add New Project"**
3. **Importez votre repo GitHub** `ressources-critiques`
4. Vercel détecte automatiquement Vite !
5. Vérifiez la configuration :
   - **Framework Preset** : Vite
   - **Build Command** : `npm run build`
   - **Output Directory** : `dist`
   - **Install Command** : `npm install`
6. Cliquez sur **"Deploy"** 🎉

### Étape 3 : C'est en ligne !

Votre site sera accessible sur : `https://ressources-critiques.vercel.app`

---

## Méthode 2 : Déploiement CLI (Plus rapide)

Si vous avez la CLI Vercel installée :

```bash
# Installer Vercel CLI (une seule fois)
npm i -g vercel

# Dans le dossier du projet
vercel

# Suivez les instructions :
# - Set up and deploy? Yes
# - Which scope? (votre compte)
# - Link to existing project? No
# - Project name? ressources-critiques
# - Directory? ./
# - Auto-detect settings? Yes
```

---

## Workflow de mise à jour du contenu

### Option A : Via Back-Office (le plus simple)

1. **Accédez au back-office** : `https://votresite.vercel.app/reugny.html`
2. **Connectez-vous** (mot de passe : `admin123`)
3. **Éditez vos posts** / ajoutez du contenu
4. **Téléchargez data.json**
5. **Remplacez** `src/data.json` dans votre projet local
6. **Committez et poussez** :
   ```bash
   git add src/data.json
   git commit -m "Mise à jour du contenu"
   git push
   ```
7. **Vercel redéploie automatiquement** en ~30 secondes ✨

### Option B : Édition directe

1. Éditez `src/data.json` localement
2. Testez en local : `npm run dev`
3. Committez et poussez
4. Vercel redéploie automatiquement

---

## Configuration avancée Vercel

### Domaine personnalisé

1. Dans le dashboard Vercel → **Settings** → **Domains**
2. Ajoutez votre domaine : `ressources-critiques.fr`
3. Configurez les DNS selon les instructions

### Variables d'environnement

Si vous voulez sécuriser l'admin avec une vraie auth plus tard :

1. Dashboard → **Settings** → **Environment Variables**
2. Ajoutez : `ADMIN_PASSWORD=VotreMotDePasseSecurise`
3. Dans le code, utilisez `import.meta.env.ADMIN_PASSWORD`

### Preview Deployments

Chaque branche a son URL de preview automatique !
- Branche `main` → Production
- Branche `dev` → Preview à `dev.ressources-critiques.vercel.app`

---

## Structure des branches (suggestion)

```
main (production)
  ↳ dev (développement)
     ↳ feature/nouvelle-thematique
     ↳ content/mise-a-jour-posts
```

**Workflow** :
1. Créez une branche pour vos changements
2. Testez sur la preview URL
3. Mergez dans `main` quand c'est bon
4. Production déployée automatiquement !

---

## Vérification du déploiement

### ✅ Checklist post-déploiement

- [ ] Le site s'affiche correctement
- [ ] Le switch Thématiques/Formats fonctionne
- [ ] Les posts s'ouvrent
- [ ] Les images se chargent
- [ ] Les vidéos YouTube s'affichent
- [ ] Le bouton "Copier le lien" fonctionne
- [ ] La FAQ se déplie correctement
- [ ] Le back-office est accessible à `/reugny.html`
- [ ] Vous pouvez télécharger le data.json depuis l'admin

### 🐛 Problèmes courants

**"404 sur les routes"**
→ Vercel gère automatiquement le SPA routing, ça devrait marcher

**"Images ne se chargent pas"**
→ Vérifiez que les URLs sont absolues (https://...)

**"Admin ne fonctionne pas"**
→ Accédez à `https://votresite.vercel.app/reugny.html` (pas juste `/admin`)

**"Build failed"**
→ Vérifiez les logs dans Vercel Dashboard
→ Testez `npm run build` en local d'abord

---

## Sécuriser le back-office (IMPORTANT)

⚠️ Le mot de passe actuel (`admin123`) est en clair dans le code !

### Solutions :

#### 1. Changer le mot de passe (minimum)

Dans `src/Admin.jsx`, ligne 11 :
```javascript
const ADMIN_PASSWORD = 'UnMotDePasseTresSecurise123!';
```

#### 2. Authentification Vercel (recommandé)

Utilisez [Vercel Password Protection](https://vercel.com/docs/security/deployment-protection) :
- Dashboard → Settings → Deployment Protection
- Activez "Password Protection"
- Seules les personnes avec le mot de passe peuvent accéder au site

#### 3. Auth complète (avancé)

Intégrez [Auth0](https://auth0.com) ou [Clerk](https://clerk.dev) pour une vraie gestion d'utilisateurs.

---

## Monitoring et Analytics

### Ajoutez Vercel Analytics (gratuit)

1. Dashboard → **Analytics**
2. Activez Vercel Analytics
3. Ajoutez dans `src/main.jsx` :
```javascript
import { inject } from '@vercel/analytics';
inject();
```

### Ou utilisez Plausible/Simple Analytics

Plus privacy-friendly :
- [Plausible](https://plausible.io)
- [Simple Analytics](https://simpleanalytics.com)

---

## Backup automatique

Votre contenu est versionné dans Git = backup automatique ! 🎉

Pour restaurer une version précédente :
```bash
git log --oneline  # Voir l'historique
git checkout COMMIT_ID src/data.json  # Restaurer une version
git commit -m "Restauration du contenu"
git push
```

---

## Budget & Limites Vercel (gratuit)

- ✅ 100 GB bandwidth/mois
- ✅ Déploiements illimités
- ✅ Preview URLs illimitées
- ✅ SSL automatique
- ✅ CDN mondial

Pour un site de ressources avec ~100 posts et quelques milliers de visiteurs/mois → **Largement suffisant !**

---

## Prochaines étapes

1. [ ] Déployez sur Vercel
2. [ ] Ajoutez votre domaine personnalisé
3. [ ] Changez le mot de passe admin
4. [ ] Ajoutez du contenu via le back-office
5. [ ] Partagez votre site ! 🚀

---

**Questions ?** Consultez le README.md principal ou la doc Vercel : https://vercel.com/docs
