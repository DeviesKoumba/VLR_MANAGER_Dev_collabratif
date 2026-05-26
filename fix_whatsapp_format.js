const fs = require('fs');
const path = require('path');

const archViewPath = path.join(__dirname, 'frontend', 'src', 'views', 'ArchivesView.jsx');
let content = fs.readFileSync(archViewPath, 'utf8');

// The original strings in ArchivesView are likely corrupted in some terminals, but in JS they are plain text.
// We will replace the entire txt declarations using regex.

// 1. Finances Week
content = content.replace(
  /const txt = `[\s\S]*?TOTAL SEMAINE: \$\{fmtWA\(total\)\}\*`;/g,
  `const txt = \`🇲🇦 RAPPORT DES OFFRANDES DU QG \${arch.qg.toUpperCase()} \${arch.periode} 🇲🇦\\n\\n\` +
      jours.map(j => \`🇲🇦 \${j.jour.toUpperCase()} 🇲🇦\\n\` + j.offrandes.map(o => \`\${o.type} : \${o.montant} dh = \${o.montant * 60} fcfa\`).join("\\n")).join("\\n\\n") +
      \`\\n\\n🇲🇦 RECOUVREMENT MAROC, ET LE QG \${arch.qg.toUpperCase()} 🇲🇦\\nTOTAL SEMAINE : \${total} dh = \${total * 60} fcfa\`;`
);

// 2. Finances Month
content = content.replace(
  /const txt = `[\s\S]*?TOTAL MOIS: \$\{fmtWA\(total\)\}\*`;/g,
  `const txt = \`🇲🇦 RAPPORT DES OFFRANDES DU QG \${arch.qg.toUpperCase()} \${arch.periode} 🇲🇦\\n\\n\` +
      semaines.map(s => \`🇲🇦 \${s.semaine.toUpperCase()} 🇲🇦\\n\` +
        (s.jours || []).map(j => \`\${j.jour} : \${j.total} dh = \${j.total * 60} fcfa\`).join("\\n")
      ).join("\\n\\n") +
      \`\\n\\n🇲🇦 RECOUVREMENT MAROC, ET LE QG \${arch.qg.toUpperCase()} 🇲🇦\\nTOTAL MOIS : \${total} dh = \${total * 60} fcfa\`;`
);

// 3. Secretariat
content = content.replace(
  /const txt = `[\s\S]*?prenom \|\| ""\}\`\)\.join\("\\n"\) \+ "\\n\\n" : ""\);/g,
  `const txt = \`🇲🇦 RAPPORT SECRÉTARIAT DU QG \${arch.qg.toUpperCase()} 🇲🇦\\n\${arch.periode}\\n\\n\` +
      (cultList.length > 0 ? \`🗓️ *CULTES 120 (\${cultList.length})*\\n\` + cultList.map(r => \`  - \${r.date}: Arrivée=\${r.effectif_arrive || 0} / Départ=\${r.effectif_depart || 0} | Conv: \${r.conversions || 0} | Rédédicace: \${r.rededications || 0}\`).join("\\n") + "\\n\\n" : "") +
      (pgfcList.length > 0 ? \`👥 *RAPPORTS PGFC (\${pgfcList.length})*\\n\` + pgfcList.map(r => \`  - \${r.date} | \${r.userName}: \${r.sujet || "—"} | Présences: \${r.presences || 0} | Offrandes: \${r.offrandes || 0} MAD\`).join("\\n") + "\\n\\n" : "") +
      (evangList.length > 0 ? \`🌍 *ÉVANGÉLISATIONS (\${evangList.length})*\\n\` + evangList.map(e => \`  - \${e.date}: \${e.userName} ➔ \${e.nom || ""} \${e.prenom || ""}\`).join("\\n") : "");`
);

fs.writeFileSync(archViewPath, content, 'utf8');
console.log('Fixed WhatsApp format in ArchivesView.jsx');
