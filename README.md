# Ressources Critiques — La Source

Bibliothèque en ligne de ressources critiques (livres, BD, vidéos, podcasts, articles, films) organisées par thématiques et formats. Un projet libre et gratuit pour comprendre les systèmes de domination et accéder à des outils d'action sociale et politique.

---

## Table des matières

- [Présentation](#présentation)
- [Stack technique](#stack-technique)
- [Architecture](#architecture)
- [Installation & setup](#installation--setup)
- [Variables d'environnement](#variables-denvironnement)
- [Fonctionnement](#fonctionnement)
- [Déploiement](#déploiement)
- [Roadmap / TODO](#roadmap--todo)

---

## Présentation

**La Source** (Ressources Critiques) est une archive vivante et gratuite de ressources pour comprendre et agir. Elle référence des contenus (BD, vidéos, films/documentaires, podcasts, articles) classés par thématiques politiques et sociales.

### À quoi ça sert

- Référencer et organiser des ressources critiques par thématiques et formats
- Offrir une interface publique de consultation avec navigation par thème ou format
- Permettre la gestion du contenu via un back-office admin avec éditeur riche
- Gérer des comptes à suivre (créateurs, penseurs) et une FAQ éditoriale

### Pour qui

- **Lecteurs** : consultent le site pour découvrir des ressources classées par thématiques (économie, impérialisme, écologie, etc.)
- **Contributeurs** : ajoutent et modifient du contenu via le dashboard admin
- **Administrateurs** : gèrent les utilisateurs, les rôles et la configuration du site

### Contact

`contact@ressources-critiques.fr`

---

## Stack technique

### Frontend

| Technologie | Usage |
|---|---|
| React 18 | UI |
| Vite 5 | Build & dev server |
| React Router v6 | Routing SPA |
| React Markdown | Rendu Markdown dans les posts |

### Backend

| Technologie | Usage |
|---|---|
| Supabase | Base de données PostgreSQL, authentification, Edge Functions |
| Supabase Auth | Email/password, invitations, reset password |
| Supabase Edge Functions | Fonctions serverless (Deno) pour la gestion des utilisateurs |

### Design

| Technologie | Usage |
|---|---|
| CSS3 + CSS Variables | Theming et design system brutaliste-éditorial |
| JetBrains Mono | Police principale (monospace) |
| Google Fonts | CDN typographique |

### Services tiers

| Service | Usage |
|---|---|
| Supabase | BaaS (base de données, auth, fonctions) |
| Vercel | Déploiement principal (CDN + auto-deploy) |
| Netlify | Déploiement alternatif |
| Umami | Analytics respectueux de la vie privée |

---

## Architecture

Application React SPA avec double point d'entrée (site public + admin) et backend Supabase.

```
ressources-critiques/
├── package.json                  # Dépendances et scripts
├── vite.config.js                # Configuration Vite (double entrée)
├── vercel.json                   # Config déploiement Vercel
├── netlify.toml                  # Config déploiement Netlify
├── index.html                    # Shell HTML — site public
├── reugny.html                    # Shell HTML — dashboard admin
├── migrate.mjs                   # Script de migration data.json → Supabase
├── install.sh                    # Script d'installation Linux/macOS
├── install.bat                   # Script d'installation Windows
│
├── src/
│   ├── main.jsx                  # Point d'entrée — site public
│   ├── admin-main.jsx            # Point d'entrée — admin
│   ├── App.jsx                   # App principale (routes, composants, pages)
│   ├── App.css                   # Styles du site public
│   ├── Admin.jsx                 # Back-office complet (CRUD, users, config)
│   ├── Admin.css                 # Styles du back-office
│   ├── supabase.js               # Client Supabase (initialisation)
│   └── data.json                 # Données legacy (fallback si pas de Supabase)
│
├── supabase/
│   ├── functions/
│   │   ├── admin-invite-user/    # Edge Function — inviter un utilisateur
│   │   ├── admin-delete-user/    # Edge Function — supprimer un utilisateur
│   │   ├── admin-reset-password/ # Edge Function — reset mot de passe
│   │   └── admin-list-users/     # Edge Function — lister les utilisateurs
│   └── templates/
│       ├── invite.html           # Template email d'invitation
│       ├── confirm.html          # Template email de confirmation
│       └── recovery.html         # Template email de récupération
│
├── dist/                         # Build de production (généré par Vite)
├── design/                       # Assets de design
│
├── README.md
├── OVERVIEW.md
├── QUICK_START.md
├── DEPLOY_GUIDE.md
└── VERCEL_DEPLOY.md
```

### Schéma de la base de données

| Table | Description |
|---|---|
| `posts` | Publications (titre, contenu Markdown, format, thématiques, image, embed, auteur, durée, année, statut) |
| `comptes` | Comptes à suivre (créateurs, penseurs — même structure que posts) |
| `thematiques` | Thématiques de classement (label, description, ordre, couleur) |
| `formats` | Formats de contenu : BD, Vidéos, Films/Docu, Podcasts, Articles |
| `faq` | Questions/réponses avec liens vers des posts |
| `config` | Configuration du site (nom, tagline, contact) — clé/valeur |
| `profiles` | Profils utilisateurs (id Supabase, email, rôle admin/contributeur) |

---

## Installation & setup

### Prérequis

- Node.js 18+
- npm
- Un projet [Supabase](https://supabase.com) (PostgreSQL + Auth)

### 1. Cloner le projet

```bash
git clone <url-du-repo>
cd ressources-critiques
```

### 2. Installer les dépendances

```bash
npm install
```

Ou via les scripts fournis :

```bash
# Linux/macOS
./install.sh

# Windows
install.bat
```

### 3. Configurer les variables d'environnement

Créer un fichier `.env` à la racine du projet (voir section suivante).

### 4. Migrer les données (optionnel)

Pour importer les données de `src/data.json` vers Supabase :

```bash
node migrate.mjs
```

### 5. Lancer en développement

```bash
# Site public
npm run dev

# Dashboard admin
npm run admin
```

| Application | URL locale |
|---|---|
| Site public | `http://localhost:5173` |
| Admin | `http://localhost:5173/reugny.html` |

---

## Variables d'environnement

Fichier : `.env` (à la racine)

| Variable | Description |
|---|---|
| `VITE_SUPABASE_URL` | URL du projet Supabase |
| `VITE_SUPABASE_ANON_KEY` | Clé anonyme (publique) du projet Supabase |

Les variables sont préfixées `VITE_` pour être accessibles côté client. La clé anon est volontairement publique (accès limité par les politiques RLS de Supabase).

> **Important** : ne jamais exposer la clé `service_role` côté client. Elle est utilisée uniquement par les Edge Functions côté serveur.

---

## Fonctionnement

### Thématiques

8 thématiques de classement, chacune avec sa couleur :

| Thématique | Sujet |
|---|---|
| Économie | Capitalisme, néolibéralisme, alternatives économiques |
| Impérialisme | Colonialisme, géopolitique, domination |
| Pouvoir | Médias, justice, institutions |
| Inégalités | Classes sociales, précarité, redistribution |
| Racismes | Racisme systémique, féminisme, discriminations |
| Nationalisme | Fascisme, extrême droite, identitarisme |
| Écologie | Crise climatique, extractivisme, décroissance |
| Communisme | Théorie marxiste, mouvements ouvriers, luttes sociales |

### Formats

5 formats de contenu :

- BD (bandes dessinées)
- Vidéos (chaînes YouTube, conférences)
- Films/Docu (documentaires, films engagés)
- Podcasts (émissions audio)
- Articles (textes, essais, tribunes)

### Navigation publique

- **Page d'accueil** : grille de cellules navigable par thématiques ou par formats (switch dynamique)
- **Page thématique** : liste des posts d'un thème, filtrable par format
- **Page format** : liste des posts/comptes d'un format
- **Page post** : contenu riche (Markdown, images, embeds YouTube)
- **FAQ** : questions/réponses déroulantes avec liens vers des posts
- **Comptes à suivre** : profils de créateurs et penseurs
- **Post au hasard** : sélection aléatoire

### Dashboard admin

- **Gestion des posts** : créer, modifier, supprimer, publier/dépublier
- **Gestion des comptes** : même interface que les posts
- **Gestion de la FAQ** : questions/réponses, ordre, posts liés
- **Configuration du site** : nom, tagline, texte de contact
- **Gestion des utilisateurs** (admin uniquement) : inviter, changer les rôles, reset password, supprimer

### Authentification & rôles

| Rôle | Permissions |
|---|---|
| **admin** | Tout : CRUD contenu, gestion utilisateurs, configuration |
| **contributeur** | Créer et modifier du contenu |

- Authentification via Supabase Auth (email/password)
- Système d'invitation par email (pas d'inscription ouverte)
- Récupération de mot de passe par email
- Row-Level Security (RLS) sur les tables Supabase
- Sessions persistantes via localStorage

### Sécurité

- Clé anon publique (accès limité par RLS)
- Edge Functions avec vérification du rôle admin côté serveur
- Emails transactionnels via Supabase (invitation, confirmation, récupération)
- Analytics sans cookies ni fingerprinting (Umami)

---

## Déploiement

### Vercel (recommandé)

Le projet est préconfigured pour Vercel (`vercel.json`) :

1. Pusher le code sur GitHub
2. Importer le repo sur [vercel.com](https://vercel.com)
3. Ajouter les variables d'environnement dans Settings :
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Déployer — chaque push sur `main` redéploie automatiquement

```json
// vercel.json
{
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

### Netlify (alternatif)

Préconfigured via `netlify.toml` :

- **Build command** : `npm run build`
- **Publish directory** : `dist`
- Redirect catch-all pour le SPA

### GitHub Pages

```bash
npm install -D gh-pages
npm run build
npx gh-pages -d dist
```

### Build de production

```bash
npm run build      # Génère dist/ avec les deux entrées (public + admin)
npm run preview    # Prévisualise le build en local
```

Vite produit un build avec double entrée :
- `dist/index.html` → Site public
- `dist/reugny.html` → Dashboard admin

---

## Roadmap / TODO

- [ ] Barre de recherche full-text sur les posts
- [ ] Filtres multiples combinés (thématiques + formats)
- [ ] Mode sombre
- [ ] Support multilingue (EN, ES, DE)
- [ ] Newsletter (Buttondown, Substack)
- [ ] Commentaires / discussions
- [ ] PWA et mode hors-ligne
- [ ] Optimisation des images (WebP, responsive)
- [ ] Profils auteurs détaillés
- [ ] Moteur de recommandations
- [ ] Export/téléchargement de ressources
- [ ] MFA pour les comptes admin

---

## Licence

- **Code** : GPL-3.0
- **Contenu** : CC BY-SA 4.0

Version 0.4 — 2026
