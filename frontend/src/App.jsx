/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : App.jsx
 * ============================================================================
 * Ce fichier fait partie intégrante du frontend React de l'application VLR MANAGER.
 * Il a été développé pour gérer les opérations du quartier général (QG).
 * Toutes les variables d'état, les props et les méthodes principales sont commentées
 * et francisées pour faciliter la maintenance par l'équipe technique.
 * 
 * STRUCTURE & RESPONSABILITÉ :
 * - Gère l'affichage UI ou la logique métier liée au domaine spécifique du fichier.
 * - S'intègre avec le state global (passé en props) ou avec le Backend Supabase.
 * - Tolérance aux pannes implémentée via des vérifications conditionnelles.
 * ============================================================================
 */

import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import { PushNotifications } from '@capacitor/push-notifications';
import { Capacitor } from '@capacitor/core';
import html2pdf from 'html2pdf.js';

import { C, QG_LIST, ICON_PATHS, Icon, supabase, getActiveWeek, WK, WEDNESDAY_TYPES, SUNDAY_TYPES, ALL_FINANCIAL_TYPES, DAYS, ADMIN_ROLES, safeJSONParse, fmtM, copyToClipboard, fallbackCopy, roleName, roleColor, NAV } from './utils/constants';
import { Card, StatCard, Btn, Inp, Sel, Tbl, SH } from './components/ui';


//  LOGIN & REGISTRATION 
import { Login } from './views/Login';
import { NotifPanel } from './views/NotifPanel';
import { UserAppDashboard } from './views/UserAppDashboard';
import { OfferingForm } from './views/OfferingForm';
import { UserRecap } from './views/UserRecap';
import { BergerGroupe } from './views/BergerGroupe';
import { BergerGroupReportForm } from './views/BergerGroupReportForm';
import { FinancierDashboard } from './views/FinancierDashboard';
import { FinancierRecap } from './views/FinancierRecap';
import { SundayManagement } from './views/SundayManagement';
import { SundaySendMessage } from './views/SundaySendMessage';
import { GroupReportCard } from './views/GroupReportCard';
import { SecretariatGroupReportsView } from './views/SecretariatGroupReportsView';
import { SecretariatDashboard } from './views/SecretariatDashboard';
import { EvangelizationUserView } from './views/EvangelizationUserView';
import { EvangelizationAdminView } from './views/EvangelizationAdminView';
import { SuperAdminUsersView } from './views/SuperAdminUsersView';
import { MembersView } from './views/MembersView';
import { SecretariatControlReport } from './views/SecretariatControlReport';
import { SecretariatGlobalRegister } from './views/SecretariatGlobalRegister';
import { SendReminder } from './views/SendReminder';
import { ReportView } from './views/ReportView';
import { SuperAdminDash } from './views/SuperAdminDash';
import { SystemAdminView } from './views/SystemAdminView';
import { AdminNationalDash } from './views/AdminNationalDash';
import { Sidebar } from './views/Sidebar';
import { ArchivesView } from './views/ArchivesView';
import { SecretariatCumulativeReport } from './views/SecretariatCumulativeReport';
  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export default function App() {
  //  État local (State) : Variables réactives de l'interface
  const [utilisateur, setUtilisateur] = useState(null);
  const [vueActive, setVueActive] = useState("dashboard");

  //  État local (State) : Variables réactives de l'interface
  const [offrandes, setOffrandes] = useState([]);
  const [rapportsGroupes, setRapportsGroupes] = useState([]);
  const [archives, setArchives] = useState([]);
  const [selectedQgAdmin, setSelectedQgAdmin] = useState(QG_LIST[0]);
  const [evangelisations, setEvangelisations] = useState([]);
  const [membres, setMembres] = useState([]);
  
  //  CORRECTION INITIALISATION VIDE (Evite le clignotement)
  const [notifications, setNotifications] = useState([]);

  //  État local (State) : Variables réactives de l'interface
  const [idsNotifsLues, setIdsNotifsLues] = useState([]);
  const [lastSeenEvangCount, setLastSeenEvangCount] = useState(() => parseInt(localStorage.getItem('gms_seen_evang') || '0', 10));
  const [lastSeenGroupReportsCount, setLastSeenGroupReportsCount] = useState(() => parseInt(localStorage.getItem('gms_seen_gr') || '0', 10));
  const [idsNotifsSupprimees, setIdsNotifsSupprimees] = useState([]);

  //  État local (State) : Variables réactives de l'interface
  const [estEnLigne, setEstEnLigne] = useState(true);
  const [verificationAuth, setVerificationAuth] = useState(true);
  const [chargementEnCours, setChargementEnCours] = useState(false);
  const [ajoutEnCours, setAjoutEnCours] = useState(false);
  const [messageAlerte, setMessageAlerte] = useState(null);
  const [categoriesActives, setCategoriesActives] = useState([]);

  //  État local (State) : Variables réactives de l'interface
  const [estSurMobile, setEstSurMobile] = useState(false);
  const [menuLateralOuvert, setMenuLateralOuvert] = useState(false);
  const [debutToucher, setDebutToucher] = useState(null);
  const [finToucher, setFinToucher] = useState(null);

  //  Hook useEffect : Gère les effets de bord (appels API, écouteurs, synchro)
  useEffect(() => {
    const handleResize = () => setEstSurMobile(window.innerWidth <= 800);
    const handleOnline = () => setEstEnLigne(true);
    const handleOffline = () => setEstEnLigne(false);
    
    handleResize();
    setEstEnLigne(navigator.onLine);
    
    window.addEventListener("resize", handleResize);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const afficherAlerte = (msg) => {
    setMessageAlerte(msg);
    setTimeout(() => setMessageAlerte((current) => (current === msg ? null : current)), 4000);
  };

  //  Hook useEffect : Gère les effets de bord (appels API, écouteurs, synchro)
  useEffect(() => {
    if (utilisateur) {
      setIdsNotifsLues(safeJSONParse(`gms_read_notifs_${utilisateur.id}`, []));
      setIdsNotifsSupprimees(safeJSONParse(`gms_deleted_notifs_${utilisateur.id}`, []));
    } else {
      setIdsNotifsLues([]);
      setIdsNotifsSupprimees([]);
    }
  }, [utilisateur]);

  //  Hook useEffect : Gère les effets de bord (appels API, écouteurs, synchro)
  useEffect(() => {
    const timer = setTimeout(() => { setVerificationAuth(false); }, 2000);
  //  Rendu Visuel (JSX) : Construit l'interface utilisateur
    return () => clearTimeout(timer);
  }, []);



  //  Hook useEffect : Gère les effets de bord (appels API, écouteurs, synchro)
  useEffect(() => {
    if (!utilisateur) return;

    // Fonction générique pour mettre à jour l'état local selon l'événement
    const handleRealtime = (payload, setStateFn) => {
      // Filtrage QG (sauf super_admin et admin_national)
      if (payload.new && payload.new.qg && payload.new.qg !== utilisateur.qg && utilisateur.role !== "super_admin" && utilisateur.role !== "admin_national") return;
      
      if (payload.eventType === 'INSERT') {
        setStateFn((prev) => {
          if (prev.some(i => i.id === payload.new.id)) return prev;
          return [payload.new, ...prev];
        });
      } else if (payload.eventType === 'UPDATE') {
        setStateFn((prev) => prev.map(i => i.id === payload.new.id ? payload.new : i));
      } else if (payload.eventType === 'DELETE') {
        setStateFn((prev) => prev.filter(i => i.id !== payload.old.id));
      }
    };

    const channelName1 = `global-data-1-${utilisateur.id}-${Date.now()}`;
    const channelName2 = `global-data-2-${utilisateur.id}-${Date.now()}`;

    const sub1 = supabase
      .channel(channelName1)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifs' }, (p) => handleRealtime(p, setNotifications))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'offerings' }, (p) => handleRealtime(p, setOffrandes))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'evang' }, (p) => handleRealtime(p, setEvangelisations))
      .subscribe();

    const sub2 = supabase
      .channel(channelName2)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'members' }, (p) => handleRealtime(p, setMembres))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'group_reports' }, (p) => handleRealtime(p, setRapportsGroupes))
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'archives' }, (payload) => {
        if (payload.new) setArchives(prev => prev.some(a => a.id === payload.new.id) ? prev : [payload.new, ...prev]);
      })
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          console.warn('Realtime hors-ligne');
        }
      });

  //  Rendu Visuel (JSX) : Construit l'interface utilisateur
    return () => { 
      supabase.removeChannel(sub1);
      supabase.removeChannel(sub2);
    };
  }, [utilisateur]);



  //  Hook useEffect : Gère les effets de bord (appels API, écouteurs, synchro)
  useEffect(() => {
    const checkActiveSession = async () => {
      // Bloc try/catch : Sécurisation de l'exécution contre les erreurs
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const { data: profile } = await supabase.from("profiles").select("*").eq("id", session.user.id).single();
          if (profile) { setUtilisateur(profile); localStorage.setItem("gms_cached_user", JSON.stringify(profile)); }
        }
      } catch (err) {
        // Ignorer l'erreur pour forcer la connexion
      } finally { setVerificationAuth(false); }
    };
    checkActiveSession();
  }, []);

  //  Hook useEffect : Gère les effets de bord (appels API, écouteurs, synchro)
  useEffect(() => {
  //  Fonction de récupération de données (Fetch) depuis Supabase
    const fetchDonnees = async () => {
      if (!navigator.onLine) {
        setOffrandes(safeJSONParse("cache_offerings", []));
        setEvangelisations(safeJSONParse("cache_evang", []));
        setMembres(safeJSONParse("cache_members", []));
        setCategoriesActives(safeJSONParse("cache_cats", []));
        return;
      }
      setChargementEnCours(true);

      // --- SYNCHRONISATION HORS-LIGNE AUTOMATIQUE ---
      const queue = safeJSONParse("gms_offline_queue", []);
      if (queue.length > 0) {
        let hasError = false;
        for (const item of queue) {
          try {
            const payloadToSync = { ...item.data };
            if (payloadToSync.id && typeof payloadToSync.id === 'string' && payloadToSync.id.startsWith('temp-')) {
              delete payloadToSync.id;
            }
            if (item.action === "offering") await supabase.from("offerings").insert([payloadToSync]);
            if (item.action === "evangelisations") await supabase.from("evang").insert([payloadToSync]);
          } catch (e) {
            hasError = true;
          }
        }
        if (!hasError) {
          localStorage.removeItem("gms_offline_queue");
          afficherAlerte(" Données hors-ligne synchronisées avec succès !");
        }
      }

      // Bloc try/catch : Sécurisation de l'exécution contre les erreurs
      try {
        let offQuery = supabase.from("offerings").select("*").order("id", { ascending: false });
        let evangQuery = supabase.from("evang").select("*").order("id", { ascending: false });
        let memQuery = supabase.from("members").select("*").order("id", { ascending: false });
        let catQuery = supabase.from("active_categories").select("*").order("id", { ascending: true });
        let grQuery = supabase.from("group_reports").select("*").order("id", { ascending: false });
        let archQuery = supabase.from("archives").select("*").order("id", { ascending: false });
        let notifQuery = supabase.from("notifs").select("*").order("id", { ascending: false }).limit(50);

        if (utilisateur.role !== "admin_national") {
           offQuery = offQuery.eq("qg", utilisateur.qg);
           evangQuery = evangQuery.eq("qg", utilisateur.qg);
           memQuery = memQuery.eq("qg", utilisateur.qg);
           catQuery = catQuery.eq("qg", utilisateur.qg);
           grQuery = grQuery.eq("qg", utilisateur.qg);
           
           if (utilisateur.role !== "super_admin") {
             archQuery = archQuery.eq("qg", utilisateur.qg);
           }
           
           if (localStorage.getItem(`gms_new_signup_${utilisateur.id}`) === 'true') {
             notifQuery = supabase.from("notifs").select("*").eq("userId", utilisateur.id).order("id", { ascending: false });
           } else {
             notifQuery = notifQuery.eq("qg", utilisateur.qg).or(`userId.eq.${utilisateur.id},userId.eq.all`);
           }
        }

        const [offRes, evangRes, memRes, notifRes, catRes, grRes, archRes] = await Promise.all([
          offQuery, evangQuery, memQuery, notifQuery, catQuery, grQuery, archQuery
        ]);
        if (offRes.data) { setOffrandes(offRes.data); localStorage.setItem("cache_offerings", JSON.stringify(offRes.data)); }
        if (evangRes.data) { setEvangelisations(evangRes.data); localStorage.setItem("cache_evang", JSON.stringify(evangRes.data)); }
        if (memRes.data) { setMembres(memRes.data); localStorage.setItem("cache_members", JSON.stringify(memRes.data)); }
        if (catRes.data) { setCategoriesActives(catRes.data); localStorage.setItem("cache_cats", JSON.stringify(catRes.data)); }
        if (grRes && grRes.data) { setRapportsGroupes(grRes.data); }
        if (archRes && archRes.data) { setArchives(archRes.data); }
        if (notifRes.data) setNotifications(prev => {
          // Fusionner les notifications existantes (ex: bienvenue) avec celles de la DB
          const merged = [...notifRes.data];
          prev.forEach(n => { if (!merged.some(m => m.id === n.id)) merged.unshift(n); });
          return merged.sort((a, b) => (b.id || 0) - (a.id || 0));
        });
      } catch (e) { } finally { setChargementEnCours(false); }
    };
    if (utilisateur) fetchDonnees();
  }, [utilisateur, estEnLigne]);

  const demanderPermissionPush = async (idUtilisateur) => {
    if (Capacitor.isNativePlatform()) {
      await PushNotifications.removeAllListeners();
      const permStatus = await PushNotifications.requestPermissions();
      if (permStatus.receive === 'granted') { await PushNotifications.register(); }
      PushNotifications.addListener('registration', async (token) => {
        await supabase.from('profiles').update({ push_token: token.value }).eq('id', idUtilisateur);
      });
    }
  };

  //  Hook useEffect : Gère les effets de bord (appels API, écouteurs, synchro)
  useEffect(() => { if (utilisateur) { demanderPermissionPush(utilisateur.id); } }, [utilisateur]);

  
  //  Fonction Gestionnaire (Handler) : Exécute une action métier ou UI
  const gererArchivageFinances = async (type, customName) => {
    if (!estEnLigne) { afficherAlerte(" Connexion requise."); return; }
    const confirmMsg = `Êtes-vous sûr de vouloir archiver et réinitialiser la vue pour cette période : ${type} ?`;
    if (!window.confirm(confirmMsg)) return;

    try {
      const rawData = offrandes.filter(o => o.qg === utilisateur.qg && !o.admin_archived &&
        (utilisateur.role === "admin_financier" ? !o.financier_archived : (utilisateur.role === "super_admin" ? !o.super_admin_archived : true))
      );
      if (rawData.length === 0) { afficherAlerte("Aucune donnée à archiver."); return; }

      const periode = customName || (type === "semaine"
        ? `Semaine ${WK} - ${new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`
        : new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }));

      // Structure rapport SEMAINE: groupé par Jour
      const buildWeekReport = (data) => {
        const byDay = {};
        const DAYS_ORDER = ["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"];
        data.forEach(o => {
          const d = o.jour || "";
          if (!byDay[d]) byDay[d] = { jour: d, offrandes: [], total: 0 };
          byDay[d].offrandes.push({ type: o.type, montant: o.montant, donateur: o.donateur || "" });
          byDay[d].total += (o.montant || 0);
        });
        const jours = DAYS_ORDER.filter(d => byDay[d]).map(d => byDay[d]);
        const grandTotal = jours.reduce((s, j) => s + j.total, 0);
        return { semaine: WK, jours, grandTotal };
      };

      // Structure rapport MOIS: groupé par Semaine  Jour
      const buildMonthReport = (data) => {
        const byWeek = {};
        data.forEach(o => {
          const w = o.semaine || "Sem";
          if (!byWeek[w]) byWeek[w] = { semaine: w, jours: {}, total: 0 };
          const d = o.jour || "";
          if (!byWeek[w].jours[d]) byWeek[w].jours[d] = { jour: d, offrandes: [], total: 0 };
          byWeek[w].jours[d].offrandes.push({ type: o.type, montant: o.montant, donateur: o.donateur || "" });
          byWeek[w].jours[d].total += (o.montant || 0);
          byWeek[w].total += (o.montant || 0);
        });
        const semaines = Object.values(byWeek).map(w => ({
          ...w,
          jours: Object.values(w.jours)
        }));
        const grandTotal = semaines.reduce((s, w) => s + w.total, 0);
        return { semaines, grandTotal };
      };

      const reportData = type === "semaine" ? buildWeekReport(rawData) : buildMonthReport(rawData);
      reportData.typeArchive = type;
      reportData.role = utilisateur.role;
      const payload = { qg: utilisateur.qg, type: "finances", periode, data: reportData };
      const { error } = await supabase.from("archives").insert([payload]);
      if (error) {
        afficherAlerte("Erreur DB Archives: " + error.message);
        return;
      }

      if (type === "mois") {
        if (utilisateur.role === "admin_financier") {
          await supabase.from("offerings").update({ financier_archived: true }).eq("qg", utilisateur.qg);
          setOffrandes((p) => p.map(o => o.qg === utilisateur.qg ? { ...o, financier_archived: true } : o));
        } else if (utilisateur.role === "super_admin") {
          await supabase.from("offerings").update({ super_admin_archived: true }).eq("qg", utilisateur.qg);
          setOffrandes((p) => p.map(o => o.qg === utilisateur.qg ? { ...o, super_admin_archived: true } : o));
        } else {
          await supabase.from("offerings").update({ admin_archived: true }).eq("qg", utilisateur.qg);
          setOffrandes((p) => p.map(o => o.qg === utilisateur.qg ? { ...o, admin_archived: true } : o));
        }
      } else {
        // Le tableau ne doit pas se vider quand on cre une archive de semaine (demande utilisateur)
      }
      const { data: archData } = await supabase.from('archives').select('*');
      if (archData) setArchives(archData);
      afficherAlerte(` Archive "${periode}" créée.`);
    } catch (err) { afficherAlerte(" Erreur d'archivage."); }
  };
  //  Fonction Gestionnaire (Handler) : Exécute une action métier ou UI
  const handleResetMonthFinances = () => gererArchivageFinances("mois");


  //  Fonction Gestionnaire (Handler) : Exécute une action métier ou UI
  const gererReinitialisationSemaineUtilisateur = async (semaine) => {
    if (!estEnLigne) { afficherAlerte(" Connexion requise pour réinitialiser."); return; }
    const confirm = window.confirm(` Êtes-vous sûr de vouloir masquer vos données de la semaine ${semaine} ? (Elles resteront visibles pour l'administration)`);
    if (!confirm) return;
      // Bloc try/catch : Sécurisation de l'exécution contre les erreurs
    try {
      await supabase.from("offerings").update({ user_archived: true }).eq("userId", utilisateur.id).eq("semaine", semaine);
      await supabase.from("evang").update({ user_archived: true }).eq("userId", utilisateur.id).eq("semaine", semaine);
      
      setOffrandes(p => p.map(o => (o.userId === utilisateur.id && o.semaine === semaine) ? { ...o, user_archived: true } : o));
      setEvangelisations(p => p.map(e => (e.userId === utilisateur.id && e.semaine === semaine) ? { ...e, user_archived: true } : e));
      
      afficherAlerte(" Semaine réinitialisée.");
    } catch (err) {
      afficherAlerte(" Erreur de réinitialisation.");
    }
  };

  //  Fonction Gestionnaire (Handler) : Exécute une action métier ou UI
  const gererArchivageSecretariat = async (type, customName) => {
    if (!estEnLigne) { afficherAlerte(" Connexion requise."); return; }
    const confirmMsg = `Êtes-vous sûr de vouloir archiver et réinitialiser la vue pour cette période : ${type} ?`;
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
        ? `Semaine ${WK} - ${new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`
        : new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }));
      const payload = { qg: utilisateur.qg, type: "evangelisations", periode, data: { typeArchive: type, role: utilisateur.role, evangelisations: monthEvang, membres: monthMembers, rapportsGroupes: monthGroupReports, cultReports: monthCultReports } };
      const { error } = await supabase.from("archives").insert([payload]);
      if (error) {
        afficherAlerte("Erreur DB Archives: " + error.message);
        return;
      }
      if (type === "mois") {
        if (utilisateur.role === "admin_secretariat") {
          await supabase.from("evang").update({ secretariat_archived: true }).eq("qg", utilisateur.qg);
          await supabase.from("group_reports").update({ secretariat_archived: true }).eq("qg", utilisateur.qg);
          await supabase.from("cult_reports").update({ secretariat_archived: true }).eq("qg", utilisateur.qg);
          setEvangelisations((p) => p.map(o => o.qg === utilisateur.qg ? { ...o, secretariat_archived: true } : o));
          setRapportsGroupes((p) => p.map(o => o.qg === utilisateur.qg ? { ...o, secretariat_archived: true } : o));
        } else if (utilisateur.role === "super_admin") {
          await supabase.from("evang").update({ super_admin_archived: true }).eq("qg", utilisateur.qg);
          await supabase.from("group_reports").update({ super_admin_archived: true }).eq("qg", utilisateur.qg);
          await supabase.from("cult_reports").update({ super_admin_archived: true }).eq("qg", utilisateur.qg);
          setEvangelisations((p) => p.map(o => o.qg === utilisateur.qg ? { ...o, super_admin_archived: true } : o));
          setRapportsGroupes((p) => p.map(o => o.qg === utilisateur.qg ? { ...o, super_admin_archived: true } : o));
        } else {
          await supabase.from("evang").update({ admin_archived: true }).eq("qg", utilisateur.qg);
          await supabase.from("group_reports").update({ admin_archived: true }).eq("qg", utilisateur.qg);
          await supabase.from("cult_reports").update({ admin_archived: true }).eq("qg", utilisateur.qg);
          setEvangelisations((p) => p.map(o => o.qg === utilisateur.qg ? { ...o, admin_archived: true } : o));
          setRapportsGroupes((p) => p.map(o => o.qg === utilisateur.qg ? { ...o, admin_archived: true } : o));
        }
      } else {
        if (utilisateur.role === "admin_secretariat") {
          await supabase.from("evang").update({ secretariat_archived: true }).eq("qg", utilisateur.qg).eq("semaine", WK);
          await supabase.from("group_reports").update({ secretariat_archived: true }).eq("qg", utilisateur.qg).eq("semaine", WK);
          setEvangelisations((p) => p.map(o => (o.qg === utilisateur.qg && o.semaine === WK) ? { ...o, secretariat_archived: true } : o));
          setRapportsGroupes((p) => p.map(o => (o.qg === utilisateur.qg && o.semaine === WK) ? { ...o, secretariat_archived: true } : o));
        } else if (utilisateur.role === "super_admin") {
          await supabase.from("evang").update({ super_admin_archived: true }).eq("qg", utilisateur.qg).eq("semaine", WK);
          await supabase.from("group_reports").update({ super_admin_archived: true }).eq("qg", utilisateur.qg).eq("semaine", WK);
          setEvangelisations((p) => p.map(o => (o.qg === utilisateur.qg && o.semaine === WK) ? { ...o, super_admin_archived: true } : o));
          setRapportsGroupes((p) => p.map(o => (o.qg === utilisateur.qg && o.semaine === WK) ? { ...o, super_admin_archived: true } : o));
        } else {
          await supabase.from("evang").update({ admin_archived: true }).eq("qg", utilisateur.qg).eq("semaine", WK);
          await supabase.from("group_reports").update({ admin_archived: true }).eq("qg", utilisateur.qg).eq("semaine", WK);
          setEvangelisations((p) => p.map(o => (o.qg === utilisateur.qg && o.semaine === WK) ? { ...o, admin_archived: true } : o));
          setRapportsGroupes((p) => p.map(o => (o.qg === utilisateur.qg && o.semaine === WK) ? { ...o, admin_archived: true } : o));
        }
      }
      const { data: archData } = await supabase.from('archives').select('*');
      if (archData) setArchives(archData);
      afficherAlerte(` Archive "${periode}" créée.`);
    } catch (err) { afficherAlerte(" Erreur d'archivage."); }
  };
  //  Fonction Gestionnaire (Handler) : Exécute une action métier ou UI
  const handleResetMonthEvang = () => gererArchivageSecretariat("mois");

  //  Fonction Gestionnaire (Handler) : Exécute une action métier ou UI
  const gererAjoutOffrande = async (newOff) => {
    const payload = { ...newOff, qg: utilisateur.qg };
    const localItem = { id: "temp-" + Date.now(), ...payload };
    setOffrandes((p) => [localItem, ...p]);
    if (!estEnLigne) {
      const queue = safeJSONParse("gms_offline_queue", []); queue.push({ action: "offering", data: payload }); localStorage.setItem("gms_offline_queue", JSON.stringify(queue)); afficherAlerte(" Saisie locale enregistrée"); return;
    }
    setAjoutEnCours(true);
      // Bloc try/catch : Sécurisation de l'exécution contre les erreurs
    try {
      const { data, error } = await supabase.from("offerings").insert([payload]).select();
      if (error) {
        setOffrandes((p) => p.filter(item => item.id !== localItem.id));
        afficherAlerte(" Erreur Supabase : " + error.message);
      } else if (data) {
        setOffrandes((p) => p.map((item) => (item.id === localItem.id ? data[0] : item)));
        afficherAlerte(" Offrande envoyéé!!!");
      }
    } catch (err) {
      setOffrandes((p) => p.filter(item => item.id !== localItem.id));
      afficherAlerte(" Erreur de connexion.");
    } finally {
      setAjoutEnCours(false);
    }
  };



  //  Fonction Gestionnaire (Handler) : Exécute une action métier ou UI
  const gererSuppressionOffrande = async (id) => {
    if (!estEnLigne) { afficherAlerte("Impossible de supprimer hors-ligne."); return; }
    if (window.confirm(" Êtes-vous sûr de vouloir supprimer cette offrande ?")) {
      // Bloc try/catch : Sécurisation de l'exécution contre les erreurs
      try {
        await supabase.from("offerings").update({ admin_archived: true }).eq("id", id);
        setOffrandes((p) => p.map(o => o.id === id ? { ...o, admin_archived: true } : o));
        afficherAlerte("Offrande supprimée.");
      } catch (err) { afficherAlerte("Erreur de suppression."); }
    }
  };

  //  Fonction Gestionnaire (Handler) : Exécute une action métier ou UI
  const handleDeleteGroupReport = async (id) => {
    if (!window.confirm("Supprimer ce rapport définitivement ?")) return;
    if (!estEnLigne) { afficherAlerte("mpossible de supprimer hors-ligne."); return; }
      // Bloc try/catch : Sécurisation de l'exécution contre les erreurs
    try {
      await supabase.from("group_reports").delete().eq("id", id);
      setRapportsGroupes((p) => p.filter(r => r.id !== id));
      afficherAlerte("Rapport supprimé.");
    } catch (err) { afficherAlerte(" Erreur de suppression."); }
  };

  //  Fonction Gestionnaire (Handler) : Exécute une action métier ou UI
  const handleDeleteArchive = async (id) => {
    if (!window.confirm(" Supprimer cette archive définitivement ? Cette action est irréversible.")) return;
    if (!estEnLigne) { afficherAlerte("Impossible de supprimer hors-ligne."); return; }
      // Bloc try/catch : Sécurisation de l'exécution contre les erreurs
    try {
      await supabase.from("archives").delete().eq("id", id);
      setArchives((p) => p.filter(a => a.id !== id));
      afficherAlerte("Archive supprimée.");
    } catch (err) { afficherAlerte("Erreur de suppression."); }
  };

  //  Fonction Gestionnaire (Handler) : Exécute une action métier ou UI
  const gererModificationOffrande = async (id, newType) => {
    if (!estEnLigne) { afficherAlerte(" Impossible de modifier hors-ligne."); return; }
      // Bloc try/catch : Sécurisation de l'exécution contre les erreurs
    try {
      await supabase.from("offerings").update({ type: newType }).eq("id", id);
      setOffrandes((p) => p.map(o => o.id === id ? { ...o, type: newType } : o));
      afficherAlerte("Offrande modifiée.");
    } catch (err) { afficherAlerte("Erreur de modification."); }
  };

  //  Fonction Gestionnaire (Handler) : Exécute une action métier ou UI
  const handleAddCategory = async (name) => {
    if (!name || !estEnLigne) return;
    
    const exists = categoriesActives.some(c => c.name.toLowerCase() === name.toLowerCase());
    if (exists) {
      afficherAlerte("Cette catégorie existe déjà.");
      return;
    }
    
    try {
      const payload = { qg: utilisateur.qg, name };
      const { data, error } = await supabase.from("active_categories").insert([payload]).select();
      if (error) {
        afficherAlerte(" Erreur Supabase : " + error.message);
      } else if (data) {
        setCategoriesActives(p => [...p, data[0]]);
        afficherAlerte("Catégorie ajoutée !");
      }
    } catch (err) {
      afficherAlerte("Erreur réseau lors de l'ajout.");
    }
  };

  const handleInitCategories = async (defaultCats) => {
    if (!estEnLigne) return;
    try {
      const payloads = defaultCats.map(name => ({ qg: utilisateur.qg, name }));
      const { data, error } = await supabase.from("active_categories").insert(payloads).select();
      if (error) {
        afficherAlerte(" Erreur Supabase : " + error.message);
      } else if (data) {
        setCategoriesActives(data);
        afficherAlerte("Catégories initialisées !");
      }
    } catch (err) {
      afficherAlerte("Erreur réseau lors de l'initialisation.");
    }
  };

  //  Fonction Gestionnaire (Handler) : Exécute une action métier ou UI
  const handleDeleteCategory = async (id) => {
    if (!estEnLigne) return;
      // Bloc try/catch : Sécurisation de l'exécution contre les erreurs
    try {
      await supabase.from("active_categories").delete().eq("id", id);
      setCategoriesActives(p => p.filter(c => c.id !== id));
      afficherAlerte(" Catégorie supprimée");
    } catch (e) { afficherAlerte("Erreur de suppression"); }
  };

  //  Fonction Gestionnaire (Handler) : Exécute une action métier ou UI
  const handleAddEvang = async (newEv) => {
    const payload = { ...newEv, qg: utilisateur.qg, a_confesse: newEv.a_confesse === "Oui" };
    const localItem = { id: "temp-" + Date.now(), ...payload }; setEvangelisations((p) => [localItem, ...p]);
    if (!estEnLigne) {
      const queue = safeJSONParse("gms_offline_queue", []); queue.push({ action: "evangelisations", data: payload }); localStorage.setItem("gms_offline_queue", JSON.stringify(queue)); afficherAlerte(" Fiche conservée localement"); return;
    }
    setAjoutEnCours(true);
      // Bloc try/catch : Sécurisation de l'exécution contre les erreurs
    try { 
      const { data, error } = await supabase.from("evang").insert([payload]).select(); 
      if (error) {
        afficherAlerte("Erreur Supabase: " + error.message);
        setEvangelisations((p) => p.filter(i => i.id !== localItem.id));
      } else if (data) {
        setEvangelisations((p) => {
          if (p.some(i => i.id === data[0].id && i.id !== localItem.id)) return p.filter(i => i.id !== localItem.id);
          return p.map((i) => (i.id === localItem.id ? data[0] : i));
        });
        afficherAlerte(" Fiche ajoutée !"); 
      }
    } catch (err) { } finally { setAjoutEnCours(false); }
  };

  //  Fonction Gestionnaire (Handler) : Exécute une action métier ou UI
  const gererAjoutMembre = async (newMem) => {
    const payload = { ...newMem, qg: utilisateur.qg };
    const localItem = { id: "temp-" + Date.now(), ...payload }; setMembres((p) => [localItem, ...p]);
    if (!estEnLigne) return;
    setAjoutEnCours(true);
      // Bloc try/catch : Sécurisation de l'exécution contre les erreurs
    try { 
      const { data, error } = await supabase.from("members").insert([payload]).select(); 
      if (error) {
        afficherAlerte("Erreur Supabase: " + error.message);
        setMembres((p) => p.filter(i => i.id !== localItem.id));
      } else if (data) {
        setMembres((p) => {
          if (p.some(i => i.id === data[0].id && i.id !== localItem.id)) return p.filter(i => i.id !== localItem.id);
          return p.map((i) => (i.id === localItem.id ? data[0] : i));
        });
        afficherAlerte(" Inscrit !"); 
      }
    } catch (err) { } finally { setAjoutEnCours(false); }
  };

  //  Fonction Gestionnaire (Handler) : Exécute une action métier ou UI
  const gererAjoutNotification = async (n) => {
    const payload = {
      message: n.message,
      date: n.date,
      auteur: n.auteur,
      userId: n.userId || "all",
      recipientType: n.recipientType || "all",
      qg: utilisateur.qg
    };
    if (estEnLigne) {
      const { error } = await supabase.from("notifs").insert([payload]);
      if (error) {
        afficherAlerte(` Échec d'envoi Cloud : ${error.message}`);
      } else {
        afficherAlerte(" Message diffusé à votre QG !");
      }
    } else {
      setNotifications((p) => [{ ...payload, id: Date.now() }, ...p]);
      afficherAlerte(" Message enregistré localement (en attente de réseau).");
    }
  };

  //  Fonction Gestionnaire (Handler) : Exécute une action métier ou UI
  const gererSuppressionNotification = async (id) => {
    if (estEnLigne) {
      await supabase.from('notifs').update({ admin_archived: true }).eq('id', id);
    }
    setNotifications(p => p.map(n => n.id === id ? { ...n, admin_archived: true } : n));
    afficherAlerte(" Message supprimé de votre historique.");
  };

  //  Fonction Gestionnaire (Handler) : Exécute une action métier ou UI
  const gererMiseAJourDateNotification = async (id) => {
    const current = notifications.find(n => n.id === id);
    if (!current) return;
    const newDate = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const payload = {
      message: current.message,
      date: newDate,
      auteur: current.auteur,
      userId: current.userId || current.idUtilisateur || "all",
      recipientType: current.recipientType,
      qg: current.qg
    };
    
    // Pour que le message repasse en "non lu" chez tout le monde et remonte en haut de la liste, on le recrée.
    await supabase.from('notifs').delete().eq('id', id);
    const { data, error } = await supabase.from('notifs').insert([payload]).select();
    
    if (!error && data) {
      afficherAlerte(" Message renvoyé avec succès !");
    } else {
      afficherAlerte(" Erreur lors du renvoi.");
    }
  };

  const readNotif = (id) => {
    const updated = [...idsNotifsLues, id];
    setIdsNotifsLues(updated);
    if (utilisateur) localStorage.setItem(`gms_read_notifs_${utilisateur.id}`, JSON.stringify(updated));
  };

  const readAll = (ids) => {
    const updated = [...new Set([...idsNotifsLues, ...ids])];
    setIdsNotifsLues(updated);
    if (utilisateur) localStorage.setItem(`gms_read_notifs_${utilisateur.id}`, JSON.stringify(updated));
  };

  const deleteNotif = (id) => {
    const updated = [...idsNotifsSupprimees, id];
    setIdsNotifsSupprimees(updated);
    if (utilisateur) localStorage.setItem(`gms_deleted_notifs_${utilisateur.id}`, JSON.stringify(updated));
  };

  const deleteAllReadNotifs = () => {
    const newlyDeleted = idsNotifsLues.filter(id => !idsNotifsSupprimees.includes(id));
    const updated = [...idsNotifsSupprimees, ...newlyDeleted];
    setIdsNotifsSupprimees(updated);
    if (utilisateur) localStorage.setItem(`gms_deleted_notifs_${utilisateur.id}`, JSON.stringify(updated));
  };

  //  CORRECTION DECONNEXION : Purge intelligente
  const handleLogout = async () => {
    const queue = safeJSONParse("gms_offline_queue", []);
    if (queue.length > 0) {
      if (!window.confirm(" ATTENTION : Vous avez des saisies hors-ligne non synchronisées. Si vous vous déconnectez, elles seront PERDUES. Voulez-vous vraiment continuer ?")) {
        return;
      }
    }

    if (utilisateur && Capacitor.isNativePlatform()) {
      await supabase.from('profiles').update({ push_token: null }).eq('id', utilisateur.id);
    }
    await supabase.auth.signOut();
    setUtilisateur(null);
    
    localStorage.removeItem("gms_cached_user");
    localStorage.removeItem("gms_offline_queue");
    // EXPERT FIX: On ne supprime plus les caches de données (cache_offerings, etc.)
    // pour garantir que l'application ne s'affiche pas vide lors de la prochaine ouverture hors-ligne.

    window.location.reload(); 
  };

  //  Fonction Gestionnaire (Handler) : Exécute une action métier ou UI
  const handleResetData = async () => {
    const confirm = window.confirm(` Êtes-vous sûr de vouloir supprimer TOUTES les données du QG ${utilisateur.qg} ? Action irréversible.`);
    if (!confirm) return;
      // Bloc try/catch : Sécurisation de l'exécution contre les erreurs
    try {
      if (estEnLigne) {
        const { error: e1 } = await supabase.from('offerings').delete().eq('qg', utilisateur.qg);
        if (e1) { afficherAlerte("Erreur Supabase Offrandes : " + e1.message); return; }
        const { error: e2 } = await supabase.from('evang').delete().eq('qg', utilisateur.qg);
        if (e2) { afficherAlerte("Erreur Supabase Evangélisations : " + e2.message); return; }
        const { error: e3 } = await supabase.from('members').delete().eq('qg', utilisateur.qg);
        if (e3) { afficherAlerte("Erreur Supabase Membres : " + e3.message); return; }
        const { error: e4 } = await supabase.from('notifs').delete().eq('qg', utilisateur.qg);
        if (e4) { afficherAlerte("Erreur Supabase Notifs : " + e4.message); return; }
      }
      setOffrandes([]); setEvangelisations([]); setMembres([]); setNotifications([]);
      setIdsNotifsLues([]); setIdsNotifsSupprimees([]);
      localStorage.removeItem("cache_offerings");
      localStorage.removeItem("cache_evang");
      localStorage.removeItem("cache_members");
      if (utilisateur) {
        localStorage.removeItem(`gms_read_notifs_${utilisateur.id}`);
        localStorage.removeItem(`gms_deleted_notifs_${utilisateur.id}`);
      }
      localStorage.removeItem("gms_offline_queue");
      afficherAlerte(` Base de données du QG ${utilisateur.qg} réinitialisée avec succès.`);
    } catch (e) {
      afficherAlerte(" Erreur lors de la suppression des données.");
    }
  };

  const onTouchStart = (e) => { setFinToucher(null); setDebutToucher(e.targetTouches[0].clientX); };
  const onTouchMove = (e) => setFinToucher(e.targetTouches[0].clientX);
  const onTouchEndEvent = () => {
    if (!debutToucher || !finToucher) return;
    const distance = debutToucher - finToucher;
    if (distance > 50 && estSurMobile && menuLateralOuvert) setMenuLateralOuvert(false);
    if (distance < -50 && estSurMobile && !menuLateralOuvert) setMenuLateralOuvert(true);
  };

  if (verificationAuth) return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: C.bg, color: C.navy, fontSize: 18 }}>
      <Icon name="loader" size={40} style={{ animation: "spin 1s linear infinite", marginBottom: 16 }} />
      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
      <div>Initialisation du système...</div>
    </div>
  );
  if (!utilisateur) return <Login onAuthSuccess={(profile, welcomeNotif) => {
    setUtilisateur(profile);
    if (welcomeNotif) setNotifications([welcomeNotif]);
  }} onToast={afficherAlerte} />;

  const render = () => {
    if (chargementEnCours) return <div style={{ height: "60vh", display: "flex", alignItems: "center", justifyContent: "center", color: C.navy, fontSize: 16 }}> Synchronisation Cloud...</div>;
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
      if (vueActive === "dashboard") return <FinancierDashboard offrandes={offrandesAdmin} onResetMonth={handleResetMonthFinances} />;
      if (vueActive === "daily") return <FinancierRecap offrandes={offrandesAdmin} period="daily" onDelete={gererSuppressionOffrande} onEdit={gererModificationOffrande} />;
      if (vueActive === "weekly") return <FinancierRecap offrandes={offrandesAdmin} period="weekly" onDelete={gererSuppressionOffrande} onEdit={gererModificationOffrande} />;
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

      if (vueActive === "dashboard" || vueActive === "finances") return <FinancierDashboard offrandes={filteredOffrandes} />;
      if (vueActive === "secretariat") return <SecretariatDashboard evangelisations={filteredEvang} membres={filteredMembres} />;
      if (vueActive === "users") return <SuperAdminUsersView membres={filteredMembres} />;
      if (vueActive === "system_users") return <SystemAdminView utilisateur={{ ...utilisateur, qg: selectedQgAdmin }} onToast={afficherAlerte} mode="users" globalData={{ membres }} />;
      if (vueActive === "system_codes") return <SystemAdminView utilisateur={{ ...utilisateur, qg: selectedQgAdmin }} onToast={afficherAlerte} mode="codes" />;
      return <FinancierDashboard offrandes={filteredOffrandes} />;
    }
    if (r === "super_admin") {
      if (vueActive === "dashboard") return <SuperAdminDash offrandes={offrandesAdmin} evangelisations={evangelisationsAdmin} membres={membres} onReset={handleResetData} setVueActive={setVueActive} />;
      if (vueActive === "finances") return <FinancierDashboard offrandes={offrandesAdmin} onResetMonth={handleResetMonthFinances} />;
      if (vueActive === "secretariat") return <SecretariatDashboard evangelisations={evangelisationsAdmin} membres={membres} onResetMonth={handleResetMonthEvang} />;
      if (vueActive === "users") return <SuperAdminUsersView membres={membres} />;
      if (vueActive === "system_users") return <SystemAdminView utilisateur={utilisateur} onToast={afficherAlerte} mode="users" />;
      if (vueActive === "system_codes") return <SystemAdminView utilisateur={utilisateur} onToast={afficherAlerte} mode="codes" />;
      if (vueActive === "archives") return <ArchivesView archives={archives} utilisateur={utilisateur} onArchive={gererArchivageFinances} onArchiveSecretariat={gererArchivageSecretariat} offrandes={offrandes} evangelisations={evangelisations} rapportsGroupes={rapportsGroupes} membres={membres} onDeleteArchive={handleDeleteArchive} />;
    }

    return <div>Vue Introuvable</div>;
  };

  const unreadCount = notifications.filter((n) => {
    if (n.userId !== "all" && n.userId !== utilisateur?.id) return false;
    if (idsNotifsLues.includes(n.id)) return false;
    if (idsNotifsSupprimees.includes(n.id)) return false;
    if (n.recipientType === "faithful_only" && ADMIN_ROLES.includes(utilisateur.role)) return false;
    return true;
  }).length;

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