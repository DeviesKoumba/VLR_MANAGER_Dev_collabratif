const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, 'frontend', 'src', 'App.jsx');
const archViewPath = path.join(__dirname, 'frontend', 'src', 'views', 'ArchivesView.jsx');

// Fix App.jsx
let appContent = fs.readFileSync(appPath, 'utf8');

// Fix finances payload
appContent = appContent.replace(
  /const payload = { qg: utilisateur\.qg, type: "finances", periode, typeArchive: type, data: reportData };/g,
  `reportData.typeArchive = type;\n      const payload = { qg: utilisateur.qg, type: "finances", periode, data: reportData };`
);

// Fix secretariat payload
appContent = appContent.replace(
  /const payload = { qg: utilisateur\.qg, type: "evangelisations", periode, typeArchive: type, data: { evangelisations: monthEvang, membres: monthMembers, rapportsGroupes: monthGroupReports, cultReports: monthCultReports } };/g,
  `const payload = { qg: utilisateur.qg, type: "evangelisations", periode, data: { typeArchive: type, evangelisations: monthEvang, membres: monthMembers, rapportsGroupes: monthGroupReports, cultReports: monthCultReports } };`
);

// Fix secretariat weekly archiving logic
const oldWeeklyLogic = `await supabase.from("evang").update({ admin_archived: true }).eq("qg", utilisateur.qg).eq("semaine", WK);
        await supabase.from("group_reports").update({ admin_archived: true }).eq("qg", utilisateur.qg).eq("semaine", WK);
        setEvangelisations((p) => p.map(o => (o.qg === utilisateur.qg && o.semaine === WK) ? { ...o, admin_archived: true } : o));
        setRapportsGroupes((p) => p.map(o => (o.qg === utilisateur.qg && o.semaine === WK) ? { ...o, admin_archived: true } : o));`;

const newWeeklyLogic = `const evangIds = monthEvang.map(e => e.id);
        const groupIds = monthGroupReports.map(e => e.id);
        const cultIds = monthCultReports.map(e => e.id);
        
        if (evangIds.length > 0) await supabase.from("evang").update({ admin_archived: true }).in("id", evangIds);
        if (groupIds.length > 0) await supabase.from("group_reports").update({ admin_archived: true }).in("id", groupIds);
        if (cultIds.length > 0) await supabase.from("cult_reports").update({ admin_archived: true }).in("id", cultIds);
        
        setEvangelisations((p) => p.map(o => evangIds.includes(o.id) ? { ...o, admin_archived: true } : o));
        setRapportsGroupes((p) => p.map(o => groupIds.includes(o.id) ? { ...o, admin_archived: true } : o));`;

appContent = appContent.replace(oldWeeklyLogic, newWeeklyLogic);
fs.writeFileSync(appPath, appContent, 'utf8');
console.log('Fixed App.jsx');

// Fix ArchivesView.jsx
let archViewContent = fs.readFileSync(archViewPath, 'utf8');

// Replace arch.typeArchive with arch.data?.typeArchive
archViewContent = archViewContent.replace(
  /arch\.typeArchive/g,
  `(arch.data?.typeArchive || (arch.periode.includes("Semaine") ? "semaine" : "mois"))`
);

fs.writeFileSync(archViewPath, archViewContent, 'utf8');
console.log('Fixed ArchivesView.jsx');
