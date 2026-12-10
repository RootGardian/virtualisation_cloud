# ⚙️ Backend API — 48 Heures de l'ASEGUIM 2026

Architecture serveur de l'application officielle des **48 Heures de l'ASEGUIM de Mohammédia** (Node.js, Express, PostgreSQL, Prisma ORM, Brevo).

---

## 📋 Table des Matières

- [1. Architecture Technique](#1-architecture-technique)
- [2. Variables d'Environnement](#2-variables-denvironnement)
- [3. Base de Données & Modélisation (Prisma)](#3-base-de-données--modélisation-prisma)
- [4. Moteur d'Emails Transactionnels (Brevo)](#4-moteur-demails-transactionnels-brevo)
- [5. Répertoire des Endpoints API](#5-répertoire-des-endpoints-api)
- [6. Sécurité & Bonnes Pratiques](#6-sécurité--bonnes-pratiques)
- [7. Commandes Utiles](#7-commandes-utiles)

---

## 1. Architecture Technique

```text
Backend/
├── prisma/
│   └── schema.prisma           # Modèles relationnels PostgreSQL & index de scalabilité
├── public/
│   ├── assets/                 # Images officielles (aseguim_logo.jpeg, branding_guinee.jpg)
│   └── index.html              # Fallback pour SPA routing
├── scripts/
│   └── send_test_types.js      # Script de test des 6 flux d'emails transactionnels
├── src/
│   ├── app.js                  # Point d'entrée de l'application, middlewares, cron & serveur
│   ├── controllers/
│   │   ├── adminController.js  # Gestion des participants, staff, exports et campagnes d'emails
│   │   ├── authController.js   # Authentification Admin / Staff (JWT & 2FA)
│   │   └── participantController.js # Inscriptions publiques, vérification & scans
│   ├── middleware/
│   │   ├── auth.js             # Vérification JWT et RBAC (Admin vs SuperAdmin)
│   │   └── validate.js         # Validation des payloads avec Zod
│   ├── routes/
│   │   ├── admin.js            # Routes sécurisées d'administration
│   │   ├── auth.js             # Routes de connexion, 2FA et OTP
│   │   └── participants.js     # Routes publiques d'inscription et scan staff
│   └── utils/
│       ├── audit.js            # Audit trail des opérations sensibles
│       ├── mailer.js           # Moteur universel d'email (SMTP + fallback REST API)
│       ├── reminders.js        # Utilitaires de relances & encouragements cron
│       └── validation.js       # Schémas Zod de validation des formulaires
└── templates/brevo/            # Gabarits HTML responsives des emails pour Brevo
```

---

## 2. Variables d'Environnement

Créez un fichier `.env` à la racine de `Backend/` :

```env
# Port du serveur Express
PORT=3000
NODE_ENV=production

# Chaîne de connexion PostgreSQL
DATABASE_URL="postgresql://utilisateur:motdepasse@localhost:5432/aseguim?schema=public"

# Sécurité JWT
JWT_SECRET="votre_cle_secrete_tres_securisee"
JWT_EXPIRES_IN="24h"

# Expéditeur officiel
MAIL_FROM_ADDRESS="contact@48h-aseguim.org"
MAIL_FROM_NAME="48 Heures de l'ASEGUIM Mohammédia"

# Relais SMTP Brevo
BREVO_SMTP_USER="votre-identifiant@smtp-brevo.com"
BREVO_API_KEY="votre-cle-smtp-ou-api-brevo"

# URL du Frontend pour CORS et liens d'action
FRONTEND_URL="http://localhost:5173"
```

---

## 3. Base de Données & Modélisation (Prisma)

Le schéma PostgreSQL dans [prisma/schema.prisma](file:///c:/Users/alber/OneDrive%20-%20Ynov/Documents/GitHub/48h_Asegim/Backend/prisma/schema.prisma) intègre des **index composites de performance** pour absorber les pics de charge le Jour J :

- **`Participant`** :
  - Clés uniques : `email`, `qrCodeToken`.
  - Index de recherche : `isCheckedIn`, `registrationStatus`, `telephone`, `createdAt`.
  - Flags de suivi des campagnes : `programEmailSent`, `jourJEmailSent`, `feedbackEmailSent`.
- **`CheckIn`** :
  - Clé unique composite `@@unique([participantId, scanDate])` garantissant l'unicité de l'émargement par journée.
- **`Admin` & `Staff`** :
  - Comptes avec hachage bcrypt, obligation de changement de mot de passe à la première connexion, support 2FA TOTP (`twoFactorSecret`, `twoFactorEnabled`).
- **`AuditLog`** :
  - Indexation sur `action` et `createdAt` pour consultation rapide des journaux d'audit.

---

## 4. Moteur d'Emails Transactionnels (Brevo)

Le module [mailer.js](file:///c:/Users/alber/OneDrive%20-%20Ynov/Documents/GitHub/48h_Asegim/Backend/src/utils/mailer.js) gère l'ensemble des envois protocolaires :

- **Double Transporteur** :
  1. Relais SMTP Brevo via `nodemailer` (port 587 avec STARTTLS).
  2. Fallback automatique vers l'API REST v3 (`POST https://api.brevo.com/v3/smtp/email`) en cas d'indisponibilité du port SMTP.
- **Attachements CID Universels** :
  - Le logo officiel de l'ASEGUIM (`aseguim_logo.jpeg`) et le Branding Guinée (`branding_guinee.jpg`) sont automatiquement injectés en pièces jointes CID (`cid:aseguim_logo`, `cid:branding_guinee`) dans chaque email.
- **Campagnes Chronologiques Idempotentes** :
  - `sendProgramEmail` : Programme officiel des 2 jours (J-1).
  - `sendEncouragementEmail` : Ouverture des portiques et pass QR (Jour J).
  - `sendFeedbackEmail` : Actes du sommet, Livre Blanc et remerciements (Post-Événement).

---

## 5. Répertoire des Endpoints API

### Authentification & Sécurité (`/api`)
| Méthode | Route | Description | Accès |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/login` | Connexion Staff / Admin | Public (Rate-limited) |
| `POST` | `/api/otp/request` | Demande d'un code OTP temporaire | Public |
| `POST` | `/api/otp/verify` | Vérification du code OTP | Public |
| `POST` | `/api/register` | Inscription & délivrance du badge | Public |

### Contrôle d'Accès Staff (`/api/staff`)
| Méthode | Route | Description | Accès |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/staff/scan` | Émargement d'un QR code pour la date courante | Staff / Admin |
| `POST` | `/api/staff/resend-badge/:id` | Renvoi d'un badge par email sur site | Staff / Admin |

### Administration Stratégique (`/api/admin`)
| Méthode | Route | Description | Accès |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/export` | Téléchargement du registre complet en CSV | SuperAdmin |
| `POST` | `/api/admin/send-program` | Diffusion du programme officiel J-1 | SuperAdmin |
| `POST` | `/api/admin/send-jour-j` | Notification en direct d'ouverture des accès | SuperAdmin |
| `POST` | `/api/admin/send-feedback` | Diffusion des actes et remerciements | SuperAdmin |
| `GET` | `/api/admin/audit-logs` | Consultation du journal d'audit de sécurité | Admin |
| `GET / POST` | `/api/admin/staff` | Liste et création d'opérateurs staff | Admin |
| `GET / POST` | `/api/admin/admins` | Gestion des comptes administrateurs | SuperAdmin |

---

## 6. Sécurité & Bonnes Pratiques

- **Helmet & CSP** : Configuration stricte autorisant uniquement les origines fiables pour les scripts, images et WebSockets.
- **Anti-Brute Force** : Rate-limiting drastique sur les routes d'authentification (`/api/login`, `/api/register`, `/api/otp`).
- **Prévention HTTP Parameter Pollution (HPP)** & **Sanitization XSS** intégrées.
- **CORS restreint** aux domaines pré-autorisés en production et aux origines Render officielles.

---

## 7. Commandes Utiles

```bash
# Lancer les migrations / synchronisation de schéma
npx prisma db push

# Régénérer le client Prisma
npx prisma generate

# Ouvrir Prisma Studio (explorateur de données local)
npx prisma studio

# Tester l'envoi de tous les types d'emails transactionnels
node scripts/send_test_types.js votre-email@domaine.com
```
