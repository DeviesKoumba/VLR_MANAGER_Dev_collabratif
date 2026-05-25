const fs = require('fs');
const path = require('path');

const filePath = path.join('C:', 'Users', 'DELL', 'eglise-gms', 'src', 'App.jsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Add 'archives' to NAV
content = content.replace(
  `{ v: "report", icon: "fileText", label: "Générer Rapport Fin." },`,
  `{ v: "report", icon: "fileText", label: "Générer Rapport Fin." },\n    { v: "archives", icon: "archive", label: "Archives" },`
);
content = content.replace(
  `{ v: "report", icon: "fileText", label: "Registre Global Culte" },`,
  `{ v: "report", icon: "fileText", label: "Registre Global Culte" },\n    { v: "archives", icon: "archive", label: "Archives" },`
);
content = content.replace(
  `{ v: "users", icon: "users", label: "Membres" },`,
  `{ v: "users", icon: "users", label: "Membres" },\n    { v: "archives", icon: "archive", label: "Archives" },`
);

// 2. Add Archives component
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
`;

content = content.replace(
  `// ═══════════════════════════════ COMPONENTS ═══════════════════════════════`,
  `// ═══════════════════════════════ COMPONENTS ═══════════════════════════════\n${archivesViewComponent}`
);

// 3. Add states and logic in App
// Add archives state
content = content.replace(
  `const [groupReports, setGroupReports] = useState([]);`,
  `const [groupReports, setGroupReports] = useState([]);\n  const [archives, setArchives] = useState([]);`
);

// Fetch archives
content = content.replace(
  `if (groupRepData) setGroupReports(groupRepData);`,
  `if (groupRepData) setGroupReports(groupRepData);\n        const { data: archData } = await supabase.from("archives").select("*");\n        if (archData) setArchives(archData);`
);

// Make syncOfflineQueue global so it can be called by buttons
content = content.replace(
  `useEffect(() => {
    const syncOfflineQueue = async () => {`,
  `const syncOfflineQueue = async (manual = false) => {`
);
content = content.replace(
  `if (!isOnline || !user) return;`,
  `if (!isOnline || !user) { if (manual) addToast("⚠️ Connexion requise."); return; }`
);
content = content.replace(
  `      if (queue.length === 0) return;
      setIsAdding(true);`,
  `      if (queue.length === 0) { if (manual) addToast("✅ Tout est déjà synchronisé."); return; }\n      setIsAdding(true);`
);
content = content.replace(
  `      if (failedItems.length > 0) {`,
  `      if (manual && failedItems.length === 0) addToast("✅ Données synchronisées avec succès !");\n      if (failedItems.length > 0) {`
);
content = content.replace(
  `    };
    syncOfflineQueue();
  }, [isOnline, user]);`,
  `  };\n  useEffect(() => { syncOfflineQueue(); }, [isOnline, user]);`
);

// Add reset methods
const resetMethods = `
  const handleResetMonthFinances = async () => {
    if (!isOnline) { addToast("⚠️ Connexion requise."); return; }
    const confirm = window.confirm("⚠️ Êtes-vous sûr de vouloir réinitialiser le mois pour les finances ? Les données actuelles seront supprimées mais conservées dans les archives.");
    if (!confirm) return;
    try {
      const monthStr = new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
      const monthData = offerings.filter(o => o.qg === user.qg);
      if (monthData.length === 0) { addToast("Aucune donnée à archiver."); return; }
      
      const payload = { qg: user.qg, type: "finances", periode: monthStr, data: monthData };
      await supabase.from("archives").insert([payload]);
      await supabase.from("offerings").delete().eq("qg", user.qg);
      
      setOfferings((p) => p.filter(o => o.qg !== user.qg));
      const { data: archData } = await supabase.from('archives').select('*');
      if (archData) setArchives(archData);
      
      addToast("✅ Mois clôturé et archivé.");
    } catch (err) { addToast("❌ Erreur d'archivage."); }
  };

  const handleResetMonthEvang = async () => {
    if (!isOnline) { addToast("⚠️ Connexion requise."); return; }
    const confirm = window.confirm("⚠️ Êtes-vous sûr de vouloir réinitialiser le mois pour le secrétariat ? Les données actuelles seront supprimées mais conservées dans les archives.");
    if (!confirm) return;
    try {
      const monthStr = new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
      const monthData = evang.filter(o => o.qg === user.qg);
      if (monthData.length === 0) { addToast("Aucune donnée à archiver."); return; }
      
      const payload = { qg: user.qg, type: "evangelisations", periode: monthStr, data: monthData };
      await supabase.from("archives").insert([payload]);
      await supabase.from("evang").delete().eq("qg", user.qg);
      
      setEvang((p) => p.filter(o => o.qg !== user.qg));
      const { data: archData } = await supabase.from('archives').select('*');
      if (archData) setArchives(archData);
      
      addToast("✅ Mois clôturé et archivé.");
    } catch (err) { addToast("❌ Erreur d'archivage."); }
  };
`;
content = content.replace(
  `const handleAddOffering = async (newOff) => {`,
  `${resetMethods}\n  const handleAddOffering = async (newOff) => {`
);

// Add buttons to Dashboards
// FinancierDashboard
content = content.replace(
  `const FinancierDashboard = ({ offerings }) => {`,
  `const FinancierDashboard = ({ offerings, onResetMonth, onSyncCloud }) => {`
);
content = content.replace(
  `<SH title="Administration Financière" sub="Gestion et suivi des fonds locaux" />`,
  `<div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", alignItems: "center", marginBottom: 20 }}>
      <SH title="Administration Financière" sub="Gestion et suivi des fonds locaux" />
      <div style={{ display: "flex", gap: 10 }}>
        <Btn onClick={() => onSyncCloud(true)} variant="outline" style={{ borderColor: C.primary, color: C.primary }}><Icon name="refresh" /> Synchro Cloud</Btn>
        <Btn onClick={onResetMonth} variant="danger"><Icon name="trash" /> Réinitialiser le mois</Btn>
      </div>
    </div>`
);

// SecretariatDashboard
content = content.replace(
  `const SecretariatDashboard = ({ evang, members }) => (`,
  `const SecretariatDashboard = ({ evang, members, onResetMonth, onSyncCloud }) => (`
);
content = content.replace(
  `<SH title="Administration Secrétariat" sub="Gestion des membres et évangélisations" />`,
  `<div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", alignItems: "center", marginBottom: 20 }}>
      <SH title="Administration Secrétariat" sub="Gestion des membres et évangélisations" />
      <div style={{ display: "flex", gap: 10 }}>
        <Btn onClick={() => onSyncCloud(true)} variant="outline" style={{ borderColor: C.primary, color: C.primary }}><Icon name="refresh" /> Synchro Cloud</Btn>
        <Btn onClick={onResetMonth} variant="danger"><Icon name="trash" /> Réinitialiser le mois</Btn>
      </div>
    </div>`
);

// Route parameters
content = content.replace(
  `<FinancierDashboard offerings={offerings} />`,
  `<FinancierDashboard offerings={offerings} onResetMonth={handleResetMonthFinances} onSyncCloud={syncOfflineQueue} />`
);
content = content.replace(
  `<SecretariatDashboard evang={evang} members={members} />`,
  `<SecretariatDashboard evang={evang} members={members} onResetMonth={handleResetMonthEvang} onSyncCloud={syncOfflineQueue} />`
);

// Add Archives view rendering
content = content.replace(
  `if (view === "report") return <ReportView offerings={offerings} evang={evang} members={members} user={user} type="financier" />;`,
  `if (view === "report") return <ReportView offerings={offerings} evang={evang} members={members} user={user} type="financier" />;\n      if (view === "archives") return <ArchivesView archives={archives} user={user} />;`
);
content = content.replace(
  `if (view === "group_reports") return <SecretariatGroupReportsView groupReports={groupReports} onDelete={handleDeleteGroupReport} />;`,
  `if (view === "group_reports") return <SecretariatGroupReportsView groupReports={groupReports} onDelete={handleDeleteGroupReport} />;\n      if (view === "archives") return <ArchivesView archives={archives} user={user} />;`
);
content = content.replace(
  `if (view === "users") return <MembersView members={members} onAdd={handleAddMember} isAdding={isAdding} />;`,
  `if (view === "users") return <MembersView members={members} onAdd={handleAddMember} isAdding={isAdding} />;\n      if (view === "archives") return <ArchivesView archives={archives} user={user} />;`
);


fs.writeFileSync(filePath, content);
console.log("App.jsx fixed 6 successfully");
