const fs = require('fs');
const path = require('path');

const filePath = path.join('C:', 'Users', 'DELL', 'eglise-gms', 'src', 'App.jsx');
let content = fs.readFileSync(filePath, 'utf8');

const archivesViewComponent = `
const ArchivesView = ({ archives, user }) => {
  const myArchives = archives.filter(a => user.role === "super_admin" || a.qg === user.qg);
  
  return (
    <div>
      <SH title="Archives" sub="Consultation des rapports des mois passés" />
      {myArchives.length === 0 ? (
        <p style={{ textAlign: "center", marginTop: 40, color: C.textLight }}>Aucune archive disponible.</p>
      ) : (
        <div style={{ display: "grid", gap: 16 }}>
          {myArchives.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).map(arch => {
            let total = 0;
            if (arch.type === "finances") {
              total = (arch.data || []).reduce((s, o) => s + (o.montant || 0), 0);
            } else if (arch.type === "evangelisations") {
              total = (arch.data || []).length;
            }
            
            return (
              <Card key={arch.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h4 style={{ margin: "0 0 4px 0", color: C.navy, textTransform: "capitalize" }}>
                    {arch.type === "finances" ? "Finances" : "Évangélisations"} - {arch.periode}
                  </h4>
                  <p style={{ margin: 0, fontSize: 13, color: C.textLight }}>
                    QG : {arch.qg} | Archivé le : {new Date(arch.created_at).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <h3 style={{ margin: 0, color: arch.type === "finances" ? C.gold : C.purple }}>
                    {arch.type === "finances" ? fmtM(total) : \`\${total} Fiches\`}
                  </h3>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default function App() {`;

content = content.replace("export default function App() {", archivesViewComponent);

fs.writeFileSync(filePath, content);
console.log("ArchivesView added successfully");
