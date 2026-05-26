const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'frontend', 'src');

const dict = {
  "\\buser\\b": "utilisateur",
  "\\bsetUser\\b": "setUtilisateur",
  "\\buserId\\b": "idUtilisateur",
  "\\bactiveTab\\b": "ongletActif",
  "\\bsetActiveTab\\b": "setOngletActif",
  "\\bsearch\\b": "recherche",
  "\\bsetSearch\\b": "setRecherche",
  "\\bexpanded\\b": "elementsDeplies",
  "\\bsetExpanded\\b": "setElementsDeplies",
  "\\bshowArchiveForm\\b": "afficherFormulaireArchive",
  "\\bsetShowArchiveForm\\b": "setAfficherFormulaireArchive",
  "\\barchiveName\\b": "nomArchive",
  "\\bsetArchiveName\\b": "setNomArchive",
  "\\barchiveType\\b": "typeArchive",
  "\\bsetArchiveType\\b": "setTypeArchive",
  "\\btouchStart\\b": "debutToucher",
  "\\bsetTouchStart\\b": "setDebutToucher",
  "\\btouchEnd\\b": "finToucher",
  "\\bsetTouchEnd\\b": "setFinToucher",
  "\\bisSidebarOpen\\b": "menuLateralOuvert",
  "\\bsetIsSidebarOpen\\b": "setMenuLateralOuvert",
  "\\bdefaultTab\\b": "ongletParDefaut",
  "\\bcanSeeFinances\\b": "peutVoirFinances",
  "\\bcanSeeSecretariat\\b": "peutVoirSecretariat",
  "\\btabArchives\\b": "archivesDeLOnglet",
  "\\bmyArchives\\b": "mesArchives",
  "\\bhandleDoArchive\\b": "gererCreationArchive",
  "\\bhandleArchiveFinances\\b": "gererArchivageFinances",
  "\\bhandleArchiveSecretariat\\b": "gererArchivageSecretariat",
  "\\bhandleResetUserWeek\\b": "gererReinitialisationSemaineUtilisateur",
  "\\bhandleAddOffering\\b": "gererAjoutOffrande",
  "\\bhandleDeleteOffering\\b": "gererSuppressionOffrande",
  "\\bhandleEditOffering\\b": "gererModificationOffrande",
  "\\bhandleAddMember\\b": "gererAjoutMembre",
  "\\bhandleDeleteMember\\b": "gererSuppressionMembre",
  "\\bhandleAddNotif\\b": "gererAjoutNotification",
  "\\bhandleDeleteNotif\\b": "gererSuppressionNotification",
  "\\bhandleUpdateNotifDate\\b": "gererMiseAJourDateNotification"
};

// Edge cases where we must restore English for Supabase APIs and DB Columns
const restores = [
  { target: /session\.utilisateur/g, replacement: 'session.user' },
  { target: /idUtilisateur(?=\s*(===|!==|==|!=))/g, replacement: 'userId' },
  { target: /eq\("idUtilisateur"/g, replacement: 'eq("userId"' },
  { target: /eq\('idUtilisateur'/g, replacement: "eq('userId'" },
  { target: /or\(`idUtilisateur/g, replacement: "or(`userId" },
  { target: /idUtilisateur:/g, replacement: 'userId:' }
];

function processDirectory(directory) {
  const files = fs.readdirSync(directory);
  for (const file of files) {
    const fullPath = path.join(directory, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.jsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      for (const [key, value] of Object.entries(dict)) {
        const regexStr = key.replace(/\\\\/g, '\\\\');
        const regex = new RegExp(regexStr, 'g');
        content = content.replace(regex, value);
      }
      
      restores.forEach(({ target, replacement }) => {
        content = content.replace(target, replacement);
      });
      
      fs.writeFileSync(fullPath, content, 'utf8');
    }
  }
}

processDirectory(srcDir);
