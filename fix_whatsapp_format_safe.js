const fs = require('fs');
const path = require('path');

const archViewPath = path.join(__dirname, 'frontend', 'src', 'views', 'ArchivesView.jsx');
let content = fs.readFileSync(archViewPath, 'utf8');

const replaceRange = (str, startStr, endStr, replacement) => {
  const startIdx = str.indexOf(startStr);
  if (startIdx === -1) throw new Error("Start string not found: " + startStr.substring(0, 30));
  const endIdx = str.indexOf(endStr, startIdx);
  if (endIdx === -1) throw new Error("End string not found");
  return str.substring(0, startIdx) + replacement + str.substring(endIdx + endStr.length);
};

// 1. Finances Week
const weekStart = 'const txt = `';
const weekEnd = 'TOTAL SEMAINE: ${fmtWA(total)}*`;';

const startIdx1 = content.indexOf('const renderWeekReport');
const weekStartIdx = content.indexOf(weekStart, startIdx1);
const weekEndIdx = content.indexOf(weekEnd, weekStartIdx);

const newWeekTxt = `const txt = \`🇲🇦 RAPPORT DES OFFRANDES DU QG \${arch.qg.toUpperCase()} 🇲🇦\\n\${arch.periode}\\n\\n\` +
      jours.map(j => \`🇲🇦 \${j.jour.toUpperCase()} 🇲🇦\\n\` + j.offrandes.map(o => \`  - \${o.type} : \${o.montant} dh = \${o.montant * 60} fcfa\`).join("\\n")).join("\\n\\n") +
      \`\\n\\n🇲🇦 RECOUVREMENT MAROC, ET LE QG \${arch.qg.toUpperCase()} 🇲🇦\\nTOTAL SEMAINE : \${total} dh = \${total * 60} fcfa\`;`;

content = content.substring(0, weekStartIdx) + newWeekTxt + content.substring(weekEndIdx + weekEnd.length);


// 2. Finances Month
const startIdx2 = content.indexOf('const renderMonthReport');
const monthStartIdx = content.indexOf('const txt = `', startIdx2);
const monthEnd = 'TOTAL MOIS: ${fmtWA(total)}*`;';
const monthEndIdx = content.indexOf(monthEnd, monthStartIdx);

const newMonthTxt = `const txt = \`🇲🇦 RAPPORT DES OFFRANDES DU QG \${arch.qg.toUpperCase()} 🇲🇦\\n\${arch.periode}\\n\\n\` +
      semaines.map(s => \`🇲🇦 \${s.semaine.toUpperCase()} 🇲🇦\\n\` +
        (s.jours || []).map(j => \`  \${j.jour} : \${j.total} dh = \${j.total * 60} fcfa\`).join("\\n")
      ).join("\\n\\n") +
      \`\\n\\n🇲🇦 RECOUVREMENT MAROC, ET LE QG \${arch.qg.toUpperCase()} 🇲🇦\\nTOTAL MOIS : \${total} dh = \${total * 60} fcfa\`;`;

content = content.substring(0, monthStartIdx) + newMonthTxt + content.substring(monthEndIdx + monthEnd.length);


// 3. Secretariat
const startIdx3 = content.indexOf('const renderSecReport');
const secStartIdx = content.indexOf('const txt = `', startIdx3);
const secEnd = 'prenom || ""}`).join("\\n") + "\\n\\n" : "");';
const secEndIdx = content.indexOf(secEnd, secStartIdx);

const newSecTxt = `const txt = \`🇲🇦 RAPPORT SECRÉTARIAT DU QG \${arch.qg.toUpperCase()} 🇲🇦\\n\${arch.periode}\\n\\n\` +
      (cultList.length > 0 ? \`🗓️ *CULTES 120 (\${cultList.length})*\\n\` + cultList.map(r => \`  - \${r.date}: Arrivée=\${r.effectif_arrive || 0} / Départ=\${r.effectif_depart || 0} | Conv: \${r.conversions || 0} | Rédédicace: \${r.rededications || 0}\`).join("\\n") + "\\n\\n" : "") +
      (pgfcList.length > 0 ? \`👥 *RAPPORTS PGFC (\${pgfcList.length})*\\n\` + pgfcList.map(r => \`  - \${r.date} | \${r.userName}: \${r.sujet || "—"} | Présences: \${r.presences || 0} | Offrandes: \${r.offrandes || 0} MAD\`).join("\\n") + "\\n\\n" : "") +
      (evangList.length > 0 ? \`🌍 *ÉVANGÉLISATIONS (\${evangList.length})*\\n\` + evangList.map(e => \`  - \${e.date}: \${e.userName} ➔ \${e.nom || ""} \${e.prenom || ""}\`).join("\\n") : "");`;

content = content.substring(0, secStartIdx) + newSecTxt + content.substring(secEndIdx + secEnd.length);


fs.writeFileSync(archViewPath, content, 'utf8');
console.log('Fixed WhatsApp format correctly without breaking code');
