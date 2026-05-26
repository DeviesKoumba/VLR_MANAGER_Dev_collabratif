const fs = require('fs');
const path = require('path');

// 1. App.jsx
const appPath = path.join(__dirname, 'frontend', 'src', 'App.jsx');
let appContent = fs.readFileSync(appPath, 'utf8');
appContent = appContent.replace("import { FinanceMonthlyReport } from './views/FinanceMonthlyReport';\n", "");
appContent = appContent.replace(/if \(vueActive === "monthly_finance"\) return <FinanceMonthlyReport.*?\/>;\n\s*/, "");
fs.writeFileSync(appPath, appContent, 'utf8');

// 2. constants.jsx
const constPath = path.join(__dirname, 'frontend', 'src', 'utils', 'constants.jsx');
let constContent = fs.readFileSync(constPath, 'utf8');
constContent = constContent.replace(/\s*\{ v: "monthly_finance", icon: "chart", label: "Rapport Mensuel" \},/, "");
fs.writeFileSync(constPath, constContent, 'utf8');

// 3. ArchivesView.jsx
const archViewPath = path.join(__dirname, 'frontend', 'src', 'views', 'ArchivesView.jsx');
let archContent = fs.readFileSync(archViewPath, 'utf8');

const replaceRange = (str, startStr, endStr, replacement) => {
  const startIdx = str.indexOf(startStr);
  if (startIdx === -1) throw new Error("Start string not found: " + startStr.substring(0, 30));
  const endIdx = str.indexOf(endStr, startIdx);
  if (endIdx === -1) throw new Error("End string not found");
  return str.substring(0, startIdx) + replacement + str.substring(endIdx + endStr.length);
};

// Week HTML replace
const weekHtmlStart = '<div id={elId}>';
const weekHtmlEnd = '</div>\n          </div>\n        )}\n      </Card>\n    );\n  };\n\n  // RENDER: Rapport Mois Finances';
const weekStartIdx = archContent.indexOf(weekHtmlStart, archContent.indexOf('renderWeekReport'));
const weekEndIdx = archContent.indexOf(weekHtmlEnd, weekStartIdx);

if (weekStartIdx !== -1 && weekEndIdx !== -1) {
  const newWeekHtml = `<div id={elId} style={{ background: C.white, padding: 40, borderRadius: 12, border: \`1px solid \${C.border}\`, fontFamily: "monospace" }}>
              <h3 style={{ textAlign: "center", textTransform: "uppercase" }}>🇲🇦 RAPPORT DES OFFRANDES DU QG {arch.qg.toUpperCase()} 🇲🇦</h3>
              <h4 style={{ textAlign: "center" }}>SEMAINE ACTIVE : {arch.periode}</h4>
              <hr style={{ border: \`1px dashed \${C.border}\`, margin: "20px 0" }} />
              
              {["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"].map(j => {
                const dayData = jours.find(d => d.jour === j);
                return (
                  <div key={j} style={{ marginBottom: 16 }}>
                    <h4 style={{ margin: "4px 0", textTransform: "uppercase" }}>- *{j.toUpperCase()}*</h4>
                    {(!dayData || dayData.offrandes.length === 0) ? <p style={{ color: C.textLight, margin: 0 }}>Offrande : //</p> : (
                      dayData.offrandes.map((o, k) => (
                        <p key={k} style={{ margin: "2px 0 2px 20px" }}>
                          • {o.type} : <strong>{o.montant} dhs = {(o.montant * 60).toLocaleString('fr-FR')} fcfa</strong>
                        </p>
                      ))
                    )}
                  </div>
                );
              })}
              <hr style={{ border: \`1px dashed \${C.border}\`, margin: "20px 0" }} />
              <h3 style={{ margin: 0 }}>*TOTAUX DE LA SEMAINE : {total} dhs = {(total * 60).toLocaleString('fr-FR')} fcfa*</h3>
              <p style={{ marginTop: 12, fontSize: 12, color: C.textLight }}>_🇲🇦 RECOUVREMENT MAROC, QG {arch.qg.toUpperCase()} 🇲🇦_</p>
            </div>`;
  archContent = archContent.substring(0, weekStartIdx) + newWeekHtml + archContent.substring(weekEndIdx);
} else {
  console.log("Could not find Week HTML boundaries");
}

// Month HTML replace
// Need to add typeTotals logic first
const monthStartIdx = archContent.indexOf('const renderMonthReport');
const typeTotalsInsertIdx = archContent.indexOf('const txt =', monthStartIdx);

if (typeTotalsInsertIdx !== -1) {
  const typeTotalsLogic = `
    const typeTotals = {};
    semaines.forEach(sem => {
      (sem.jours || []).forEach(jour => {
        jour.offrandes.forEach(o => {
          typeTotals[o.type] = (typeTotals[o.type] || 0) + o.montant;
        });
      });
    });
    
    `;
  archContent = archContent.substring(0, typeTotalsInsertIdx) + typeTotalsLogic + archContent.substring(typeTotalsInsertIdx);
}

// Now replace month HTML
const monthHtmlStart = '<div id={elId}>';
const monthHtmlEnd = '</div>\n          </div>\n        )}\n      </Card>\n    );\n  };\n\n  // RENDER: Rapport Sec';
const newMonthStartIdx = archContent.indexOf(monthHtmlStart, archContent.indexOf('renderMonthReport'));
const monthEndIdx = archContent.indexOf(monthHtmlEnd, newMonthStartIdx);

if (newMonthStartIdx !== -1 && monthEndIdx !== -1) {
  const newMonthHtml = `<div id={elId} style={{ background: C.white, padding: 40, borderRadius: 12, border: \`1px solid \${C.border}\`, fontFamily: "monospace" }}>
              <h3 style={{ textAlign: "center" }}>🇲🇦 RAPPORT MENSUEL DES FLUX FINANCIERS 🇲🇦</h3>
              <h4 style={{ textAlign: "center", textTransform: "uppercase" }}>VILLE QG : {arch.qg.toUpperCase()} — GENERÉ LE : {new Date(arch.created_at).toLocaleDateString('fr-FR')}</h4>
              <hr style={{ border: \`1px dashed \${C.border}\`, margin: "20px 0" }} />
              
              {Object.keys(typeTotals).length === 0 ? <p style={{ textAlign: "center" }}>Aucune offrande ce mois.</p> : (
                Object.keys(typeTotals).map(type => (
                  <p key={type} style={{ margin: "6px 0", fontSize: 14 }}>
                    🔺 {type.toUpperCase()} : <strong>{typeTotals[type]} dhs = {(typeTotals[type] * 60).toLocaleString('fr-FR')} fcfa</strong>
                  </p>
                ))
              )}
              <hr style={{ border: \`1px dashed \${C.border}\`, margin: "20px 0" }} />
              <h2 style={{ color: C.navy, fontSize: 18 }}>*TOTAL DES ENTRÉES DU MOIS : {total} dhs = {(total * 60).toLocaleString('fr-FR')} fcfa*</h2>
              <p style={{ marginTop: 12, fontSize: 12, color: C.textLight }}>_🇲🇦 RECOUVREMENT MAROC, QG {arch.qg.toUpperCase()} 🇲🇦_</p>
            </div>`;
  archContent = archContent.substring(0, newMonthStartIdx) + newMonthHtml + archContent.substring(monthEndIdx);
} else {
  console.log("Could not find Month HTML boundaries");
}

fs.writeFileSync(archViewPath, archContent, 'utf8');
console.log('Fixed App, constants, and ArchivesView HTML successfully.');
