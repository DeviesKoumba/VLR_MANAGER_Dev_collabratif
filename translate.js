const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'frontend', 'src');

const dict = {
  "\\\\bofferings\\\\b": "offrandes",
  "\\\\bsetOfferings\\\\b": "setOffrandes",
  "\\\\badminOfferings\\\\b": "offrandesAdmin",
  "\\\\bevang\\\\b": "evangelisations",
  "\\\\bsetEvang\\\\b": "setEvangelisations",
  "\\\\badminEvang\\\\b": "evangelisationsAdmin",
  "\\\\bmembers\\\\b": "membres",
  "\\\\bsetMembers\\\\b": "setMembres",
  "\\\\bnotifs\\\\b": "notifications",
  "\\\\bmyNotifs\\\\b": "mesNotifications",
  "\\\\bsetNotifs\\\\b": "setNotifications",
  "\\\\breadNotifsIds\\\\b": "idsNotifsLues",
  "\\\\bsetReadNotifsIds\\\\b": "setIdsNotifsLues",
  "\\\\bdeletedNotifsIds\\\\b": "idsNotifsSupprimees",
  "\\\\bsetDeletedNotifsIds\\\\b": "setIdsNotifsSupprimees",
  "\\\\bgroupReports\\\\b": "rapportsGroupes",
  "\\\\badminGroupReports\\\\b": "rapportsGroupesAdmin",
  "\\\\bsetGroupReports\\\\b": "setRapportsGroupes",
  "\\\\bactiveCats\\\\b": "categoriesActives",
  "\\\\bsetActiveCats\\\\b": "setCategoriesActives",
  "\\\\bisOnline\\\\b": "estEnLigne",
  "\\\\bsetIsOnline\\\\b": "setEstEnLigne",
  "\\\\bdataLoading\\\\b": "chargementEnCours",
  "\\\\bsetDataLoading\\\\b": "setChargementEnCours",
  "\\\\bisAdding\\\\b": "ajoutEnCours",
  "\\\\bsetIsAdding\\\\b": "setAjoutEnCours",
  "\\\\bauthChecking\\\\b": "verificationAuth",
  "\\\\bsetAuthChecking\\\\b": "setVerificationAuth",
  "\\\\btoast\\\\b": "messageAlerte",
  "\\\\bsetToast\\\\b": "setMessageAlerte",
  "\\\\baddToast\\\\b": "afficherAlerte",
  "\\\\bview\\\\b": "vueActive",
  "\\\\bsetView\\\\b": "setVueActive",
  "\\\\bisMobile\\\\b": "estSurMobile",
  "\\\\bsetIsMobile\\\\b": "setEstSurMobile"
};

const header = `/**
 * Ce fichier fait partie du frontend React de l'application VLR MANAGER.
 * Les variables d'etat, props et methodes principales ont ete francisees.
 *
 */
`;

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
      
      if (!content.includes('Ce fichier fait partie')) {
        content = header + content;
      }
      
      fs.writeFileSync(fullPath, content, 'utf8');
      console.log('Processed ' + fullPath);
    }
  }
}

processDirectory(srcDir);
