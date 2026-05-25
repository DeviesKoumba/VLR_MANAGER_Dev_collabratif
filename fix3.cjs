const fs = require('fs');
const path = require('path');

const filePath = path.join('C:', 'Users', 'DELL', 'eglise-gms', 'src', 'App.jsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Replace SecretariatGroupReportsView
const startMarker = `const SecretariatGroupReportsView = ({ groupReports }) => {`;
const endMarker = `// ═══════════════════════════════ MAIN COMPONENT ═══════════════════════════════`;

const startIndex = content.indexOf(startMarker);
const endIndex = content.indexOf(endMarker);

if (startIndex !== -1 && endIndex !== -1) {
  const newComponent = `const GroupReportCard = ({ r, onDelete }) => {
  const [show, setShow] = useState(false);
  return (
    <Card>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
         <div>
            <h3 style={{ margin: "0 0 4px", color: C.navy }}>{r.groupeName} ({r.jour})</h3>
            <div style={{ fontSize: 13, color: C.textLight }}>Par {r.userName} le {r.date}</div>
         </div>
         <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
           <div style={{ background: C.gold + "20", color: C.gold, padding: "4px 8px", borderRadius: 4, fontWeight: "bold", fontSize: 12 }}>
             Effectif : {r.presents}
           </div>
           <button onClick={() => onDelete(r.id)} style={{ background: "none", border: "none", color: C.danger, cursor: "pointer", padding: "4px" }} title="Supprimer">
             <Icon name="trash" size={16} />
           </button>
         </div>
      </div>
      <div style={{ marginBottom: 4 }}>
         <Btn onClick={() => setShow(!show)} variant="outline" size="sm" full>
            {show ? "Masquer les détails" : "Voir les détails"}
         </Btn>
      </div>
      {show && (
        <div style={{ marginTop: 12 }}>
          <div style={{ background: C.bg, padding: 12, borderRadius: 8, marginBottom: 12 }}>
             <p style={{ margin: "0 0 4px", fontSize: 14 }}><strong>Thème :</strong> {r.theme}</p>
             <p style={{ margin: "0 0 4px", fontSize: 14 }}><strong>Offrandes :</strong> {r.offrande_pgfc} DH</p>
             <p style={{ margin: 0, fontSize: 14 }}><strong>Détails :</strong> {r.remarques}</p>
          </div>
          {r.nouvelles_personnes_details && r.nouvelles_personnes_details.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <h4 style={{ margin: "0 0 8px", color: C.purple, fontSize: 14 }}>Nouvelles Personnes ({r.nouvelles_personnes_details.length})</h4>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                   <thead>
                     <tr style={{ borderBottom: \`1px solid \${C.border}\`, color: C.textMid, textAlign: "left" }}>
                       <th style={{ padding: "8px 4px" }}>Nom & Prénom</th>
                       <th style={{ padding: "8px 4px" }}>Contact</th>
                       <th style={{ padding: "8px 4px" }}>Quartier</th>
                       <th style={{ padding: "8px 4px" }}>Invité par</th>
                     </tr>
                   </thead>
                   <tbody>
                     {r.nouvelles_personnes_details.map((np, idx) => (
                       <tr key={idx} style={{ borderBottom: \`1px solid \${C.border}\` }}>
                         <td style={{ padding: "8px 4px" }}>{np.nomPrenom}</td>
                         <td style={{ padding: "8px 4px" }}>{np.contact}</td>
                         <td style={{ padding: "8px 4px" }}>{np.quartier}</td>
                         <td style={{ padding: "8px 4px" }}>{np.invitePar}</td>
                       </tr>
                     ))}
                   </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
};

const SecretariatGroupReportsView = ({ groupReports, onDelete }) => {
  return (
    <div>
      <SH title="Rapports Petit Groupe (PGFC)" sub="Suivi des cellules et des nouvelles personnes" />
      {groupReports.length === 0 ? (
        <Card><p style={{ textAlign: "center", color: C.textLight }}>Aucun rapport soumis pour le moment.</p></Card>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16 }}>
          {groupReports.map(r => (
            <GroupReportCard key={r.id} r={r} onDelete={onDelete} />
          ))}
        </div>
      )}
    </div>
  );
};

`;
  content = content.substring(0, startIndex) + newComponent + content.substring(endIndex);
}

// 2. Insert handleDeleteGroupReport in App
const handleDelOffIndex = content.indexOf(`const handleDeleteOffering = async (id) => {`);
if (handleDelOffIndex !== -1) {
  const newHandler = `const handleDeleteGroupReport = async (id) => {
    if (!window.confirm("Supprimer ce rapport définitivement ?")) return;
    const { error } = await supabase.from("group_reports").delete().eq("id", id);
    if (!error) {
      setGroupReports(groupReports.filter(r => r.id !== id));
      addToast("✅ Rapport supprimé");
    } else {
      addToast("❌ Erreur de suppression");
    }
  };\n\n  `;
  content = content.substring(0, handleDelOffIndex) + newHandler + content.substring(handleDelOffIndex);
}

// 3. Update SecretariatGroupReportsView call
content = content.replace(
  `<SecretariatGroupReportsView groupReports={groupReports} />`,
  `<SecretariatGroupReportsView groupReports={groupReports} onDelete={handleDeleteGroupReport} />`
);

// 4. Update Sidebar badge logic for evangelizations
content = content.replace(
  `{it.v === "evangelizations" && evang?.length > 0 && <span style={{ background: "#3b82f6", color: C.white, borderRadius: 12, fontSize: 11, fontWeight: 700, padding: "2px 8px" }}>{evang.length}</span>}`,
  `{it.v === "evangelizations" && user?.role === "admin_secretariat" && evang?.length > 0 && <span style={{ background: "#3b82f6", color: C.white, borderRadius: 12, fontSize: 11, fontWeight: 700, padding: "2px 8px" }}>{evang.length}</span>}`
);

fs.writeFileSync(filePath, content);
console.log("App.jsx fixed 3 successfully");
