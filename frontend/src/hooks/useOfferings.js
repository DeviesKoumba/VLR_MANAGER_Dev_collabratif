/**
 * useOfferings.js
 * Responsabilité : Gestion des offrandes et du module Finances.
 * - Ajout d'offrande (optimistic update + mode hors-ligne)
 * - Suppression et modification d'offrande
 * - Gestion des catégories d'offrandes actives
 * - Archivage Finances (hebdomadaire / mensuel) via RPC Supabase
 * - Réinitialisation de semaine pour l'utilisateur
 */

import { useCallback } from 'react';
import { supabase, safeJSONParse, WK } from '../utils/constants';
import { callArchiveFinancesRpc } from '../utils/api';
import { buildWeekReport, buildMonthReport } from '../utils/businessLogic';

export function useOfferings({
  utilisateur,
  estEnLigne,
  afficherAlerte,
  offrandes,    setOffrandes,
  categoriesActives, setCategoriesActives,
  setArchives,
  setAjoutEnCours,
}) {

  // ── Ajout d'offrande ─────────────────────────────────────────────────────────
  const gererAjoutOffrande = useCallback(async (newOff) => {
    const payload   = { ...newOff, qg: utilisateur.qg };
    const localItem = { id: 'temp-' + Date.now(), ...payload };
    setOffrandes(p => [localItem, ...p]);

    if (!estEnLigne) {
      const queue = safeJSONParse('gms_offline_queue', []);
      queue.push({ action: 'offering', data: payload });
      localStorage.setItem('gms_offline_queue', JSON.stringify(queue));
      afficherAlerte(' Saisie locale enregistrée');
      return;
    }

    setAjoutEnCours(true);
    try {
      const { data, error } = await supabase.from('offerings').insert([payload]).select();
      if (error) {
        setOffrandes(p => p.filter(i => i.id !== localItem.id));
        afficherAlerte(' Erreur Supabase : ' + error.message);
      } else if (data) {
        setOffrandes(p => p.map(i => i.id === localItem.id ? data[0] : i));
        afficherAlerte(' Offrande enregistrée !');
      }
    } catch {
      setOffrandes(p => p.filter(i => i.id !== localItem.id));
      afficherAlerte(' Erreur de connexion.');
    } finally {
      setAjoutEnCours(false);
    }
  }, [estEnLigne, utilisateur, offrandes]);

  // ── Suppression d'offrande ───────────────────────────────────────────────────
  const gererSuppressionOffrande = async (id) => {
    if (!estEnLigne) { afficherAlerte('Impossible de supprimer hors-ligne.'); return; }
    if (!window.confirm(' Êtes-vous sûr de vouloir supprimer cette offrande ?')) return;
    try {
      await supabase.from('offerings').update({ admin_archived: true }).eq('id', id);
      setOffrandes(p => p.map(o => o.id === id ? { ...o, admin_archived: true } : o));
      afficherAlerte('Offrande supprimée.');
    } catch { afficherAlerte('Erreur de suppression.'); }
  };

  // ── Modification du type d'offrande ─────────────────────────────────────────
  const gererModificationOffrande = async (id, newType) => {
    if (!estEnLigne) { afficherAlerte(' Impossible de modifier hors-ligne.'); return; }
    try {
      await supabase.from('offerings').update({ type: newType }).eq('id', id);
      setOffrandes(p => p.map(o => o.id === id ? { ...o, type: newType } : o));
      afficherAlerte('Offrande modifiée.');
    } catch { afficherAlerte('Erreur de modification.'); }
  };

  // ── Catégories actives ───────────────────────────────────────────────────────
  const handleAddCategory = async (name) => {
    if (!name || !estEnLigne) return;
    if (categoriesActives.some(c => c.name.toLowerCase() === name.toLowerCase())) {
      afficherAlerte('Cette catégorie existe déjà.'); return;
    }
    try {
      const { data, error } = await supabase.from('active_categories')
        .insert([{ qg: utilisateur.qg, name }]).select();
      if (error) afficherAlerte(' Erreur Supabase : ' + error.message);
      else if (data) { setCategoriesActives(p => [...p, data[0]]); afficherAlerte('Catégorie ajoutée !'); }
    } catch { afficherAlerte("Erreur réseau lors de l'ajout."); }
  };

  const handleInitCategories = async (defaultCats) => {
    if (!estEnLigne) return;
    try {
      const payloads = defaultCats.map(name => ({ qg: utilisateur.qg, name }));
      const { data, error } = await supabase.from('active_categories').insert(payloads).select();
      if (error) afficherAlerte(' Erreur Supabase : ' + error.message);
      else if (data) { setCategoriesActives(data); afficherAlerte('Catégories initialisées !'); }
    } catch { afficherAlerte("Erreur réseau lors de l'initialisation."); }
  };

  const handleDeleteCategory = async (id) => {
    if (!estEnLigne) return;
    try {
      await supabase.from('active_categories').delete().eq('id', id);
      setCategoriesActives(p => p.filter(c => c.id !== id));
      afficherAlerte(' Catégorie supprimée');
    } catch { afficherAlerte('Erreur de suppression'); }
  };

  // ── Archivage finances (RPC) ─────────────────────────────────────────────────
  const gererArchivageFinances = useCallback(async (type, customName) => {
    if (!estEnLigne) { afficherAlerte(' Connexion requise.'); return; }
    if (!window.confirm(`Êtes-vous sûr de vouloir archiver et réinitialiser la vue pour : ${type} ?`)) return;

    try {
      const rawData = offrandes.filter(o =>
        o.qg === utilisateur.qg && !o.admin_archived &&
        (utilisateur.role === 'admin_financier' ? !o.financier_archived
          : utilisateur.role === 'super_admin'  ? !o.super_admin_archived
          : true)
      );
      if (rawData.length === 0) { afficherAlerte('Aucune donnée à archiver.'); return; }

      const periode = customName || (
        type === 'semaine'
          ? `Semaine ${WK} - ${new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`
          : new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
      );

      const reportData = type === 'semaine' ? buildWeekReport(rawData) : buildMonthReport(rawData);
      reportData.typeArchive = type;
      reportData.role = utilisateur.role;

      await callArchiveFinancesRpc(utilisateur.qg, utilisateur.role, type, periode, reportData);

      if (type === 'mois') {
        const flagKey = utilisateur.role === 'admin_financier' ? 'financier_archived'
                      : utilisateur.role === 'super_admin'     ? 'super_admin_archived'
                      : 'admin_archived';
        setOffrandes(p => p.map(o => o.qg === utilisateur.qg ? { ...o, [flagKey]: true } : o));
      }

      const { data: archData } = await supabase.from('archives').select('*');
      if (archData) setArchives(archData);
      afficherAlerte(` Archive "${periode}" créée.`);
    } catch (err) { afficherAlerte(" Erreur d'archivage: " + err.message); }
  }, [estEnLigne, offrandes, utilisateur]);

  const handleResetMonthFinances = useCallback(
    () => gererArchivageFinances('mois'),
    [gererArchivageFinances]
  );

  return {
    gererAjoutOffrande,
    gererSuppressionOffrande,
    gererModificationOffrande,
    handleAddCategory,
    handleInitCategories,
    handleDeleteCategory,
    gererArchivageFinances,
    handleResetMonthFinances,
  };
}
