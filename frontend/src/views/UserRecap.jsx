/**
 * Ce fichier fait partie du frontend React de l'application VLR MANAGER.
 * Les variables d'etat, props et methodes principales ont ete francisees.
 * 
 * DESCRIPTION DU COMPOSANT :
 * Vue de récapitulation hebdomadaire pour un utilisateur, lui permettant de valider et réinitialiser sa semaine.
 * Ce composant a été abondamment commenté pour en faciliter la compréhension par l'équipe de développement.
 *
 */
import React, { useState, useEffect, useRef } from 'react';
import { supabase, C, QG_LIST, ICON_PATHS, Icon, getActiveWeek, WK, WEDNESDAY_TYPES, SUNDAY_TYPES, ALL_FINANCIAL_TYPES, DAYS, ADMIN_ROLES, safeJSONParse, fmtM, copyToClipboard, fallbackCopy, roleName, roleColor, NAV } from '../utils/constants';
import { Card, StatCard, Btn, Inp, Sel, Tbl, SH } from '../components/ui';
import html2pdf from 'html2pdf.js';

export const UserRecap = ({ utilisateur, offrandes, onResetWeek }) => {
  const activeOfferings = offrandes.filter((o) => o.userId === utilisateur.id && !o.user_archived);
  const allWeeks = [...new Set(activeOfferings.map((o) => o.semaine))];
  const [sel, setSel] = useState(WK);
  const mine = activeOfferings.filter((o) => o.semaine === sel);
  const total = mine.reduce((s, o) => s + (o.montant || 0), 0);
  return (
    <div>
      <SH title="Mon Récapitulatif" />
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        {allWeeks.map((w) => (
          <button key={w} onClick={() => setSel(w)} style={{ padding: "8px 16px", borderRadius: 20, border: `1px solid ${sel === w ? C.navy : C.border}`, background: sel === w ? C.navy : C.white, color: sel === w ? C.white : C.textMid, cursor: "pointer" }}>{w}</button>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
        <p style={{ margin: 0, fontSize: 14, color: C.textMid }}>Total : <strong style={{ color: C.gold }}>{fmtM(total)}</strong></p>
        {onResetWeek && sel && (
          <button
            onClick={() => onResetWeek(sel)}
            style={{ padding: "10px 20px", borderRadius: 8, border: "none", background: "#DC2626", color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600 }}
          >
            🗑️ Réinitialiser ma semaine
          </button>
        )}
      </div>
      {mine.length === 0
        ? <Card><p style={{ textAlign: "center", color: C.textLight, margin: 0 }}>Aucune offrande pour cette semaine.</p></Card>
        : <Card><Tbl headers={["Jour", "Type", "Montant", "Date Cloud"]} rows={mine.map((o) => [o.jour, o.type, fmtM(o.montant), o.date])} /></Card>
      }
    </div>
  );
};
