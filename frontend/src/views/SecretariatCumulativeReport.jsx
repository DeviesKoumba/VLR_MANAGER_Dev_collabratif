/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : SecretariatCumulativeReport.jsx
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

import React, { useState } from 'react';
import { exportPDFFromElement, C, getActiveWeek, WK } from '../utils/constants';
import { Card, StatCard, Btn, Sel, SH } from '../components/ui';

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const SecretariatCumulativeReport = ({ evangelisations, rapportsGroupes }) => {
  // 📦 État local (State) : Variables réactives de l'interface
  const [period, setPeriod] = useState("weekly"); // "weekly" ou "monthly"

  const currentMonthDate = new Date();
  const monthStr = currentMonthDate.toLocaleDateString('fr-FR', { month: '2-digit', year: 'numeric' });
  const monthName = currentMonthDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });

  // Filtrage
  const filteredEvang = evangelisations.filter(e => {
    if (period === "weekly") return e.semaine === WK;
    if (e.date) return e.date.split('/')[1] + '/' + e.date.split('/')[2] === monthStr;
    return false;
  });

  const filteredGroupReports = rapportsGroupes.filter(g => {
    if (period === "weekly") return g.semaine === WK;
    if (g.date) return g.date.split('/')[1] + '/' + g.date.split('/')[2] === monthStr;
    return false;
  });

  // Calculs Evangélisation
  const totalEvang = filteredEvang.length;
  let totalPersonnesTouchees = 0;
  let totalAmesGagnees = 0;
  filteredEvang.forEach(e => {
    totalPersonnesTouchees += parseInt(e.personnes_touchees || 0, 10);
    totalAmesGagnees += parseInt(e.ames_gagnees || 0, 10);
  });

  // Calculs PGFC
  const totalPGFC = filteredGroupReports.length;
  let totalNouveaux = 0;
  let totalInvites = 0;
  let totalMembresReguliers = 0;
  
  filteredGroupReports.forEach(g => {
    totalNouveaux += parseInt(g.nouveaux || 0, 10);
    totalInvites += parseInt(g.invites || 0, 10);
    totalMembresReguliers += parseInt(g.membres || 0, 10);
  });

  const triggerPrint = () => { exportPDFFromElement("print-secretariat", `Rapport_Secretariat_${period}_${new Date().getTime()}`); };

  // 🎨 Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <div>
      <SH title="Rapports Cumulés (Secrétariat)" />
      
      <div className="no-print" style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        <Sel value={period} onChange={e => setPeriod(e.target.value)} style={{ width: 200 }}>
          <option value="weekly">Semaine Active ({WK})</option>
          <option value="monthly">Mois en cours ({monthName})</option>
        </Sel>
        <Btn onClick={triggerPrint} variant="gold">Imprimer / Exporter PDF</Btn>
      </div>

      <div id="print-secretariat" style={{ background: C.white, padding: 40, borderRadius: 12, border: `1px solid ${C.border}`, fontFamily: "monospace" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <h2 style={{ margin: 0, fontSize: 24 }}>RAPPORT CUMULÉ DU SECRÉTARIAT</h2>
          <div style={{ fontSize: 16, color: C.textMid, marginTop: 8 }}>
            {period === "weekly" ? `SEMAINE ${WK}` : monthName.toUpperCase()}
          </div>
        </div>

        <div style={{ marginBottom: 32 }}>
          <h3 style={{ borderBottom: `1px solid ${C.border}`, paddingBottom: 8, color: C.navy }}>1. ÉVANGÉLISATION</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginTop: 16 }}>
            <div style={{ background: C.bg, padding: 16, borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: C.textMid }}>Sorties effectuées</div>
              <div style={{ fontSize: 24, fontWeight: 700 }}>{totalEvang}</div>
            </div>
            <div style={{ background: C.bg, padding: 16, borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: C.textMid }}>Personnes Touchées</div>
              <div style={{ fontSize: 24, fontWeight: 700 }}>{totalPersonnesTouchees}</div>
            </div>
            <div style={{ background: C.bg, padding: 16, borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: C.textMid }}>Âmes Gagnées</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: C.success }}>{totalAmesGagnees}</div>
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 32 }}>
          <h3 style={{ borderBottom: `1px solid ${C.border}`, paddingBottom: 8, color: C.navy }}>2. RAPPORTS PGFC (Petits Groupes)</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginTop: 16 }}>
            <div style={{ background: C.infoBg, padding: 16, borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: C.textMid }}>Rapports Soumis</div>
              <div style={{ fontSize: 24, fontWeight: 700 }}>{totalPGFC}</div>
            </div>
            <div style={{ background: C.infoBg, padding: 16, borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: C.textMid }}>Membres Réguliers</div>
              <div style={{ fontSize: 24, fontWeight: 700 }}>{totalMembresReguliers}</div>
            </div>
            <div style={{ background: C.infoBg, padding: 16, borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: C.textMid }}>Nouveaux / Invités</div>
              <div style={{ fontSize: 24, fontWeight: 700 }}>{totalNouveaux + totalInvites}</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};