const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, 'frontend', 'src', 'App.jsx');
let appContent = fs.readFileSync(appPath, 'utf8');

// Fix gererArchivageFinances
// Currently:
// if (type === "mois") { ... } else { ... setOffrandes(...) }
// We want to remove the else block completely.
appContent = appContent.replace(
  /\} else \{\s*await supabase\.from\("offerings"\)\.update\(\{ admin_archived: true \}\)\.eq\("qg", utilisateur\.qg\)\.eq\("semaine", WK\);\s*setOffrandes\(\(p\) => p\.map\(o => \(o\.qg === utilisateur\.qg && o\.semaine === WK\) \? \{ \.\.\.o, admin_archived: true \} : o\)\);\s*\}/g,
  `} else {
        // Le tableau ne doit pas se vider quand on cre une archive de semaine (demande utilisateur)
      }`
);

// Fix gererArchivageSecretariat
// Currently we have the newWeeklyLogic
const newWeeklyLogicRegex = /\} else \{\s*const evangIds = monthEvang\.map\(e => e\.id\);\s*const groupIds = monthGroupReports\.map\(e => e\.id\);\s*const cultIds = monthCultReports\.map\(e => e\.id\);\s*if \(evangIds\.length > 0\) await supabase\.from\("evang"\)\.update\(\{ admin_archived: true \}\)\.in\("id", evangIds\);\s*if \(groupIds\.length > 0\) await supabase\.from\("group_reports"\)\.update\(\{ admin_archived: true \}\)\.in\("id", groupIds\);\s*if \(cultIds\.length > 0\) await supabase\.from\("cult_reports"\)\.update\(\{ admin_archived: true \}\)\.in\("id", cultIds\);\s*setEvangelisations\(\(p\) => p\.map\(o => evangIds\.includes\(o\.id\) \? \{ \.\.\.o, admin_archived: true \} : o\)\);\s*setRapportsGroupes\(\(p\) => p\.map\(o => groupIds\.includes\(o\.id\) \? \{ \.\.\.o, admin_archived: true \} : o\)\);\s*\}/g;

appContent = appContent.replace(
  newWeeklyLogicRegex,
  `} else {
        // Le tableau ne doit pas se vider quand on cre une archive de semaine (demande utilisateur)
      }`
);

fs.writeFileSync(appPath, appContent, 'utf8');
console.log('Fixed App.jsx to NOT clear dashboard on weekly archive');
