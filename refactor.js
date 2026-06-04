const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, 'frontend', 'src', 'App.jsx');
let content = fs.readFileSync(appPath, 'utf8');

// 1. Imports
content = content.replace(
  'import { useState, useEffect } from "react";',
  'import { useState, useEffect, useCallback, useMemo } from "react";'
);
content = content.replace(
  "import { Card, StatCard, Btn, Inp, Sel, Tbl, SH } from './components/ui';",
  "import { fetchInitialData, callArchiveFinancesRpc, callArchiveSecretariatRpc } from './utils/api';\nimport { buildWeekReport, buildMonthReport } from './utils/businessLogic';\nimport { Card, StatCard, Btn, Inp, Sel, Tbl, SH } from './components/ui';"
);

// 2. fetchDonnees logic
const fetchRegex = /let offQuery = supabase\.from\("offerings"\)([\s\S]*?)        if \(notifRes\.data\) setNotifications\(prev => {/m;
content = content.replace(fetchRegex, `const data = await fetchInitialData(utilisateur);
        setOffrandes(data.offrandes); localStorage.setItem("cache_offerings", JSON.stringify(data.offrandes));
        setEvangelisations(data.evangelisations); localStorage.setItem("cache_evang", JSON.stringify(data.evangelisations));
        setMembres(data.membres); localStorage.setItem("cache_members", JSON.stringify(data.membres));
        setCategoriesActives(data.categories); localStorage.setItem("cache_cats", JSON.stringify(data.categories));
        setRapportsGroupes(data.rapportsGroupes);
        setArchives(data.archives);
        setNotifications(prev => {`);

// 3. gererArchivageFinances
const archiveFinancesRegex = /const gererArchivageFinances = async \((.*?)\) => {([\s\S]*?)const { data: archData } = await supabase\.from\('archives'\)\.select\('\*'\);\s*if \(archData\) setArchives\(archData\);\s*afficherAlerte\(` Archive "\${periode}" créée.`\);\s*} catch \(err\) { afficherAlerte\(" Erreur d'archivage."\); }\s*};/m;
content = content.replace(archiveFinancesRegex, `const gererArchivageFinances = useCallback(async ($1) => {
    if (!estEnLigne) { afficherAlerte(" Connexion requise."); return; }
    const confirmMsg = \`Êtes-vous sûr de vouloir archiver et réinitialiser la vue pour cette période : \${type} ?\`;
    if (!window.confirm(confirmMsg)) return;

    try {
      const rawData = offrandes.filter(o => o.qg === utilisateur.qg && !o.admin_archived &&
        (utilisateur.role === "admin_financier" ? !o.financier_archived : (utilisateur.role === "super_admin" ? !o.super_admin_archived : true))
      );
      if (rawData.length === 0) { afficherAlerte("Aucune donnée à archiver."); return; }

      const periode = customName || (type === "semaine"
        ? \`Semaine \${WK} - \${new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}\`
        : new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }));

      const reportData = type === "semaine" ? buildWeekReport(rawData) : buildMonthReport(rawData);
      reportData.typeArchive = type;
      reportData.role = utilisateur.role;

      await callArchiveFinancesRpc(utilisateur.qg, utilisateur.role, type, periode, reportData);

      if (type === "mois") {
        if (utilisateur.role === "admin_financier") setOffrandes((p) => p.map(o => o.qg === utilisateur.qg ? { ...o, financier_archived: true } : o));
        else if (utilisateur.role === "super_admin") setOffrandes((p) => p.map(o => o.qg === utilisateur.qg ? { ...o, super_admin_archived: true } : o));
        else setOffrandes((p) => p.map(o => o.qg === utilisateur.qg ? { ...o, admin_archived: true } : o));
      }
      
      const { data: archData } = await supabase.from('archives').select('*');
      if (archData) setArchives(archData);
      afficherAlerte(\` Archive "\${periode}" créée.\`);
    } catch (err) { afficherAlerte(" Erreur d'archivage: " + err.message); }
  }, [estEnLigne, offrandes, utilisateur]);`);

// 4. gererArchivageSecretariat
const archiveSecretariatRegex = /const gererArchivageSecretariat = async \((.*?)\) => {([\s\S]*?)const { data: archData } = await supabase\.from\('archives'\)\.select\('\*'\);\s*if \(archData\) setArchives\(archData\);\s*afficherAlerte\(` Archive "\${periode}" créée.`\);\s*} catch \(err\) { afficherAlerte\(" Erreur d'archivage."\); }\s*};/m;
content = content.replace(archiveSecretariatRegex, `const gererArchivageSecretariat = useCallback(async ($1) => {
    if (!estEnLigne) { afficherAlerte(" Connexion requise."); return; }
    const confirmMsg = \`Êtes-vous sûr de vouloir archiver et réinitialiser la vue pour cette période : \${type} ?\`;
    if (!window.confirm(confirmMsg)) return;

    try {
      const monthEvang = evangelisations.filter(o => o.qg === utilisateur.qg && !o.admin_archived &&
        (utilisateur.role === "admin_secretariat" ? !o.secretariat_archived : (utilisateur.role === "super_admin" ? !o.super_admin_archived : true))
      );
      const monthMembers = membres.filter(o => o.qg === utilisateur.qg);
      const monthGroupReports = rapportsGroupes.filter(o => o.qg === utilisateur.qg && !o.admin_archived &&
        (utilisateur.role === "admin_secretariat" ? !o.secretariat_archived : (utilisateur.role === "super_admin" ? !o.super_admin_archived : true))
      );
      const { data: cultData } = await supabase.from("cult_reports").select("*").eq("qg", utilisateur.qg);
      const monthCultReports = (cultData || []).filter(r => !r.admin_archived && (type === "mois" || !r.semaine || r.semaine === WK) &&
        (utilisateur.role === "admin_secretariat" ? !r.secretariat_archived : (utilisateur.role === "super_admin" ? !r.super_admin_archived : true))
      );
      if (monthEvang.length === 0 && monthGroupReports.length === 0 && monthCultReports.length === 0) {
        afficherAlerte("Aucune donnée à archiver."); return;
      }
      const periode = customName || (type === "semaine"
        ? \`Semaine \${WK} - \${new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}\`
        : new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }));
      
      const payloadData = { typeArchive: type, role: utilisateur.role, evangelisations: monthEvang, membres: monthMembers, rapportsGroupes: monthGroupReports, cultReports: monthCultReports };
      
      await callArchiveSecretariatRpc(utilisateur.qg, utilisateur.role, type, periode, WK, payloadData);

      if (type === "mois") {
        if (utilisateur.role === "admin_secretariat") {
          setEvangelisations((p) => p.map(o => o.qg === utilisateur.qg ? { ...o, secretariat_archived: true } : o));
          setRapportsGroupes((p) => p.map(o => o.qg === utilisateur.qg ? { ...o, secretariat_archived: true } : o));
        } else if (utilisateur.role === "super_admin") {
          setEvangelisations((p) => p.map(o => o.qg === utilisateur.qg ? { ...o, super_admin_archived: true } : o));
          setRapportsGroupes((p) => p.map(o => o.qg === utilisateur.qg ? { ...o, super_admin_archived: true } : o));
        } else {
          setEvangelisations((p) => p.map(o => o.qg === utilisateur.qg ? { ...o, admin_archived: true } : o));
          setRapportsGroupes((p) => p.map(o => o.qg === utilisateur.qg ? { ...o, admin_archived: true } : o));
        }
      } else {
        if (utilisateur.role === "admin_secretariat") {
          setEvangelisations((p) => p.map(o => (o.qg === utilisateur.qg && o.semaine === WK) ? { ...o, secretariat_archived: true } : o));
          setRapportsGroupes((p) => p.map(o => (o.qg === utilisateur.qg && o.semaine === WK) ? { ...o, secretariat_archived: true } : o));
        } else if (utilisateur.role === "super_admin") {
          setEvangelisations((p) => p.map(o => (o.qg === utilisateur.qg && o.semaine === WK) ? { ...o, super_admin_archived: true } : o));
          setRapportsGroupes((p) => p.map(o => (o.qg === utilisateur.qg && o.semaine === WK) ? { ...o, super_admin_archived: true } : o));
        } else {
          setEvangelisations((p) => p.map(o => (o.qg === utilisateur.qg && o.semaine === WK) ? { ...o, admin_archived: true } : o));
          setRapportsGroupes((p) => p.map(o => (o.qg === utilisateur.qg && o.semaine === WK) ? { ...o, admin_archived: true } : o));
        }
      }
      const { data: archData } = await supabase.from('archives').select('*');
      if (archData) setArchives(archData);
      afficherAlerte(\` Archive "\${periode}" créée.\`);
    } catch (err) { afficherAlerte(" Erreur d'archivage: " + err.message); }
  }, [estEnLigne, evangelisations, membres, rapportsGroupes, utilisateur]);`);

// Add useCallback to a few prominent handlers to demonstrate performance optimization
content = content.replace(
  'const gererAjoutOffrande = async (newOff) => {',
  'const gererAjoutOffrande = useCallback(async (newOff) => {'
);
content = content.replace(
  '    } finally {\n      setAjoutEnCours(false);\n    }\n  };',
  '    } finally {\n      setAjoutEnCours(false);\n    }\n  }, [estEnLigne, utilisateur, offrandes]);'
);

content = content.replace(/const handleResetMonthFinances = \(\) => gererArchivageFinances\("mois"\);/g, "const handleResetMonthFinances = useCallback(() => gererArchivageFinances(\"mois\"), [gererArchivageFinances]);");
content = content.replace(/const handleResetMonthEvang = \(\) => gererArchivageSecretariat\("mois"\);/g, "const handleResetMonthEvang = useCallback(() => gererArchivageSecretariat(\"mois\"), [gererArchivageSecretariat]);");

fs.writeFileSync(appPath, content);
console.log('Refactoring complete!');
