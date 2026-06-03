# ⛪ Eglise GMS - Système de Gestion Global (VLR MANAGER)

Bienvenue dans le dépôt du système de gestion de l'église GMS (Projet VLR MANAGER). Cette application permet de gérer de manière centralisée les finances, les rapports d'évangélisation, les cultes de maison (PGFC) et la communication (notifications push) à l'échelle de tous les Quartiers Généraux (QG) de l'église.

## 🌟 Fonctionnalités Principales

1. **Gestion Financière**
   - Saisie quotidienne des offrandes (Dîmes, Compassion, Actions de Grâces, etc.).
   - Filtrage intelligent : Le nom du donateur n'est requis que le Mercredi et le Dimanche (sauf offrandes anonymes).
   - Tableaux de bord récapitulatifs (Journalier, Hebdomadaire, Mensuel).
   - Export PDF automatique des rapports financiers.
   - Système de "Validation" et d'archivage.

2. **Évangélisation et Petits Groupes (PGFC)**
   - Remplissage des rapports de sorties d'évangélisation (Âmes gagnées, Personnes touchées).
   - Suivi des présences aux cellules de maison par les **Bergers** (Nouveaux, Invités, Membres réguliers).
   - Cumuls automatiques pour les rapports administratifs mensuels.

3. **Supervision Nationale et Globale**
   - **Admin National** : Peut naviguer à travers tous les QGs (Fès, Rabat, Meknès, Casablanca) via un sélecteur dans son menu latéral, accédant aux tableaux de bord financiers, au secrétariat, et à la gestion des utilisateurs et codes d'accès.
   - **Super Admin** : Vue ultra-globale, accès complet aux archives et actions destructives ou de réinitialisation.

4. **Système de Notifications Temps Réel**
   - Envoi de messages push ciblés (à un QG, à un rôle spécifique, ou à toute l'église).
   - Gestion des badges de notifications.
   
5. **Fonctionnement Hors-Ligne (Offline First)**
   - Les utilisateurs peuvent saisir des données même sans connexion Internet.
   - Synchronisation automatique avec le Cloud (Supabase) dès que le réseau est de retour.

## 🏗️ Architecture Technique (Monorepo)

Le projet est structuré sous forme de Monorepo (Workspaces npm) pour séparer proprement la logique métier :

- **`/frontend`** : L'application utilisateur écrite en React (Vite). Utilise Capacitor pour le déploiement mobile (Android/iOS).
- **`/backend`** : (À venir) Fonctions Edge Supabase pour les calculs lourds ou la sécurité.
- **`/db`** : Configuration et schémas SQL pour la base de données Supabase, avec des politiques RLS pointues (Role Level Security).
- **`/packages`** : Dossier prévu pour le code partagé (types, utilitaires communs).

### Stack Technologique
- **Frontend** : React 19, Vite, CSS Vanilla (Architecture modulaire, menu latéral responsive).
- **Backend / BDD** : Supabase (PostgreSQL, Realtime WebSockets, Authentification).
- **Mobile** : Capacitor (FileSystem, Share, Push Notifications).
- **Exports** : `html2pdf.js` couplé aux API natives pour les exports sur téléphone.

## 🚀 Installation et Lancement

### Prérequis
- [Node.js](https://nodejs.org/) (version 18+)
- Un compte Supabase (avec les clés URL et ANON)

### Démarrage Rapide

1. Cloner le projet :
   ```bash
   git clone https://github.com/DeviesKoumba/Projet-VLR-MANAGER.git
   cd eglise-gms
   ```

2. Installer toutes les dépendances (depuis la racine du Monorepo) :
   ```bash
   npm install
   ```

3. Configurer l'environnement :
   Créer un fichier `.env` dans le dossier `frontend` avec vos clés Supabase :
   ```env
   VITE_SUPABASE_URL=votre_url_supabase
   VITE_SUPABASE_ANON_KEY=votre_cle_anon
   ```

4. Lancer le serveur de développement :
   ```bash
   npm run dev -w frontend
   ```

## 🛠️ Contribution & Règles de Code

Ce projet est maintenu par une équipe francophone. Pour faciliter la collaboration :
- **Variables et Fonctions** : Elles sont majoritairement nommées en français (ex: `offrandes`, `gererAjout`, `estEnLigne`).
- **Composants** : Les composants React utilisent le PascalCase en français (ex: `Sidebar`).
- **Base de données** : Par mesure de sécurité et de standardisation, les noms des tables SQL restent en anglais (`offerings`, `evang`, `notifs`).

> **Note aux développeurs** : Avant de pousser vos modifications, assurez-vous que la commande `npm run build -w frontend` s'exécute sans erreur.