/**
 * useData.js
 * Responsabilité : Chargement initial et synchronisation des données.
 * - Fetch paginé depuis Supabase au montage (via fetchInitialData)
 * - Mode hors-ligne : lecture depuis le cache localStorage
 * - Synchronisation automatique de la file d'attente hors-ligne
 * - Abonnements Supabase Realtime (websockets) pour les mises à jour en direct
 * - Réinitialisation complète du QG (danger zone)
 */

import { useState, useEffect } from 'react';
import { supabase, QG_LIST, safeJSONParse } from '../utils/constants';
import { fetchInitialData } from '../utils/api';

export function useData({ utilisateur, estEnLigne, afficherAlerte }) {
  const [offrandes,        setOffrandes]        = useState([]);
  const [evangelisations,  setEvangelisations]  = useState([]);
  const [membres,          setMembres]          = useState([]);
  const [rapportsGroupes,  setRapportsGroupes]  = useState([]);
  const [archives,         setArchives]         = useState([]);
  const [categoriesActives, setCategoriesActives] = useState([]);
  const [notifications,    setNotifications]    = useState([]);
  const [chargementEnCours, setChargementEnCours] = useState(false);
  const [ajoutEnCours,     setAjoutEnCours]     = useState(false);
  const [profils,          setProfils]          = useState([]);
  const [selectedQgAdmin,  setSelectedQgAdmin]  = useState(QG_LIST[0]);

  // ── Fetch initial & synchro hors-ligne ──────────────────────────────────────
  useEffect(() => {
    const fetchDonnees = async () => {
      // Mode hors-ligne : charger le cache
      if (!navigator.onLine) {
        setOffrandes(safeJSONParse('cache_offerings', []));
        setEvangelisations(safeJSONParse('cache_evang', []));
        setMembres(safeJSONParse('cache_members', []));
        setCategoriesActives(safeJSONParse('cache_cats', []));
        setProfils(safeJSONParse('cache_profils', []));
        return;
      }

      setChargementEnCours(true);

      // Synchroniser la file d'attente hors-ligne avant de charger
      const queue = safeJSONParse('gms_offline_queue', []);
      if (queue.length > 0) {
        let hasError = false;
        for (const item of queue) {
          try {
            const payloadToSync = { ...item.data };
            if (payloadToSync.id?.startsWith?.('temp-')) delete payloadToSync.id;
            if (item.action === 'offering')       await supabase.from('offerings').insert([payloadToSync]);
            if (item.action === 'evangelisations') await supabase.from('evang').insert([payloadToSync]);
          } catch (e) { hasError = true; }
        }
        if (!hasError) {
          localStorage.removeItem('gms_offline_queue');
          afficherAlerte(' Données hors-ligne synchronisées avec succès !');
        }
      }

      try {
        const data = await fetchInitialData(utilisateur);

        setOffrandes(data.offrandes);
        localStorage.setItem('cache_offerings', JSON.stringify(data.offrandes));

        setEvangelisations(data.evangelisations);
        localStorage.setItem('cache_evang', JSON.stringify(data.evangelisations));

        setMembres(data.membres);
        localStorage.setItem('cache_members', JSON.stringify(data.membres));

        setCategoriesActives(data.categories);
        localStorage.setItem('cache_cats', JSON.stringify(data.categories));

        setRapportsGroupes(data.rapportsGroupes);
        setArchives(data.archives);

        setProfils(data.profils || []);
        localStorage.setItem('cache_profils', JSON.stringify(data.profils || []));

        // Fusionner les notifs existantes (ex: bienvenue) avec celles de la DB
        if (data.notifications) {
          setNotifications(prev => {
            const merged = [...data.notifications];
            prev.forEach(n => { if (!merged.some(m => m.id === n.id)) merged.unshift(n); });
            return merged.sort((a, b) => (b.id || 0) - (a.id || 0));
          });
        }
      } catch (e) {
        console.error('Erreur de chargement :', e);
      } finally {
        setChargementEnCours(false);
      }
    };

    if (utilisateur) fetchDonnees();
  }, [utilisateur, estEnLigne]);

  // ── Supabase Realtime ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!utilisateur) return;

    // Fonction générique : met à jour l'état local selon le type d'événement
    const handleRealtime = (payload, setStateFn) => {
      if (
        payload.new?.qg &&
        payload.new.qg !== utilisateur.qg &&
        utilisateur.role !== 'super_admin' &&
        utilisateur.role !== 'admin_national'
      ) return;

      if (payload.eventType === 'INSERT') {
        setStateFn(prev => prev.some(i => i.id === payload.new.id) ? prev : [payload.new, ...prev]);
      } else if (payload.eventType === 'UPDATE') {
        setStateFn(prev => prev.map(i => i.id === payload.new.id ? payload.new : i));
      } else if (payload.eventType === 'DELETE') {
        setStateFn(prev => prev.filter(i => i.id !== payload.old.id));
      }
    };

    const ch1 = `data-1-${utilisateur.id}-${Date.now()}`;
    const ch2 = `data-2-${utilisateur.id}-${Date.now()}`;

    const sub1 = supabase.channel(ch1)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifs' },    p => handleRealtime(p, setNotifications))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'offerings' }, p => handleRealtime(p, setOffrandes))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'evang' },     p => handleRealtime(p, setEvangelisations))
      .subscribe();

    const sub2 = supabase.channel(ch2)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'members' },       p => handleRealtime(p, setMembres))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'group_reports' }, p => handleRealtime(p, setRapportsGroupes))
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'archives' }, ({ new: n }) => {
        if (n) setArchives(prev => prev.some(a => a.id === n.id) ? prev : [n, ...prev]);
      })
      .subscribe(status => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') console.warn('Realtime hors-ligne');
      });

    return () => {
      supabase.removeChannel(sub1);
      supabase.removeChannel(sub2);
    };
  }, [utilisateur]);

  // ── Réinitialisation complète du QG (danger zone) ───────────────────────────
  const handleResetData = async () => {
    if (!window.confirm(
      ` Êtes-vous sûr de vouloir supprimer TOUTES les données du QG ${utilisateur.qg} ? Action irréversible.`
    )) return;

    try {
      if (estEnLigne) {
        const tables = ['offerings', 'evang', 'members', 'notifs'];
        for (const table of tables) {
          const { error } = await supabase.from(table).delete().eq('qg', utilisateur.qg);
          if (error) { afficherAlerte(`Erreur Supabase (${table}) : ` + error.message); return; }
        }
      }
      setOffrandes([]); setEvangelisations([]); setMembres([]); setNotifications([]);
      ['cache_offerings', 'cache_evang', 'cache_members', 'gms_offline_queue'].forEach(k => localStorage.removeItem(k));
      if (utilisateur) {
        localStorage.removeItem(`gms_read_notifs_${utilisateur.id}`);
        localStorage.removeItem(`gms_deleted_notifs_${utilisateur.id}`);
      }
      afficherAlerte(` Base de données du QG ${utilisateur.qg} réinitialisée avec succès.`);
    } catch (e) {
      afficherAlerte(' Erreur lors de la suppression des données.');
    }
  };

  return {
    offrandes,        setOffrandes,
    evangelisations,  setEvangelisations,
    membres,          setMembres,
    rapportsGroupes,  setRapportsGroupes,
    archives,         setArchives,
    categoriesActives, setCategoriesActives,
    notifications,    setNotifications,
    chargementEnCours,
    ajoutEnCours,     setAjoutEnCours,
    profils,
    selectedQgAdmin,  setSelectedQgAdmin,
    handleResetData,
  };
}
