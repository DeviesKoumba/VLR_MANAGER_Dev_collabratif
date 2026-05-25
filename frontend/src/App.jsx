/**
 * Ce fichier fait partie du frontend React de l'application VLR MANAGER.
 * Les variables d'etat, props et methodes principales ont ete francisees.
 *
 */
import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import { PushNotifications } from '@capacitor/push-notifications';
import { Capacitor } from '@capacitor/core';
import html2pdf from 'html2pdf.js';

import { C, QG_LIST, ICON_PATHS, Icon, supabase, getActiveWeek, WK, WEDNESDAY_TYPES, SUNDAY_TYPES, ALL_FINANCIAL_TYPES, DAYS, ADMIN_ROLES, safeJSONParse, fmtM, copyToClipboard, fallbackCopy, roleName, roleColor, NAV } from './utils/constants';
import { Card, StatCard, Btn, Inp, Sel, Tbl, SH } from './components/ui';


// ═══════════════════════════════ LOGIN & REGISTRATION ═══════════════════════════════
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
import { Sidebar } from './views/Sidebar';
import { ArchivesView } from './views/ArchivesView';
import { FinanceMonthlyReport } from './views/FinanceMonthlyReport';
import { SecretariatCumulativeReport } from './views/SecretariatCumulativeReport';
export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState("dashboard");

  const [offerings, setOfferings] = useState([]);
  const [groupReports, setGroupReports] = useState([]);
  const [archives, setArchives] = useState([]);
  const [evang, setEvang] = useState([]);
  const [members, setMembers] = useState([]);
  
  // 🟢 CORRECTION INITIALISATION VIDE (Evite le clignotement)
  const [notifs, setNotifs] = useState([]);

  const [readNotifsIds, setReadNotifsIds] = useState([]);
  const [lastSeenEvangCount, setLastSeenEvangCount] = useState(() => parseInt(localStorage.getItem('gms_seen_evang') || '0', 10));
  const [deletedNotifsIds, setDeletedNotifsIds] = useState([]);

  const [isOnline, setIsOnline] = useState(true);
  const [authChecking, setAuthChecking] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [toast, setToast] = useState(null);
  const [activeCats, setActiveCats] = useState([]);

  const [isMobile, setIsMobile] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 800);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const addToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((current) => (current === msg ? null : current)), 4000);
  };

  useEffect(() => {
    if (user) {
      setReadNotifsIds(safeJSONParse(`gms_read_notifs_${user.id}`, []));
      setDeletedNotifsIds(safeJSONParse(`gms_deleted_notifs_${user.id}`, []));
    } else {
      setReadNotifsIds([]);
      setDeletedNotifsIds([]);
    }
  }, [user]);

  useEffect(() => {
    const timer = setTimeout(() => { setAuthChecking(false); }, 2000);
    return () => clearTimeout(timer);
  }, []);



  useEffect(() => {
    if (!user) return;

    // Fonction générique pour mettre à jour l'état local selon l'événement
    const handleRealtime = (payload, setStateFn) => {
      // Filtrage QG (sauf super_admin)
      if (payload.new && payload.new.qg && payload.new.qg !== user.qg && user.role !== "super_admin") return;
      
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

    const channelName1 = `global-data-1-${user.id}-${Date.now()}`;
    const channelName2 = `global-data-2-${user.id}-${Date.now()}`;

    const sub1 = supabase
      .channel(channelName1)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifs' }, (p) => handleRealtime(p, setNotifs))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'offerings' }, (p) => handleRealtime(p, setOfferings))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'evang' }, (p) => handleRealtime(p, setEvang))
      .subscribe();

    const sub2 = supabase
      .channel(channelName2)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'members' }, (p) => handleRealtime(p, setMembers))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'group_reports' }, (p) => handleRealtime(p, setGroupReports))
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'archives' }, (payload) => {
        if (payload.new) setArchives(prev => prev.some(a => a.id === payload.new.id) ? prev : [payload.new, ...prev]);
      })
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          console.warn('Realtime hors-ligne');
        }
      });

    return () => { 
      supabase.removeChannel(sub1);
      supabase.removeChannel(sub2);
    };
  }, [user]);



  useEffect(() => {
    const checkActiveSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const { data: profile } = await supabase.from("profiles").select("*").eq("id", session.user.id).single();
          if (profile) { setUser(profile); localStorage.setItem("gms_cached_user", JSON.stringify(profile)); }
        }
      } catch (err) {
        // Ignorer l'erreur pour forcer la connexion
      } finally { setAuthChecking(false); }
    };
    checkActiveSession();
  }, []);

  useEffect(() => {
    const fetchDonnees = async () => {
      if (!navigator.onLine) {
        setOfferings(safeJSONParse("cache_offerings", []));
        setEvang(safeJSONParse("cache_evang", []));
        setMembers(safeJSONParse("cache_members", []));
        setActiveCats(safeJSONParse("cache_cats", []));
        return;
      }
      setDataLoading(true);
      try {
        const [offRes, evangRes, memRes, notifRes, catRes, grRes, archRes] = await Promise.all([
          supabase.from("offerings").select("*").eq("qg", user.qg).order("id", { ascending: false }),
          supabase.from("evang").select("*").eq("qg", user.qg).order("id", { ascending: false }),
          supabase.from("members").select("*").eq("qg", user.qg).order("id", { ascending: false }),
          localStorage.getItem(`gms_new_signup_${user.id}`) === 'true' 
            ? supabase.from("notifs").select("*").eq("userId", user.id).order("id", { ascending: false })
            : supabase.from("notifs").select("*").eq("qg", user.qg).or(`userId.eq.${user.id},userId.eq.all`).order("id", { ascending: false }).limit(50),
          supabase.from("active_categories").select("*").eq("qg", user.qg).order("id", { ascending: true }),
          supabase.from("group_reports").select("*").eq("qg", user.qg).order("id", { ascending: false }),
          user.role === "super_admin"
            ? supabase.from("archives").select("*").order("id", { ascending: false })
            : supabase.from("archives").select("*").eq("qg", user.qg).order("id", { ascending: false })
        ]);
        if (offRes.data) { setOfferings(offRes.data); localStorage.setItem("cache_offerings", JSON.stringify(offRes.data)); }
        if (evangRes.data) { setEvang(evangRes.data); localStorage.setItem("cache_evang", JSON.stringify(evangRes.data)); }
        if (memRes.data) { setMembers(memRes.data); localStorage.setItem("cache_members", JSON.stringify(memRes.data)); }
        if (catRes.data) { setActiveCats(catRes.data); localStorage.setItem("cache_cats", JSON.stringify(catRes.data)); }
        if (grRes && grRes.data) { setGroupReports(grRes.data); }
        if (archRes && archRes.data) { setArchives(archRes.data); }
        if (notifRes.data) setNotifs(prev => {
          // Fusionner les notifs existantes (ex: bienvenue) avec celles de la DB
          const merged = [...notifRes.data];
          prev.forEach(n => { if (!merged.some(m => m.id === n.id)) merged.unshift(n); });
          return merged.sort((a, b) => (b.id || 0) - (a.id || 0));
        });
      } catch (e) { } finally { setDataLoading(false); }
    };
    if (user) fetchDonnees();
  }, [user, isOnline]);

  const demanderPermissionPush = async (userId) => {
    if (Capacitor.isNativePlatform()) {
      await PushNotifications.removeAllListeners();
      const permStatus = await PushNotifications.requestPermissions();
      if (permStatus.receive === 'granted') { await PushNotifications.register(); }
      PushNotifications.addListener('registration', async (token) => {
        await supabase.from('profiles').update({ push_token: token.value }).eq('id', userId);
      });
    }
  };

  useEffect(() => { if (user) { demanderPermissionPush(user.id); } }, [user]);

  
  const handleArchiveFinances = async (type, customName) => {
    if (!isOnline) { addToast("⚠️ Connexion requise."); return; }
    try {
      const rawData = offerings.filter(o => o.qg === user.qg && !o.admin_archived);
      if (rawData.length === 0) { addToast("Aucune donnée à archiver."); return; }

      const periode = customName || (type === "semaine"
        ? `Semaine ${WK} - ${new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`
        : new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }));

      // Structure rapport SEMAINE: groupé par Jour
      const buildWeekReport = (data) => {
        const byDay = {};
        const DAYS_ORDER = ["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"];
        data.forEach(o => {
          const d = o.jour || "—";
          if (!byDay[d]) byDay[d] = { jour: d, offrandes: [], total: 0 };
          byDay[d].offrandes.push({ type: o.type, montant: o.montant, donateur: o.donateur || "" });
          byDay[d].total += (o.montant || 0);
        });
        const jours = DAYS_ORDER.filter(d => byDay[d]).map(d => byDay[d]);
        const grandTotal = jours.reduce((s, j) => s + j.total, 0);
        return { semaine: WK, jours, grandTotal };
      };

      // Structure rapport MOIS: groupé par Semaine → Jour
      const buildMonthReport = (data) => {
        const byWeek = {};
        data.forEach(o => {
          const w = o.semaine || "Sem";
          if (!byWeek[w]) byWeek[w] = { semaine: w, jours: {}, total: 0 };
          const d = o.jour || "—";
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
      const payload = { qg: user.qg, type: "finances", periode, archiveType: type, data: reportData };
      await supabase.from("archives").insert([payload]);

      if (type === "mois") {
        await supabase.from("offerings").update({ admin_archived: true }).eq("qg", user.qg);
        setOfferings((p) => p.map(o => o.qg === user.qg ? { ...o, admin_archived: true } : o));
      } else {
        await supabase.from("offerings").update({ admin_archived: true }).eq("qg", user.qg).eq("semaine", WK);
        setOfferings((p) => p.map(o => (o.qg === user.qg && o.semaine === WK) ? { ...o, admin_archived: true } : o));
      }
      const { data: archData } = await supabase.from('archives').select('*');
      if (archData) setArchives(archData);
      addToast(`✅ Archive "${periode}" créée.`);
    } catch (err) { addToast("❌ Erreur d'archivage."); }
  };
  const handleResetMonthFinances = () => handleArchiveFinances("mois");


  const handleResetUserWeek = async (semaine) => {
    if (!isOnline) { addToast("⚠️ Connexion requise pour réinitialiser."); return; }
    const confirm = window.confirm(`❓ Êtes-vous sûr de vouloir masquer vos données de la semaine ${semaine} ? (Elles resteront visibles pour l'administration)`);
    if (!confirm) return;
    try {
      await supabase.from("offerings").update({ user_archived: true }).eq("userId", user.id).eq("semaine", semaine);
      await supabase.from("evang").update({ user_archived: true }).eq("userId", user.id).eq("semaine", semaine);
      
      setOfferings(p => p.map(o => (o.userId === user.id && o.semaine === semaine) ? { ...o, user_archived: true } : o));
      setEvang(p => p.map(e => (e.userId === user.id && e.semaine === semaine) ? { ...e, user_archived: true } : e));
      
      addToast("🗑️ Semaine réinitialisée.");
    } catch (err) {
      addToast("❌ Erreur de réinitialisation.");
    }
  };

  const handleArchiveSecretariat = async (type, customName) => {
    if (!isOnline) { addToast("⚠️ Connexion requise."); return; }
    try {
      const monthEvang = evang.filter(o => o.qg === user.qg && !o.admin_archived);
      const monthMembers = members.filter(o => o.qg === user.qg);
      const monthGroupReports = groupReports.filter(o => o.qg === user.qg && !o.admin_archived);
      const { data: cultData } = await supabase.from("cult_reports").select("*").eq("qg", user.qg);
      const monthCultReports = (cultData || []).filter(r => !r.admin_archived && (type === "mois" || !r.semaine || r.semaine === WK));
      if (monthEvang.length === 0 && monthGroupReports.length === 0 && monthCultReports.length === 0) {
        addToast("Aucune donnée à archiver."); return;
      }
      const periode = customName || (type === "semaine"
        ? `Semaine ${WK} - ${new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`
        : new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }));
      const payload = { qg: user.qg, type: "evangelisations", periode, archiveType: type, data: { evang: monthEvang, members: monthMembers, groupReports: monthGroupReports, cultReports: monthCultReports } };
      await supabase.from("archives").insert([payload]);
      if (type === "mois") {
        await supabase.from("evang").update({ admin_archived: true }).eq("qg", user.qg);
        await supabase.from("group_reports").update({ admin_archived: true }).eq("qg", user.qg);
        await supabase.from("cult_reports").update({ admin_archived: true }).eq("qg", user.qg);
        setEvang((p) => p.map(o => o.qg === user.qg ? { ...o, admin_archived: true } : o));
        setGroupReports((p) => p.map(o => o.qg === user.qg ? { ...o, admin_archived: true } : o));
      } else {
        await supabase.from("evang").update({ admin_archived: true }).eq("qg", user.qg).eq("semaine", WK);
        await supabase.from("group_reports").update({ admin_archived: true }).eq("qg", user.qg).eq("semaine", WK);
        setEvang((p) => p.map(o => (o.qg === user.qg && o.semaine === WK) ? { ...o, admin_archived: true } : o));
        setGroupReports((p) => p.map(o => (o.qg === user.qg && o.semaine === WK) ? { ...o, admin_archived: true } : o));
      }
      const { data: archData } = await supabase.from('archives').select('*');
      if (archData) setArchives(archData);
      addToast(`✅ Archive "${periode}" créée.`);
    } catch (err) { addToast("❌ Erreur d'archivage."); }
  };
  const handleResetMonthEvang = () => handleArchiveSecretariat("mois");

  const handleAddOffering = async (newOff) => {
    const payload = { ...newOff, qg: user.qg };
    const localItem = { id: "temp-" + Date.now(), ...payload };
    setOfferings((p) => [localItem, ...p]);
    if (!isOnline) {
      const queue = safeJSONParse("gms_offline_queue", []); queue.push({ action: "offering", data: payload }); localStorage.setItem("gms_offline_queue", JSON.stringify(queue)); addToast("📥 Saisie locale enregistrée"); return;
    }
    setIsAdding(true);
    try {
      const { data } = await supabase.from("offerings").insert([payload]).select();
      if (data) {
        setOfferings((p) => {
          if (p.some(i => i.id === data[0].id && i.id !== localItem.id)) return p.filter(i => i.id !== localItem.id);
          return p.map((item) => (item.id === localItem.id ? data[0] : item));
        });
        addToast("✅ Offrande synchronisée !");
      }
    } catch (err) { } finally { setIsAdding(false); }
  };



  const handleDeleteOffering = async (id) => {
    if (!isOnline) { addToast("⚠️ Impossible de supprimer hors-ligne."); return; }
    if (window.confirm("🗑️ Êtes-vous sûr de vouloir supprimer cette offrande ?")) {
      try {
        await supabase.from("offerings").update({ admin_archived: true }).eq("id", id);
        setOfferings((p) => p.map(o => o.id === id ? { ...o, admin_archived: true } : o));
        addToast("🗑️ Offrande supprimée.");
      } catch (err) { addToast("❌ Erreur de suppression."); }
    }
  };

  const handleDeleteGroupReport = async (id) => {
    if (!window.confirm("Supprimer ce rapport définitivement ?")) return;
    if (!isOnline) { addToast("⚠️ Impossible de supprimer hors-ligne."); return; }
    try {
      await supabase.from("group_reports").delete().eq("id", id);
      setGroupReports((p) => p.filter(r => r.id !== id));
      addToast("🗑️ Rapport supprimé.");
    } catch (err) { addToast("❌ Erreur de suppression."); }
  };

  const handleDeleteArchive = async (id) => {
    if (!window.confirm("⚠️ Supprimer cette archive définitivement ? Cette action est irréversible.")) return;
    if (!isOnline) { addToast("⚠️ Impossible de supprimer hors-ligne."); return; }
    try {
      await supabase.from("archives").delete().eq("id", id);
      setArchives((p) => p.filter(a => a.id !== id));
      addToast("🗑️ Archive supprimée.");
    } catch (err) { addToast("❌ Erreur de suppression."); }
  };

  const handleEditOffering = async (id, newType) => {
    if (!isOnline) { addToast("⚠️ Impossible de modifier hors-ligne."); return; }
    try {
      await supabase.from("offerings").update({ type: newType }).eq("id", id);
      setOfferings((p) => p.map(o => o.id === id ? { ...o, type: newType } : o));
      addToast("✅ Offrande modifiée.");
    } catch (err) { addToast("❌ Erreur de modification."); }
  };

  const handleAddCategory = async (name) => {
    if (!name || !isOnline) return;
    try {
      const payload = { qg: user.qg, name };
      const { data } = await supabase.from("active_categories").insert([payload]).select();
      if (data) setActiveCats(p => [...p, data[0]]);
      addToast("✅ Catégorie ajoutée");
    } catch (e) { addToast("❌ Erreur d'ajout"); }
  };

  const handleDeleteCategory = async (id) => {
    if (!isOnline) return;
    try {
      await supabase.from("active_categories").delete().eq("id", id);
      setActiveCats(p => p.filter(c => c.id !== id));
      addToast("🗑️ Catégorie supprimée");
    } catch (e) { addToast("❌ Erreur de suppression"); }
  };

  const handleAddEvang = async (newEv) => {
    const payload = { ...newEv, qg: user.qg };
    const localItem = { id: "temp-" + Date.now(), ...payload }; setEvang((p) => [localItem, ...p]);
    if (!isOnline) {
      const queue = safeJSONParse("gms_offline_queue", []); queue.push({ action: "evang", data: payload }); localStorage.setItem("gms_offline_queue", JSON.stringify(queue)); addToast("📥 Fiche conservée localement"); return;
    }
    setIsAdding(true);
    try { 
      const { data } = await supabase.from("evang").insert([payload]).select(); 
      if (data) {
        setEvang((p) => {
          if (p.some(i => i.id === data[0].id && i.id !== localItem.id)) return p.filter(i => i.id !== localItem.id);
          return p.map((i) => (i.id === localItem.id ? data[0] : i));
        });
        addToast("✅ Fiche ajoutée !"); 
      }
    } catch (err) { } finally { setIsAdding(false); }
  };

  const handleAddMember = async (newMem) => {
    const payload = { ...newMem, qg: user.qg };
    const localItem = { id: "temp-" + Date.now(), ...payload }; setMembers((p) => [localItem, ...p]);
    if (!isOnline) return;
    setIsAdding(true);
    try { 
      const { data } = await supabase.from("members").insert([payload]).select(); 
      if (data) {
        setMembers((p) => {
          if (p.some(i => i.id === data[0].id && i.id !== localItem.id)) return p.filter(i => i.id !== localItem.id);
          return p.map((i) => (i.id === localItem.id ? data[0] : i));
        });
        addToast("✅ Inscrit !"); 
      }
    } catch (err) { } finally { setIsAdding(false); }
  };

  const handleAddNotif = async (n) => {
    const payload = {
      message: n.message,
      date: n.date,
      auteur: n.auteur,
      userId: n.userId,
      recipientType: n.recipientType || "all",
      qg: user.qg
    };
    if (isOnline) {
      const { error } = await supabase.from("notifs").insert([payload]);
      if (error) {
        addToast(`❌ Échec d'envoi Cloud : ${error.message}`);
      } else {
        addToast("📢 Message diffusé à votre QG !");
      }
    } else {
      setNotifs((p) => [{ ...payload, id: Date.now() }, ...p]);
      addToast("📢 Message enregistré localement (en attente de réseau).");
    }
  };

  const handleDeleteNotif = async (id) => {
    if (isOnline) {
      await supabase.from('notifs').update({ admin_archived: true }).eq('id', id);
    }
    setNotifs(p => p.map(n => n.id === id ? { ...n, admin_archived: true } : n));
    addToast("🗑️ Message supprimé de votre historique.");
  };

  const handleUpdateNotifDate = async (id) => {
    const current = notifs.find(n => n.id === id);
    if (!current) return;
    const newDate = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const payload = {
      message: current.message,
      date: newDate,
      auteur: current.auteur,
      userId: current.userId,
      recipientType: current.recipientType,
      qg: current.qg
    };
    
    // Pour que le message repasse en "non lu" chez tout le monde et remonte en haut de la liste, on le recrée.
    await supabase.from('notifs').delete().eq('id', id);
    const { data, error } = await supabase.from('notifs').insert([payload]).select();
    
    if (!error && data) {
      addToast("✅ Message renvoyé avec succès !");
    } else {
      addToast("❌ Erreur lors du renvoi.");
    }
  };

  const readNotif = (id) => {
    const updated = [...readNotifsIds, id];
    setReadNotifsIds(updated);
    if (user) localStorage.setItem(`gms_read_notifs_${user.id}`, JSON.stringify(updated));
  };

  const readAll = (ids) => {
    const updated = [...new Set([...readNotifsIds, ...ids])];
    setReadNotifsIds(updated);
    if (user) localStorage.setItem(`gms_read_notifs_${user.id}`, JSON.stringify(updated));
  };

  const deleteNotif = (id) => {
    const updated = [...deletedNotifsIds, id];
    setDeletedNotifsIds(updated);
    if (user) localStorage.setItem(`gms_deleted_notifs_${user.id}`, JSON.stringify(updated));
  };

  const deleteAllReadNotifs = () => {
    const newlyDeleted = readNotifsIds.filter(id => !deletedNotifsIds.includes(id));
    const updated = [...deletedNotifsIds, ...newlyDeleted];
    setDeletedNotifsIds(updated);
    if (user) localStorage.setItem(`gms_deleted_notifs_${user.id}`, JSON.stringify(updated));
  };

  // 🟢 CORRECTION DECONNEXION : Purge totale
  const handleLogout = async () => {
    if (user && Capacitor.isNativePlatform()) {
      await supabase.from('profiles').update({ push_token: null }).eq('id', user.id);
    }
    await supabase.auth.signOut();
    setUser(null);
    setOfferings([]);
    setEvang([]);
    setMembers([]);
    setNotifs([]);
    setReadNotifsIds([]);
    setDeletedNotifsIds([]);
    
    localStorage.removeItem("gms_cached_user");
    localStorage.removeItem("cache_offerings");
    localStorage.removeItem("cache_evang");
    localStorage.removeItem("cache_members");
    localStorage.removeItem("gms_offline_queue");

    window.location.reload(); 
  };

  const handleResetData = async () => {
    const confirm = window.confirm(`⚠️ Êtes-vous sûr de vouloir supprimer TOUTES les données du QG ${user.qg} ? Action irréversible.`);
    if (!confirm) return;
    try {
      if (isOnline) {
        await supabase.from('offerings').delete().eq('qg', user.qg);
        await supabase.from('evang').delete().eq('qg', user.qg);
        await supabase.from('members').delete().eq('qg', user.qg);
        await supabase.from('notifs').delete().eq('qg', user.qg);
      }
      setOfferings([]); setEvang([]); setMembers([]); setNotifs([]);
      setReadNotifsIds([]); setDeletedNotifsIds([]);
      localStorage.removeItem("cache_offerings");
      localStorage.removeItem("cache_evang");
      localStorage.removeItem("cache_members");
      if (user) {
        localStorage.removeItem(`gms_read_notifs_${user.id}`);
        localStorage.removeItem(`gms_deleted_notifs_${user.id}`);
      }
      localStorage.removeItem("gms_offline_queue");
      addToast(`🗑️ Base de données du QG ${user.qg} réinitialisée avec succès.`);
    } catch (e) {
      addToast("❌ Erreur lors de la suppression des données.");
    }
  };

  const onTouchStart = (e) => { setTouchEnd(null); setTouchStart(e.targetTouches[0].clientX); };
  const onTouchMove = (e) => setTouchEnd(e.targetTouches[0].clientX);
  const onTouchEndEvent = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > 50 && isMobile && isSidebarOpen) setIsSidebarOpen(false);
    if (distance < -50 && isMobile && !isSidebarOpen) setIsSidebarOpen(true);
  };

  if (authChecking) return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: C.bg, color: C.navy, fontSize: 18 }}>
      <Icon name="loader" size={40} style={{ animation: "spin 1s linear infinite", marginBottom: 16 }} />
      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
      <div>Initialisation du système...</div>
    </div>
  );
  if (!user) return <Login onAuthSuccess={(profile, welcomeNotif) => {
    setUser(profile);
    if (welcomeNotif) setNotifs([welcomeNotif]);
  }} onToast={addToast} />;

  const render = () => {
    if (dataLoading) return <div style={{ height: "60vh", display: "flex", alignItems: "center", justifyContent: "center", color: C.navy, fontSize: 16 }}>🔄 Synchronisation Cloud...</div>;
    const r = user.role;
    const adminOfferings = offerings.filter(o => !o.admin_archived);
    const adminEvang = evang.filter(e => !e.admin_archived);
    const adminGroupReports = groupReports.filter(g => !g.admin_archived);

    if (view === "notifications") return (
      <NotifPanel
        notifs={notifs}
        readNotifsIds={readNotifsIds}
        deletedNotifsIds={deletedNotifsIds}
        user={user}
        onRead={readNotif}
        onReadAll={readAll}
        onDelete={deleteNotif}
        onDeleteAllRead={deleteAllReadNotifs}
      />
    );

    if (r === "user") {
      if (view === "dashboard") return <UserAppDashboard user={user} offerings={offerings} />;
      if (view === "offerings") return <OfferingForm user={user} offerings={offerings} onAdd={handleAddOffering} isAdding={isAdding} activeCats={activeCats} />;
      if (view === "evangelizations") return <EvangelizationUserView user={user} evang={evang} onAdd={handleAddEvang} isAdding={isAdding} />;
      if (view === "recap") return <UserRecap user={user} offerings={offerings} onResetWeek={handleResetUserWeek} />;
    }
    if (r === "berger") {
      if (view === "dashboard") return <UserAppDashboard user={user} offerings={offerings} />;
      if (view === "offerings") return <OfferingForm user={user} offerings={offerings} onAdd={handleAddOffering} isAdding={isAdding} activeCats={activeCats} />;
      if (view === "groupe") return <BergerGroupe user={user} offerings={offerings} onAdd={handleAddOffering} isAdding={isAdding} activeCats={activeCats} />;
      if (view === "group_report") return <BergerGroupReportForm user={user} onToast={addToast} />;
      if (view === "evangelizations") return <EvangelizationUserView user={user} evang={evang} onAdd={handleAddEvang} isAdding={isAdding} />;
      if (view === "recap") return <UserRecap user={user} offerings={offerings} onResetWeek={handleResetUserWeek} />;
    }
    if (r === "admin_financier") {
      if (view === "dashboard") return <FinancierDashboard offerings={adminOfferings} onResetMonth={handleResetMonthFinances} />;
      if (view === "daily") return <FinancierRecap offerings={adminOfferings} period="daily" onDelete={handleDeleteOffering} onEdit={handleEditOffering} />;
      if (view === "weekly") return <FinancierRecap offerings={adminOfferings} period="weekly" onDelete={handleDeleteOffering} onEdit={handleEditOffering} />;
      if (view === "monthly_finance") return <FinanceMonthlyReport offerings={adminOfferings} user={user} />;
      if (view === "sunday") return <SundayManagement offerings={adminOfferings} onAdd={handleAddOffering} isAdding={isAdding} activeCats={activeCats} onAddCat={handleAddCategory} onDelCat={handleDeleteCategory} />;
      if (view === "messages") return <SundaySendMessage onNotif={handleAddNotif} notifs={notifs} user={user} onDeleteNotif={handleDeleteNotif} onUpdateNotifDate={handleUpdateNotifDate} />;
      if (view === "report") return <ReportView offerings={adminOfferings} evang={adminEvang} members={members} user={user} type="financier" />;
      if (view === "archives") return <ArchivesView archives={archives} user={user} onArchive={handleArchiveFinances} offerings={offerings} onDeleteArchive={handleDeleteArchive} />;
    }
    if (r === "admin_secretariat") {
      if (view === "dashboard") return <SecretariatDashboard evang={adminEvang} members={members} onResetMonth={handleResetMonthEvang} />;
      if (view === "evangelizations") return <EvangelizationAdminView evang={adminEvang} readOnly={true} />;
      if (view === "members") return <MembersView members={members} onAdd={handleAddMember} isAdding={isAdding} />;
      if (view === "control_report") return <SecretariatControlReport user={user} onToast={addToast} />;
      if (view === "report") return <SecretariatGlobalRegister />;
      if (view === "messages") return <SendReminder onNotif={handleAddNotif} notifs={notifs} user={user} onDeleteNotif={handleDeleteNotif} onUpdateNotifDate={handleUpdateNotifDate} />;
      if (view === "group_reports") return <SecretariatGroupReportsView groupReports={adminGroupReports} onDelete={handleDeleteGroupReport} />;
      if (view === "cumulative_report") return <SecretariatCumulativeReport evang={adminEvang} groupReports={adminGroupReports} />;
      if (view === "archives") return <ArchivesView archives={archives} user={user} onArchiveSecretariat={handleArchiveSecretariat} evang={evang} groupReports={groupReports} members={members} onDeleteArchive={handleDeleteArchive} />;
    }
    if (r === "super_admin") {
      if (view === "dashboard") return <SuperAdminDash offerings={adminOfferings} evang={adminEvang} members={members} onReset={handleResetData} setView={setView} />;
      if (view === "finances") return <FinancierDashboard offerings={adminOfferings} />;
      if (view === "secretariat") return <SecretariatDashboard evang={adminEvang} members={members} />;
      if (view === "users") return <SuperAdminUsersView members={members} />;
      if (view === "archives") return <ArchivesView archives={archives} user={user} onArchive={handleArchiveFinances} onArchiveSecretariat={handleArchiveSecretariat} offerings={offerings} evang={evang} groupReports={groupReports} members={members} onDeleteArchive={handleDeleteArchive} />;
    }

    return <div>Vue Introuvable</div>;
  };

  const unreadCount = notifs.filter((n) => {
    if (n.userId !== "all" && n.userId !== user?.id) return false;
    if (readNotifsIds.includes(n.id)) return false;
    if (deletedNotifsIds.includes(n.id)) return false;
    if (n.recipientType === "faithful_only" && ADMIN_ROLES.includes(user.role)) return false;
    return true;
  }).length;

  return (
    <div onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEndEvent} style={{ display: "flex", height: "100vh", width: "100vw", overflow: "hidden", background: C.bg, fontFamily: "system-ui, sans-serif" }}>
      {isMobile && isSidebarOpen && <div onClick={() => setIsSidebarOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 998 }} />}
      <Sidebar user={user} view={view} setView={setView} notifCount={unreadCount} onLogout={handleLogout} isOnline={isOnline} isMobile={isMobile} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} groupReports={groupReports} evang={evang} seenEvangCount={lastSeenEvangCount} onViewEvang={() => { const n = evang.length; setLastSeenEvangCount(n); localStorage.setItem('gms_seen_evang', String(n)); }} />
      <main style={{ flex: 1, display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden", position: "relative" }}>
        {isMobile && (
          <div className="no-print" style={{ background: C.white, padding: "16px 20px", display: "flex", alignItems: "center", borderBottom: `1px solid ${C.border}`, zIndex: 10 }}>
            <button onClick={() => setIsSidebarOpen(true)} style={{ background: "transparent", border: "none", cursor: "pointer", marginRight: 16, padding: 0, display: "flex" }}><Icon name="menu" size={24} color={C.navyDark} /></button>
            <h2 style={{ margin: 0, fontSize: 18, color: C.navyDark, fontWeight: 700 }}>VLR MANAGER</h2>
          </div>
        )}
        <div style={{ flex: 1, overflowY: "auto", padding: isMobile ? "20px 16px" : "32px 48px" }}>
          <div style={{ maxWidth: 1200, margin: "0 auto" }}>{render()}</div>
        </div>
      </main>
      {toast && (
        <div style={{ position: "fixed", bottom: isMobile ? 16 : 32, right: isMobile ? 16 : 32, left: isMobile ? 16 : "auto", background: C.navyDark, color: C.white, padding: "16px 24px", borderRadius: 12, boxShadow: "0 10px 30px rgba(0,0,0,0.2)", zIndex: 9999, display: "flex", alignItems: "center", gap: 14, animation: "slideIn 0.3s ease-out" }}>
          <style>{`@keyframes slideIn { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }`}</style>
          <div style={{ color: C.gold, display: "flex", alignItems: "center" }}><Icon name="bell" size={20} /></div>
          <div style={{ fontSize: 14, fontWeight: 500, flex: 1 }}>{toast}</div>
          <button onClick={() => setToast(null)} style={{ background: "none", border: "none", color: C.white, cursor: "pointer", fontSize: 16, padding: 0, opacity: 0.7 }}>×</button>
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