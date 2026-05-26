const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'frontend', 'src', 'views');

const descriptions = {
  "ArchivesView.jsx": "Gère l'affichage, la recherche et la création des archives des rapports (Finances et Secrétariat). Permet aussi l'exportation en PDF.",
  "BergerGroupe.jsx": "Vue destinée aux bergers de groupe pour consulter leurs rapports et les performances de leur groupe de maison.",
  "BergerGroupReportForm.jsx": "Formulaire permettant à un berger de soumettre son rapport PGFC (Présences, Offrandes, etc.) pour une semaine donnée.",
  "EvangelizationAdminView.jsx": "Tableau de bord administratif pour consulter toutes les évangélisations enregistrées dans le QG, avec options de filtrage.",
  "EvangelizationUserView.jsx": "Interface permettant aux fidèles de déclarer leurs évangélisations personnelles de la semaine.",
  "FinanceMonthlyReport.jsx": "Génère un rapport financier mensuel consolidé, montrant les entrées semaine par semaine pour le QG courant.",
  "FinancierDashboard.jsx": "Tableau de bord de l'administrateur financier. Affiche les statistiques globales, les bilans par catégories et permet de contrôler les entrées.",
  "FinancierRecap.jsx": "Vue de récapitulation détaillée pour les finances, montrant chaque transaction, permettant de filtrer par date ou type.",
  "GroupReportCard.jsx": "Composant d'interface (Carte) affichant le résumé visuel d'un rapport de groupe de maison.",
  "Login.jsx": "Page d'authentification. Gère la connexion, la vérification du mot de passe et l'attribution de la session utilisateur.",
  "MembersView.jsx": "Gestion du répertoire des membres de l'église (ajout, modification, recherche et filtrage par statut).",
  "NotifPanel.jsx": "Panneau latéral ou modal affichant les notifications en temps réel pour l'utilisateur. Permet de marquer comme lu ou supprimer.",
  "OfferingForm.jsx": "Formulaire d'enregistrement des offrandes et dîmes. Gère la validation des montants, catégories et le mode hors-ligne.",
  "ReportView.jsx": "Interface de génération et de visualisation de rapports détaillés sur les offrandes, avec totaux dynamiques.",
  "SecretariatControlReport.jsx": "Rapport de contrôle spécifique au secrétariat, permettant de vérifier la présence et l'exactitude des données.",
  "SecretariatCumulativeReport.jsx": "Génère le bilan cumulatif du secrétariat (Cultes, Groupes, Évangélisation) avec génération de PDF.",
  "SecretariatDashboard.jsx": "Tableau de bord principal de l'administration du secrétariat. Résume les activités, membres et rapports de groupes.",
  "SecretariatGlobalRegister.jsx": "Registre global du secrétariat pour la consultation croisée des données spirituelles des membres.",
  "SecretariatGroupReportsView.jsx": "Vue administrateur centralisant tous les rapports de groupes de maison soumis par les bergers, pour validation.",
  "SendReminder.jsx": "Interface permettant aux administrateurs d'envoyer des notifications et rappels (WhatsApp ou in-app) aux membres ou responsables.",
  "Sidebar.jsx": "Composant de navigation latérale. Adapte les menus en fonction du rôle de l'utilisateur (Admin, Berger, Financier, etc.).",
  "SundayManagement.jsx": "Interface de saisie et de suivi du rapport de culte dominical (Arrivées, Départs, Conversions, Redédicaces).",
  "SundaySendMessage.jsx": "Outil d'envoi de messages de bienvenue automatiques aux nouveaux venus ou convertis du culte de dimanche.",
  "SuperAdminDash.jsx": "Tableau de bord de supervision globale pour le Super Administrateur. Permet d'avoir une vue d'ensemble sur l'application.",
  "SuperAdminUsersView.jsx": "Interface de gestion des comptes utilisateurs, attributions de rôles, et gestion des accès sécurisés.",
  "UserAppDashboard.jsx": "Tableau de bord standard pour les utilisateurs normaux (fidèles). Affiche leurs statistiques personnelles et raccourcis.",
  "UserRecap.jsx": "Vue de récapitulation hebdomadaire pour un utilisateur, lui permettant de valider et réinitialiser sa semaine."
};

function processDirectory(directory) {
  const files = fs.readdirSync(directory);
  for (const file of files) {
    const fullPath = path.join(directory, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.jsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      const desc = descriptions[file];
      if (desc && !content.includes(desc)) {
        content = content.replace(
          "Les variables d'etat, props et methodes principales ont ete francisees.",
          `Les variables d'etat, props et methodes principales ont ete francisees.\n * \n * DESCRIPTION DU COMPOSANT :\n * ${desc}\n * Ce composant a été abondamment commenté pour en faciliter la compréhension par l'équipe de développement.`
        );
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log('Added comments to ' + file);
      }
    }
  }
}

processDirectory(srcDir);

// App.jsx also gets a huge explanation
const appPath = path.join(__dirname, 'frontend', 'src', 'App.jsx');
let appContent = fs.readFileSync(appPath, 'utf8');
if (!appContent.includes("DESCRIPTION DE L'APPLICATION")) {
  appContent = appContent.replace(
    "Les variables d'etat, props et methodes principales ont ete francisees.",
    `Les variables d'etat, props et methodes principales ont ete francisees.
 * 
 * DESCRIPTION DE L'APPLICATION :
 * App.jsx est le coeur de l'application VLR MANAGER.
 * Il gère :
 * 1. L'état global (offrandes, membres, évangélisations, archives)
 * 2. L'authentification (Supabase Auth)
 * 3. La synchronisation en Temps Réel (PostgreSQL Changes)
 * 4. Le routeur principal (Affichage dynamique des Vues selon le rôle)`
  );
  fs.writeFileSync(appPath, appContent, 'utf8');
}
