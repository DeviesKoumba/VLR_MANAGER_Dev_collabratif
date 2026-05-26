# Présentation Simple de VLR MANAGER

Pour comprendre le projet très simplement, imaginez que **VLR MANAGER** est comme le bureau central virtuel de l'église. Il est divisé en plusieurs "départements" qui discutent entre eux en temps réel. 

Voici l'explication du projet, découpée en 4 grandes parties faciles à comprendre :

## 1. La Fondation : La Base de Données (Le Cerveau)
L'application utilise un outil appelé **Supabase**. C'est le grand coffre-fort où tout est stocké. 
* **Sécurité** : C'est lui qui gère les mots de passe et vérifie qui a le droit d'entrer.
* **Magie du "Temps Réel"** : Si un financier à Rabat ajoute une offrande, le Super Admin à Casablanca verra le chiffre se mettre à jour sur son écran *immédiatement*, sans même avoir besoin de rafraîchir la page !

## 2. Les Acteurs : Le système de rôles (Qui fait quoi ?)
Quand quelqu'un se connecte, l'application vérifie son badge (son rôle) et ne lui montre que ce qu'il a le droit de voir :
* **👑 Super Admin** : Le directeur. Il voit tout, dans tous les QG (Quartiers Généraux). Il peut gérer les utilisateurs et réinitialiser les données.
* **💰 Admin Financier** : Le trésorier. Son écran ne montre que l'argent. Il gère les offrandes, les catégories, et génère les bilans financiers.
* **📝 Admin Secrétariat** : Le greffier. Il ne voit pas l'argent. Son rôle est de compter les présences (Cultes 120, cellules PGFC), d'enregistrer les nouvelles âmes (évangélisation) et de faire le suivi des membres.
* **👤 Utilisateur (User)** : Un membre qui aide. Il a un accès très limité, par exemple juste pour saisir les offrandes pendant le culte du dimanche, sans pouvoir effacer les historiques.

## 3. Les 3 Grands Piliers (L'interface visuelle)
Le projet est divisé en 3 piliers principaux :

### A. Le Pilier Finances 💵
Ici, on enregistre l'argent (Dîmes, Offrandes prophétiques, etc.). La fonctionnalité "phare" est le **Gestionnaire du Dimanche**, qui permet de saisir l'argent en direct à la fin du culte avec un chronomètre. Ensuite, le système calcule tout tout seul et prépare un texte parfait (avec la conversion Dirhams / Francs CFA) prêt à être copié sur WhatsApp.

### B. Le Pilier Secrétariat 📖
Ici, on s'occupe de l'humain. On y note combien de personnes sont venues, combien ont donné leur vie à Christ (conversions), et on y suit les groupes de prière dans les maisons (les PGFC). C'est aussi là qu'on gère la liste de contacts pour l'évangélisation.

### C. Le Pilier Archives 🗄️
C'est la mémoire de l'église. À la fin de la semaine ou du mois, quand les responsables ont fini leurs comptes, ils cliquent sur "Archiver". Le système prend une "photo" des données, les fige, et vide les compteurs de la page d'accueil pour commencer une nouvelle semaine à zéro. Ces archives restent stockées à vie et peuvent être transformées en PDF ou copiées pour WhatsApp à tout moment.

## 4. Comment le code est organisé ? (Pour les techniciens)
Si un jour un développeur ouvre les fichiers, voici ce qu'il verra :
* **`App.jsx`** : Le chef d'orchestre. C'est lui qui vérifie qui est connecté et qui charge les données depuis la base de données.
* **`constants.jsx`** : Le fichier des réglages. C'est là que sont définies les couleurs de l'application, les noms des QG, les types d'offrandes et la conversion monétaire.
* **Le dossier `views/`** : Ce sont les différentes "pages" de l'application (la page Archive, la page de Connexion, les Tableaux de bord, etc.).
* **Le dossier `components/`** : Ce sont les "petits legos" réutilisables (un bouton, une carte, un champ de texte) pour que l'application garde toujours le même beau design partout.

---
**En résumé** : **VLR MANAGER** est une application sur-mesure, moderne et très rapide, qui sépare parfaitement l'argent et l'humain, pour que chaque responsable de l'église ne se concentre que sur sa mission, depuis son téléphone ou son ordinateur.
