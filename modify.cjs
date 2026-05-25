const fs = require('fs');
const path = require('path');

const filePath = path.join('C:', 'Users', 'DELL', 'eglise-gms', 'src', 'App.jsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Add groupReports state
content = content.replace(
  `const [offerings, setOfferings] = useState([]);`,
  `const [offerings, setOfferings] = useState([]);\n  const [groupReports, setGroupReports] = useState([]);`
);

// 2. Fetch groupReports in fetchDonnees
content = content.replace(
  `const [offRes, evangRes, memRes, notifRes, catRes] = await Promise.all([`,
  `const [offRes, evangRes, memRes, notifRes, catRes, grRes] = await Promise.all([\n          supabase.from("group_reports").select("*").eq("qg", user.qg).order("id", { ascending: false }),`
);
content = content.replace(
  `if (catRes.data) { setActiveCats(catRes.data); localStorage.setItem("cache_cats", JSON.stringify(catRes.data)); }`,
  `if (catRes.data) { setActiveCats(catRes.data); localStorage.setItem("cache_cats", JSON.stringify(catRes.data)); }\n        if (grRes && grRes.data) { setGroupReports(grRes.data); }`
);

// 3. Add to NAV
content = content.replace(
  `admin_secretariat: [
    { v: "dashboard", icon: "home", label: "Tableau de Bord" },`,
  `admin_secretariat: [
    { v: "dashboard", icon: "home", label: "Tableau de Bord" },
    { v: "group_reports", icon: "clipboard", label: "Rapports Petit Groupe" },`
);

// 4. Update BergerGroupReportForm
const oldBergerForm = `const BergerGroupReportForm = ({ user, onToast }) => {
  const [jour, setJour] = useState("Samedi");
  const [theme, setTheme] = useState("");
  const [presents, setPresents] = useState("");
  const [nomsPresents, setNomsPresents] = useState("");
  const [nomsAbsents, setNomsAbsents] = useState("");
  const [offrande, setOffrande] = useState("");
  const [remarques, setRemarques] = useState("");
  const [loading, setLoading] = useState(false);

  const sendReport = async () => {
    if (!theme || !presents || !offrande) { onToast("⚠️ Veuillez remplir tous les champs obligatoires"); return; }
    setLoading(true);
    const combinedRemarques = \`Présents: \${nomsPresents || "NC"} | Absents: \${nomsAbsents || "NC"} | Remarques: \${remarques || "NC"}\`;
    const payload = {
      userId: user.id, userName: user.nom, qg: user.qg, groupeName: user.groupe,
      date: new Date().toISOString().split("T")[0], jour, theme, presents: parseInt(presents),
      offrande_pgfc: parseInt(offrande), remarques: combinedRemarques
    };
    const { error } = await supabase.from("group_reports").insert([payload]);
    setLoading(false);
    if (!error) {
      onToast("✅ Rapport de Petit Groupe envoyé avec succès !");
      setTheme(""); setPresents(""); setNomsPresents(""); setNomsAbsents(""); setOffrande(""); setRemarques("");
    } else {
      onToast("❌ Erreur lors de l'envoi du rapport.");
    }
  };

  return (
    <Card>
      <h3>Rapport de Culte Petit Groupe (PGFC)</h3>
      <Sel label="Jour du culte" value={jour} onChange={setJour} options={["Samedi", "Dimanche"]} />
      <Inp label="Thème Partagé" value={theme} onChange={setTheme} placeholder="Texte ou message partagé..." required />
      <Inp label="Effectif Présent" type="number" value={presents} onChange={setPresents} required />
      <Inp label="Noms des personnes présentes" value={nomsPresents} onChange={setNomsPresents} placeholder="Ex: Jean, Sarah..." />
      <Inp label="Noms des personnes absentes" value={nomsAbsents} onChange={setNomsAbsents} placeholder="Ex: Paul, Marie..." />
      <Inp label="Offrandes du PGFC (DH)" type="number" value={offrande} onChange={setOffrande} required />
      <Inp label="Remarques / Sujets de prière" value={remarques} onChange={setRemarques} placeholder="Évolutions, besoins..." />
      <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
        <Btn onClick={() => {
          if (!theme || !presents || !offrande) { onToast("⚠️ Veuillez remplir tous les champs obligatoires"); return; }
          const txt = \`*RAPPORT DE CULTE DE PETIT GROUPE*\\nQG : \${user.qg}\\nPGFC : \${user.groupe}\\nJour : \${jour}\\n\\nThème : \${theme}\\nEffectif : \${presents}\\nPersonnes Présentes : \${nomsPresents || "//"}\\nPersonnes Absentes : \${nomsAbsents || "//"}\\nOffrandes PGFC : \${offrande} dh = \${offrande * 60} fcfa\\nRemarques : \${remarques || "//"}\`;
          copyToClipboard(txt, onToast);
        }} full variant="outline"><Icon name="fileText" /> Copier (WhatsApp)</Btn>
        <Btn onClick={sendReport} disabled={loading} full variant="success">Transmettre le Rapport au Cloud</Btn>
      </div>
    </Card>
  );
};`;

const newBergerForm = `const BergerGroupReportForm = ({ user, onToast }) => {
  const [jour, setJour] = useState("Samedi");
  const [theme, setTheme] = useState("");
  const [presents, setPresents] = useState("");
  const [nomsPresents, setNomsPresents] = useState("");
  const [nomsAbsents, setNomsAbsents] = useState("");
  const [offrande, setOffrande] = useState("");
  const [remarques, setRemarques] = useState("");
  const [nouvellesPersonnes, setNouvellesPersonnes] = useState([]);
  const [npForm, setNpForm] = useState({ nomPrenom: "", contact: "", quartier: "", invitePar: "" });
  const [loading, setLoading] = useState(false);

  const addNp = () => {
    if (!npForm.nomPrenom) return;
    setNouvellesPersonnes([...nouvellesPersonnes, npForm]);
    setNpForm({ nomPrenom: "", contact: "", quartier: "", invitePar: "" });
  };

  const removeNp = (idx) => {
    setNouvellesPersonnes(nouvellesPersonnes.filter((_, i) => i !== idx));
  };

  const sendReport = async () => {
    if (!theme || !presents || !offrande) { onToast("⚠️ Veuillez remplir tous les champs obligatoires"); return; }
    setLoading(true);
    const combinedRemarques = \`Présents: \${nomsPresents || "NC"} | Absents: \${nomsAbsents || "NC"} | Remarques: \${remarques || "NC"}\`;
    const payload = {
      userId: user.id, userName: user.nom, qg: user.qg, groupeName: user.groupe,
      date: new Date().toISOString().split("T")[0], jour, theme, presents: parseInt(presents),
      offrande_pgfc: parseInt(offrande), remarques: combinedRemarques,
      nouvelles_personnes_details: nouvellesPersonnes
    };
    const { error } = await supabase.from("group_reports").insert([payload]);
    setLoading(false);
    if (!error) {
      onToast("✅ Rapport de Petit Groupe envoyé avec succès !");
      setTheme(""); setPresents(""); setNomsPresents(""); setNomsAbsents(""); setOffrande(""); setRemarques(""); setNouvellesPersonnes([]);
    } else {
      onToast("❌ Erreur lors de l'envoi du rapport.");
    }
  };

  return (
    <Card>
      <h3>Rapport de Culte Petit Groupe (PGFC)</h3>
      <Sel label="Jour du culte" value={jour} onChange={setJour} options={["Samedi", "Dimanche"]} />
      <Inp label="Thème Partagé" value={theme} onChange={setTheme} placeholder="Texte ou message partagé..." required />
      <Inp label="Effectif Présent" type="number" value={presents} onChange={setPresents} required />
      <Inp label="Noms des personnes présentes" value={nomsPresents} onChange={setNomsPresents} placeholder="Ex: Jean, Sarah..." />
      <Inp label="Noms des personnes absentes" value={nomsAbsents} onChange={setNomsAbsents} placeholder="Ex: Paul, Marie..." />
      <Inp label="Offrandes du PGFC (DH)" type="number" value={offrande} onChange={setOffrande} required />
      <Inp label="Remarques / Sujets de prière" value={remarques} onChange={setRemarques} placeholder="Évolutions, besoins..." />
      
      <div style={{ marginTop: 24, padding: 16, background: C.bg, borderRadius: 8, border: \`1px solid \${C.border}\` }}>
        <h4 style={{ margin: "0 0 16px", color: C.navy }}>Identification des Nouvelles Personnes ({nouvellesPersonnes.length})</h4>
        
        {nouvellesPersonnes.map((np, idx) => (
           <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", background: "#fff", borderRadius: 6, marginBottom: 8, fontSize: 14 }}>
             <div><strong>{np.nomPrenom}</strong> - {np.contact} (Quartier: {np.quartier})</div>
             <button type="button" onClick={() => removeNp(idx)} style={{ background: "none", border: "none", color: C.danger, cursor: "pointer" }}><Icon name="trash" size={16}/></button>
           </div>
        ))}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
          <Inp label="Nom & Prénom" value={npForm.nomPrenom} onChange={(v) => setNpForm({...npForm, nomPrenom: v})} />
          <Inp label="Contact" value={npForm.contact} onChange={(v) => setNpForm({...npForm, contact: v})} />
          <Inp label="Quartier" value={npForm.quartier} onChange={(v) => setNpForm({...npForm, quartier: v})} />
          <Inp label="Invité par" value={npForm.invitePar} onChange={(v) => setNpForm({...npForm, invitePar: v})} />
        </div>
        <Btn type="button" onClick={addNp} variant="success" size="sm">+ Ajouter cette personne</Btn>
      </div>

      <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
        <Btn onClick={() => {
          if (!theme || !presents || !offrande) { onToast("⚠️ Veuillez remplir tous les champs obligatoires"); return; }
          const npText = nouvellesPersonnes.length > 0 ? nouvellesPersonnes.map(p => \`- \${p.nomPrenom} (\${p.contact}) invité par \${p.invitePar}\`).join("\\n") : "Aucune";
          const txt = \`*RAPPORT DE CULTE DE PETIT GROUPE*\\nQG : \${user.qg}\\nPGFC : \${user.groupe}\\nJour : \${jour}\\n\\nThème : \${theme}\\nEffectif : \${presents}\\nPersonnes Présentes : \${nomsPresents || "//"}\\nPersonnes Absentes : \${nomsAbsents || "//"}\\nOffrandes PGFC : \${offrande} dh = \${offrande * 60} fcfa\\n\\nNouvelles Personnes:\\n\${npText}\\n\\nRemarques : \${remarques || "//"}\`;
          copyToClipboard(txt, onToast);
        }} full variant="outline"><Icon name="fileText" /> Copier (WhatsApp)</Btn>
        <Btn onClick={sendReport} disabled={loading} full variant="success">Transmettre le Rapport au Cloud</Btn>
      </div>
    </Card>
  );
};`;

content = content.replace(oldBergerForm, newBergerForm);

// 5. Add SecretariatGroupReportsView component
const newComponent = `
const SecretariatGroupReportsView = ({ groupReports }) => {
  return (
    <div>
      <SH title="Rapports Petit Groupe (PGFC)" sub="Suivi des cellules et des nouvelles personnes" />
      {groupReports.length === 0 ? (
        <Card><p style={{ textAlign: "center", color: C.textLight }}>Aucun rapport soumis pour le moment.</p></Card>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16 }}>
          {groupReports.map(r => (
            <Card key={r.id}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                 <div>
                    <h3 style={{ margin: "0 0 4px", color: C.navy }}>{r.groupeName} ({r.jour})</h3>
                    <div style={{ fontSize: 13, color: C.textLight }}>Par {r.userName} le {r.date}</div>
                 </div>
                 <div style={{ background: C.gold + "20", color: C.gold, padding: "4px 8px", borderRadius: 4, fontWeight: "bold" }}>
                   Effectif : {r.presents}
                 </div>
              </div>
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
                             <td style={{ padding: "8px 4px", fontWeight: "bold" }}>{np.nomPrenom}</td>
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
            </Card>
          ))}
        </div>
      )}
    </div>
  )
};

const SecretariatDashboard`;

content = content.replace(`const SecretariatDashboard`, newComponent);

// 6. Hook up the view in App render
content = content.replace(
  `{view === "report" && <ReportView offerings={offerings} evang={evang} members={members} user={user} type="secretariat" />}`,
  `{view === "report" && <ReportView offerings={offerings} evang={evang} members={members} user={user} type="secretariat" />}\n          {view === "group_reports" && <SecretariatGroupReportsView groupReports={groupReports} />}`
);

fs.writeFileSync(filePath, content);
console.log('App.jsx updated successfully');
