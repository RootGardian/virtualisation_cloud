# 🏛️ Les 48 Heures de l'ASEGUIM de Mohammédia — Plateforme Officielle

> **Sommet Économique & Cadres de la Diaspora Guinéenne au Maroc**  
> **Dates :** 27 & 28 Novembre 2026 • **Lieu :** Faculté de Science Juridique de Mohammedia, Royaume du Maroc  
> **Thème :** *« Innovation, Leadership et Entrepreneuriat : la diaspora guinéenne à l'horizon Simandou 2040 »*  
> **Parrain d'Honneur :** M. Bakary DIABY  

[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.22-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15%2B-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6.x-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![React](https://img.shields.io/badge/React-19.x-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Brevo](https://img.shields.io/badge/Brevo-Transactional%20SMTP-0B996F?logo=brevo&logoColor=white)](https://www.brevo.com/)

---

## 📌 Présentation du Projet

La plateforme des **48 Heures de l'ASEGUIM** est une suite logicielle complète pour la gestion protocolaire, l'accréditation, le contrôle d'accès électronique par portique et la communication institutionnelle du Sommet annuel de l'Association des Stagiaires, Étudiants et Diplômés Guinéens de Mohammédia.

Elle centralise l'expérience des participants, des diplomates, des intervenants ministériels, des équipes de sécurité et des organisateurs.

---

## 🏗️ Architecture du Répertoire

```text
48h_Asegim/
├── Backend/                    # API REST Node.js & Moteur Transactionnel
│   ├── prisma/                 # Schéma PostgreSQL & Migrations Prisma
│   │   └── schema.prisma
│   ├── public/                 # Assets statiques officiels & SPA fallback
│   │   └── assets/             # Logos HD (aseguim_logo.jpeg, branding_guinee.jpg)
│   ├── scripts/                # Scripts utilitaires d'administration et de test
│   │   └── send_test_types.js  # Script de test des 6 types d'emails transactionnels
│   ├── src/
│   │   ├── app.js              # Point d'entrée serveur Express & Middlewares sécurité
│   │   ├── controllers/        # Contrôleurs métier (Admin, Auth, Participants)
│   │   ├── middleware/         # Auth JWT, RBAC (Admin/SuperAdmin), Validation Zod
│   │   ├── routes/             # Définition des endpoints REST
│   │   └── utils/
│   │       ├── mailer.js       # Dispatcher email universel (SMTP Brevo + API REST)
│   │       ├── audit.js        # Journalisation des événements de sécurité
│   │       └── validation.js   # Schémas de validation Zod
│   └── templates/brevo/        # Modèles d'emails HTML responsives pour Brevo
│
├── 48h_aseguim/                # Application Web Frontend (React + Vite)
│   ├── public/                 # Assets publics du site web
│   ├── src/
│   │   ├── components/         # Composants réutilisables (Header, Footer, Modales, PDF)
│   │   ├── pages/              # Pages applicatives (Home, Registration, Dashboard...)
│   │   └── services/           # Couche API client (Fetch + Gestion des JWT)
│   └── package.json
└── README.md                   # Documentation maîtresse du projet
```

---

## 🚀 Fonctionnalités Clés

### 1. Portail Public & Inscription Protocolaire
- **Landing Page Institutionnelle** : Présentation du Sommet, des tables rondes Simandou 2040, des intervenants d'honneur et du Parrain M. Bakary DIABY.
- **Accréditation en ligne** : Formulaire multi-catégories (VIP, Délégué, Panéliste, Média, Étudiant) avec génération instantanée d'un identifiant unique (`ASG26-XXXX`) et d'un QR code vectoriel.
- **Authentification OTP Sécurisée** : Vérification par code temporaire à 6 chiffres par email avant modification d'informations personnelles.

### 2. Moteur d'Emails Transactionnels Institutionnels (Brevo)
- **Charte Graphique Exécutive « White Letter »** : Rendu sobre, lisible et respectueux des standards diplomatiques (fond blanc pur, bordure 1px, zéro couleur saturée, typographie système sécurisée).
- **En-tête Officiel avec Double Logo** :
  - Gauche : Logo officiel de l'**ASEGUIM**
  - Droite : Emblème officiel du **Branding Guinée**
  - Intégrés en pièces jointes CID (`cid:aseguim_logo`, `cid:branding_guinee`) garantissant un affichage instantané sans blocage d'images.
- **Cycle Chronologique des Campagnes** :
  1. `[SÉCURITÉ]` Code d'authentification temporaire (OTP)
  2. `[ACCRÉDITATION]` Pass d'Accès VIP officiel avec Badge numérique intégré
  3. `[GESTION]` Identifiants d'opérateur Staff & Administration
  4. `[J-1]` Rappel protocolaire & Déroulé intégral des travaux (Jour 1 & Jour 2)
  5. `[JOUR J]` Notification en direct d'ouverture des portiques et coupe-file
  6. `[POST-SOMMET]` Actes officiels, Livre Blanc Simandou 2040 & Remerciements

### 3. Portail Staff & Contrôle d'Accès aux Portiques
- **Scanner QR Code en direct** via webcam/smartphone (`html5-qrcode`).
- **Émargement multi-jours** : Suivi distinct des présences pour la Journée 1 (27 Nov) et la Journée 2 (28 Nov).
- **Anti-fraude** : Détection des doublons et alertes visuelles/sonores instantanées.

### 4. Tableau de Bord Super-Administrateur
- **Indicateurs en temps réel** : Flux d'audience, taux d'émargement, répartition par délégation.
- **Export Registre Excel (.CSV)** en un clic pour les services du protocole.
- **Génération du Rapport Stratégique PDF** Haute Définition (`html2pdf.js`).
- **Gestion des Accès** : Création et réinitialisation de comptes Staff / Administrateurs avec sécurité 2FA TOTP.

---

## 🛠️ Stack Technique

| Composant | Technologie | Rôle |
| :--- | :--- | :--- |
| **Backend Runtime** | Node.js (v18+) | Moteur serveur asynchrone |
| **Framework Web** | Express.js | API RESTful & Middlewares |
| **ORM** | Prisma ORM | Modélisation et requêtage type-safe |
| **Base de Données** | PostgreSQL | Stockage persistant relationnel |
| **Frontend** | React 19 + Vite 8 | Interface utilisateur réactive |
| **Styling** | TailwindCSS + Inline Corporate | Design Responsive & mobile-first |
| **Emailing** | Brevo (SMTP Relay + REST API) | Envois transactionnels fiabilisés |
| **Sécurité** | Helmet, HPP, XSS-clean, Rate-limit | Protection contre les attaques web |

---

## ⚙️ Installation & Démarrage Local

### Prérequis
- [Node.js](https://nodejs.org/) (version 18 ou supérieure)
- [PostgreSQL](https://www.postgresql.org/) installé et démarré
- Un compte [Brevo](https://www.brevo.com/) pour les clés API / SMTP

### 1. Cloner le projet
```bash
git clone https://github.com/votre-compte/48h_Asegim.git
cd 48h_Asegim
```

### 2. Configuration du Backend
```bash
cd Backend
npm install
```

Créez un fichier `.env` dans le dossier `Backend/` :
```env
PORT=3000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:motdepasse@localhost:5432/aseguim?schema=public"

# Clés JWT
JWT_SECRET="votre_cle_secrete_jwt_robuste"
JWT_EXPIRES_IN="24h"

# Expéditeur des emails
MAIL_FROM_ADDRESS="votre-email@domaine.com"
MAIL_FROM_NAME="48 Heures de l'ASEGUIM Mohammédia"

# Relais SMTP Brevo
BREVO_SMTP_USER="votre-identifiant@smtp-brevo.com"
BREVO_API_KEY="votre-cle-smtp-ou-api-brevo"

# Configuration Frontend
FRONTEND_URL="http://localhost:5173"
```

Synchronisez la base de données et compilez le client Prisma :
```bash
npx prisma db push
npx prisma generate
```

Lancez le serveur backend :
```bash
npm start
# Le serveur écoute sur http://localhost:3000
```

### 3. Configuration du Frontend
Dans un nouveau terminal :
```bash
cd 48h_aseguim
npm install
npm run dev
# L'application est accessible sur http://localhost:5173
```

---

## 🧪 Tests & Vérification des Emails

Un script automatisé permet de tester l'envoi des 6 types d'emails transactionnels vers n'importe quelle adresse de test :

```bash
node Backend/scripts/send_test_types.js votre-email@exemple.com
```

---

## 📦 Déploiement en Production (Render / VPS)

1. **Backend** :
   - Commande de Build : `npm install && npx prisma generate`
   - Commande de Start : `node src/app.js`
   - Configurer les variables d'environnement dans le dashboard hébergeur.
2. **Frontend** :
   - Commande de Build : `npm run build`
   - Dossier de sortie : `dist` (servi directement en fallback SPA ou via CDN/Vercel).

---

## 📄 Licence & Droits

© 2026 **ASEGUIM** (Association des Stagiaires, Étudiants et Diplômés Guinéens de Mohammédia).  
Tous droits réservés. Développé pour la convention officielle des 48 Heures de l'ASEGUIM 2026.

