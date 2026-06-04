/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : FinancierDashboard.jsx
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
export const FinancierDashboard = ({ offrandes, onResetMonth, membres }) => {
  //  État local (State) : Variables réactives de l'interface
  const [period, setPeriod] = useState("Semaine");
  const [showDetails, setShowDetails] = useState(false);
  
  const today = new Date().toISOString().split("T")[0];
  const currentMonth = today.slice(0, 7);
  
  const filtered = offrandes.filter(o => {
    if (period === "Jour") return o.date === today;
    if (period === "Semaine") return o.semaine === WK;
    if (period === "Mois") return o.date.startsWith(currentMonth);
    return true;
  });

  //  Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 16, flexWrap: "wrap", gap: 16 }}>
        <SH title="Intendance - Vue Détaillée" />
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          {onResetMonth && <Btn onClick={onResetMonth} variant="danger"><Icon name="trash" /> Réinit. Mois</Btn>}
        </div>
        <div style={{ minWidth: 200, marginBottom: 16 }}>
          <Sel value={period} onChange={setPeriod} options={["Jour", "Semaine", "Mois", "Global"]} />
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16, marginBottom: 24 }}>
        <StatCard icon="wallet" label={`Total (${period})`} value={fmtM(filtered.reduce((s, o) => s + o.montant, 0))} color={C.gold} />
        <StatCard icon="fileText" label="Nombre d'entrées" value={filtered.length} color={C.purple} />
      </div>
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: showDetails ? 16 : 0, cursor: "pointer" }} onClick={() => setShowDetails(!showDetails)}>
          <h3 style={{ margin: 0, color: C.navy }}>Détail des Offrandes</h3>
          <Btn variant="outline" size="sm" type="button" style={{ pointerEvents: "none" }}>{showDetails ? "Masquer" : "Afficher les détails"}</Btn>
        </div>
        
        {showDetails && (
          <div style={{ overflowX: "auto", animation: "fadeIn 0.3s" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 14 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}`, color: C.textMid }}>
                  <th style={{ padding: "12px 8px" }}>Date</th>
                  <th style={{ padding: "12px 8px" }}>Donateur</th>
                  <th style={{ padding: "12px 8px" }}>Saisie par</th>
                  <th style={{ padding: "12px 8px" }}>Type d'Offrande</th>
                  <th style={{ padding: "12px 8px" }}>Montant</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan="4" style={{ padding: 32, textAlign: "center", color: C.textLight }}>Aucune offrande pour cette période</td></tr>
                ) : (
                  filtered.map(o => (
                    <tr key={o.id} className="dynamic-row" style={{ borderBottom: `1px solid ${C.border}` }}>
                      <td style={{ padding: "12px 8px" }}>{o.date} ({o.jour})</td>
                      <td style={{ padding: "12px 8px" }}>
                        {o.donateur ? (
                          <>
                            <div style={{ fontWeight: 500 }}>{o.donateur}</div>
                            {o.responsabilite && (
                              <div style={{ fontSize: 11, color: C.textMid }}>
                                ({o.responsabilite})
                              </div>
                            )}
                          </>
                        ) : (
                          <div style={{ fontWeight: 500 }}>{o.userName}</div>
                        )}
                      </td>
                      <td style={{ padding: "12px 8px", fontSize: 13, color: C.textMid }}>
                        {(() => {
                          const u = membres ? membres.find(m => m.id === o.userId) : null;
                          return u ? roleName(u.role) : (o.adminEntry ? "Intendant" : "Membre");
                        })()}
                        <br />
                        <span style={{ fontSize: 11, color: C.textLight }}>({o.userName})</span>
                      </td>
                      <td style={{ padding: "12px 8px" }}>{o.type}</td>
                      <td style={{ padding: "12px 8px", fontWeight: "bold", color: C.gold }}>{fmtM(o.montant)}</td>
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