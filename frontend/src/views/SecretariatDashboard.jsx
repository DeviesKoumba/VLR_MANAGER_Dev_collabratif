/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : SecretariatDashboard.jsx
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
export const SecretariatDashboard = ({ evangelisations, membres, onResetMonth }) => {
  //  État local (State) : Variables réactives de l'interface
  const [period, setPeriod] = useState("Mois");
  const [showEvang, setShowEvang] = useState(false);
  const [showMembers, setShowMembers] = useState(false);
  
  const today = new Date().toISOString().split("T")[0];
  const currentMonth = today.slice(0, 7);
  
  const isThisWeek = (dateStr) => {
    if (!dateStr) return false;
    const diffTime = Math.abs(new Date() - new Date(dateStr));
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) <= 7;
  };

  const filterData = (data) => data.filter(item => {
    const d = item.date || (item.created_at ? item.created_at.split("T")[0] : null);
    if (!d) return period === "Global";
    if (period === "Jour") return d === today;
    if (period === "Semaine") return isThisWeek(d);
    if (period === "Mois") return d.startsWith(currentMonth);
    return true;
  });

  const fEvang = filterData(evangelisations);
  const fMembers = filterData(membres);

  //  Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 16, flexWrap: "wrap", gap: 16 }}>
        <SH title="Secrétariat - Vue Détaillée" />
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          {onResetMonth && <Btn onClick={onResetMonth} variant="danger"><Icon name="trash" /> Réinit. Mois</Btn>}
        </div>
        <div style={{ minWidth: 200, marginBottom: 16 }}>
          <Sel value={period} onChange={setPeriod} options={["Jour", "Semaine", "Mois", "Global"]} />
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16, marginBottom: 24 }}>
        <StatCard icon="book" label={`Évangélisations (${period})`} value={fEvang.length} color={C.purple} />
        <StatCard icon="users" label={`Membres (${period})`} value={fMembers.length} color={C.success} />
      </div>
      
      <Card style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: showEvang ? 16 : 0, cursor: "pointer" }} onClick={() => setShowEvang(!showEvang)}>
          <h3 style={{ margin: 0, color: C.navy }}>Détail des Évangélisations</h3>
          <Btn variant="outline" size="sm" type="button" style={{ pointerEvents: "none" }}>{showEvang ? "Masquer" : "Afficher les détails"}</Btn>
        </div>
        
        {showEvang && (
          <div style={{ overflowX: "auto", animation: "fadeIn 0.3s" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 14 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}`, color: C.textMid }}>
                  <th style={{ padding: "12px 8px" }}>Date</th>
                  <th style={{ padding: "12px 8px" }}>Auteur (Berger)</th>
                  <th style={{ padding: "12px 8px" }}>Ame gagnée</th>
                  <th style={{ padding: "12px 8px" }}>Contact</th>
                  <th style={{ padding: "12px 8px" }}>Lieu</th>
                </tr>
              </thead>
              <tbody>
                {fEvang.length === 0 ? (
                  <tr><td colSpan="5" style={{ padding: 32, textAlign: "center", color: C.textLight }}>Aucune évangélisation pour cette période</td></tr>
                ) : (
                  fEvang.map(e => (
                    <tr key={e.id} className="dynamic-row" style={{ borderBottom: `1px solid ${C.border}` }}>
                      <td style={{ padding: "12px 8px" }}>{e.date}</td>
                      <td style={{ padding: "12px 8px" }}>{e.userName}</td>
                      <td style={{ padding: "12px 8px", fontWeight: "bold" }}>{e.nom} {e.prenom}</td>
                      <td style={{ padding: "12px 8px" }}>{e.tel}</td>
                      <td style={{ padding: "12px 8px" }}>{e.lieuEvang}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: showMembers ? 16 : 0, cursor: "pointer" }} onClick={() => setShowMembers(!showMembers)}>
          <h3 style={{ margin: 0, color: C.navy }}>Détail des Membres</h3>
          <Btn variant="outline" size="sm" type="button" style={{ pointerEvents: "none" }}>{showMembers ? "Masquer" : "Afficher les détails"}</Btn>
        </div>
        
        {showMembers && (
          <div style={{ overflowX: "auto", animation: "fadeIn 0.3s" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 14 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}`, color: C.textMid }}>
                  <th style={{ padding: "12px 8px" }}>Date</th>
                  <th style={{ padding: "12px 8px" }}>Nom & Prénom</th>
                  <th style={{ padding: "12px 8px" }}>Contact</th>
                  <th style={{ padding: "12px 8px" }}>Invité par</th>
                </tr>
              </thead>
              <tbody>
                {fMembers.length === 0 ? (
                  <tr><td colSpan="4" style={{ padding: 32, textAlign: "center", color: C.textLight }}>Aucun membre pour cette période</td></tr>
                ) : (
                  fMembers.map(m => (
                    <tr key={m.id} className="dynamic-row" style={{ borderBottom: `1px solid ${C.border}` }}>
                      <td style={{ padding: "12px 8px" }}>{m.date || "N/A"}</td>
                      <td style={{ padding: "12px 8px", fontWeight: "bold" }}>{m.nom} {m.prenom}</td>
                      <td style={{ padding: "12px 8px" }}>{m.contact}</td>
                      <td style={{ padding: "12px 8px" }}>{m.nomEvangeliseur || "Spontané"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};