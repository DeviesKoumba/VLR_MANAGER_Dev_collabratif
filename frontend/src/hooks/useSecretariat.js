/**
 * useSecretariat.js
 * Responsabilité : Gestion du module Secrétariat.
 * - Ajout d'évangélisation (optimistic update + mode hors-ligne)
 * - Ajout de membre
 * - Suppression de rapports de groupe
 * - Archivage Secrétariat (hebdomadaire / mensuel) via RPC Supabase
 * - Suppression d'archives
 */

import { useCallback } from 'react';
import { supabase, safeJSONParse, WK } from '../utils/constants';
import { callArchiveSecretariatRpc } from '../utils/api';

export function useSecretariat({
  utilisateur,
  estEnLigne,
  afficherAlerte,
  evangelisations, setEvangelisations,
  membres,          setMembres,
  rapportsGroupes,  setRapportsGroupes,
  archives,         setArchives,
  setOffrandes,
  setAjoutEnCours,
}) {

  // ── Ajout d'évangélisation ───────────────────────────────────────────────────
  const handleAddEvang = async (newEv) => {
    const payload   = { ...newEv, qg: utilisateur.qg, a_confesse: newEv.a_confesse === 'Oui' };
    const localItem = { id: 'temp-' + Date.now(), ...payload };
    setEvangelisations(p => [localItem, ...p]);

    if (!estEnLigne) {
      const queue = safeJSONParse('gms_offline_queue', []);
      queue.push({ action: 'evangelisations', data: payload });
      localStorage.setItem('gms_offline_queue', JSON.stringify(queue));
      afficherAlerte(' Fiche conservée localement');
      return;
    }

    setAjoutEnCours(true);
    try {
      const { data, error } = await supabase.from('evang').insert([payload]).select();
      if (error) {
        afficherAlerte('Erreur Supabase: ' + error.message);
        setEvangelisations(p => p.filter(i => i.id !== localItem.id));
      } else if (data) {
        setEvangelisations(p => {
          if (p.some(i => i.id === data[0].id && i.id !== localItem.id))
            return p.filter(i => i.id !== localItem.id);
          return p.map(i => i.id === localItem.id ? data[0] : i);
        });
        afficherAlerte(' Fiche ajoutée !');
      }
    } catch { /* silent fail */ } finally { setAjoutEnCours(false); }
  };

  // ── Ajout d'un membre ────────────────────────────────────────────────────────
  const gererAjoutMembre = async (newMem) => {
    const payload   = { ...newMem, qg: utilisateur.qg };
    const localItem = { id: 'temp-' + Date.now(), ...payload };
    setMembres(p => [localItem, ...p]);
    if (!estEnLigne) return;

    setAjoutEnCours(true);
    try {
      const { data, error } = await supabase.from('members').insert([payload]).select();
      if (error) {
        afficherAlerte('Erreur Supabase: ' + error.message);
        setMembres(p => p.filter(i => i.id !== localItem.id));
      } else if (data) {
        setMembres(p => {
          if (p.some(i => i.id === data[0].id && i.id !== localItem.id))
            return p.filter(i => i.id !== localItem.id);
          return p.map(i => i.id === localItem.id ? data[0] : i);
        });
        afficherAlerte(' Inscrit !');
      }
    } catch { /* silent fail */ } finally { setAjoutEnCours(false); }
  };

  // ── Suppression de rapport de groupe ────────────────────────────────────────
  const handleDeleteGroupReport = async (id) => {
    if (!window.confirm('Supprimer ce rapport définitivement ?')) return;
    if (!estEnLigne) { afficherAlerte('Impossible de supprimer hors-ligne.'); return; }
    try {
      await supabase.from('group_reports').delete().eq('id', id);
      setRapportsGroupes(p => p.filter(r => r.id !== id));
      afficherAlerte('Rapport supprimé.');
    } catch { afficherAlerte(' Erreur de suppression.'); }
  };

  // ── Suppression d'archive ────────────────────────────────────────────────────
  const handleDeleteArchive = async (id) => {
    if (!window.confirm(' Supprimer cette archive définitivement ? Cette action est irréversible.')) return;
    if (!estEnLigne) { afficherAlerte('Impossible de supprimer hors-ligne.'); return; }
    try {
      await supabase.from('archives').delete().eq('id', id);
      setArchives(p => p.filter(a => a.id !== id));
      afficherAlerte('Archive supprimée.');
    } catch { afficherAlerte('Erreur de suppression.'); }
  };

  // ── Archivage secrétariat (RPC) ──────────────────────────────────────────────
  const gererArchivageSecretariat = useCallback(async (type, customName) => {
    if (!estEnLigne) { afficherAlerte(' Connexion requise.'); return; }
    if (!window.confirm(`Êtes-vous sûr de vouloir archiver et réinitialiser la vue pour : ${type} ?`)) return;

    try {
      const isSecretariat = utilisateur.role === 'admin_secretariat';
      const isSuperAdmin  = utilisateur.role === 'super_admin';

      const filterFn = (o) =>
        o.qg === utilisateur.qg && !o.admin_archived &&
        (isSecretariat ? !o.secretariat_archived : isSuperAdmin ? !o.super_admin_archived : true);

      const monthEvang        = evangelisations.filter(filterFn);
      const monthMembers      = membres.filter(o => o.qg === utilisateur.qg);
      const monthGroupReports = rapportsGroupes.filter(filterFn);

      const { data: cultData } = await supabase.from('cult_reports').select('*').eq('qg', utilisateur.qg);
      const monthCultReports   = (cultData || []).filter(r =>
        !r.admin_archived && (type === 'mois' || !r.semaine || r.semaine === WK) &&
        (isSecretariat ? !r.secretariat_archived : isSuperAdmin ? !r.super_admin_archived : true)
      );

      if (monthEvang.length === 0 && monthGroupReports.length === 0 && monthCultReports.length === 0) {
        afficherAlerte('Aucune donnée à archiver.'); return;
      }

      const periode = customName || (
        type === 'semaine'
          ? `Semaine ${WK} - ${new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`
          : new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
      );

      const payloadData = {
        typeArchive: type, role: utilisateur.role,
        evangelisations: monthEvang, membres: monthMembers,
        rapportsGroupes: monthGroupReports, cultReports: monthCultReports,
      };

      await callArchiveSecretariatRpc(utilisateur.qg, utilisateur.role, type, periode, WK, payloadData);

      // Mettre à jour les flags d'archivage dans le state local
      const flagKey = isSecretariat ? 'secretariat_archived'
                    : isSuperAdmin  ? 'super_admin_archived'
                    : 'admin_archived';
      const matchFn = (o) =>
        o.qg === utilisateur.qg && (type === 'mois' || o.semaine === WK);

      setEvangelisations(p => p.map(o => matchFn(o) ? { ...o, [flagKey]: true } : o));
      setRapportsGroupes(p  => p.map(o => matchFn(o) ? { ...o, [flagKey]: true } : o));

      const { data: archData } = await supabase.from('archives').select('*');
      if (archData) setArchives(archData);
      afficherAlerte(` Archive "${periode}" créée.`);
    } catch (err) { afficherAlerte(" Erreur d'archivage: " + err.message); }
  }, [estEnLigne, evangelisations, membres, rapportsGroupes, utilisateur]);

  const handleResetMonthEvang = useCallback(
    () => gererArchivageSecretariat('mois'),
    [gererArchivageSecretariat]
  );

  // ── Réinitialisation semaine utilisateur (offrandes + évangélisations) ────────
  // Cette fonction touche aux deux domaines => elle vit ici dans Secrétariat
  // qui est le module centré sur la vie de l'utilisateur.
  const gererReinitialisationSemaineUtilisateur = async (semaine) => {
    if (!estEnLigne) { afficherAlerte(' Connexion requise pour réinitialiser.'); return; }
    if (!window.confirm(
      ` Êtes-vous sûr de vouloir masquer vos données de la semaine ${semaine} ? (Elles resteront visibles pour l'administration)`
    )) return;
    try {
      await supabase.from('offerings').update({ user_archived: true }).eq('userId', utilisateur.id).eq('semaine', semaine);
      await supabase.from('evang').update({ user_archived: true }).eq('userId', utilisateur.id).eq('semaine', semaine);
      setOffrandes(p => p.map(o => (o.userId === utilisateur.id && o.semaine === semaine) ? { ...o, user_archived: true } : o));
      setEvangelisations(p => p.map(e => (e.userId === utilisateur.id && e.semaine === semaine) ? { ...e, user_archived: true } : e));
      afficherAlerte(' Semaine réinitialisée.');
    } catch { afficherAlerte(' Erreur de réinitialisation.'); }
  };

  return {
    handleAddEvang,
    gererAjoutMembre,
    handleDeleteGroupReport,
    handleDeleteArchive,
    gererArchivageSecretariat,
    handleResetMonthEvang,
    gererReinitialisationSemaineUtilisateur,
  };
}
