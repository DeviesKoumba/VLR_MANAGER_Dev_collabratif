/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : index.jsx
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

import React from 'react';
import { C, Icon } from '../../utils/constants';

// ═══════════════════════════════ BASE UI COMPONENTS ═══════════════════════════════
export const Card = ({ children, style = {} }) => (
  <div className="no-print dynamic-card" style={{ background: C.white, borderRadius: 12, border: `1px solid ${C.border}`, padding: 20, boxShadow: "0 1px 3px rgba(0,0,0,0.05)", ...style }}>
    {children}
  </div>
);

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const StatCard = ({ label, value, icon, color = C.gold, sub, onClick }) => (
  <div
    className="no-print"
    onClick={onClick}
    style={{
      background: C.white,
      borderRadius: 12,
      border: `1px solid ${C.border}`,
      padding: "16px 20px",
      boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
      cursor: onClick ? "pointer" : "default",
      transition: "transform 0.1s ease-in-out"
    }}
    onMouseEnter={(e) => onClick && (e.currentTarget.style.transform = "scale(1.02)")}
    onMouseLeave={(e) => onClick && (e.currentTarget.style.transform = "scale(1)")}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
      <div style={{ width: 40, height: 40, borderRadius: 10, background: color + "15", display: "flex", alignItems: "center", justifyContent: "center", color: color }}>
        <Icon name={icon} size={20} />
      </div>
      <div style={{ fontSize: 12, color: C.textMid, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>
        {label}
      </div>
    </div>
    <div style={{ fontSize: 26, fontWeight: 700, color: C.text }}>{value}</div>
    {sub && <div style={{ fontSize: 12, color: C.textLight, marginTop: 4 }}>{sub}</div>}
  </div>
);

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const Btn = ({ children, onClick, variant = "primary", size = "md", disabled = false, full = false, style = {}, type = "button" }) => {
  const vs = {
    primary: { bg: C.navy, cl: C.white },
    gold: { bg: C.gold, cl: C.white },
    danger: { bg: C.danger, cl: C.white },
    success: { bg: C.success, cl: C.white },
    outline: { bg: "transparent", cl: C.navy, border: `1px solid ${C.navy}` },
    ghost: { bg: "transparent", cl: C.textMid, border: `1px solid ${C.border}` }
  };
  const ss = { sm: { p: "6px 14px", fs: 12 }, md: { p: "10px 20px", fs: 14 } };
  const v = vs[variant] || vs.primary, s = ss[size] || ss.md;

  // 🎨 Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        background: v.bg, color: v.cl, border: v.border || "none", borderRadius: 8, padding: s.p, fontSize: s.fs, fontWeight: 500,
        cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.6 : 1, width: full ? "100%" : "auto", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, ...style,
      }}
    >
      {children}
    </button>
  );
};

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const Inp = ({ label, value, onChange, type = "text", placeholder = "", required = false, style = {}, suffix = null }) => (
  <div style={{ marginBottom: 16, position: "relative", ...style }}>
    {label && <label style={{ display: "block", fontSize: 13, color: C.textMid, marginBottom: 6, fontWeight: 500 }}>{label} {required && <span style={{ color: C.danger }}>*</span>}</label>}
    <input
      type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} required={required}
      style={{ width: "100%", padding: "10px 14px", paddingRight: suffix ? 40 : 14, border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 14, color: C.text, background: C.white, boxSizing: "border-box", outline: "none" }}
    />
    {suffix && <div style={{ position: "absolute", right: 12, top: label ? 32 : 12 }}>{suffix}</div>}
  </div>
);

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const Sel = ({ label, value, onChange, options, required = false }) => (
  <div style={{ marginBottom: 16 }}>
    {label && <label style={{ display: "block", fontSize: 13, color: C.textMid, marginBottom: 6, fontWeight: 500 }}>{label} {required && <span style={{ color: C.danger }}>*</span>}</label>}
    <select
      value={value} onChange={(e) => onChange(e.target.value)}
      style={{ width: "100%", padding: "10px 14px", border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 14, color: C.text, background: C.white, boxSizing: "border-box", outline: "none" }}
    >
      {options.map((o) => (
        <option key={o.value || o} value={o.value || o}>{o.label || o}</option>
      ))}
    </select>
  </div>
);

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const Tbl = ({ headers, rows, emptyMsg = "Aucune donnée" }) => (
  <div style={{ overflowX: "auto" }}>
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
      <thead>
        <tr style={{ background: C.bg }}>
          {headers.map((h, i) => <th key={i} style={{ padding: "12px 14px", textAlign: "left", color: C.textMid, fontWeight: 600, fontSize: 12, textTransform: "uppercase", borderBottom: `2px solid ${C.border}` }}>{h}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ? <tr><td colSpan={headers.length} style={{ padding: 32, textAlign: "center", color: C.textLight }}>{emptyMsg}</td></tr> :
          rows.map((row, i) => <tr key={i} className="dynamic-row" style={{ borderBottom: `1px solid ${C.border}` }}>{row.map((cell, j) => <td key={j} style={{ padding: "14px", color: C.text }}>{cell}</td>)}</tr>)}
      </tbody>
    </table>
  </div>
);

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const SH = ({ title, sub }) => (
  <div className="no-print" style={{ marginBottom: 24 }}>
    <h2 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: C.text }}>{title}</h2>
    {sub && <p style={{ margin: "6px 0 0", fontSize: 14, color: C.textMid }}>{sub}</p>}
  </div>
);