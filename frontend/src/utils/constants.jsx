/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : constants.jsx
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
import { createClient } from '@supabase/supabase-js';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import html2pdf from 'html2pdf.js';


//  THEME & COLORS 
export const C = {
  navy: "#1B3A6B",
  navyDark: "#0F2347",
  navyLight: "#2A4F8F",
  gold: "#C9A227",
  goldBg: "#FBF3D9",
  goldDark: "#9A7A10",
  bg: "#F4F2ED",
  white: "#FFFFFF",
  text: "#1A1A2E",
  textMid: "#4B5563",
  textLight: "#9CA3AF",
  border: "#E5E7EB",
  success: "#059669",
  successBg: "#ECFDF5",
  warning: "#B45309",
  warningBg: "#FFFBEB",
  danger: "#DC2626",
  dangerBg: "#FEF2F2",
  info: "#1D4ED8",
  infoBg: "#EFF6FF",
  purple: "#7C3AED",
  purpleBg: "#EDE9FE",
};

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const QG_LIST = ["Fès", "Rabat", "Meknès", "Casablanca"];

//  SVG ICONS SYSTEM 
export const ICON_PATHS = {
  church: (
    <>
      <path d="M12 2v5" />
      <path d="M10 4h4" />
      <path d="M12 7l-8 5v10h16v-10l-8-5z" />
      <path d="M10 22v-6h4v6" />
    </>
  ),
  archive: (
    <>
      <polyline points="21 8 21 21 3 21 3 8"></polyline>
      <rect x="1" y="3" width="22" height="5"></rect>
      <line x1="10" y1="12" x2="14" y2="12"></line>
    </>
  ),
  home: <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  wallet: (
    <>
      <path d="M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4" />
      <path d="M4 6v12a2 2 0 0 0 2 2h14v-4" />
      <rect x="16" y="14" width="4" height="4" rx="1" ry="1" />
    </>
  ),
  chart: (
    <>
      <line x1="12" y1="20" x2="12" y2="10" />
      <line x1="18" y1="20" x2="18" y2="4" />
      <line x1="6" y1="20" x2="6" y2="16" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </>
  ),
  user: (
    <>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </>
  ),
  users: (
    <>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  utilisateur: (
    <>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </>
  ),
  book: (
    <>
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </>
  ),
  send: (
    <>
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </>
  ),
  fileText: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </>
  ),
  clipboard: (
    <>
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
    </>
  ),
  logout: (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </>
  ),
  alert: (
    <>
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </>
  ),
  x: (
    <>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </>
  ),
  loader: (
    <>
      <circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="8" />
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" fill="none" />
    </>
  ),
  menu: <path d="M3 12h18M3 6h18M3 18h18" />,
  eye: (
    <>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </>
  ),
  trash: (
    <>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </>
  ),
  history: (
    <>
      <polyline points="1 4 1 10 7 10" />
      <path d="M3.51 15a9 9 0 1 0 .49-4.36" />
    </>
  ),
  phone: (
    <>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.18 2 2 0 0 1 3.58 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.5A16 16 0 0 0 16 16.09l.92-.92a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
    </>
  ),
  download: (
    <>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </>
  ),
  lockGear: (
    <>
      {/* Cadenas */}
      <rect x="2" y="10" width="13" height="11" rx="2" ry="2" />
      <path d="M4 10V6a4.5 4.5 0 0 1 9 0v4" />
      <circle cx="8.5" cy="15.5" r="1.5" />
      {/* Roue crantée (Gear) */}
      <circle cx="17" cy="17" r="3" />
      <path d="M17 12v1.5" />
      <path d="M17 20.5v1.5" />
      <path d="M12 17h1.5" />
      <path d="M20.5 17h1.5" />
      <path d="M13.5 13.5l1 1" />
      <path d="M19.5 19.5l1 1" />
      <path d="M13.5 20.5l1-1" />
      <path d="M19.5 13.5l1-1" />
    </>
  ),
  userGear: (
    <>
      {/* Fenêtre d'application */}
      <rect x="2" y="3" width="18" height="15" rx="2" ry="2" />
      <path d="M2 7h18" />
      <circle cx="5.5" cy="5" r="0.1" />
      <circle cx="8.5" cy="5" r="0.1" />
      <circle cx="11.5" cy="5" r="0.1" />

      {/* Profil utilisateur */}
      <circle cx="8" cy="11.5" r="1.5" />
      <path d="M4.5 16.5v-1a3.5 3.5 0 0 1 7 0v1" />

      {/* Lignes de texte */}
      <path d="M13.5 10.5h4" />
      <path d="M13.5 13h4" />
      <path d="M13.5 15.5h2" />

      {/* Roue crantée (Gear) en bas à droite */}
      <circle cx="18" cy="18" r="2.5" />
      <path d="M18 14v1.5" />
      <path d="M18 20.5v1.5" />
      <path d="M14 18h1.5" />
      <path d="M20.5 18h1.5" />
      <path d="M15.2 15.2l1 1" />
      <path d="M20.8 20.8l1 1" />
      <path d="M15.2 20.8l1-1" />
      <path d="M20.8 15.2l1-1" />
    </>
  )
};

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const Icon = ({ name, size = 18, color = "currentColor", strokeWidth = 2, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, ...style }}>
    {ICON_PATHS[name]}
  </svg>
);

//  CONFIGURATION SUPABASE 
export const supabaseUrl = "https://iviuvlewuduwutknraqx.supabase.co";
export const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml2aXV2bGV3dWR1d3V0a25yYXF4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA0OTI2NzEsImV4cCI6MjA5NjA2ODY3MX0.YKiWpENHNJ4HAOkWgvoTlfZCGktLVdMpPC4KmP6o7WA";
  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false
  }
});

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const getActiveWeek = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);
  const week1 = new Date(d.getFullYear(), 0, 4);
  const week = 1 + Math.round(((d.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
  return `S${week}-${d.getFullYear()}`;
};

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const WK = getActiveWeek();

// Listes complètes des types d'offrandes pour les formulaires et les rapports
export const WEDNESDAY_TYPES = ["Compassion", "Vie", "1ère Offrande", "2ème Offrande", "Pièces", "Dîmes", "Soutiens"];
  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const SUNDAY_TYPES = ["Vie", "Compassion", "1ère Offrande", "2ème Offrande", "Galates 6:6", "Dîmes", "Soutiens", "Anakarios"];
  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const ALL_FINANCIAL_TYPES = [
  ...new Set([
    ...WEDNESDAY_TYPES, ...SUNDAY_TYPES, "Offrande standard", "Offrande de prière", 
    "Offrandes PGFC", "Culte de prières",  
   "Gadal Natsal", "Prémices"
  ])
];

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

// Rôles considérés comme "administrateurs"  ne reçoivent PAS les messages fidèles
export const ADMIN_ROLES = ["admin_financier", "admin_secretariat", "super_admin"];

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const safeJSONParse = (key, fallback) => {
      // Bloc try/catch : Sécurisation de l'exécution contre les erreurs
  try {
    const item = localStorage.getItem(key);
    const parsed = item ? JSON.parse(item) : fallback;
    if (Array.isArray(fallback) && !Array.isArray(parsed)) return fallback;
    return parsed;
  } catch (error) {
    return fallback;
  }
};

// Fonction de conversion et d'affichage simultané DH et FCFA
export const fmtM = (dh) => `${new Intl.NumberFormat("fr-FR").format(dh)} dhs = ${new Intl.NumberFormat("fr-FR").format(dh * 60)} fcfa`;

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const copyToClipboard = (text, onToast) => {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => {
      if (onToast) onToast(" Texte copié !");
    }).catch(() => fallbackCopy(text, onToast));
  } else {
    fallbackCopy(text, onToast);
  }
};
  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const fallbackCopy = (text, onToast) => {
  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.style.position = "fixed"; textArea.style.left = "-999999px";
  document.body.appendChild(textArea);
  textArea.focus(); textArea.select();
      // Bloc try/catch : Sécurisation de l'exécution contre les erreurs
  try { document.execCommand('copy'); if (onToast) onToast(" Texte copié !"); } catch (err) { if (onToast) onToast(" Échec de copie."); }
  document.body.removeChild(textArea);
};

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const roleName = (r) =>
  ({
    utilisateur: "Membre",
    baptise: "Baptisé(e)",
    berger: "Berger",
    admin_financier: "Admin Financier",
    admin_secretariat: "Admin Secrétariat",
    super_admin: "Admin QG",
  }[r] || r);

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const roleColor = (r) =>
  ({
    utilisateur: C.info,
    baptise: C.info,
    berger: C.success,
    admin_financier: C.gold,
    admin_secretariat: C.purple,
    super_admin: C.danger,
    admin_national: C.white,
  }[r] || C.text);

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const NAV = {
  utilisateur: [
    { v: "dashboard", icon: "home", label: "Accueil" },
    { v: "offrandes", icon: "wallet", label: "Mes Offrandes" },
    { v: "evangelizations", icon: "book", label: "Évangélisations" },
    { v: "recap", icon: "chart", label: "Mon Récap" },
    { v: "notifications", icon: "bell", label: "Notifications" },
  ],
  baptise: [
    { v: "dashboard", icon: "home", label: "Accueil" },
    { v: "offrandes", icon: "wallet", label: "Mes Offrandes" },
    { v: "evangelizations", icon: "book", label: "Évangélisations" },
    { v: "recap", icon: "chart", label: "Mon Récap" },
    { v: "notifications", icon: "bell", label: "Notifications" },
  ],
  berger: [
    { v: "dashboard", icon: "home", label: "Accueil" },
    { v: "groupe", icon: "users", label: "Offrandes PGFC" },
    { v: "group_report", icon: "clipboard", label: "Rapport Culte PGFC" },
    { v: "offrandes", icon: "wallet", label: "Mes Offrandes" },
    { v: "evangelizations", icon: "book", label: "Évangélisations" },
    { v: "recap", icon: "chart", label: "Récap Semaine" },
    { v: "notifications", icon: "bell", label: "Notifications" },
  ],
  admin_financier: [
    { v: "dashboard", icon: "home", label: "Tableau de Bord" },
    { v: "daily", icon: "calendar", label: "Récap Journalier" },
    { v: "weekly", icon: "calendar", label: "Récap Hebdo" },
    { v: "sunday", icon: "church", label: "Gestion Semaine" },
    { v: "messages", icon: "send", label: "Envoyer Message" },
    { v: "report", icon: "fileText", label: "Générer Rapport Fin." },
    { v: "archives", icon: "archive", label: "Archives" },
  ],
  admin_secretariat: [
    { v: "dashboard", icon: "home", label: "Tableau de Bord" },
    { v: "group_reports", icon: "clipboard", label: "Rapports Petit Groupe" },
    { v: "evangelizations", icon: "book", label: "Registre Évang." },
    { v: "membres", icon: "users", label: "Membres" },
    { v: "control_report", icon: "clipboard", label: "Rapport Culte 120" },
    { v: "report", icon: "fileText", label: "Registre Global Culte" },
    { v: "messages", icon: "send", label: "Envoyer Message" },
    { v: "archives", icon: "archive", label: "Archives" },
  ],
  super_admin: [
    { v: "dashboard", icon: "home", label: "Vue d'Ensemble" },
    { v: "finances", icon: "wallet", label: "Finances" },
    { v: "secretariat", icon: "clipboard", label: "Secrétariat" },
    { v: "users", icon: "users", label: "Membres" },
    { v: "system_users", icon: "userGear", label: "Gestion des comptes" },
    { v: "system_codes", icon: "lockGear", label: "Gestion des codes" },
    { v: "archives", icon: "archive", label: "Archives" },
  ],
};
  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const exportPDFFromElement = async (elementId, filename) => {
  const el = document.getElementById(elementId);
  if (!el) {
    alert("Élément introuvable pour l'export.");
    return;
  }
  const cleanFilename = filename.replace(/\s+/g, "_") + ".pdf";
  const opt = {
    margin: 10,
    filename: cleanFilename,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };

  if (!Capacitor.isNativePlatform()) {
    html2pdf().set(opt).from(el).save();
    return;
  }

  // Version Mobile (Capacitor)
  try {
    const pdfBase64 = await html2pdf().set(opt).from(el).outputPdf('datauristring');
    const base64Data = pdfBase64.split(',')[1];
    
    const savedFile = await Filesystem.writeFile({
      path: cleanFilename,
      data: base64Data,
      directory: Directory.Cache
    });

    await Share.share({
      title: 'Rapport PDF',
      text: 'Voici le document PDF exporté',
      url: savedFile.uri,
    });
  } catch (e) {
    console.error("Erreur d'export PDF:", e);
    alert("Erreur d'export : " + e.message);
  }
};