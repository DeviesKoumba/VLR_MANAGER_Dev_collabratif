const fs = require('fs');
const path = require('path');

const filePath = path.join('C:', 'Users', 'DELL', 'eglise-gms', 'src', 'App.jsx');
let content = fs.readFileSync(filePath, 'utf8');

const getActiveWeekStringCode = `
const getActiveWeekString = () => {
  const d = new Date();
  const day = d.getDay() || 7;
  const monday = new Date(d);
  monday.setDate(d.getDate() - day + 1);
  const sunday = new Date(d);
  sunday.setDate(d.getDate() - day + 7);
  return \`DU LUNDI \${monday.toLocaleDateString('fr-FR')} AU DIMANCHE \${sunday.toLocaleDateString('fr-FR')}\`;
};
`;

// Inject getActiveWeekString before ReportView
content = content.replace(
  `const ReportView = ({ offerings, evang, members, user, type = "financier" }) => {`,
  `${getActiveWeekStringCode}\nconst ReportView = ({ offerings, evang, members, user, type = "financier" }) => {`
);

// We need to replace the entire ReportView component.
const startMarker = `const ReportView = ({ offerings, evang, members, user, type = "financier" }) => {`;
const endMarker2 = `const SuperAdminDash = ({ offerings, evang, members, onReset, setView }) => (`;

const startIndex = content.indexOf(startMarker);
const endIndex2 = content.indexOf(endMarker2);

if (startIndex !== -1 && endIndex2 !== -1) {
    const newComponent = `const ReportView = ({ offerings, evang, members, user, type = "financier" }) => {
  const [filter, setFilter] = useState("week"); // week, month, daily

  const weekOfferings = offerings.filter(o => o.semaine === WK);
  const totalWeek = weekOfferings.reduce((sum, o) => sum + o.montant, 0);
  const totalMonth = offerings.reduce((sum, o) => sum + o.montant, 0);
  
  const todayStr = new Date().toISOString().split("T")[0];
  const dailyOfferings = offerings.filter(o => o.date === todayStr);
  const totalDaily = dailyOfferings.reduce((sum, o) => sum + o.montant, 0);

  const triggerPrint = () => { window.print(); };

  return (
    <div>
      <div className="no-print" style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
        <Btn onClick={() => setFilter("daily")} variant={filter === "daily" ? "primary" : "outline"}>Format Journalier</Btn>
        <Btn onClick={() => setFilter("week")} variant={filter === "week" ? "primary" : "outline"}>Format Semaine Type</Btn>
        <Btn onClick={() => setFilter("month")} variant={filter === "month" ? "primary" : "outline"}>Format Mensuel Complet</Btn>
        <Btn onClick={triggerPrint} variant="gold"><Icon name="download" /> Imprimer / Exporter PDF</Btn>
        <Btn onClick={() => {
          if (filter === "daily") {
            let txt = \`*🇲🇦 RAPPORT DES OFFRANDES DU QG \${user.qg.toUpperCase()} le \${new Date(todayStr).toLocaleDateString('fr-FR')} 🇲🇦*\\n\\n\`;
            const dailyTypes = [...new Set(dailyOfferings.map(o => o.type))];
            if (dailyTypes.length === 0) {
              txt += \`Aucune offrande enregistrée aujourd'hui.\\n\\n\`;
            } else {
              dailyTypes.forEach(type => {
                const totalType = dailyOfferings.filter(o => o.type === type).reduce((s, o) => s + o.montant, 0);
                if (totalType > 0) txt += \`\${type} : *\${totalType}dh = \${totalType * 60}fcfa*\\n\`;
              });
              txt += \`\\nTotal : *\${totalDaily}dh = \${totalDaily * 60}fcfa*\\n\\n\`;
            }
            txt += \`*🇲🇦 RECOUVREMENT MAROC, ET LE QG \${user.qg.toUpperCase()} 🇲🇦*\`;
            copyToClipboard(txt, alert);
          } else if (filter === "week") {
            let txt = \`*🇲🇦 RAPPORT DES OFFRANDES DU QG \${user.qg.toUpperCase()} 🇲🇦*\\n*SEMAINE ACTIVE : \${getActiveWeekString()}*\\n\\n\`;
            DAYS.forEach(j => {
              const dayItems = weekOfferings.filter(o => o.jour === j);
              if (j === "Dimanche") {
                txt += \`*CULTE DU DIMANCHE OFFRANDES*\\n\\n\`;
                const presentDimTypes = [...new Set(dayItems.map(o => o.type))];
                if (presentDimTypes.length === 0) txt += \`Offrandes : *//* \\n\\n\`;
                else presentDimTypes.forEach(type => {
                  const sundayTypeTotal = dayItems.filter(o => o.type === type).reduce((s, o) => s + o.montant, 0);
                  if (sundayTypeTotal > 0) txt += \`\${type} : *\${sundayTypeTotal}dh = \${sundayTypeTotal * 60}fcfa*\\n\\n\`;
                });
                const sTotal = dayItems.reduce((s, o) => s + o.montant, 0);
                if (sTotal > 0) txt += \`*TOTAL CULTE : \${sTotal}dh = \${sTotal * 60}fcfa*\\n\\n\`;
              } else {
                txt += \`*\${j.toUpperCase()}*\\n\`;
                if (dayItems.length === 0) txt += \`Offrande : *//* \\n\\n\`;
                else {
                  const presentDayTypes = [...new Set(dayItems.map(o => o.type))];
                  presentDayTypes.forEach(type => {
                    const dayTypeTotal = dayItems.filter(o => o.type === type).reduce((s, o) => s + o.montant, 0);
                    if (dayTypeTotal > 0) txt += \`\${type} : *\${dayTypeTotal}dh = \${dayTypeTotal * 60}fcfa*\\n\`;
                  });
                  const dTotal = dayItems.reduce((s, o) => s + o.montant, 0);
                  if (dTotal > 0 && presentDayTypes.length > 1) txt += \`\\nTotal : *\${dTotal}dh = \${dTotal * 60}fcfa*\\n\\n\`;
                  else txt += \`\\n\`;
                }
              }
            });
            txt += \`*TOTAUX DE LA SEMAINE : \${totalWeek}dh = \${totalWeek * 60}fcfa*\\n\\n*🇲🇦 RECOUVREMENT MAROC, ET LE QG \${user.qg.toUpperCase()} 🇲🇦*\`;
            copyToClipboard(txt, alert);
          } else {
            let txt = \`*🇲🇦 RAPPORT MENSUEL DES FLUX FINANCIERS 🇲🇦*\\n*DATE : \${new Date().toLocaleDateString('fr-FR')}*\\n*VILLE : \${user.qg.toUpperCase()}*\\n\\n\`;
            const monthTypes = [...new Set(offerings.map(o => o.type))];
            let hasMonthOfferings = false;
            monthTypes.forEach(type => {
              const totalType = offerings.filter(o => o.type === type).reduce((s, o) => s + o.montant, 0);
              if (totalType > 0) {
                txt += \`🔺\${type.toUpperCase()}: *\${totalType}dh = \${totalType * 60}fcfa*\\n\\n\`;
                hasMonthOfferings = true;
              }
            });
            if (!hasMonthOfferings) txt += \`Aucune offrande ce mois.\\n\\n\`;
            txt += \`*TOTAL : \${totalMonth} dh = \${totalMonth * 60}fcfa*\\n\\n_🇲🇦 RECOUVREMENT MAROC, ET LE QG \${user.qg.toUpperCase()} 🇲🇦_\`;
            copyToClipboard(txt, alert);
          }
        }} variant="success"><Icon name="fileText" /> Copier pour WhatsApp</Btn>
      </div>

      <div id="print-zone" style={{ background: C.white, padding: 40, borderRadius: 12, border: \`1px solid \${C.border}\`, fontFamily: "monospace" }}>
        {filter === "daily" && (
          <div>
            <h3 style={{ textAlign: "center", textTransform: "uppercase" }}>🇲🇦 RAPPORT DES OFFRANDES DU QG {user.qg.toUpperCase()} le {new Date(todayStr).toLocaleDateString('fr-FR')} 🇲🇦</h3>
            <hr style={{ border: \`1px dashed \${C.border}\`, margin: "20px 0" }} />
            {[...new Set(dailyOfferings.map(o => o.type))].length === 0 ? <p style={{ textAlign: "center" }}>Aucune offrande aujourd'hui.</p> : (
              [...new Set(dailyOfferings.map(o => o.type))].map(type => {
                const totalType = dailyOfferings.filter(o => o.type === type).reduce((s, o) => s + o.montant, 0);
                return totalType > 0 ? (
                  <p key={type} style={{ margin: "6px 0", fontSize: 14 }}>
                    • {type} : <strong>{fmtM(totalType)}</strong>
                  </p>
                ) : null;
              })
            )}
            <hr style={{ border: \`1px dashed \${C.border}\`, margin: "20px 0" }} />
            <h2 style={{ color: C.navy }}>*TOTAL DU JOUR : {fmtM(totalDaily)}*</h2>
            <p style={{ marginTop: 12, fontSize: 12, color: C.textLight }}>_🇲🇦 RECOUVREMENT MAROC, ET LE QG {user.qg.toUpperCase()} 🇲🇦_</p>
          </div>
        )}
        {filter === "week" && (
          <div>
            <h3 style={{ textAlign: "center", textTransform: "uppercase" }}>🇲🇦 RAPPORT DES OFFRANDES DU QG {user.qg.toUpperCase()} 🇲🇦</h3>
            <h4 style={{ textAlign: "center" }}>SEMAINE ACTIVE : {getActiveWeekString()}</h4>
            <hr style={{ border: \`1px dashed \${C.border}\`, margin: "20px 0" }} />
            
            {DAYS.map(j => {
              const dayItems = weekOfferings.filter(o => o.jour === j);
              const presentDayTypes = [...new Set(dayItems.map(o => o.type))];
              return (
                <div key={j} style={{ marginBottom: 16 }}>
                  <h4 style={{ margin: "4px 0", textTransform: "uppercase" }}>- *{j.toUpperCase()}*</h4>
                  {presentDayTypes.length === 0 ? <p style={{ color: C.textLight, margin: 0 }}>Offrande : //</p> : (
                    presentDayTypes.map(type => {
                      const dayTypeTotal = dayItems.filter(o => o.type === type).reduce((s, o) => s + o.montant, 0);
                      return dayTypeTotal > 0 ? (
                        <p key={type} style={{ margin: "2px 0 2px 20px" }}>
                          • {type} : <strong>{fmtM(dayTypeTotal)}</strong>
                        </p>
                      ) : null;
                    })
                  )}
                </div>
              );
            })}
            <hr style={{ border: \`1px dashed \${C.border}\`, margin: "20px 0" }} />
            <h3 style={{ margin: 0 }}>*TOTAUX DE LA SEMAINE : {fmtM(totalWeek)}*</h3>
            <p style={{ marginTop: 12, fontSize: 12, color: C.textLight }}>_🇲🇦 RECOUVREMENT MAROC, ET LE QG {user.qg.toUpperCase()} 🇲🇦_</p>
          </div>
        )}
        {filter === "month" && (
          <div>
            <h3 style={{ textAlign: "center" }}>🇲🇦 RAPPORT MENSUEL DES FLUX FINANCIERS 🇲🇦</h3>
            <h4 style={{ textAlign: "center" }}>VILLE QG : {user.qg.toUpperCase()} — GENERÉ LE : {new Date().toLocaleDateString('fr-FR')}</h4>
            <hr style={{ border: \`1px dashed \${C.border}\`, margin: "20px 0" }} />
            
            {[...new Set(offerings.map(o => o.type))].map(type => {
              const totalType = offerings.filter(o => o.type === type).reduce((s, o) => s + o.montant, 0);
              return totalType > 0 ? (
                <p key={type} style={{ margin: "6px 0", fontSize: 14 }}>
                  🔺 {type.toUpperCase()} : <strong>{fmtM(totalType)}</strong>
                </p>
              ) : null;
            })}
            <hr style={{ border: \`1px dashed \${C.border}\`, margin: "20px 0" }} />
            <h2 style={{ color: C.navy }}>*TOTAL DES ENTRÉES DU MOIS : {fmtM(totalMonth)}*</h2>
            <p style={{ marginTop: 12, fontSize: 12, color: C.textLight }}>_🇲🇦 RECOUVREMENT MAROC, ET LE QG {user.qg.toUpperCase()} 🇲🇦_</p>
          </div>
        )}
      </div>
    </div>
  );
};
\n`;
    content = content.substring(0, startIndex) + newComponent + content.substring(endIndex2);
}

fs.writeFileSync(filePath, content);
console.log("App.jsx fixed 4 successfully");
