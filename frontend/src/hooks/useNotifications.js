/**
 * useNotifications.js
 * Responsabilité : Gestion des notifications.
 * - Lecture et suppression locale (persisté dans localStorage)
 * - Envoi de nouveaux messages via Supabase (ou local si hors-ligne)
 * - Suppression globale côté admin
 * - Renvoi d'un message avec mise à jour de l'horodatage
 * - Calcul du compteur de non-lus
 */

import { useState, useEffect, useMemo } from 'react';
import { supabase, ADMIN_ROLES, safeJSONParse } from '../utils/constants';

export function useNotifications({
  utilisateur,
  estEnLigne,
  afficherAlerte,
  notifications,
  setNotifications,
}) {
  const [idsNotifsLues,       setIdsNotifsLues]       = useState([]);
  const [idsNotifsSupprimees, setIdsNotifsSupprimees] = useState([]);
  const [lastSeenEvangCount,  setLastSeenEvangCount]  = useState(
    () => parseInt(localStorage.getItem('gms_seen_evang') || '0', 10)
  );
  const [lastSeenGroupReportsCount, setLastSeenGroupReportsCount] = useState(
    () => parseInt(localStorage.getItem('gms_seen_gr') || '0', 10)
  );

  // Charger les IDs lus/supprimés depuis localStorage quand l'utilisateur change
  useEffect(() => {
    if (utilisateur) {
      setIdsNotifsLues(safeJSONParse(`gms_read_notifs_${utilisateur.id}`, []));
      setIdsNotifsSupprimees(safeJSONParse(`gms_deleted_notifs_${utilisateur.id}`, []));
    } else {
      setIdsNotifsLues([]);
      setIdsNotifsSupprimees([]);
    }
  }, [utilisateur]);

  // ── Marquage en lus ──────────────────────────────────────────────────────────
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

  // ── Suppression locale ───────────────────────────────────────────────────────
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

  // ── Envoi d'une notification ─────────────────────────────────────────────────
  const gererAjoutNotification = async (n) => {
    const payload = {
      message:       n.message,
      date:          n.date,
      auteur:        n.auteur,
      userId:        n.userId || 'all',
      recipientType: n.recipientType || 'all',
      qg:            utilisateur.qg,
    };
    if (estEnLigne) {
      const { error } = await supabase.from('notifs').insert([payload]);
      if (error) afficherAlerte(` Échec d'envoi Cloud : ${error.message}`);
      else afficherAlerte(' Message diffusé à votre QG !');
    } else {
      setNotifications(p => [{ ...payload, id: Date.now() }, ...p]);
      afficherAlerte(' Message enregistré localement (en attente de réseau).');
    }
  };

  // ── Suppression côté admin ───────────────────────────────────────────────────
  const gererSuppressionNotification = async (id) => {
    if (estEnLigne) {
      await supabase.from('notifs').update({ admin_archived: true }).eq('id', id);
    }
    setNotifications(p => p.map(n => n.id === id ? { ...n, admin_archived: true } : n));
    afficherAlerte(' Message supprimé de votre historique.');
  };

  // ── Renvoi d'un message (horodatage mis à jour) ──────────────────────────────
  const gererMiseAJourDateNotification = async (id) => {
    const current = notifications.find(n => n.id === id);
    if (!current) return;
    const payload = {
      message:       current.message,
      date:          new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      auteur:        current.auteur,
      userId:        current.userId || current.idUtilisateur || 'all',
      recipientType: current.recipientType,
      qg:            current.qg,
    };
    // Recréer le message pour le faire repasser en "non lu" chez tous
    await supabase.from('notifs').delete().eq('id', id);
    const { error } = await supabase.from('notifs').insert([payload]).select();
    afficherAlerte(error ? ' Erreur lors du renvoi.' : ' Message renvoyé avec succès !');
  };

  // ── Compteur de non-lus (memoized) ───────────────────────────────────────────
  const unreadCount = useMemo(() => {
    if (!utilisateur) return 0;
    return notifications.filter(n => {
      if (n.userId !== 'all' && n.userId !== utilisateur.id) return false;
      if (idsNotifsLues.includes(n.id))       return false;
      if (idsNotifsSupprimees.includes(n.id)) return false;
      if (n.recipientType === 'faithful_only' && ADMIN_ROLES.includes(utilisateur.role)) return false;
      return true;
    }).length;
  }, [notifications, idsNotifsLues, idsNotifsSupprimees, utilisateur]);

  return {
    idsNotifsLues,
    idsNotifsSupprimees,
    lastSeenEvangCount,       setLastSeenEvangCount,
    lastSeenGroupReportsCount, setLastSeenGroupReportsCount,
    readNotif,
    readAll,
    deleteNotif,
    deleteAllReadNotifs,
    gererAjoutNotification,
    gererSuppressionNotification,
    gererMiseAJourDateNotification,
    unreadCount,
  };
}
