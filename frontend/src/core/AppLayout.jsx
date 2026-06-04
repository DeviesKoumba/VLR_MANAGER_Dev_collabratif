import React from 'react';
import { C, Icon, ADMIN_ROLES, WK } from '../utils/constants';
import { Sidebar } from '../views/Sidebar';
import { Login } from '../views/Login';
import { UserAppDashboard } from '../views/UserAppDashboard';
import { OfferingForm } from '../views/OfferingForm';
import { BergerGroupe } from '../views/BergerGroupe';
import { BergerGroupReportForm } from '../views/BergerGroupReportForm';
import { EvangelizationUserView } from '../views/EvangelizationUserView';
import { UserRecap } from '../views/UserRecap';
import { FinancierDashboard } from '../views/FinancierDashboard';
import { FinancierRecap } from '../views/FinancierRecap';
import { SundayManagement } from '../views/SundayManagement';
import { SundaySendMessage } from '../views/SundaySendMessage';
import { ReportView } from '../views/ReportView';
import { ArchivesView } from '../views/ArchivesView';
import { SecretariatDashboard } from '../views/SecretariatDashboard';
import { EvangelizationAdminView } from '../views/EvangelizationAdminView';
import { MembersView } from '../views/MembersView';
import { SecretariatControlReport } from '../views/SecretariatControlReport';
import { SecretariatGlobalRegister } from '../views/SecretariatGlobalRegister';
import { SendReminder } from '../views/SendReminder';
import { SecretariatGroupReportsView } from '../views/SecretariatGroupReportsView';
import { SecretariatCumulativeReport } from '../views/SecretariatCumulativeReport';
import { SuperAdminDash } from '../views/SuperAdminDash';
import { SuperAdminUsersView } from '../views/SuperAdminUsersView';
import { SystemAdminView } from '../views/SystemAdminView';
import { NotifPanel } from '../views/NotifPanel';
import { DataLoadingOverlay } from '../components/LoadingScreen';

export function AppLayout(props) {
  const {
    utilisateur, setUtilisateur, vueActive, setVueActive, offrandes, setOffrandes,
    evangelisations, setEvangelisations, membres, setMembres, categoriesActives, setCategoriesActives,
    rapportsGroupes, setRapportsGroupes, archives, setArchives, notifications, setNotifications, profils,
    idsNotifsLues, idsNotifsSupprimees,
    messageAlerte, afficherAlerte, ajoutEnCours, setAjoutEnCours,
    chargementEnCours, estEnLigne,
    verificationAuth, menuLateralOuvert, setMenuLateralOuvert,
    estSurMobile,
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

  const render = () => {
    if (chargementEnCours) return <DataLoadingOverlay />;
    const r = utilisateur.role;
    let offrandesAdmin = offrandes.filter(o => !o.admin_archived);
    let evangelisationsAdmin = evangelisations.filter(e => !e.admin_archived);
    let rapportsGroupesAdmin = rapportsGroupes.filter(g => !g.admin_archived);

    if (r === "admin_financier") {
      offrandesAdmin = offrandesAdmin.filter(o => !o.financier_archived);
    } else if (r === "admin_secretariat") {
      evangelisationsAdmin = evangelisationsAdmin.filter(e => !e.secretariat_archived);
      rapportsGroupesAdmin = rapportsGroupesAdmin.filter(g => !g.secretariat_archived);
    } else if (r === "super_admin" || r === "admin_national") {
      offrandesAdmin = offrandesAdmin.filter(o => !o.super_admin_archived);
      evangelisationsAdmin = evangelisationsAdmin.filter(e => !e.super_admin_archived);
      rapportsGroupesAdmin = rapportsGroupesAdmin.filter(g => !g.super_admin_archived);
    }

    if (vueActive === "notifications") return (
      <NotifPanel
        notifications={notifications}
        idsNotifsLues={idsNotifsLues}
        idsNotifsSupprimees={idsNotifsSupprimees}
        utilisateur={utilisateur}
        onRead={readNotif}
        onReadAll={readAll}
        onDelete={deleteNotif}
        onDeleteAllRead={deleteAllReadNotifs}
      />
    );

    if (r === "utilisateur" || r === "user" || r === "baptise") {
      if (vueActive === "dashboard") return <UserAppDashboard utilisateur={utilisateur} offrandes={offrandes} />;
      if (vueActive === "offrandes") return <OfferingForm utilisateur={utilisateur} offrandes={offrandes} onAdd={gererAjoutOffrande} ajoutEnCours={ajoutEnCours} categoriesActives={categoriesActives} />;
      if (vueActive === "evangelizations") return <EvangelizationUserView utilisateur={utilisateur} evangelisations={evangelisations} onAdd={handleAddEvang} ajoutEnCours={ajoutEnCours} />;
      if (vueActive === "recap") return <UserRecap utilisateur={utilisateur} offrandes={offrandes} onResetWeek={gererReinitialisationSemaineUtilisateur} />;
    }
    if (r === "berger") {
      if (vueActive === "dashboard") return <UserAppDashboard utilisateur={utilisateur} offrandes={offrandes} />;
      if (vueActive === "offrandes") return <OfferingForm utilisateur={utilisateur} offrandes={offrandes} onAdd={gererAjoutOffrande} ajoutEnCours={ajoutEnCours} categoriesActives={categoriesActives} />;
      if (vueActive === "groupe") return <BergerGroupe utilisateur={utilisateur} offrandes={offrandes} onAdd={gererAjoutOffrande} ajoutEnCours={ajoutEnCours} categoriesActives={categoriesActives} />;
      if (vueActive === "group_report") return <BergerGroupReportForm utilisateur={utilisateur} onToast={afficherAlerte} />;
      if (vueActive === "evangelizations") return <EvangelizationUserView utilisateur={utilisateur} evangelisations={evangelisations} onAdd={handleAddEvang} ajoutEnCours={ajoutEnCours} />;
      if (vueActive === "recap") return <UserRecap utilisateur={utilisateur} offrandes={offrandes} onResetWeek={gererReinitialisationSemaineUtilisateur} />;
    }
    if (r === "admin_financier") {
      if (vueActive === "dashboard") return <FinancierDashboard offrandes={offrandesAdmin} onResetMonth={handleResetMonthFinances} membres={profils} />;
      if (vueActive === "daily") return <FinancierRecap offrandes={offrandesAdmin} period="daily" onDelete={gererSuppressionOffrande} onEdit={gererModificationOffrande} membres={profils} />;
      if (vueActive === "weekly") return <FinancierRecap offrandes={offrandesAdmin} period="weekly" onDelete={gererSuppressionOffrande} onEdit={gererModificationOffrande} membres={profils} />;
      if (vueActive === "sunday") return <SundayManagement utilisateur={utilisateur} offrandes={offrandesAdmin} onAdd={gererAjoutOffrande} ajoutEnCours={ajoutEnCours} categoriesActives={categoriesActives} onAddCat={handleAddCategory} onDelCat={handleDeleteCategory} onInitCat={handleInitCategories} />;
      if (vueActive === "messages") return <SundaySendMessage onNotif={gererAjoutNotification} notifications={notifications} utilisateur={utilisateur} onDeleteNotif={gererSuppressionNotification} onUpdateNotifDate={gererMiseAJourDateNotification} />;
      if (vueActive === "report") return <ReportView offrandes={offrandesAdmin} evangelisations={evangelisationsAdmin} membres={membres} utilisateur={utilisateur} type="financier" />;
      if (vueActive === "archives") return <ArchivesView archives={archives} utilisateur={utilisateur} onArchive={gererArchivageFinances} offrandes={offrandes} onDeleteArchive={handleDeleteArchive} />;
    }
    if (r === "admin_secretariat") {
      if (vueActive === "dashboard") return <SecretariatDashboard evangelisations={evangelisationsAdmin} membres={membres} onResetMonth={handleResetMonthEvang} />;
      if (vueActive === "evangelizations") return <EvangelizationAdminView evangelisations={evangelisationsAdmin} readOnly={true} />;
      if (vueActive === "membres") return <MembersView membres={membres} onAdd={gererAjoutMembre} ajoutEnCours={ajoutEnCours} />;
      if (vueActive === "control_report") return <SecretariatControlReport utilisateur={utilisateur} onToast={afficherAlerte} />;
      if (vueActive === "report") return <SecretariatGlobalRegister />;
      if (vueActive === "messages") return <SendReminder onNotif={gererAjoutNotification} notifications={notifications} utilisateur={utilisateur} onDeleteNotif={gererSuppressionNotification} onUpdateNotifDate={gererMiseAJourDateNotification} />;
      if (vueActive === "group_reports") return <SecretariatGroupReportsView rapportsGroupes={rapportsGroupesAdmin} onDelete={handleDeleteGroupReport} />;
      if (vueActive === "cumulative_report") return <SecretariatCumulativeReport evangelisations={evangelisationsAdmin} rapportsGroupes={rapportsGroupesAdmin} />;
      if (vueActive === "archives") return <ArchivesView archives={archives} utilisateur={utilisateur} onArchiveSecretariat={gererArchivageSecretariat} evangelisations={evangelisations} rapportsGroupes={rapportsGroupes} membres={membres} onDeleteArchive={handleDeleteArchive} />;
    }
    if (r === "admin_national") {
      const filteredOffrandes = offrandesAdmin.filter(o => o.qg === selectedQgAdmin);
      const filteredEvang = evangelisationsAdmin.filter(e => e.qg === selectedQgAdmin);
      const filteredMembres = membres.filter(m => m.qg === selectedQgAdmin);
      const filteredProfils = profils ? profils.filter(p => p.qg === selectedQgAdmin) : [];

      if (vueActive === "dashboard" || vueActive === "finances") return <FinancierDashboard offrandes={filteredOffrandes} membres={filteredProfils} />;
      if (vueActive === "secretariat") return <SecretariatDashboard evangelisations={filteredEvang} membres={filteredMembres} />;
      if (vueActive === "users") return <SuperAdminUsersView membres={filteredMembres} />;
      if (vueActive === "system_users") return <SystemAdminView utilisateur={{ ...utilisateur, qg: selectedQgAdmin }} onToast={afficherAlerte} mode="users" globalData={{ membres }} />;
      if (vueActive === "system_codes") return <SystemAdminView utilisateur={{ ...utilisateur, qg: selectedQgAdmin }} onToast={afficherAlerte} mode="codes" />;
      return <FinancierDashboard offrandes={filteredOffrandes} membres={filteredProfils} />;
    }
    if (r === "super_admin") {
      if (vueActive === "dashboard") return <SuperAdminDash offrandes={offrandesAdmin} evangelisations={evangelisationsAdmin} membres={membres} onReset={handleResetData} setVueActive={setVueActive} />;
      if (vueActive === "finances") return <FinancierDashboard offrandes={offrandesAdmin} onResetMonth={handleResetMonthFinances} membres={profils} />;
      if (vueActive === "secretariat") return <SecretariatDashboard evangelisations={evangelisationsAdmin} membres={membres} onResetMonth={handleResetMonthEvang} />;
      if (vueActive === "users") return <SuperAdminUsersView membres={membres} />;
      if (vueActive === "system_users") return <SystemAdminView utilisateur={utilisateur} onToast={afficherAlerte} mode="users" />;
      if (vueActive === "system_codes") return <SystemAdminView utilisateur={utilisateur} onToast={afficherAlerte} mode="codes" />;
      if (vueActive === "archives") return <ArchivesView archives={archives} utilisateur={utilisateur} onArchive={gererArchivageFinances} onArchiveSecretariat={gererArchivageSecretariat} offrandes={offrandes} evangelisations={evangelisations} rapportsGroupes={rapportsGroupes} membres={membres} onDeleteArchive={handleDeleteArchive} />;
    }

    return <div>Vue Introuvable</div>;
  };

  //  Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <div onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEndEvent} style={{ display: "flex", height: "100vh", width: "100vw", overflow: "hidden", background: C.bg, fontFamily: "system-ui, sans-serif" }}>
      {estSurMobile && menuLateralOuvert && <div onClick={() => setMenuLateralOuvert(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 998 }} />}
      <Sidebar utilisateur={utilisateur} vueActive={vueActive} setVueActive={setVueActive} notifCount={unreadCount} onLogout={handleLogout} estEnLigne={estEnLigne} estSurMobile={estSurMobile} isOpen={menuLateralOuvert} setIsOpen={setMenuLateralOuvert} rapportsGroupes={rapportsGroupes} evangelisations={evangelisations} seenEvangCount={lastSeenEvangCount} onViewEvang={() => { const n = evangelisations.length; setLastSeenEvangCount(n); localStorage.setItem('gms_seen_evang', String(n)); }} seenGroupReportsCount={lastSeenGroupReportsCount} onViewGroupReports={() => { const n = rapportsGroupes.length; setLastSeenGroupReportsCount(n); localStorage.setItem('gms_seen_gr', String(n)); }} selectedQgAdmin={selectedQgAdmin} setSelectedQgAdmin={setSelectedQgAdmin} />
      <main style={{ flex: 1, display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden", position: "relative" }}>
        {estSurMobile && (
          <div className="no-print" style={{ background: C.white, padding: "16px 20px", display: "flex", alignItems: "center", borderBottom: `1px solid ${C.border}`, zIndex: 10 }}>
            <button onClick={() => setMenuLateralOuvert(true)} style={{ background: "transparent", border: "none", cursor: "pointer", marginRight: 16, padding: 0, display: "flex" }}><Icon name="menu" size={24} color={C.navyDark} /></button>
            <h2 style={{ margin: 0, fontSize: 18, color: C.navyDark, fontWeight: 700 }}>VLR MANAGER</h2>
          </div>
        )}
        <div style={{ flex: 1, overflowY: "auto", padding: estSurMobile ? "20px 16px" : "32px 48px" }}>
          <div style={{ maxWidth: 1200, margin: "0 auto" }}>{render()}</div>
        </div>
      </main>
      {messageAlerte && (
        <div style={{ position: "fixed", bottom: estSurMobile ? 16 : 32, right: estSurMobile ? 16 : 32, left: estSurMobile ? 16 : "auto", background: C.navyDark, color: C.white, padding: "16px 24px", borderRadius: 12, boxShadow: "0 10px 30px rgba(0,0,0,0.2)", zIndex: 9999, display: "flex", alignItems: "center", gap: 14, animation: "slideIn 0.3s ease-out" }}>
          <style>{`@keyframes slideIn { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }`}</style>
          <div style={{ color: C.gold, display: "flex", alignItems: "center" }}><Icon name="bell" size={20} /></div>
          <div style={{ fontSize: 14, fontWeight: 500, flex: 1 }}>{messageAlerte}</div>
          <button onClick={() => setMessageAlerte(null)} style={{ background: "none", border: "none", color: C.white, cursor: "pointer", fontSize: 16, padding: 0, opacity: 0.7 }}>×</button>
        </div>
      )}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          main { padding: 0 !important; overflow: visible !important; }
          #print-zone { border: none !important; padding: 0 !important; width: 100% !important; }
          body { background: white !important; color: black !important; }
        }
      `}</style>
    </div>
  );
}