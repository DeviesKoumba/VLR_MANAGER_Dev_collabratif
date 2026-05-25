/**
 * Ce fichier fait partie du frontend React de l'application VLR MANAGER.
 * Les variables d'etat, props et methodes principales ont ete francisees.
 *
 */
import React, { useState, useEffect, useRef } from 'react';
import { supabase, C, QG_LIST, ICON_PATHS, Icon, getActiveWeek, WK, WEDNESDAY_TYPES, SUNDAY_TYPES, ALL_FINANCIAL_TYPES, DAYS, ADMIN_ROLES, safeJSONParse, fmtM, copyToClipboard, fallbackCopy, roleName, roleColor, NAV } from '../utils/constants';
import { Card, StatCard, Btn, Inp, Sel, Tbl, SH } from '../components/ui';
import html2pdf from 'html2pdf.js';

export const Sidebar = ({ user, view, setView, notifCount, onLogout, isOnline, isMobile, isOpen, setIsOpen, groupReports, evang, seenEvangCount, onViewEvang }) => {
  const items = NAV[user.role] || NAV.user;
  return (
    <div className="no-print" style={{ width: 260, minWidth: 260, flex: "0 0 260px", background: C.navyDark, display: "flex", flexDirection: "column", height: "100vh", overflowY: "auto", borderRight: `1px solid ${C.navy}`, position: isMobile ? "fixed" : "relative", left: isMobile ? (isOpen ? 0 : -260) : 0, top: 0, zIndex: 1000, transition: "left 0.3s ease-in-out" }}>
      <div style={{ padding: "24px 20px", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ background: "rgba(255,255,255,0.1)", padding: 8, borderRadius: 8 }}><Icon name="church" color={C.white} size={24} /></div>
          <div><div style={{ color: C.white, fontWeight: 700, fontSize: 16, letterSpacing: 0.5 }}>VLR MANAGER</div><div style={{ color: "rgba(255,255,255,0.5)", fontSize: 12 }}>QG {user.qg}</div></div>
        </div>
        {isMobile && <button onClick={() => setIsOpen(false)} style={{ background: "transparent", border: "none", color: C.white, padding: 4, cursor: "pointer" }}><Icon name="x" size={24} /></button>}
      </div>
      <div style={{ padding: "20px 16px 4px" }}>
        <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: "12px 14px", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: roleColor(user.role) + "25", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: roleColor(user.role), fontSize: 14 }}>{user.initials || "—"}</div>
          <div style={{ overflow: "hidden" }}><div style={{ color: C.white, fontSize: 14, fontWeight: 600, whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden" }}>{user.nom}</div><div style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, marginTop: 2 }}>{roleName(user.role)}</div></div>
        </div>
      </div>
      <nav style={{ flex: 1, padding: "12px 16px" }}>
        {items.map((it) => (
          <button key={it.v} className="nav-item" onClick={() => { setView(it.v); if (it.v === "evangelizations") onViewEvang && onViewEvang(); if (isMobile) setIsOpen(false); }} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "12px 16px", borderRadius: 10, border: "none", cursor: "pointer", textAlign: "left", marginBottom: 4, background: view === it.v ? "rgba(201,162,39,0.15)" : "transparent", color: view === it.v ? C.gold : "rgba(255,255,255,0.7)", fontWeight: view === it.v ? 600 : 500, fontSize: 14 }}>
            <Icon name={it.icon} size={18} />
            <span style={{ flex: 1 }}>{it.label}</span>
            {it.v === "notifications" && notifCount > 0 && <span style={{ background: C.danger, color: C.white, borderRadius: 12, fontSize: 11, fontWeight: 700, padding: "2px 8px" }}>{notifCount}</span>}
            {it.v === "group_reports" && groupReports?.length > 0 && <span style={{ background: "#3b82f6", color: C.white, borderRadius: 12, fontSize: 11, fontWeight: 700, padding: "2px 8px" }}>{groupReports.length}</span>}
            {it.v === "evangelizations" && user?.role === "admin_secretariat" && (evang?.length - (seenEvangCount || 0)) > 0 && <span style={{ background: "#3b82f6", color: C.white, borderRadius: 12, fontSize: 11, fontWeight: 700, padding: "2px 8px" }}>{evang.length - (seenEvangCount || 0)}</span>}
          </button>
        ))}
      </nav>
      <div style={{ padding: "16px", borderTop: "1px solid rgba(255,255,255,0.05)" }}><button className="nav-item" onClick={onLogout} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "12px 16px", borderRadius: 10, border: "none", cursor: "pointer", background: "rgba(220,38,38,0.1)", color: "#F87171", fontSize: 14, fontWeight: 500 }}><Icon name="logout" size={18} /> Déconnexion</button></div>
    </div>
  );
};

// ═══════════════════════════════ MAIN COMPONENT (APP) ═══════════════════════════════

