/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : Sidebar.jsx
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
import { VlrLogo } from '../components/VlrLogo';
import html2pdf from 'html2pdf.js';

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const Sidebar = ({ utilisateur, vueActive, setVueActive, notifCount, onLogout, estEnLigne, estSurMobile, isOpen, setIsOpen, rapportsGroupes, evangelisations, seenEvangCount, onViewEvang, seenGroupReportsCount, onViewGroupReports, selectedQgAdmin, setSelectedQgAdmin }) => {
  const itemsAdminNational = [
    { v: "finances", label: "Finances", icon: "wallet" },
    { v: "secretariat", label: "Secrétariat", icon: "clipboard" },
    { v: "users", label: "Membres", icon: "users" },
    { v: "system_users", label: "Gestion des comptes", icon: "userGear" },
    { v: "system_codes", label: "Gestion des codes", icon: "lockGear" }
  ];
  const items = utilisateur.role === "admin_national" ? itemsAdminNational : (NAV[utilisateur.role] || NAV.utilisateur);
  //  Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <div className="no-print" style={{ width: 260, minWidth: 260, flex: "0 0 260px", background: C.navyDark, display: "flex", flexDirection: "column", height: "100vh", overflowY: "auto", borderRight: `1px solid ${C.navy}`, position: estSurMobile ? "fixed" : "relative", left: estSurMobile ? (isOpen ? 0 : -260) : 0, top: 0, zIndex: 1000, transition: "left 0.3s ease-in-out" }}>
      <div style={{ padding: "24px 20px", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
            <VlrLogo size={38} />
          </div>
          <div>
            <div style={{ color: C.white, fontWeight: 800, fontSize: 15, letterSpacing: -0.3, fontFamily: 'Inter, sans-serif' }}>VLR MANAGER</div>
            <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, fontWeight: 500, letterSpacing: 0.5, marginTop: 1 }}>QG {utilisateur.qg}</div>
          </div>
        </div>
        {estSurMobile && <button onClick={() => setIsOpen(false)} style={{ background: "transparent", border: "none", color: C.white, padding: 4, cursor: "pointer" }}><Icon name="x" size={24} /></button>}
      </div>
        <div style={{ padding: "20px 16px 4px" }}>
          <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: "12px 14px", display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: roleColor(utilisateur.role) + "25", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: roleColor(utilisateur.role), fontSize: 14 }}>
              <Icon name="user" size={20} color={roleColor(utilisateur.role)} />
            </div>
            <div style={{ overflow: "hidden" }}><div style={{ color: C.white, fontSize: 14, fontWeight: 600, whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden" }}>{utilisateur.nom}</div><div style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, marginTop: 2 }}>{roleName(utilisateur.role)}</div></div>
          </div>
          {utilisateur.role === "admin_national" && setSelectedQgAdmin && (
            <div style={{ marginTop: 12, padding: "0 4px" }}>
               <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 11, fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>QG Supervisé</div>
               <select value={selectedQgAdmin} onChange={e => setSelectedQgAdmin(e.target.value)} style={{ width: "100%", padding: "8px 12px", borderRadius: 8, background: "rgba(255,255,255,0.1)", color: C.white, border: "none", outline: "none", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
                  {QG_LIST.map(qg => <option key={qg} value={qg} style={{ color: C.text }}>{qg}</option>)}
               </select>
            </div>
          )}
        </div>
      <nav style={{ flex: 1, padding: "12px 16px" }}>
        {items.map((it) => (
          <button key={it.v} className="nav-item" onClick={() => { setVueActive(it.v); if (it.v === "evangelizations") onViewEvang && onViewEvang(); if (it.v === "group_reports") onViewGroupReports && onViewGroupReports(); if (estSurMobile) setIsOpen(false); }} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "12px 16px", borderRadius: 10, border: "none", cursor: "pointer", textAlign: "left", marginBottom: 4, background: vueActive === it.v ? "rgba(201,162,39,0.15)" : "transparent", color: vueActive === it.v ? C.gold : "rgba(255,255,255,0.7)", fontWeight: vueActive === it.v ? 600 : 500, fontSize: 14 }}>
            <Icon name={it.icon} size={18} />
            <span style={{ flex: 1 }}>{it.label}</span>
            {it.v === "notifications" && notifCount > 0 && <span style={{ background: C.danger, color: C.white, borderRadius: 12, fontSize: 11, fontWeight: 700, padding: "2px 8px" }}>{notifCount}</span>}
            {it.v === "group_reports" && (rapportsGroupes?.length - (seenGroupReportsCount || 0)) > 0 && <span style={{ background: "#3b82f6", color: C.white, borderRadius: 12, fontSize: 11, fontWeight: 700, padding: "2px 8px" }}>{rapportsGroupes.length - (seenGroupReportsCount || 0)}</span>}
            {it.v === "evangelizations" && utilisateur?.role === "admin_secretariat" && (evangelisations?.length - (seenEvangCount || 0)) > 0 && <span style={{ background: "#3b82f6", color: C.white, borderRadius: 12, fontSize: 11, fontWeight: 700, padding: "2px 8px" }}>{evangelisations.length - (seenEvangCount || 0)}</span>}
          </button>
        ))}
      </nav>
      <div style={{ padding: "16px", borderTop: "1px solid rgba(255,255,255,0.05)" }}><button className="nav-item" onClick={onLogout} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "12px 16px", borderRadius: 10, border: "none", cursor: "pointer", background: "rgba(220,38,38,0.1)", color: "#F87171", fontSize: 14, fontWeight: 500 }}><Icon name="logout" size={18} /> Déconnexion</button></div>
    </div>
  );
};

//  MAIN COMPONENT (APP) 