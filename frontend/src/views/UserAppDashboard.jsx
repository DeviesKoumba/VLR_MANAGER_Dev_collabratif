/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : UserAppDashboard.jsx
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
export const UserAppDashboard = ({ utilisateur, offrandes }) => {
  const mine = offrandes.filter((o) => o.userId === utilisateur.id && o.semaine === WK && !o.user_archived);
  const total = mine.reduce((s, o) => s + o.montant, 0);
  // 🎨 Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <div>
      <SH title={`Bonjour, ${utilisateur.nom}`} sub={`Semaine active : ${WK}`} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16, marginBottom: 24 }}>
        <StatCard icon="wallet" label="Total semaine" value={fmtM(total)} color={C.gold} />
        <StatCard icon="fileText" label="Entrées saisies" value={mine.length} color={C.info} />
        <StatCard icon="calendar" label="Jours saisis" value={[...new Set(mine.map((o) => o.jour))].length} color={C.success} />
      </div>
      <Card>
        <h3 style={{ margin: "0 0 16px" }}><Icon name="chart" /> Vos contributions de la semaine</h3>
        {DAYS.map((jour) => {
          const jo = mine.filter((o) => o.jour === jour);
          if (jo.length === 0) return null;
  // 🎨 Rendu Visuel (JSX) : Construit l'interface utilisateur
          return (
            <div key={jour} style={{ marginBottom: 12, padding: "12px 16px", background: C.bg, borderRadius: 8 }}>
              <div style={{ fontWeight: 600, color: C.navy, marginBottom: 8 }}>{jour}</div>
              {jo.map((o) => (
                <div key={o.id} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", color: C.textMid }}>
                  <span>{o.type}</span><span style={{ fontWeight: 600, color: C.text }}>{fmtM(o.montant)}</span>
                </div>
              ))}
            </div>
          );
        })}
      </Card>
    </div>
  );
};