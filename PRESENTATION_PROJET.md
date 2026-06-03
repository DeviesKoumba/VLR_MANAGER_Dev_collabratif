# Présentation Simple de VLR MANAGER

Pour comprendre le projet très simplement, imaginez que **VLR MANAGER** est comme le bureau central virtuel de l'église. Il est divisé en plusieurs "départements" qui discutent entre eux en temps réel. 

Voici l'explication du projet, découpée en 4 grandes parties faciles à comprendre :

## 1. La Fondation : La Base de Données (Le Cerveau)
L'application utilise un outil appelé **Supabase**. C'est le grand coffre-fort où tout est stocké. 
* **Sécurité** : C'est lui qui gère les mots de passe et vérifie qui a le droit d'entrer.
* **Magie du "Temps Réel"** : Si un financier à Rabat ajoute une offrande, le Super Admin ou l'Admin National verra le chiffre se mettre à jour sur son écran *immédiatement*, sans même avoir besoin de rafraîchir la page !

## 2. Les Acteurs : Le système de rôles (Qui fait quoi ?)
Quand quelqu'un se connecte, l'application vérifie son badge (son rôle) et adapte son **Menu Latéral** et les pages affichées :
* **👑 Super Admin** : Le directeur général. Il voit tout, dans tous les QG. Il peut archiver, gérer les utilisateurs et réinitialiser les données.
* **🌍 Admin National** : Le superviseur pays. Il n'appartient à aucun QG fixe. Grâce à un sélecteur dans son menu, il bascule instantanément d'un QG à un autre (Fès, Rabat, etc.) pour consulter les finances, le secrétariat, et gérer les accès, sans pouvoir modifier ou archiver directement les données.
* **💰 Admin Financier** : Le trésorier du QG. Son écran ne montre que l'argent. Il gère les offrandes, les catégories, et génère les bilans financiers.
* **📝 Admin Secrétariat** : Le greffier du QG. Il ne voit pas l'argent. Son rôle est de compter les présences (Cultes 120), d'enregistrer les nouvelles âmes (évangélisation) et de faire le suivi des membres.
* **🛡️ Berger** : Responsable d'une cellule de maison (PGFC). Il saisit les présences et les offrandes spécifiques de son groupe de prière.
* **👤 Baptisé / Utilisateur** : Des membres qui aident. Ils ont un accès très limité, par exemple juste pour saisir les offrandes générales ou consulter leurs récaps.

## 3. Les 3 Grands Piliers (L'interface visuelle)
Le projet est divisé en 3 piliers principaux :

### A. Le Pilier Finances 💵
Ici, on enregistre l'argent. La fonctionnalité "phare" est le **Gestionnaire du Dimanche**, qui permet de saisir l'argent en direct à la fin du culte avec un chronomètre. Le système intelligent sait, par exemple, qu'il ne faut demander le nom du donateur que les mercredis et dimanches, tout en gardant certaines offrandes strictement anonymes. Ensuite, le système calcule tout tout seul et prépare un texte parfait prêt à être copié sur WhatsApp.

### B. Le Pilier Secrétariat 📖
Ici, on s'occupe de l'humain. On y note combien de personnes sont venues, combien ont donné leur vie à Christ (conversions), et on y suit les groupes de prière dans les maisons (les PGFC). C'est aussi là qu'on gère la liste de contacts pour l'évangélisation.

### C. Le Pilier Archives 🗄️
C'est la mémoire de l'église. À la fin de la semaine ou du mois, quand les responsables ont fini leurs comptes, ils cliquent sur "Archiver". Le système prend une "photo" des données, les fige, et vide les compteurs pour commencer une nouvelle semaine à zéro. Ces archives restent stockées à vie et peuvent être transformées en PDF.

## 4. Comment le code est organisé ? (Pour les techniciens)
Si un jour un développeur ouvre les fichiers, voici ce qu'il verra :
* **`App.jsx`** : Le chef d'orchestre. C'est lui qui vérifie qui est connecté, charge les données, et gère les filtres globaux (comme le choix du QG pour l'Admin National).
* **`Sidebar.jsx`** : Le menu de navigation intelligent sur la gauche de l'écran, qui s'adapte au rôle de chacun.
* **`constants.jsx`** : Le fichier des réglages. C'est là que sont définies les rôles, les menus, les QG et les types d'offrandes.
* **Le dossier `views/` & `components/`** : Les pages et les "petits legos" réutilisables (boutons, cartes).

---
**En résumé** : **VLR MANAGER** est une application sur-mesure, moderne, sécurisée et très rapide, qui sépare parfaitement l'argent et l'humain, pour que chaque responsable de l'église ne se concentre que sur sa mission.
