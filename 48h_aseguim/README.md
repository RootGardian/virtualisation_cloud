# 🎨 Frontend Web Application — 48 Heures de l'ASEGUIM 2026

Interface utilisateur moderne, responsive et protocolaire de l'événement des **48 Heures de l'ASEGUIM de Mohammédia** (Faculté de Science Juridique de Mohammedia • 27 & 28 Novembre 2026).

Développée avec **React 19**, **Vite 8**, **TailwindCSS** et **Lucide Icons**.

---

## 📋 Table des Matières

- [1. Structure des Dossiers](#1-structure-des-dossiers)
- [2. Pages & Parcours Utilisateur](#2-pages--parcours-utilisateur)
- [3. Contrôle d'Accès & Scanner Mobile](#3-contrôle-daccès--scanner-mobile)
- [4. Tableau de Bord Administrateur](#4-tableau-de-bord-administrateur)
- [5. Démarrage & Scripts](#5-démarrage--scripts)
- [6. Build & Déploiement](#6-build--déploiement)

---

## 1. Structure des Dossiers

```text
48h_aseguim/
├── public/                     # Assets statiques publics (Logos, favicons, illustrations)
│   ├── aseguim_logo.jpeg       # Logo officiel de l'ASEGUIM
│   └── branding_guinee.jpg     # Emblème officiel du Branding Guinée
├── src/
│   ├── components/
│   │   ├── admin/
│   │   │   └── PDFReportTemplate.jsx  # Gabarit vectoriel du rapport exécutif PDF
│   │   ├── Footer.jsx          # Pied de page institutionnel
│   │   ├── Header.jsx          # En-tête de navigation adaptative
│   │   └── ProtectedRoute.jsx  # Garde d'authentification des routes privées
│   ├── pages/
│   │   ├── Home.jsx            # Vitrine officielle du Sommet (Programme, Parrain, Panels)
│   │   ├── Registration.jsx    # Formulaire d'inscription & Badge électronique immédiat
│   │   ├── Tickets.jsx         # Présentation des formules et catégories d'accréditation
│   │   ├── StaffDashboard.jsx  # Interface d'émargement et scanner QR des portiques
│   │   ├── AdminDashboard.jsx  # Pilotage stratégique, statistiques, diffusions & exports
│   │   ├── Login.jsx           # Authentification sécurisée Staff / Administrateur
│   │   └── Legal.jsx           # Mentions légales & RGPD
│   ├── services/
│   │   └── api.js              # Couche d'appels REST avec gestion des tokens JWT
│   ├── App.jsx                 # Routage principal React Router
│   └── main.jsx                # Point de montage React
├── index.html
├── package.json
└── vite.config.js
```

---

## 2. Pages & Parcours Utilisateur

### 🌟 1. Page d'Accueil (`/`)
- Présentation solennelle de l'événement et du thème : *« Innovation, Leadership et Entrepreneuriat : la diaspora guinéenne à l'horizon Simandou 2040 »*.
- Présentation du Parrain d'Honneur **M. Bakary DIABY** et son mot d'ordre : *« Se former, revenir et réussir chez soi »*.
- Programme interactif des **deux journées** (Jour 1 : Conférences & Simandou 2040 / Jour 2 : Pitch Diaspora Challenge, Football & Dîner de Gala).
- Grille des intervenants d'honneur, ministres et directeurs généraux.

### 🎫 2. Formulaire d'Accréditation (`/register`)
- Choix de la catégorie :
  - **Pass VIP & Invité d'Honneur** (Doré / Laiton corporate)
  - **Intervenant & Panéliste** (Bleu marine institutionnel)
  - **Presse & Médias** (Anthracite neutre)
  - **Délégué / Entreprise B2B** (Vert bouteille)
  - **Étudiant & Jeune Cadre** (Vert émeraude)
- Après validation : Affichage instantané du **Badge Numérique Officiel** avec QR code sécurisé prêt pour impression ou sauvegarde smartphone.

---

## 3. Contrôle d'Accès & Scanner Mobile (`/staff`)

Interface conçue pour les tablettes et smartphones des commissaires d'accueil aux portiques :

- **Scanner Optique Intégré** : Utilise l'API de la caméra via `html5-qrcode` avec cadence optimisée.
- **Vérification Instantanée** : Détection des accréditations valides, des catégories d'accès et alerte en cas de scan en doublon sur la journée.
- **Recherche Manuelle de Secours** : En cas d'écran rayé ou d'oubli, recherche immédiate par nom, numéro de téléphone ou matricule `ASG26-XXXX`.
- **Renvoi de Badge** en un clic vers la boîte email du titulaire directement depuis le guichet.

---

## 4. Tableau de Bord Administrateur (`/admin`)

Cockpit complet réservé à la Direction et au Secrétariat Général :

1. **Jauge en Temps Réel** : Nombre d'inscrits, total des émargements Jour 1 et Jour 2, taux de conversion.
2. **Actions Stratégiques Ordonnées** :
   - `EXPORTER REGISTRE EXCEL (.CSV)` : Génération instantanée pour le protocole et les services d'accueil.
   - `GÉNÉRER RAPPORT EXÉCUTIF PDF` : Rapport haute fidélité au format A4 avec en-têtes officiels et graphiques.
   - `DIFFUSION PROTOCOLAIRE (ORDRE CHRONOLOGIQUE)` :
     - **Étape 1 (J-1)** : Diffusion du programme officiel et du rappel veille de sommet.
     - **Étape 2 (Jour J)** : Notification en direct de l'ouverture des accès et des portiques.
     - **Étape 3 (Post-Sommet)** : Envoi des actes officiels, résolutions et remerciements aux personnes émargées.
3. **Sécurité des Comptes & RBAC** : Création d'opérateurs staff, gestion des administrateurs et réinitialisation de la double authentification 2FA.

---

## 5. Démarrage & Scripts

```bash
# Installer les dépendances
npm install

# Démarrer le serveur de développement local (port 5173 par défaut)
npm run dev

# Compiler l'application pour la production
npm run build

# Prévisualiser localement le build de production
npm run preview
```

---

## 6. Build & Déploiement

La compilation génère un bundle statique optimisé dans le dossier `dist/` :
- Code minifié et découpage de chunks.
- Compatible avec tout serveur HTTP statique, reverse proxy Nginx, ou hébergement cloud (Render, Vercel, Netlify).
