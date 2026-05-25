const fs = require('fs');
const path = require('path');

const filePath = path.join('C:', 'Users', 'DELL', 'eglise-gms', 'src', 'App.jsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Fix missing view for "group_reports"
const oldViewRender = `if (view === "report") return <SecretariatGlobalRegister />;`;
const newViewRender = `if (view === "report") return <SecretariatGlobalRegister />;\n      if (view === "group_reports") return <SecretariatGroupReportsView groupReports={groupReports} />;`;
content = content.replace(oldViewRender, newViewRender);

// 2. Fix UI display of Nouvelles Personnes
const oldUIDisplay = `<div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", background: "#fff", borderRadius: 6, marginBottom: 8, fontSize: 14 }}>
             <div><strong>{np.nomPrenom}</strong> - {np.contact} (Quartier: {np.quartier})</div>
             <button type="button" onClick={() => removeNp(idx)} style={{ background: "none", border: "none", color: C.danger, cursor: "pointer" }}><Icon name="trash" size={16}/></button>
           </div>`;
const newUIDisplay = `<div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "8px 12px", background: "#fff", borderRadius: 6, marginBottom: 8, fontSize: 14 }}>
             <div style={{ lineHeight: "1.5" }}>
                <div>{idx + 1}. <strong>Nom&Prénom :</strong> {np.nomPrenom}</div>
                <div>* <strong>Contact :</strong> {np.contact}</div>
                <div>* <strong>Quartier :</strong> {np.quartier}</div>
                <div>* <strong>Invité par :</strong> {np.invitePar}</div>
             </div>
             <button type="button" onClick={() => removeNp(idx)} style={{ background: "none", border: "none", color: C.danger, cursor: "pointer", marginTop: 4 }}><Icon name="trash" size={16}/></button>
           </div>`;
content = content.replace(oldUIDisplay, newUIDisplay);

// 3. Fix WhatsApp text
const oldWhatsApp = `const npText = nouvellesPersonnes.length > 0 ? nouvellesPersonnes.map(p => \`- \${p.nomPrenom} (\${p.contact}) invité par \${p.invitePar}\`).join("\\n") : "Aucune";`;
const newWhatsApp = `const npText = nouvellesPersonnes.length > 0 ? nouvellesPersonnes.map((p, i) => \`\${i + 1}. Nom&Prénom : \${p.nomPrenom}\\n* Contact : \${p.contact}\\n* Quartier : \${p.quartier}\\n* Invité par : \${p.invitePar}\`).join("\\n\\n") : "Aucune";`;
content = content.replace(oldWhatsApp, newWhatsApp);

fs.writeFileSync(filePath, content);
console.log("App.jsx fixed successfully");
