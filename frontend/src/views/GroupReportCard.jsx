/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : GroupReportCard.jsx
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
export const GroupReportCard = ({ r, onDelete }) => {
  // 📦 État local (State) : Variables réactives de l'interface
  const [show, setShow] = useState(false);
  // 🎨 Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <Card>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <div>
          <h3 style={{ margin: "0 0 4px", color: C.navy, fontSize: 15 }}>{r.groupeName} ({r.jour})</h3>
          <div style={{ fontSize: 12, color: C.textLight }}>Par {r.userName} — {r.date}</div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ background: C.gold + "20", color: C.gold, padding: "4px 8px", borderRadius: 4, fontWeight: "bold", fontSize: 12 }}>Effectif : {r.presents}</div>
          <button onClick={() => onDelete(r.id)} style={{ background: "none", border: "none", color: C.danger, cursor: "pointer", padding: 4 }}><Icon name="trash" size={16} /></button>
        </div>
      </div>
      <Btn onClick={() => setShow(!show)} variant="outline" size="sm" full>
        {show ? "▲ Masquer les détails" : "▼ Voir les détails"}
      </Btn>
      {show && (
        <div style={{ marginTop: 12 }}>
          <div style={{ background: C.bg, padding: 12, borderRadius: 8, marginBottom: 12 }}>
            <p style={{ margin: "0 0 4px", fontSize: 14 }}><strong>Thème :</strong> {r.theme}</p>
            <p style={{ margin: "0 0 4px", fontSize: 14 }}><strong>Offrandes :</strong> {r.offrande_pgfc} DH</p>
            <p style={{ margin: 0, fontSize: 14 }}><strong>Détails :</strong> {r.remarques}</p>
          </div>
          {r.nouvelles_personnes_details && r.nouvelles_personnes_details.length > 0 && (
            <div>
              <h4 style={{ margin: "0 0 8px", color: C.purple, fontSize: 14 }}>Nouvelles Personnes ({r.nouvelles_personnes_details.length})</h4>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                  <thead>
                    <tr style={{ borderBottom: `1px solid ${C.border}`, color: C.textMid, textAlign: "left" }}>
                      <th style={{ padding: "6px 4px" }}>Nom & Prénom</th>
                      <th style={{ padding: "6px 4px" }}>Contact</th>
                      <th style={{ padding: "6px 4px" }}>Quartier</th>
                      <th style={{ padding: "6px 4px" }}>Invité par</th>
                    </tr>
                  </thead>
                  <tbody>
                    {r.nouvelles_personnes_details.map((np, idx) => (
                      <tr key={idx} style={{ borderBottom: `1px solid ${C.border}` }}>
                        <td style={{ padding: "6px 4px", fontWeight: "bold" }}>{np.nomPrenom}</td>
                        <td style={{ padding: "6px 4px" }}>{np.contact}</td>
                        <td style={{ padding: "6px 4px" }}>{np.quartier}</td>
                        <td style={{ padding: "6px 4px" }}>{np.invitePar}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
};