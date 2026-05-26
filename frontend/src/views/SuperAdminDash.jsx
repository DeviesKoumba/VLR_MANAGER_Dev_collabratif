/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : SuperAdminDash.jsx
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
export const SuperAdminDash = ({ offrandes, evangelisations, membres, onReset, setVueActive }) => (
  <div>
    <SH title="Super Administration Générale" sub="Contrôle absolu de l'écosystème GMS" />
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16, marginBottom: 24 }}>
      <StatCard onClick={() => setVueActive("finances")} icon="wallet" label="Fonds Cloud" value={fmtM(offrandes.reduce((s, o) => s + o.montant, 0))} color={C.gold} sub="Cliquez pour voir les finances" />
      <StatCard onClick={() => setVueActive("secretariat")} icon="book" label="Fiches Évang." value={evangelisations.length} color={C.purple} sub="Cliquez pour voir le registre" />
      <StatCard onClick={() => setVueActive("users")} icon="users" label="Membres" value={membres.length} color={C.success} sub="Cliquez pour voir la liste" />
    </div>
    <div style={{ marginTop: 40, padding: 24, border: `1px solid ${C.danger}`, borderRadius: 12, background: C.dangerBg }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, color: C.danger, marginBottom: 10 }}>
        <Icon name="alert" size={24} />
        <h3 style={{ margin: 0 }}>Zone Dangereuse</h3>
      </div>
      <p style={{ color: C.danger, fontSize: 14, marginBottom: 16 }}>
        Attention : Cette action va effacer <strong>toutes les offrandes, évangélisations et membres</strong> de la base de données de l'église. Action irréversible.
      </p>
      <Btn onClick={onReset} variant="danger">
        <Icon name="trash" /> Réinitialiser la base de données
      </Btn>
    </div>
  </div>
);

// ═══════════════════════════════ SIDEBAR RESPONSIVE ═══════════════════════════════