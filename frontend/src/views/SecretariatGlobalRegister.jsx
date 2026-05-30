/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : SecretariatGlobalRegister.jsx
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

import React, { useState, useEffect, useRef } from 'react';
import { supabase, C, QG_LIST, ICON_PATHS, Icon, getActiveWeek, WK, WEDNESDAY_TYPES, SUNDAY_TYPES, ALL_FINANCIAL_TYPES, DAYS, ADMIN_ROLES, safeJSONParse, fmtM, copyToClipboard, fallbackCopy, roleName, roleColor, NAV } from '../utils/constants';
import { Card, StatCard, Btn, Inp, Sel, Tbl, SH } from '../components/ui';
import html2pdf from 'html2pdf.js';

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const SecretariatGlobalRegister = () => {
  // 📦 État local (State) : Variables réactives de l'interface
  const [reports, setReports] = useState([]);
  // 🔄 Hook useEffect : Gère les effets de bord (appels API, écouteurs, synchro)
  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from("cult_reports").select("*").order("id", { ascending: false });
      if (data) setReports(data);
    };
    load();
  }, []);

  // ⚡ Fonction Gestionnaire (Handler) : Exécute une action métier ou UI
  const handleDeleteCultReport = async (id) => {
    if (window.confirm("Supprimer ce rapport ?")) {
      await supabase.from("cult_reports").update({ admin_archived: true }).eq("id", id);
      setReports(p => p.map(r => r.id === id ? { ...r, admin_archived: true } : r));
    }
  };

  // 🎨 Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <div>
      <SH title="Registre Global des Cultes (120 QG)" sub="Copiez chaque rapport pour l'envoyer au siège" />
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {reports.filter(r => !r.admin_archived).map(r => (
          <Card key={r.id}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
              <div>
                <strong>{r.date}</strong> - {r.predicateur || "Sans Prédicateur"}
                <div style={{ fontSize: 13, color: C.textMid }}>Thème: {r.theme} | Effectif arrivé: {r.effectif_arrive}</div>
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <Btn onClick={() => {
                  const txt = `⛔ *MODÈLE RAPPORT DE CONTRÔLE DU CULTE 120 QG*⛔\n\n# Pays : Maroc\n# QG : ${r.qg}\n# *Date* : ${r.date}\n- Nom du Prédicateur: ${r.predicateur || "//"}\n- Niveau de Responsabilité : ${r.responsabilite}\n\n♦️ *THÈME PRÊCHÉ* : ${r.theme || "//"}\n👉 *Texte de Base* : ${r.texte_base || "//"}\n👉 *Livre* : ${r.livre || "//"}\n\n⁉️ *A t-il RESPECTÉ les ORIENTATIONS* ? ${r.respect_orientations}\n\n👫 *OPÉRATION 120 QG*\n- Effectif actuel : ${r.effectif_actuel}\n- Effectif mobilisé : ${r.effectif_mobilise}\n- Effectif arrivé au Culte (sans les enfants) : ${r.effectif_arrive}\n- Nombre de nouvelles personnes : ${r.nouvelles_personnes}\n- Effectif global(Avec les enfants) : ${r.effectif_global}\n\n*IDENTIFICATION DES NOUVELLES PERSONNES*: ${r.nouvelles_personnes}\n${r.details_nouveaux ? `\n${r.details_nouveaux}\n` : "\n//\n"}\n*Validé par le 1er Responsable de QG* : ${r.valide_par || "//"}`;
                  copyToClipboard(txt, null);
                  alert("📋 Fiche copiée pour WhatsApp !");
                }} variant="outline" size="sm"><Icon name="fileText" size={14} /> Copier</Btn>
                <Btn onClick={() => handleDeleteCultReport(r.id)} variant="danger" size="sm"><Icon name="trash" size={14} /></Btn>
              </div>
            </div>
          </Card>
        ))}
        {reports.filter(r => !r.admin_archived).length === 0 && <p>Aucun rapport disponible.</p>}
      </div>
    </div>
  );
};