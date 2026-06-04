/**
 * useAppLogic.js  ← Agrégateur principal
 * ============================================================
 * Ce fichier est le seul point d'entrée pour les données et
 * handlers de l'application. Il compose les 5 hooks spécialisés
 * et les expose à <AppLayout /> via un objet unique.
 *
 * Hooks composés :
 *   useUI()             → UI locale (mobile, swipe, vue, alertes)
 *   useAuth()           → Session, login, logout, push notifs
 *   useData()           → Fetch, Realtime, cache hors-ligne
 *   useOfferings()      → CRUD offrandes + archivage finances
 *   useSecretariat()    → CRUD évangélisations + archivage secrétariat
 *   useNotifications()  → Envoi, lecture, suppression de notifications
 * ============================================================
 */

import { useUI }            from './useUI';
import { useAuth }          from './useAuth';
import { useData }          from './useData';
import { useOfferings }     from './useOfferings';
import { useSecretariat }   from './useSecretariat';
import { useNotifications } from './useNotifications';

export function useAppLogic() {

  // ── 1. Interface utilisateur ─────────────────────────────────────────────────
  const ui = useUI();

  // ── 2. Authentification ──────────────────────────────────────────────────────
  const auth = useAuth({
    afficherAlerte: ui.afficherAlerte,
    setNotifications: undefined, // sera injecté après data
  });

  // ── 3. Données globales (fetch + realtime) ───────────────────────────────────
  const data = useData({
    utilisateur:    auth.utilisateur,
    estEnLigne:     ui.estEnLigne,
    afficherAlerte: ui.afficherAlerte,
  });

  // ── 4. Module Finances / Offrandes ───────────────────────────────────────────
  const offerings = useOfferings({
    utilisateur:          auth.utilisateur,
    estEnLigne:           ui.estEnLigne,
    afficherAlerte:       ui.afficherAlerte,
    offrandes:            data.offrandes,
    setOffrandes:         data.setOffrandes,
    categoriesActives:    data.categoriesActives,
    setCategoriesActives: data.setCategoriesActives,
    setArchives:          data.setArchives,
    setAjoutEnCours:      data.setAjoutEnCours,
  });

  // ── 5. Module Secrétariat ────────────────────────────────────────────────────
  const secretariat = useSecretariat({
    utilisateur:        auth.utilisateur,
    estEnLigne:         ui.estEnLigne,
    afficherAlerte:     ui.afficherAlerte,
    evangelisations:    data.evangelisations,
    setEvangelisations: data.setEvangelisations,
    membres:            data.membres,
    setMembres:         data.setMembres,
    rapportsGroupes:    data.rapportsGroupes,
    setRapportsGroupes: data.setRapportsGroupes,
    archives:           data.archives,
    setArchives:        data.setArchives,
    setOffrandes:       data.setOffrandes,
    setAjoutEnCours:    data.setAjoutEnCours,
  });

  // ── 6. Notifications ─────────────────────────────────────────────────────────
  const notifs = useNotifications({
    utilisateur:      auth.utilisateur,
    estEnLigne:       ui.estEnLigne,
    afficherAlerte:   ui.afficherAlerte,
    notifications:    data.notifications,
    setNotifications: data.setNotifications,
  });

  // ── Retour agrégé ─────────────────────────────────────────────────────────────
  return {
    // Auth
    utilisateur:      auth.utilisateur,
    setUtilisateur:   auth.setUtilisateur,
    verificationAuth: auth.verificationAuth,
    handleLogout:     auth.handleLogout,

    // UI
    vueActive:             ui.vueActive,
    setVueActive:          ui.setVueActive,
    messageAlerte:         ui.messageAlerte,
    afficherAlerte:        ui.afficherAlerte,
    estSurMobile:          ui.estSurMobile,
    menuLateralOuvert:     ui.menuLateralOuvert,
    setMenuLateralOuvert:  ui.setMenuLateralOuvert,
    estEnLigne:            ui.estEnLigne,
    onTouchStart:          ui.onTouchStart,
    onTouchMove:           ui.onTouchMove,
    onTouchEndEvent:       ui.onTouchEndEvent,

    // Données
    offrandes:            data.offrandes,
    setOffrandes:         data.setOffrandes,
    evangelisations:      data.evangelisations,
    setEvangelisations:   data.setEvangelisations,
    membres:              data.membres,
    setMembres:           data.setMembres,
    rapportsGroupes:      data.rapportsGroupes,
    setRapportsGroupes:   data.setRapportsGroupes,
    archives:             data.archives,
    setArchives:          data.setArchives,
    categoriesActives:    data.categoriesActives,
    setCategoriesActives: data.setCategoriesActives,
    notifications:        data.notifications,
    setNotifications:     data.setNotifications,
    chargementEnCours:    data.chargementEnCours,
    ajoutEnCours:         data.ajoutEnCours,
    setAjoutEnCours:      data.setAjoutEnCours,
    profils:              data.profils,
    selectedQgAdmin:      data.selectedQgAdmin,
    setSelectedQgAdmin:   data.setSelectedQgAdmin,
    handleResetData:      data.handleResetData,

    // Finances / Offrandes
    gererAjoutOffrande:                   offerings.gererAjoutOffrande,
    gererSuppressionOffrande:             offerings.gererSuppressionOffrande,
    gererModificationOffrande:            offerings.gererModificationOffrande,
    handleAddCategory:                    offerings.handleAddCategory,
    handleInitCategories:                 offerings.handleInitCategories,
    handleDeleteCategory:                 offerings.handleDeleteCategory,
    gererArchivageFinances:               offerings.gererArchivageFinances,
    handleResetMonthFinances:             offerings.handleResetMonthFinances,

    // Secrétariat
    handleAddEvang:                          secretariat.handleAddEvang,
    gererAjoutMembre:                        secretariat.gererAjoutMembre,
    handleDeleteGroupReport:                 secretariat.handleDeleteGroupReport,
    handleDeleteArchive:                     secretariat.handleDeleteArchive,
    gererArchivageSecretariat:               secretariat.gererArchivageSecretariat,
    handleResetMonthEvang:                   secretariat.handleResetMonthEvang,
    gererReinitialisationSemaineUtilisateur: secretariat.gererReinitialisationSemaineUtilisateur,

    // Notifications
    idsNotifsLues:                notifs.idsNotifsLues,
    idsNotifsSupprimees:          notifs.idsNotifsSupprimees,
    lastSeenEvangCount:           notifs.lastSeenEvangCount,
    setLastSeenEvangCount:        notifs.setLastSeenEvangCount,
    lastSeenGroupReportsCount:    notifs.lastSeenGroupReportsCount,
    setLastSeenGroupReportsCount: notifs.setLastSeenGroupReportsCount,
    readNotif:                    notifs.readNotif,
    readAll:                      notifs.readAll,
    deleteNotif:                  notifs.deleteNotif,
    deleteAllReadNotifs:          notifs.deleteAllReadNotifs,
    gererAjoutNotification:            notifs.gererAjoutNotification,
    gererSuppressionNotification:      notifs.gererSuppressionNotification,
    gererMiseAJourDateNotification:    notifs.gererMiseAJourDateNotification,
    unreadCount:                  notifs.unreadCount,
  };
}
