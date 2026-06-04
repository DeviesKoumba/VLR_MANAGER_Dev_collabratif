/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : FinancierRecap.jsx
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
export const FinancierRecap = ({ offrandes, period = "daily", onDelete, onEdit, membres }) => {
  const today = new Date().toISOString().split("T")[0];
  const data = period === "daily" ? offrandes.filter((o) => o.date === today) : offrandes;
  //  Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <div>
      <SH title={`Récapitulatif ${period === "daily" ? "Journalier" : "Global"}`} sub="Gérez et supprimez les offrandes saisies" />
      <Card>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${C.border}`, color: C.textMid }}>
                <th style={{ padding: "12px 8px" }}>Donateur</th>
                <th style={{ padding: "12px 8px" }}>Saisie par</th>
                <th style={{ padding: "12px 8px" }}>Jour</th>
                <th style={{ padding: "12px 8px" }}>Type d'Offrande</th>
                <th style={{ padding: "12px 8px" }}>Montant</th>
                <th style={{ padding: "12px 8px" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.map(o => (
                <tr key={o.id} style={{ borderBottom: `1px solid ${C.border}` }}>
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
                  <td style={{ padding: "12px 8px" }}>{o.jour}</td>
                  <td style={{ padding: "12px 8px" }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <strong>{o.type}</strong>
                      {o.type === "Offrande standard" && (
                        <button onClick={() => {
                          const newType = window.prompt("Modifier le nom de l'offrande :", o.type);
                          if (newType && newType !== o.type) onEdit(o.id, newType);
                        }} style={{ background: "none", border: "none", color: C.info, cursor: "pointer", padding: 0 }}><Icon name="fileText" size={14} /></button>
                      )}
                    </div>
                    {(o.donateur || o.responsabilite) && (
                      <div style={{ fontSize: 12, color: C.textLight, marginTop: 4 }}>
                        {o.donateur && <div>Donateur: {o.donateur}</div>}
                        {o.responsabilite && <div>Resp.: {o.responsabilite}</div>}
                      </div>
                    )}
                  </td>
                  <td style={{ padding: "12px 8px", fontWeight: 600 }}>{fmtM(o.montant)}</td>
                  <td style={{ padding: "12px 8px" }}>
                    <button onClick={() => { if(window.confirm("Supprimer cette offrande ? Les bergers ne la verront plus.")) onDelete(o.id); }} style={{ background: "none", border: "none", color: C.danger, cursor: "pointer", padding: 4 }}><Icon name="trash" size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};