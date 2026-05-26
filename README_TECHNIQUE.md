# VLR MANAGER - Fiche Technique et Documentation

VLR Manager est une application web métier développée pour la gestion administrative, financière et logistique des quartiers généraux (QG) de l'église Vase d'Honneur La Restauration (VLR). 

## 1. Architecture Globale

L'application suit une architecture Client-Serveur Serverless :
- **Frontend** : React.js (via Vite)
- **Backend / BaaS** : Supabase (PostgreSQL, Authentification, Realtime)
- **Hébergement** : (Optionnel, généralement Vercel ou Netlify pour le frontend, Supabase Cloud pour la BDD).

L'interface est conçue pour être "Mobile-First" et "Responsive", car elle est fortement utilisée par les administrateurs sur smartphone pour copier des rapports directement vers WhatsApp.

## 2. Technologies Utilisées

### Frontend
- **React.js 18** : Bibliothèque principale pour la création d'interfaces utilisateurs dynamiques.
- **Vite** : Outil de build et serveur de développement ultra-rapide.
- **React Hooks** : Utilisation intensive de `useState`, `useEffect`, `useRef` pour la gestion de l'état local et des cycles de vie.
- **html2pdf.js** : Librairie côté client pour la génération de PDF directement depuis le DOM HTML (utilisée dans le module Archives et Rapports).
- **CSS-in-JS (Inline Styles)** : Le système de design est centralisé via l'objet `C` (dans `constants.jsx`) contenant la palette de couleurs et les espacements.

### Backend (Supabase)
- **PostgreSQL** : Base de données relationnelle robuste.
- **Row Level Security (RLS)** : Sécurisation de l'accès aux données. Seuls les utilisateurs authentifiés peuvent lire/écrire.
- **Supabase Auth** : Gestion complète des utilisateurs (Email/Mot de passe).
- **Supabase Realtime** : Abonnements WebSockets (via `supabase.channel`) pour synchroniser en temps réel les offrandes, les notifications, et les statistiques inter-écrans sans rechargement.

## 3. Structure du Projet

```text
frontend/
├── index.html            # Point d'entrée de l'application Web
├── package.json          # Dépendances Node.js
├── vite.config.js        # Configuration de Vite
└── src/
    ├── main.jsx          # Montage de l'application React
    ├── App.jsx           # Composant Racine, State global, Routage conditionnel, Abonnements Realtime
    ├── utils/
    │   └── constants.jsx # Fichier névralgique : Palettes (C), Constantes métiers (QG_LIST, TYPES_OFFRANDES), fonctions utilitaires (fmtM, calculs de date, exportPDF).
    ├── components/
    │   └── ui/
    │       └── index.jsx # Composants UI réutilisables (Card, Btn, Inp, Sel, Tbl, Modal, StatCard)
    └── views/            # Vues et pages principales
        ├── ArchivesView.jsx
        ├── FinancierDashboard.jsx
        ├── SecretariatDashboard.jsx
        ├── SuperAdminDash.jsx
        ├── Login.jsx
        └── ...
```

## 4. Modules Principaux et Fonctionnalités

### A. Gestion de l'Authentification et des Rôles
Le système gère 4 rôles majeurs via la table `profiles` ou la table `users` :
- `super_admin` : Vue globale sur tous les QGs, gestion des utilisateurs, effacement complet.
- `admin_financier` : Gestion exclusive des finances (offrandes, rapports financiers journaliers/hebdomadaires).
- `admin_secretariat` : Gestion exclusive des effectifs, évangélisations et rapports de groupes de maison (PGFC).
- `user` : Saisie restreinte des offrandes pour un dimanche, ou des évangélisations, sans droits d'édition globaux.

L'authentification conditionne le routage dans `App.jsx` qui sert de contrôleur central (`vueActive`).

### B. Module Finances
- **Saisie des Offrandes** : Gestion structurée par types (Standard, PGFC, Dîmes, etc.).
- **Rapports et Exports** : Génération de textes pré-formatés pour WhatsApp (calculs dynamiques des totaux et conversions Dirhams `MAD` -> Francs CFA `FCFA`).
- **Gestion du Dimanche** : Vue spécifique permettant aux utilisateurs de saisir rapidement les offrandes du culte, avec un chronomètre intégré et gestion des notifications d'approbation par le financier.

### C. Module Secrétariat
- **Cultes 120** : Suivi des effectifs (Arrivée/Départ), conversions, rédédications.
- **Rapports PGFC** : Suivi des présences et offrandes des groupes de prière de maison.
- **Évangélisation** : Recensement des personnes approchées (Noms, contacts, suivi).

### D. Module Archives
Centralise les rapports de la semaine ou du mois avant réinitialisation.
- **Fonctionnement** : Lorsqu'un administrateur valide l'archivage, les lignes en base passent avec un drapeau `admin_archived = true`, et un objet JSON complet est généré et stocké dans la table `archives`.
- **Rendu** : L'archive contient la data brute. `ArchivesView.jsx` reconstruit le rendu HTML complexe de la donnée figée pour la copie WhatsApp ou l'export PDF via `html2pdf.js`.

## 5. Flux de Données (Data Flow)

1. **Montage (`App.jsx`)** : 
   - Vérification de session (`supabase.auth.getSession`).
   - Requête massive de chargement initial (fetch des offrandes, évangélisations, membres, archives).
   - Filtrage côté client selon le `QG` et le `rôle` de l'utilisateur.
2. **Realtime** : 
   - Souscription aux tables `offrandes`, `evangelisations`, `notifications`. 
   - Sur un événement (`INSERT`, `UPDATE`, `DELETE`), le state React global est mis à jour instantanément.
3. **Transmission (Props)** : 
   - Les données sont descendues vers les vues (`FinancierDashboard`, `ArchivesView`, etc.) par le biais des Props React.

## 6. Bonnes Pratiques de Développement du Codebase

- **Francisation complète** : Le code (variables, méthodes, composants) a été fortement francisé (ex: `offrandes`, `gererAjoutOffrande`, `afficherAlerte`) pour garantir l'appropriation par l'équipe métier francophone.
- **Composants Purs (UI)** : Les composants UI (`Btn`, `Card`) dans `components/ui/index.jsx` sont "stateless" et se basent sur les props.
- **Tolérance aux Pannes** : Gestion stricte des erreurs asynchrones avec `try...catch` autour de toutes les requêtes Supabase, et retours visuels à l'utilisateur (composant `<Alert />` globalisé dans `App.jsx`).
- **Mode Hors-ligne (Détection)** : Utilisation de `navigator.onLine` couplé à un écouteur d'événements `online/offline` pour alerter l'utilisateur et désactiver les soumissions si internet coupe.