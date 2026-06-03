# VLR MANAGER - Fiche Technique et Documentation

VLR Manager est une application web métier développée pour la gestion administrative, financière et logistique des quartiers généraux (QG) de l'église Vase d'Honneur La Restauration (VLR). 

## 1. Architecture Globale

L'application suit une architecture Client-Serveur Serverless :
- **Frontend** : React.js (via Vite)
- **Backend / BaaS** : Supabase (PostgreSQL, Authentification, Realtime)
- **Hébergement** : Optimisé pour le Cloud.

L'interface est conçue pour être "Mobile-First" et "Responsive", car elle est fortement utilisée par les administrateurs sur smartphone pour copier des rapports directement vers WhatsApp. Elle utilise un système de navigation par **Sidebar** (Menu latéral) qui s'adapte dynamiquement selon le rôle de l'utilisateur.

## 2. Technologies Utilisées

### Frontend
- **React.js 18** : Bibliothèque principale pour la création d'interfaces utilisateurs dynamiques.
- **Vite** : Outil de build et serveur de développement ultra-rapide.
- **React Hooks** : Utilisation intensive de `useState`, `useEffect`, `useRef` pour la gestion de l'état local et des cycles de vie.
- **html2pdf.js** : Librairie côté client pour la génération de PDF directement depuis le DOM HTML.
- **CSS-in-JS (Inline Styles)** : Le système de design est centralisé via l'objet `C` (dans `constants.jsx`) contenant la palette de couleurs et les espacements.

### Backend (Supabase)
- **PostgreSQL** : Base de données relationnelle robuste.
- **Row Level Security (RLS)** : Sécurisation de l'accès aux données. Seuls les utilisateurs authentifiés peuvent lire/écrire. L'Admin National, par exemple, a des politiques (`policies`) lui permettant de lire toutes les données peu importe le QG.
- **Supabase Auth** : Gestion complète des utilisateurs (Email/Mot de passe).
- **Supabase Realtime** : Abonnements WebSockets (via `supabase.channel`) pour synchroniser en temps réel.

## 3. Structure du Projet

```text
frontend/
├── index.html            # Point d'entrée de l'application Web
├── package.json          # Dépendances Node.js
├── vite.config.js        # Configuration de Vite
└── src/
    ├── main.jsx          # Montage de l'application React
    ├── App.jsx           # Composant Racine, State global, Routage conditionnel par rôle
    ├── utils/
    │   └── constants.jsx # Palettes (C), Constantes métiers (QG_LIST, TYPES_OFFRANDES, rôles, menus de la Sidebar)
    ├── components/
    │   └── ui/
    │       └── index.jsx # Composants UI (Card, Btn, Inp, Sel, Tbl, Modal, StatCard)
    └── views/            # Vues et pages principales
        ├── Sidebar.jsx   # Menu de navigation intelligent
        ├── ArchivesView.jsx
        ├── FinancierDashboard.jsx
        ├── SecretariatDashboard.jsx
        ├── SuperAdminDash.jsx
        ├── SystemAdminView.jsx # Gestion des comptes et des accès
        └── ...
```

## 4. Modules Principaux et Fonctionnalités

### A. Gestion de l'Authentification et des Rôles
Le système gère plusieurs rôles majeurs via la table `profiles` :
- `super_admin` : Vue globale, gestion complète et actions destructives.
- `admin_national` : Méta-rôle pour superviser tous les QGs via un filtre global, en lecture seule.
- `admin_financier` : Gestion exclusive des finances (offrandes, rapports).
- `admin_secretariat` : Gestion exclusive des effectifs, évangélisations et rapports de groupes de maison (PGFC).
- `berger` : Responsable d'une cellule de maison, gère ses réunions.
- `baptise` / `utilisateur` : Simples accès en lecture ou saisie très restreinte.

L'authentification conditionne le routage dans `App.jsx` et le contenu du composant `Sidebar.jsx`.

### B. Module Finances
- **Saisie des Offrandes** : Gestion structurée par types (Standard, PGFC, Dîmes, etc.). Comprend une logique métier poussée (ex: le champ donateur n'est requis que le mercredi et dimanche, sauf pour les offrandes anonymes).
- **Rapports et Exports** : Génération de textes pré-formatés pour WhatsApp.
- **Gestion du Dimanche** : Vue spécifique permettant aux utilisateurs de saisir rapidement les offrandes du culte, avec un chronomètre.

### C. Module Secrétariat
- **Cultes 120** : Suivi des effectifs (Arrivée/Départ), conversions, rédédications.
- **Rapports PGFC** : Suivi des présences et offrandes des groupes de prière de maison.
- **Évangélisation** : Recensement des personnes approchées (Noms, contacts, suivi).

### D. Module Archives
Centralise les rapports de la semaine ou du mois avant réinitialisation.
- **Fonctionnement** : Lorsqu'un administrateur valide l'archivage, un objet JSON complet est généré et stocké dans la table `archives`.
- **Rendu** : L'archive contient la data brute. `ArchivesView.jsx` reconstruit le rendu HTML complexe pour la copie WhatsApp ou l'export PDF.

## 5. Flux de Données (Data Flow)

1. **Montage (`App.jsx`)** : 
   - Vérification de session (`supabase.auth.getSession`).
   - Requête massive de chargement initial.
   - Filtrage côté client selon le `QG` et le `rôle`. Pour l'Admin National, le filtre de QG est réactif (state `selectedQgAdmin`).
2. **Realtime** : 
   - Souscription aux tables `offrandes`, `evangelisations`, `notifications`. 
3. **Transmission (Props)** : 
   - Les données filtrées sont descendues vers les vues via les Props React.

## 6. Bonnes Pratiques de Développement du Codebase

- **Francisation complète** : Le code (variables, méthodes, composants) a été fortement francisé (ex: `offrandes`, `gererAjoutOffrande`) pour garantir l'appropriation par l'équipe métier francophone.
- **Composants Purs (UI)** : Les composants UI sont "stateless" et se basent sur les props.
- **Tolérance aux Pannes** : Gestion stricte des erreurs asynchrones avec `try...catch` autour de toutes les requêtes Supabase.
- **Mode Hors-ligne (Détection)** : Utilisation de `navigator.onLine` couplé à un écouteur d'événements `online/offline`.