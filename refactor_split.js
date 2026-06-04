const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, 'frontend', 'src', 'App.jsx');
const appLogicPath = path.join(__dirname, 'frontend', 'src', 'hooks', 'useAppLogic.js');
const appLayoutPath = path.join(__dirname, 'frontend', 'src', 'core', 'AppLayout.jsx');
const newAppPath = path.join(__dirname, 'frontend', 'src', 'App.jsx');

let originalContent = fs.readFileSync(appPath, 'utf8');

// 1. EXTRACT HOOK (useAppLogic.js)
let logicContent = originalContent;
// Replace imports
logicContent = logicContent.replace('import { useState, useEffect } from "react";', 'import { useState, useEffect, useCallback, useMemo } from "react";');

// Find the start of the render function
const renderStartIndex = logicContent.indexOf('const render = () => {');

let hookBody = logicContent.substring(0, renderStartIndex);

// Close the hook and return all states
hookBody = hookBody.replace('export default function App() {', 'export function useAppLogic() {');

hookBody += `
  return {
    utilisateur, setUtilisateur, vueActive, setVueActive, offrandes, setOffrandes,
    evangelisations, setEvangelisations, membres, setMembres, categoriesActives, setCategoriesActives,
    rapportsGroupes, setRapportsGroupes, archives, setArchives, notifications, setNotifications,
    idsNotifsLues, setIdsNotifsLues, idsNotifsSupprimees, setIdsNotifsSupprimees,
    messageAlerte, setMessageAlerte, ajoutEnCours, setAjoutEnCours,
    chargementEnCours, setChargementEnCours, estEnLigne, setEstEnLigne,
    verificationAuth, setVerificationAuth, menuLateralOuvert, setMenuLateralOuvert,
    debutToucher, setDebutToucher, finToucher, setFinToucher, estSurMobile, setEstSurMobile,
    lastSeenEvangCount, setLastSeenEvangCount, lastSeenGroupReportsCount, setLastSeenGroupReportsCount,
    selectedQgAdmin, setSelectedQgAdmin, handleLogout, handleResetData,
    gererAjoutOffrande, gererSuppressionOffrande, gererModificationOffrande,
    handleAddCategory, handleInitCategories, handleDeleteCategory, handleAddEvang,
    gererAjoutMembre, gererAjoutNotification, gererSuppressionNotification, gererMiseAJourDateNotification,
    readNotif, readAll, deleteNotif, deleteAllReadNotifs,
    gererArchivageFinances, handleResetMonthFinances, gererArchivageSecretariat, handleResetMonthEvang,
    gererReinitialisationSemaineUtilisateur, handleDeleteGroupReport, handleDeleteArchive,
    unreadCount: notifications.filter((n) => {
      if (n.userId !== "all" && n.userId !== utilisateur?.id) return false;
      if (idsNotifsLues.includes(n.id)) return false;
      if (idsNotifsSupprimees.includes(n.id)) return false;
      if (n.recipientType === "faithful_only" && ADMIN_ROLES.includes(utilisateur.role)) return false;
      return true;
    }).length,
    onTouchStart, onTouchMove, onTouchEndEvent
  };
}
`;

// Apply the API / Logic extraction replacements (Pagination + RPCs)
const fetchRegex = /let offQuery = supabase\.from\("offerings"\)([\s\S]*?)        if \(notifRes\.data\) setNotifications\(prev => {/m;
hookBody = hookBody.replace(fetchRegex, `const data = await fetchInitialData(utilisateur);
        setOffrandes(data.offrandes); localStorage.setItem("cache_offerings", JSON.stringify(data.offrandes));
        setEvangelisations(data.evangelisations); localStorage.setItem("cache_evang", JSON.stringify(data.evangelisations));
        setMembres(data.membres); localStorage.setItem("cache_members", JSON.stringify(data.membres));
        setCategoriesActives(data.categories); localStorage.setItem("cache_cats", JSON.stringify(data.categories));
        setRapportsGroupes(data.rapportsGroupes);
        setArchives(data.archives);
        setNotifications(prev => {`);

const archiveFinancesRegex = /const gererArchivageFinances = async \((.*?)\) => {([\s\S]*?)const { data: archData } = await supabase\.from\('archives'\)\.select\('\*'\);\s*if \(archData\) setArchives\(archData\);\s*afficherAlerte\(` Archive "\${periode}" créée.`\);\s*} catch \(err\) { afficherAlerte\(" Erreur d'archivage."\); }\s*};/m;
hookBody = hookBody.replace(archiveFinancesRegex, `const gererArchivageFinances = useCallback(async ($1) => {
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

const archiveSecretariatRegex = /const gererArchivageSecretariat = async \((.*?)\) => {([\s\S]*?)const { data: archData } = await supabase\.from\('archives'\)\.select\('\*'\);\s*if \(archData\) setArchives\(archData\);\s*afficherAlerte\(` Archive "\${periode}" créée.`\);\s*} catch \(err\) { afficherAlerte\(" Erreur d'archivage."\); }\s*};/m;
hookBody = hookBody.replace(archiveSecretariatRegex, `const gererArchivageSecretariat = useCallback(async ($1) => {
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

hookBody = hookBody.replace(
  "import { C, QG_LIST, ICON_PATHS, Icon, supabase, getActiveWeek, WK, WEDNESDAY_TYPES, SUNDAY_TYPES, ALL_FINANCIAL_TYPES, DAYS, ADMIN_ROLES, safeJSONParse, fmtM, copyToClipboard, fallbackCopy, roleName, roleColor, NAV } from './utils/constants';",
  "import { C, QG_LIST, ICON_PATHS, Icon, supabase, getActiveWeek, WK, WEDNESDAY_TYPES, SUNDAY_TYPES, ALL_FINANCIAL_TYPES, DAYS, ADMIN_ROLES, safeJSONParse, fmtM, copyToClipboard, fallbackCopy, roleName, roleColor, NAV } from '../utils/constants';\nimport { fetchInitialData, callArchiveFinancesRpc, callArchiveSecretariatRpc } from '../utils/api';\nimport { buildWeekReport, buildMonthReport } from '../utils/businessLogic';"
);

hookBody = hookBody.replace(/from '\.\/views\//g, "from '../views/");
hookBody = hookBody.replace(/from '\.\/components\//g, "from '../components/");

fs.writeFileSync(appLogicPath, hookBody);

// 2. EXTRACT LAYOUT (AppLayout.jsx)
let layoutContent = `
import React from 'react';
import { C, Icon, ADMIN_ROLES, WK } from '../utils/constants';
import Sidebar from '../views/Sidebar';
import Login from '../views/Login';
import UserAppDashboard from '../views/UserAppDashboard';
import OfferingForm from '../views/OfferingForm';
import BergerGroupe from '../views/BergerGroupe';
import BergerGroupReportForm from '../views/BergerGroupReportForm';
import EvangelizationUserView from '../views/EvangelizationUserView';
import UserRecap from '../views/UserRecap';
import FinancierDashboard from '../views/FinancierDashboard';
import FinancierRecap from '../views/FinancierRecap';
import SundayManagement from '../views/SundayManagement';
import SundaySendMessage from '../views/SundaySendMessage';
import ReportView from '../views/ReportView';
import ArchivesView from '../views/ArchivesView';
import SecretariatDashboard from '../views/SecretariatDashboard';
import EvangelizationAdminView from '../views/EvangelizationAdminView';
import MembersView from '../views/MembersView';
import SecretariatControlReport from '../views/SecretariatControlReport';
import SecretariatGlobalRegister from '../views/SecretariatGlobalRegister';
import SendReminder from '../views/SendReminder';
import SecretariatGroupReportsView from '../views/SecretariatGroupReportsView';
import SecretariatCumulativeReport from '../views/SecretariatCumulativeReport';
import SuperAdminDash from '../views/SuperAdminDash';
import SuperAdminUsersView from '../views/SuperAdminUsersView';
import { SystemAdminView } from '../views/SystemAdminView';
import NotifPanel from '../views/NotifPanel';

export function AppLayout(props) {
  const {
    utilisateur, setUtilisateur, vueActive, setVueActive, offrandes, setOffrandes,
    evangelisations, setEvangelisations, membres, setMembres, categoriesActives, setCategoriesActives,
    rapportsGroupes, setRapportsGroupes, archives, setArchives, notifications, setNotifications,
    idsNotifsLues, setIdsNotifsLues, idsNotifsSupprimees, setIdsNotifsSupprimees,
    messageAlerte, setMessageAlerte, ajoutEnCours, setAjoutEnCours,
    chargementEnCours, setChargementEnCours, estEnLigne, setEstEnLigne,
    verificationAuth, setVerificationAuth, menuLateralOuvert, setMenuLateralOuvert,
    debutToucher, setDebutToucher, finToucher, setFinToucher, estSurMobile, setEstSurMobile,
    lastSeenEvangCount, setLastSeenEvangCount, lastSeenGroupReportsCount, setLastSeenGroupReportsCount,
    selectedQgAdmin, setSelectedQgAdmin, handleLogout, handleResetData,
    gererAjoutOffrande, gererSuppressionOffrande, gererModificationOffrande,
    handleAddCategory, handleInitCategories, handleDeleteCategory, handleAddEvang,
    gererAjoutMembre, gererAjoutNotification, gererSuppressionNotification, gererMiseAJourDateNotification,
    readNotif, readAll, deleteNotif, deleteAllReadNotifs,
    gererArchivageFinances, handleResetMonthFinances, gererArchivageSecretariat, handleResetMonthEvang,
    gererReinitialisationSemaineUtilisateur, handleDeleteGroupReport, handleDeleteArchive,
    unreadCount, onTouchStart, onTouchMove, onTouchEndEvent
  } = props;
`;

const endOfFile = originalContent.substring(renderStartIndex);
layoutContent += '\n' + endOfFile;

fs.writeFileSync(appLayoutPath, layoutContent);

// 3. REWRITE App.jsx
let newAppContent = `
import React from 'react';
import { useAppLogic } from './hooks/useAppLogic';
import { AppLayout } from './core/AppLayout';

export default function App() {
  const appLogic = useAppLogic();
  return <AppLayout {...appLogic} />;
}
`;
fs.writeFileSync(newAppPath, newAppContent);

console.log("God object successfully dismantled!");
