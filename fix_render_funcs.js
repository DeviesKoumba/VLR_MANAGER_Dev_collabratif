const fs = require('fs');
const path = require('path');

const archViewPath = path.join(__dirname, 'frontend', 'src', 'views', 'ArchivesView.jsx');
let content = fs.readFileSync(archViewPath, 'utf8');

const replaceBetween = (str, startMarker, endMarker, newBody) => {
  const startIdx = str.indexOf(startMarker);
  if (startIdx === -1) throw new Error("Start marker not found: " + startMarker);
  const endIdx = str.indexOf(endMarker, startIdx);
  if (endIdx === -1) throw new Error("End marker not found: " + endMarker);
  
  return str.substring(0, startIdx) + startMarker + newBody + str.substring(endIdx);
};

const weekBody = `
    const d = arch.data || {};
    const jours = d.jours || [];
    const total = d.grandTotal || 0;
    const elId = \`fin-\${arch.id}\`;
    const txt = \`🇲🇦 RAPPORT DES OFFRANDES DU QG \${arch.qg.toUpperCase()} \${arch.periode} 🇲🇦\\n\\n\` +
      jours.map(j => \`🇲🇦 \${j.jour.toUpperCase()} 🇲🇦\\n\` + j.offrandes.map(o => \`  - \${o.type} : \${o.montant} dh = \${o.montant * 60} fcfa\`).join("\\n")).join("\\n\\n") +
      \`\\n\\n🇲🇦 RECOUVREMENT MAROC, ET LE QG \${arch.qg.toUpperCase()} 🇲🇦\\nTOTAL SEMAINE : \${total} dh = \${total * 60} fcfa\`;

    return (
      <Card key={arch.id} style={{ marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", marginBottom: 10 }} onClick={() => toggleExpand(\`m-\${arch.id}\`)}>
          <div>
            <h4 style={{ margin: "0 0 4px", color: C.navy }}>📅 {arch.periode}</h4>
            <p style={{ margin: 0, fontSize: 12, color: C.textLight }}>QG: {arch.qg} · {jours.length} jour(s) · {new Date(arch.created_at).toLocaleDateString('fr-FR')}</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <strong style={{ color: C.gold }}>{fmtM(total)}</strong>
            <Icon name={elementsDeplies[\`m-\${arch.id}\`] ? "chevronUp" : "chevronDown"} />
          </div>
        </div>
        {elementsDeplies[\`m-\${arch.id}\`] && (
          <div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginBottom: 12 }}>
              <button onClick={() => copyWhatsApp(txt)} style={{ background: "#25D366", color: "#fff", border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>📱 WhatsApp</button>
              <button onClick={() => exportPDF(elId, \`Rapport_Semaine_\${arch.periode}\`)} style={{ background: C.navy, color: "#fff", border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>📄 PDF</button>
            </div>
            <div id={elId} style={{ background: C.white, padding: 40, borderRadius: 12, border: \`1px solid \${C.border}\`, fontFamily: "monospace" }}>
              <h3 style={{ textAlign: "center", textTransform: "uppercase" }}>🇲🇦 RAPPORT DES OFFRANDES DU QG {arch.qg.toUpperCase()} 🇲🇦</h3>
              <h4 style={{ textAlign: "center", textTransform: "uppercase" }}>SEMAINE ACTIVE : {arch.periode}</h4>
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
            </div>
          </div>
        )}
      </Card>
    );
  };
`;

const monthBody = `
    const d = arch.data || {};
    const semaines = d.semaines || [];
    const total = d.grandTotal || 0;
    const elId = \`fin-\${arch.id}\`;
    
    const typeTotals = {};
    semaines.forEach(sem => {
      (sem.jours || []).forEach(jour => {
        jour.offrandes.forEach(o => {
          typeTotals[o.type] = (typeTotals[o.type] || 0) + o.montant;
        });
      });
    });
    
    const txt = \`🇲🇦 RAPPORT DES OFFRANDES DU QG \${arch.qg.toUpperCase()} 🇲🇦\\n\${arch.periode}\\n\\n\` +
      semaines.map(s => \`🇲🇦 \${s.semaine.toUpperCase()} 🇲🇦\\n\` +
        (s.jours || []).map(j => \`  \${j.jour} : \${j.total} dh = \${j.total * 60} fcfa\`).join("\\n")
      ).join("\\n\\n") +
      \`\\n\\n🇲🇦 RECOUVREMENT MAROC, ET LE QG \${arch.qg.toUpperCase()} 🇲🇦\\nTOTAL MOIS : \${total} dh = \${total * 60} fcfa\`;

    return (
      <Card key={arch.id} style={{ marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", marginBottom: 10 }} onClick={() => toggleExpand(\`m-\${arch.id}\`)}>
          <div>
            <h4 style={{ margin: "0 0 4px", color: C.navy }}>📆 {arch.periode}</h4>
            <p style={{ margin: 0, fontSize: 12, color: C.textLight }}>QG: {arch.qg} · {semaines.length} semaine(s) · {new Date(arch.created_at).toLocaleDateString('fr-FR')}</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <strong style={{ color: C.gold }}>{fmtM(total)}</strong>
            <Icon name={elementsDeplies[\`m-\${arch.id}\`] ? "chevronUp" : "chevronDown"} />
          </div>
        </div>
        {elementsDeplies[\`m-\${arch.id}\`] && (
          <div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginBottom: 12 }}>
              <button onClick={() => copyWhatsApp(txt)} style={{ background: "#25D366", color: "#fff", border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>📱 WhatsApp</button>
              <button onClick={() => exportPDF(elId, \`Rapport_Mois_\${arch.periode}\`)} style={{ background: C.navy, color: "#fff", border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>📄 PDF</button>
            </div>
            <div id={elId} style={{ background: C.white, padding: 40, borderRadius: 12, border: \`1px solid \${C.border}\`, fontFamily: "monospace" }}>
              <h3 style={{ textAlign: "center", textTransform: "uppercase" }}>🇲🇦 RAPPORT MENSUEL DES FLUX FINANCIERS 🇲🇦</h3>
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
            </div>
          </div>
        )}
      </Card>
    );
  };
`;

content = replaceBetween(content, 'const renderWeekReport = (arch) => {', '  // RENDER: Rapport Mois Finances', weekBody);
content = replaceBetween(content, 'const renderMonthReport = (arch) => {', '  // RENDER: Rapport Secrétariat', monthBody);

fs.writeFileSync(archViewPath, content, 'utf8');
console.log('Fixed Archive HTML perfectly!');
