import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import { PushNotifications } from '@capacitor/push-notifications';
import { Capacitor } from '@capacitor/core';
import html2pdf from 'html2pdf.js';

// ═══════════════════════════════ THEME & COLORS ═══════════════════════════════
const C = {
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

const QG_LIST = ["Fès", "Rabat", "Meknès", "Casablanca"];

// ═══════════════════════════════ SVG ICONS SYSTEM ═══════════════════════════════
const ICON_PATHS = {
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
  users: (
    <>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  user: (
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
  )
};

const Icon = ({ name, size = 18, color = "currentColor", strokeWidth = 2, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, ...style }}>
    {ICON_PATHS[name]}
  </svg>
);

// ═══════════════════════════════ CONFIGURATION SUPABASE ═══════════════════════════════
const supabaseUrl = "https://enmfptrzmqjofgetcxnr.supabase.co";
const supabaseKey = "sb_publishable_B7McHwaf5idAOF4LTWQqgQ_SWV52RZw";
const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false
  }
});

const getActiveWeek = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);
  const week1 = new Date(d.getFullYear(), 0, 4);
  const week = 1 + Math.round(((d.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
  return `S${week}-${d.getFullYear()}`;
};

const WK = getActiveWeek();

// Listes complètes des types d'offrandes pour les formulaires et les rapports
const WEDNESDAY_TYPES = ["Compassion", "Vie", "1ère Offrande", "2ème Offrande", "Pièces", "Dîmes", "Soutiens"];
const SUNDAY_TYPES = ["Vie", "Compassion", "1ère Offrande", "2ème Offrande", "Galates 6:6", "Dîmes", "Soutiens", "Anakarios"];
const ALL_FINANCIAL_TYPES = [
  ...new Set([
    ...WEDNESDAY_TYPES, ...SUNDAY_TYPES, "Offrande standard", "Offrande de prière", 
    "Offrandes PGFC", "Culte de prières", "Prière des Bureaux", 
    "Décès de la Mère du Past.Patience", "Gadal Natsal", "Prémices"
  ])
];

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

// Rôles considérés comme "administrateurs" — ne reçoivent PAS les messages fidèles
const ADMIN_ROLES = ["admin_financier", "admin_secretariat", "super_admin"];

const safeJSONParse = (key, fallback) => {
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
const fmtM = (dh) => `${new Intl.NumberFormat("fr-FR").format(dh)} dhs = ${new Intl.NumberFormat("fr-FR").format(dh * 60)} fcfa`;

const copyToClipboard = (text, onToast) => {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => {
      if (onToast) onToast("📋 Texte copié !");
    }).catch(() => fallbackCopy(text, onToast));
  } else {
    fallbackCopy(text, onToast);
  }
};
const fallbackCopy = (text, onToast) => {
  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.style.position = "fixed"; textArea.style.left = "-999999px";
  document.body.appendChild(textArea);
  textArea.focus(); textArea.select();
  try { document.execCommand('copy'); if (onToast) onToast("📋 Texte copié !"); } catch (err) { if (onToast) onToast("❌ Échec de copie."); }
  document.body.removeChild(textArea);
};

const roleName = (r) =>
  ({
    user: "Fidèle",
    berger: "Berger",
    admin_financier: "Admin Financier",
    admin_secretariat: "Admin Secrétariat",
    super_admin: "Super Admin",
  }[r] || r);

const roleColor = (r) =>
  ({
    user: C.info,
    berger: C.success,
    admin_financier: C.gold,
    admin_secretariat: C.purple,
    super_admin: C.danger,
  }[r] || C.text);

const NAV = {
  user: [
    { v: "dashboard", icon: "home", label: "Accueil" },
    { v: "offerings", icon: "wallet", label: "Mes Offrandes" },
    { v: "evangelizations", icon: "book", label: "Évangélisations" },
    { v: "recap", icon: "chart", label: "Mon Récap" },
    { v: "notifications", icon: "bell", label: "Notifications" },
  ],
  berger: [
    { v: "dashboard", icon: "home", label: "Accueil" },
    { v: "groupe", icon: "users", label: "Offrandes PGFC" },
    { v: "group_report", icon: "clipboard", label: "Rapport Culte PGFC" },
    { v: "offerings", icon: "wallet", label: "Mes Offrandes" },
    { v: "evangelizations", icon: "book", label: "Évangélisations" },
    { v: "recap", icon: "chart", label: "Récap Semaine" },
    { v: "notifications", icon: "bell", label: "Notifications" },
  ],
  admin_financier: [
    { v: "dashboard", icon: "home", label: "Tableau de Bord" },
    { v: "daily", icon: "calendar", label: "Récap Journalier" },
    { v: "weekly", icon: "calendar", label: "Récap Hebdo" },
    { v: "sunday", icon: "church", label: "Gestion Dimanche" },
    { v: "messages", icon: "send", label: "Envoyer Message" },
    { v: "report", icon: "fileText", label: "Générer Rapport Fin." },
    { v: "archives", icon: "archive", label: "Archives" },
  ],
  admin_secretariat: [
    { v: "dashboard", icon: "home", label: "Tableau de Bord" },
    { v: "group_reports", icon: "clipboard", label: "Rapports Petit Groupe" },
    { v: "evangelizations", icon: "book", label: "Registre Évang." },
    { v: "members", icon: "users", label: "Liste des Chrétiens" },
    { v: "control_report", icon: "clipboard", label: "Rapport Culte 120" },
    { v: "report", icon: "fileText", label: "Registre Global Culte" },
    { v: "messages", icon: "messageSquare", label: "Messages / Rappels" },
    { v: "archives", icon: "archive", label: "Archives" },
  ],
  super_admin: [
    { v: "dashboard", icon: "home", label: "Vue d'Ensemble" },
    { v: "finances", icon: "wallet", label: "Finances" },
    { v: "secretariat", icon: "clipboard", label: "Secrétariat" },
    { v: "users", icon: "users", label: "Membres" },
    { v: "archives", icon: "archive", label: "Archives" },
  ],
};

// ═══════════════════════════════ BASE UI COMPONENTS ═══════════════════════════════
const Card = ({ children, style = {} }) => (
  <div className="no-print dynamic-card" style={{ background: C.white, borderRadius: 12, border: `1px solid ${C.border}`, padding: 20, boxShadow: "0 1px 3px rgba(0,0,0,0.05)", ...style }}>
    {children}
  </div>
);

const StatCard = ({ label, value, icon, color = C.gold, sub, onClick }) => (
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

const Btn = ({ children, onClick, variant = "primary", size = "md", disabled = false, full = false, style = {}, type = "button" }) => {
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

const Inp = ({ label, value, onChange, type = "text", placeholder = "", required = false, style = {}, suffix = null }) => (
  <div style={{ marginBottom: 16, position: "relative", ...style }}>
    {label && <label style={{ display: "block", fontSize: 13, color: C.textMid, marginBottom: 6, fontWeight: 500 }}>{label} {required && <span style={{ color: C.danger }}>*</span>}</label>}
    <input
      type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} required={required}
      style={{ width: "100%", padding: "10px 14px", paddingRight: suffix ? 40 : 14, border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 14, color: C.text, background: C.white, boxSizing: "border-box", outline: "none" }}
    />
    {suffix && <div style={{ position: "absolute", right: 12, top: label ? 32 : 12 }}>{suffix}</div>}
  </div>
);

const Sel = ({ label, value, onChange, options, required = false }) => (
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

const Tbl = ({ headers, rows, emptyMsg = "Aucune donnée" }) => (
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

const SH = ({ title, sub }) => (
  <div className="no-print" style={{ marginBottom: 24 }}>
    <h2 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: C.text }}>{title}</h2>
    {sub && <p style={{ margin: "6px 0 0", fontSize: 14, color: C.textMid }}>{sub}</p>}
  </div>
);

// ═══════════════════════════════ LOGIN & REGISTRATION ═══════════════════════════════
const ROLE_CODES = {
  berger: "BERGER-2026",
  admin_financier: "FINANCE-2026",
  admin_secretariat: "SECRETAIRE-2026",
  super_admin: "SUPER_ADMIN-2026"
};

const Login = ({ onAuthSuccess, onToast }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nom, setNom] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("user");
  const [groupe, setGroupe] = useState("");
  const [qg, setQg] = useState("Fès");
  const [secretCode, setSecretCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorDetails, setErrorDetails] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [showSecret, setShowSecret] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!navigator.onLine) {
      setErrorDetails("Connexion Internet requise pour s'inscrire ou se connecter.");
      return;
    }
    setLoading(true);
    setErrorDetails("");

    try {
      if (isSignUp) {
        if (role !== "user" && secretCode !== ROLE_CODES[role]) {
          setErrorDetails(`Code secret invalide pour le rôle: ${roleName(role)}.`);
          setLoading(false);
          return;
        }

        const { data: authData, error: authError } = await supabase.auth.signUp({
          email, password, options: { data: { nom, role, phone, groupe: role === "berger" ? groupe : null, qg } }
        });

        if (authError) { setErrorDetails(authError.message); setLoading(false); return; }
        if (authData?.user) {
          onToast("✨ Compte créé avec succès !");
          if (authData.session) {
            const { data: profile } = await supabase.from("profiles").select("*").eq("id", authData.user.id).single();
            if (profile) {
              localStorage.setItem(`gms_new_signup_${profile.id}`, 'true');
              const welcomePayload = {
                  message: "👋 BIENVENUE SUR LA PLATEFORME VLR MANAGER !",
                  date: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
                  auteur: "Système",
                  qg: profile.qg,
                  userId: profile.id,
                  recipientType: "all"
              };
              const { data: welcomeData } = await supabase.from("notifs").insert([welcomePayload]).select().single();
              onAuthSuccess(profile, welcomeData || welcomePayload);
            }
          } else { setIsSignUp(false); }
        }
      } else {
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) { setErrorDetails(authError.message); setLoading(false); return; }
        if (authData?.user) {
          const { data: profile } = await supabase.from("profiles").select("*").eq("id", authData.user.id).single();
          if (profile) {
            onAuthSuccess(profile);
            onToast(`👋 Bienvenue, ${profile.nom} !`);
          }
        }
      }
    } catch (err) {
      if (err.message && err.message.includes("Failed to fetch")) {
        setErrorDetails("Impossible de se connecter au serveur. Vérifiez votre connexion Internet.");
      } else {
        setErrorDetails("Erreur réseau ou de sécurité.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: `linear-gradient(135deg, ${C.navyDark} 0%, ${C.navy} 50%, ${C.navyLight} 100%)`, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 480 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ display: "inline-flex", background: "rgba(255,255,255,0.1)", padding: 16, borderRadius: 20, marginBottom: 16 }}><Icon name="church" size={40} color={C.white} /></div>
          <h1 style={{ color: C.white, fontSize: 32, fontWeight: 800, margin: 0 }}>VLR MANAGER </h1>
        </div>
        <div style={{ background: C.white, borderRadius: 16, padding: 32, boxShadow: "0 20px 40px rgba(0,0,0,0.2)" }}>
          <h3 style={{ color: C.text, margin: "0 0 6px 0", fontSize: 18, fontWeight: 600 }}>{isSignUp ? "Créer un compte" : "Connexion"}</h3>
          {errorDetails && <div style={{ background: C.dangerBg, color: C.danger, padding: "12px 16px", borderRadius: 8, fontSize: 13, fontWeight: 500, marginBottom: 20, border: `1px solid ${C.danger}30` }}><strong>⚠️ Erreur :</strong> {errorDetails}</div>}
          <form onSubmit={handleSubmit}>
            {isSignUp && (
              <>
                <Sel label="Votre Quartier Général (QG)" value={qg} onChange={setQg} options={QG_LIST} required />
                <Inp label="Nom complet" value={nom} onChange={setNom} required placeholder="Ex: Devies KOUMBA" />
                <Inp label="Numéro de Téléphone" value={phone} onChange={setPhone} placeholder="Ex: +212..." />
                <Sel label="Votre Rôle" value={role} onChange={setRole} options={[{ value: "user", label: "Fidèle" }, { value: "berger", label: "Berger" }, { value: "admin_financier", label: "Admin Financier" }, { value: "admin_secretariat", label: "Admin Secrétariat" }, { value: "super_admin", label: "Super Admin" }]} />
                {role !== "user" && (
                  <Inp
                    label={`Code d'accès secret (${roleName(role)})`}
                    value={secretCode}
                    onChange={setSecretCode}
                    type={showSecret ? "text" : "password"}
                    required
                    placeholder="Entrez le code d'autorisation"
                    suffix={
                      <button type="button" onClick={() => setShowSecret(!showSecret)} style={{ background: "none", border: "none", color: C.textMid, cursor: "pointer", padding: 0 }}>
                        <Icon name={showSecret ? "eyeOff" : "eye"} size={18} />
                      </button>
                    }
                  />
                )}
                {role === "berger" && (
                  <Inp label="Nom de votre PGFC" value={groupe} onChange={setGroupe} required placeholder="Ex: PGFC 1" />
                )}
              </>
            )}
            <Inp label="Adresse Email" type="email" value={email} onChange={setEmail} required placeholder="nom@eglise.com" />
            <Inp
              label="Mot de passe"
              type={showPwd ? "text" : "password"}
              value={password}
              onChange={setPassword}
              required
              placeholder="••••••••"
              suffix={
                <button type="button" onClick={() => setShowPwd(!showPwd)} style={{ background: "none", border: "none", color: C.textMid, cursor: "pointer", padding: 0 }}>
                  <Icon name={showPwd ? "eyeOff" : "eye"} size={18} />
                </button>
              }
            />
            <Btn type="submit" variant="primary" full disabled={loading}>{loading ? "Chargement..." : isSignUp ? "S'inscrire" : "Se connecter"}</Btn>
          </form>
          <div style={{ textAlign: "center", marginTop: 20, fontSize: 14, color: C.textMid }}>
            <span onClick={() => { setIsSignUp(!isSignUp); setErrorDetails(""); setLoading(false); setShowPwd(false); setShowSecret(false); }} style={{ color: C.navyLight, fontWeight: 600, cursor: "pointer", textDecoration: "underline" }}>
              {isSignUp ? "Se connecter" : "Créer un compte"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════ VIEWS SUB-COMPONENTS ═══════════════════════════════

const NotifPanel = ({ notifs, readNotifsIds, deletedNotifsIds, user, onRead, onReadAll, onDelete, onDeleteAllRead }) => {
  const myNotifs = notifs.filter((n) => {
    if (n.userId !== "all" && n.userId !== user.id) return false;
    if (deletedNotifsIds.includes(n.id)) return false;
    if (n.recipientType === "faithful_only" && ADMIN_ROLES.includes(user.role)) return false;
    return true;
  });

  // Pas d'auto-marquage comme demandé par l'utilisateur
  const hasReadMessages = myNotifs.some(n => readNotifsIds.includes(n.id));

  return (
    <div>
      <SH title="Notifications Générales" />
      <Card>
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16, gap: 10, flexWrap: "wrap" }}>
          <Btn onClick={() => onReadAll(myNotifs.map(n => n.id))} variant="outline" size="sm">Tout marquer comme lu</Btn>
          {hasReadMessages && (
            <Btn onClick={onDeleteAllRead} variant="ghost" size="sm" style={{ color: C.danger, borderColor: C.danger }}>
              Supprimer les lus
            </Btn>
          )}
        </div>
        {myNotifs.length === 0 ? <p style={{ color: C.textMid }}>Aucune notification récente.</p> :
          myNotifs.map((n) => {
            const isRead = readNotifsIds.includes(n.id);
            return (
              <div key={n.id} style={{ padding: "16px", borderBottom: `1px solid ${C.border}`, background: isRead ? "transparent" : C.infoBg, borderRadius: 8, marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: isRead ? 500 : 700, color: C.text }}>{n.message}</div>
                  <div style={{ fontSize: 12, color: C.textMid, marginTop: 4 }}>{n.date} - De: {n.auteur}</div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  {!isRead ? (
                    <Btn onClick={() => onRead(n.id)} size="sm">Marquer lu</Btn>
                  ) : (
                    <Btn onClick={() => onDelete(n.id)} size="sm" variant="ghost" style={{ color: C.danger, borderColor: "transparent", padding: "6px 8px" }}>
                      <Icon name="trash" size={16} />
                    </Btn>
                  )}
                </div>
              </div>
            );
          })}
      </Card>
    </div>
  );
};

const UserAppDashboard = ({ user, offerings }) => {
  const mine = offerings.filter((o) => o.userId === user.id && o.semaine === WK && !o.user_archived);
  const total = mine.reduce((s, o) => s + o.montant, 0);
  return (
    <div>
      <SH title={`Bonjour, ${user.nom}`} sub={`Semaine active : ${WK}`} />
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

const OfferingForm = ({ user, onAdd, offerings, isAdding, activeCats }) => {
  const allowedDays = (user.role === "user" || user.role === "berger") ? ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"] : DAYS;
  const [jour, setJour] = useState("Lundi");
  
  const sundayOptions = activeCats && activeCats.length > 0 ? activeCats.map(c => c.name) : SUNDAY_TYPES;
  const wednesdayOptions = activeCats && activeCats.length > 0 ? activeCats.map(c => c.name) : WEDNESDAY_TYPES;

  const [type, setType] = useState("Offrande standard");
  const [montant, setMontant] = useState("");

  useEffect(() => {
    if (jour === "Mercredi") setType(wednesdayOptions[0] || WEDNESDAY_TYPES[0]);
    else if (jour === "Dimanche") setType(sundayOptions[0] || SUNDAY_TYPES[0]);
    else if (jour === "Vendredi") setType("Offrande de prière");
    else setType("Offrande standard");
  }, [jour, activeCats]);

  const submit = () => {
    if (!montant || isNaN(Number(montant))) return;
    onAdd({ userId: user.id, userName: user.nom, jour, type, montant: Number(montant), semaine: WK, date: new Date().toISOString().split("T")[0] });
    setMontant("");
  };

  return (
    <div>
      <SH title="Saisir une Contribution" sub="Remplissez les informations de vos offrandes" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
        <Card>
          <Sel label="Jour de collecte" value={jour} onChange={setJour} options={allowedDays} />
          {jour === "Mercredi" ? (
            <Sel label="Catégorie (Culte Enseignement)" value={type} onChange={setType} options={WEDNESDAY_TYPES} />
          ) : jour === "Dimanche" ? (
            <Sel label="Catégorie (Culte Dimanche)" value={type} onChange={setType} options={SUNDAY_TYPES} />
          ) : (
            <div style={{ marginBottom: 16, padding: "10px", background: C.infoBg, borderRadius: 8, color: C.info, fontSize: 14 }}>
              <strong>Type défini :</strong> {type}
            </div>
          )}
          <Inp label="Montant en Dirhams (DH)" value={montant} onChange={setMontant} type="number" required />
          <div style={{ fontSize: 12, color: C.textMid, marginBottom: 12 }}>
            💡 Équivalence estimée : <strong>{montant ? (Number(montant) * 60).toLocaleString() : 0} FCFA</strong>
          </div>
          <Btn onClick={submit} variant="primary" full disabled={isAdding}>Valider l'enregistrement</Btn>
        </Card>
        <Card>
          <h3>Vos saisies de la semaine</h3>
          {offerings.filter((o) => o.userId === user.id && o.semaine === WK && !o.isGroupe && !o.user_archived).map((o) => (
            <div key={o.id} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: `1px solid ${C.border}` }}>
              <span>{o.jour} - {o.type}</span><strong>{fmtM(o.montant)}</strong>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
};

const UserRecap = ({ user, offerings, onResetWeek }) => {
  const activeOfferings = offerings.filter((o) => o.userId === user.id && !o.user_archived);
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

const BergerGroupe = ({ user, offerings, onAdd, isAdding, activeCats }) => {
  const [jour, setJour] = useState("Samedi");
  const defaultCats = ["Vie", "Compassion", "1ère Offrande", "2ème Offrande"];
  const optionsDim = activeCats && activeCats.length > 0 ? activeCats.map(c => c.name) : defaultCats;
  const [catDimanche, setCatDimanche] = useState(optionsDim[0] || "");
  const [montant, setMontant] = useState("");
  const isDimanche = jour === "Dimanche";

  useEffect(() => {
    if (optionsDim.length > 0 && !optionsDim.includes(catDimanche)) {
      setCatDimanche(optionsDim[0]);
    }
  }, [optionsDim, catDimanche]);

  const submit = () => {
    if (!montant || isNaN(Number(montant))) return;
    onAdd({
      userId: user.id, userName: user.nom, jour,
      type: jour === "Samedi" ? "Offrandes PGFC" : catDimanche,
      montant: Number(montant), semaine: WK, date: new Date().toISOString().split("T")[0],
      isGroupe: true, groupeName: user.groupe, isDimanche: isDimanche, dimType: catDimanche
    });
    setMontant("");
  };
  return (
    <div>
      <SH title={`Gestions des Offrandes PGFC: ${user.groupe}`} sub="Uniquement Samedi et Dimanche" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
        <Card>
          <Sel label="Jour de collecte" value={jour} onChange={setJour} options={["Samedi", "Dimanche"]} />
          {isDimanche ? (
            <Sel label="Catégorie (Culte PGFC)" value={catDimanche} onChange={setCatDimanche} options={optionsDim} />
          ) : (
            <div style={{ marginBottom: 16, padding: "10px", background: C.infoBg, borderRadius: 8, color: C.info, fontSize: 14 }}>
              <strong>Type :</strong> Offrandes PGFC
            </div>
          )}
          <Inp label="Montant collecté (DH)" value={montant} onChange={setMontant} type="number" required />
          <div style={{ fontSize: 12, color: C.textMid, marginBottom: 12 }}>💡 Équivalence : <strong>{montant ? (Number(montant) * 60).toLocaleString() : 0} FCFA</strong></div>
          <Btn onClick={submit} variant="primary" full disabled={isAdding}>Envoyer au Cloud</Btn>
        </Card>
        <Card>
          <h3>Historique Collectes ({WK})</h3>
          {offerings.filter((o) => o.userId === user.id && o.semaine === WK && o.isGroupe).map((o) => (
            <div key={o.id} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: `1px solid ${C.border}` }}>
              <span>{o.jour} ({o.type})</span><strong>{fmtM(o.montant)}</strong>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
};

const BergerGroupReportForm = ({ user, onToast }) => {
  const [jour, setJour] = useState("Samedi");
  const [theme, setTheme] = useState("");
  const [presents, setPresents] = useState("");
  const [nomsPresents, setNomsPresents] = useState("");
  const [nomsAbsents, setNomsAbsents] = useState("");
  const [offrande, setOffrande] = useState("");
  const [remarques, setRemarques] = useState("");
  const [nouvellesPersonnes, setNouvellesPersonnes] = useState([]);
  const [npForm, setNpForm] = useState({ nomPrenom: "", contact: "", quartier: "", invitePar: "" });
  const [loading, setLoading] = useState(false);

  const addNp = () => {
    if (!npForm.nomPrenom) return;
    setNouvellesPersonnes([...nouvellesPersonnes, npForm]);
    setNpForm({ nomPrenom: "", contact: "", quartier: "", invitePar: "" });
  };

  const removeNp = (idx) => {
    setNouvellesPersonnes(nouvellesPersonnes.filter((_, i) => i !== idx));
  };

  const sendReport = async () => {
    if (!theme || !presents || !offrande) { onToast("⚠️ Veuillez remplir tous les champs obligatoires"); return; }
    setLoading(true);
    const combinedRemarques = `Présents: ${nomsPresents || "NC"} | Absents: ${nomsAbsents || "NC"} | Remarques: ${remarques || "NC"}`;
    const payload = {
      userId: user.id, userName: user.nom, qg: user.qg, groupeName: user.groupe,
      date: new Date().toISOString().split("T")[0], jour, theme, presents: parseInt(presents),
      offrande_pgfc: parseInt(offrande), remarques: combinedRemarques,
      nouvelles_personnes_details: nouvellesPersonnes
    };
    const { error } = await supabase.from("group_reports").insert([payload]);
    setLoading(false);
    if (!error) {
      onToast("✅ Rapport de Petit Groupe envoyé avec succès !");
      setTheme(""); setPresents(""); setNomsPresents(""); setNomsAbsents(""); setOffrande(""); setRemarques(""); setNouvellesPersonnes([]);
    } else {
      onToast("❌ Erreur lors de l'envoi du rapport.");
    }
  };

  return (
    <Card>
      <h3>Rapport de Culte Petit Groupe (PGFC)</h3>
      <Sel label="Jour du culte" value={jour} onChange={setJour} options={["Samedi", "Dimanche"]} />
      <Inp label="Thème Partagé" value={theme} onChange={setTheme} placeholder="Texte ou message partagé..." required />
      <Inp label="Effectif Présent" type="number" value={presents} onChange={setPresents} required />
      <Inp label="Noms des personnes présentes" value={nomsPresents} onChange={setNomsPresents} placeholder="Ex: Jean, Sarah..." />
      <Inp label="Noms des personnes absentes" value={nomsAbsents} onChange={setNomsAbsents} placeholder="Ex: Paul, Marie..." />
      <Inp label="Offrandes du PGFC (DH)" type="number" value={offrande} onChange={setOffrande} required />
      <Inp label="Remarques / Sujets de prière" value={remarques} onChange={setRemarques} placeholder="Évolutions, besoins..." />
      
      <div style={{ marginTop: 24, padding: 16, background: C.bg, borderRadius: 8, border: `1px solid ${C.border}` }}>
        <h4 style={{ margin: "0 0 16px", color: C.navy }}>Identification des Nouvelles Personnes ({nouvellesPersonnes.length})</h4>
        
        {nouvellesPersonnes.map((np, idx) => (
           <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "8px 12px", background: "#fff", borderRadius: 6, marginBottom: 8, fontSize: 14 }}>
             <div style={{ lineHeight: "1.5" }}>
                <div>{idx + 1}. <strong>Nom&Prénom :</strong> {np.nomPrenom}</div>
                <div>* <strong>Contact :</strong> {np.contact}</div>
                <div>* <strong>Quartier :</strong> {np.quartier}</div>
                <div>* <strong>Invité par :</strong> {np.invitePar}</div>
             </div>
             <button type="button" onClick={() => removeNp(idx)} style={{ background: "none", border: "none", color: C.danger, cursor: "pointer", marginTop: 4 }}><Icon name="trash" size={16}/></button>
           </div>
        ))}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
          <Inp label="Nom & Prénom" value={npForm.nomPrenom} onChange={(v) => setNpForm({...npForm, nomPrenom: v})} />
          <Inp label="Contact" value={npForm.contact} onChange={(v) => setNpForm({...npForm, contact: v})} />
          <Inp label="Quartier" value={npForm.quartier} onChange={(v) => setNpForm({...npForm, quartier: v})} />
          <Inp label="Invité par" value={npForm.invitePar} onChange={(v) => setNpForm({...npForm, invitePar: v})} />
        </div>
        <Btn type="button" onClick={addNp} variant="success" size="sm">+ Ajouter cette personne</Btn>
      </div>

      <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
        <Btn onClick={() => {
          if (!theme || !presents || !offrande) { onToast("⚠️ Veuillez remplir tous les champs obligatoires"); return; }
          const npText = nouvellesPersonnes.length > 0 ? nouvellesPersonnes.map((p, i) => `${i + 1}. Nom&Prénom : ${p.nomPrenom}\n* Contact : ${p.contact}\n* Quartier : ${p.quartier}\n* Invité par : ${p.invitePar}`).join("\n\n") : "Aucune";
          const txt = `*RAPPORT DE CULTE DE PETIT GROUPE*\nQG : ${user.qg}\nPGFC : ${user.groupe}\nJour : ${jour}\n\nThème : ${theme}\nEffectif : ${presents}\nPersonnes Présentes : ${nomsPresents || "//"}\nPersonnes Absentes : ${nomsAbsents || "//"}\nOffrandes PGFC : ${offrande} dh = ${offrande * 60} fcfa\n\nNouvelles Personnes:\n${npText}\n\nRemarques : ${remarques || "//"}`;
          copyToClipboard(txt, onToast);
        }} full variant="outline"><Icon name="fileText" /> Copier (WhatsApp)</Btn>
        <Btn onClick={sendReport} disabled={loading} full variant="success">Transmettre le Rapport au Cloud</Btn>
      </div>
    </Card>
  );
};

const FinancierDashboard = ({ offerings, onResetMonth }) => {
  const [period, setPeriod] = useState("Semaine");
  const [showDetails, setShowDetails] = useState(false);
  
  const today = new Date().toISOString().split("T")[0];
  const currentMonth = today.slice(0, 7);
  
  const filtered = offerings.filter(o => {
    if (period === "Jour") return o.date === today;
    if (period === "Semaine") return o.semaine === WK;
    if (period === "Mois") return o.date.startsWith(currentMonth);
    return true;
  });

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 16, flexWrap: "wrap", gap: 16 }}>
        <SH title="Intendance - Vue Détaillée" />
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <Btn onClick={onResetMonth} variant="danger"><Icon name="trash" /> Réinit. Mois</Btn>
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
                  <th style={{ padding: "12px 8px" }}>Fidèle / Origine</th>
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
                      <td style={{ padding: "12px 8px" }}>{o.userName}</td>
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

const FinancierRecap = ({ offerings, period = "daily", onDelete, onEdit }) => {
  const today = new Date().toISOString().split("T")[0];
  const data = period === "daily" ? offerings.filter((o) => o.date === today) : offerings;
  return (
    <div>
      <SH title={`Récapitulatif ${period === "daily" ? "Journalier" : "Global"}`} sub="Gérez et supprimez les offrandes saisies" />
      <Card>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${C.border}`, color: C.textMid }}>
                <th style={{ padding: "12px 8px" }}>Fidèle / Origine</th>
                <th style={{ padding: "12px 8px" }}>Jour</th>
                <th style={{ padding: "12px 8px" }}>Type d'Offrande</th>
                <th style={{ padding: "12px 8px" }}>Montant</th>
                <th style={{ padding: "12px 8px" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.map(o => (
                <tr key={o.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                  <td style={{ padding: "12px 8px" }}>{o.userName}</td>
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

const SundayManagement = ({ offerings, onAdd, isAdding, activeCats, onAddCat, onDelCat }) => {
  const sundayOptions = activeCats && activeCats.length > 0 ? activeCats.map(c => c.name) : SUNDAY_TYPES;
  const [cat, setCat] = useState(sundayOptions[0] || "");
  const [montant, setMontant] = useState("");
  const [donateur, setDonateur] = useState("");
  const [responsabilite, setResponsabilite] = useState("");
  const [newCatName, setNewCatName] = useState("");

  const isStandardCat = ["Vie", "Compassion", "1ère Offrande", "2ème Offrande", "Offrande standard"].includes(cat);

  useEffect(() => {
    if (sundayOptions.length > 0 && !sundayOptions.includes(cat)) {
      setCat(sundayOptions[0]);
    }
  }, [sundayOptions, cat]);

  const submit = () => {
    if (!montant || isNaN(Number(montant))) return;
    if (!cat) return;
    onAdd({ 
      userId: "admin", 
      userName: "Admin Financier", 
      jour: "Dimanche", 
      type: cat, 
      montant: Number(montant), 
      semaine: WK, 
      date: new Date().toISOString().split("T")[0], 
      isDimanche: true, 
      adminEntry: true,
      donateur: !isStandardCat ? donateur : null,
      responsabilite: !isStandardCat ? responsabilite : null
    });
    setMontant("");
    setDonateur("");
    setResponsabilite("");
  };

  return (
    <div>
      <SH title="Gestion du Culte d'Ensemble" sub="Saisie des offrandes du Dimanche par catégorie" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
        <Card>
          <h3 style={{ margin: "0 0 16px" }}>Saisir une Offrande</h3>
          <Sel label="Catégorie d'offrande" value={cat} onChange={setCat} options={sundayOptions} />
          {!isStandardCat && (
            <>
              <Inp label="Nom du donateur (Optionnel)" value={donateur} onChange={setDonateur} />
              <Inp label="Responsabilité (Optionnel)" value={responsabilite} onChange={setResponsabilite} />
            </>
          )}
          <Inp label={`Montant pour ${cat} (DH)`} value={montant} onChange={setMontant} type="number" required />
          <Btn onClick={submit} variant="primary" disabled={isAdding}>Enregistrer Collecte</Btn>
        </Card>

        <Card>
          <h3 style={{ margin: "0 0 16px" }}>Gérer les Catégories (Dimanche & PGFC)</h3>
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            <Inp value={newCatName} onChange={setNewCatName} placeholder="Nouvelle catégorie..." style={{ flex: 1, marginBottom: 0 }} />
            <Btn onClick={() => { onAddCat(newCatName); setNewCatName(""); }} variant="success" size="sm">Ajouter</Btn>
          </div>
          <div style={{ maxHeight: 200, overflowY: "auto", border: `1px solid ${C.border}`, borderRadius: 8 }}>
            {activeCats && activeCats.map(c => (
              <div key={c.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 12px", borderBottom: `1px solid ${C.border}` }}>
                <span style={{ fontSize: 14 }}>{c.name}</span>
                <button onClick={() => { if(window.confirm("Supprimer cette catégorie ?")) onDelCat(c.id); }} style={{ background: "none", border: "none", color: C.danger, cursor: "pointer" }}><Icon name="trash" size={14} /></button>
              </div>
            ))}
            {(!activeCats || activeCats.length === 0) && <div style={{ padding: 12, fontSize: 13, color: C.textMid }}>Aucune catégorie.</div>}
          </div>
        </Card>
      </div>
    </div>
  );
};

const SundaySendMessage = ({ onNotif, notifs, user, onDeleteNotif, onUpdateNotifDate }) => {
  const [msg, setMsg] = useState("");

  const submit = () => {
    if (!msg.trim()) return;
    onNotif({ message: msg, date: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }), auteur: "Admin Financier", userId: "all", recipientType: "faithful_only" });
    setMsg("");
  };

  const sentMessages = notifs.filter(n => n.auteur === "Admin Financier");

  return (
    <div>
      <SH title="Envoyer un Message aux Fidèles" sub="Ce message sera visible uniquement par les fidèles et bergers" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
        <Card>
          <div style={{ padding: "10px 14px", background: C.goldBg, borderRadius: 8, color: C.goldDark, fontSize: 13, marginBottom: 16, border: `1px solid ${C.gold}40` }}>
            <Icon name="info" size={14} style={{ marginRight: 6 }} /> Les admins ne verront pas ce message dans leurs notifications.
          </div>
          <Inp label="Message général aux fidèles" value={msg} onChange={setMsg} placeholder="Entrez votre annonce..." />
          <Btn onClick={submit} variant="gold" full><Icon name="send" size={16} /> Diffuser l'annonce</Btn>
        </Card>

        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <Icon name="history" size={18} color={C.navy} />
            <h3 style={{ margin: 0, fontSize: 16, color: C.text }}>Historique des messages envoyés</h3>
          </div>
          {sentMessages.length === 0 ? <p style={{ color: C.textLight, fontSize: 14 }}>Aucun message.</p> : (
            sentMessages.map((n) => (
              <div key={n.id} style={{ padding: "12px 14px", background: C.bg, borderRadius: 8, marginBottom: 10, display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                <div style={{ flex: 1 }}><div style={{ fontSize: 14, color: C.text, fontWeight: 500, marginBottom: 4 }}>{n.message}</div><div style={{ fontSize: 12, color: C.textLight }}>{n.date}</div></div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => onUpdateNotifDate(n.id)} style={{ background: C.goldBg, border: `1px solid ${C.gold}40`, color: C.goldDark, cursor: "pointer", padding: "4px 8px", borderRadius: 4, display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600 }} title="Renvoyer"><Icon name="refresh" size={14} /> Renvoyer</button>
                  <button onClick={() => onDeleteNotif(n.id)} style={{ background: "none", border: "none", color: C.danger, cursor: "pointer", padding: "4px" }}><Icon name="trash" size={16} /></button>
                </div>
              </div>
            ))
          )}
        </Card>
      </div>
    </div>
  );
};


const GroupReportCard = ({ r, onDelete }) => {
  const [show, setShow] = useState(false);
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

const SecretariatGroupReportsView = ({ groupReports, onDelete }) => {
  return (
    <div>
      <SH title="Rapports Petit Groupe (PGFC)" sub="Suivi des cellules et des nouvelles personnes" />
      {groupReports.length === 0 ? (
        <Card><p style={{ textAlign: "center", color: C.textLight }}>Aucun rapport soumis pour le moment.</p></Card>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16 }}>
          {groupReports.map(r => <GroupReportCard key={r.id} r={r} onDelete={onDelete} />)}
        </div>
      )}
    </div>
  );
};

const SecretariatDashboard = ({ evang, members, onResetMonth }) => {
  const [period, setPeriod] = useState("Mois");
  const [showEvang, setShowEvang] = useState(false);
  const [showMembers, setShowMembers] = useState(false);
  
  const today = new Date().toISOString().split("T")[0];
  const currentMonth = today.slice(0, 7);
  
  const isThisWeek = (dateStr) => {
    if (!dateStr) return false;
    const diffTime = Math.abs(new Date() - new Date(dateStr));
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) <= 7;
  };

  const filterData = (data) => data.filter(item => {
    if (!item.date) return period === "Global";
    if (period === "Jour") return item.date === today;
    if (period === "Semaine") return isThisWeek(item.date);
    if (period === "Mois") return item.date.startsWith(currentMonth);
    return true;
  });

  const fEvang = filterData(evang);
  const fMembers = filterData(members);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 16, flexWrap: "wrap", gap: 16 }}>
        <SH title="Secrétariat - Vue Détaillée" />
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <Btn onClick={onResetMonth} variant="danger"><Icon name="trash" /> Réinit. Mois</Btn>
        </div>
        <div style={{ minWidth: 200, marginBottom: 16 }}>
          <Sel value={period} onChange={setPeriod} options={["Jour", "Semaine", "Mois", "Global"]} />
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16, marginBottom: 24 }}>
        <StatCard icon="book" label={`Évangélisations (${period})`} value={fEvang.length} color={C.purple} />
        <StatCard icon="users" label={`Nouveaux Membres (${period})`} value={fMembers.length} color={C.success} />
      </div>
      
      <Card style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: showEvang ? 16 : 0, cursor: "pointer" }} onClick={() => setShowEvang(!showEvang)}>
          <h3 style={{ margin: 0, color: C.navy }}>Détail des Évangélisations</h3>
          <Btn variant="outline" size="sm" type="button" style={{ pointerEvents: "none" }}>{showEvang ? "Masquer" : "Afficher les détails"}</Btn>
        </div>
        
        {showEvang && (
          <div style={{ overflowX: "auto", animation: "fadeIn 0.3s" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 14 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}`, color: C.textMid }}>
                  <th style={{ padding: "12px 8px" }}>Date</th>
                  <th style={{ padding: "12px 8px" }}>Auteur (Berger)</th>
                  <th style={{ padding: "12px 8px" }}>Ame gagnée</th>
                  <th style={{ padding: "12px 8px" }}>Contact</th>
                  <th style={{ padding: "12px 8px" }}>Lieu</th>
                </tr>
              </thead>
              <tbody>
                {fEvang.length === 0 ? (
                  <tr><td colSpan="5" style={{ padding: 32, textAlign: "center", color: C.textLight }}>Aucune évangélisation pour cette période</td></tr>
                ) : (
                  fEvang.map(e => (
                    <tr key={e.id} className="dynamic-row" style={{ borderBottom: `1px solid ${C.border}` }}>
                      <td style={{ padding: "12px 8px" }}>{e.date}</td>
                      <td style={{ padding: "12px 8px" }}>{e.userName}</td>
                      <td style={{ padding: "12px 8px", fontWeight: "bold" }}>{e.nom} {e.prenom}</td>
                      <td style={{ padding: "12px 8px" }}>{e.tel}</td>
                      <td style={{ padding: "12px 8px" }}>{e.lieuEvang}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: showMembers ? 16 : 0, cursor: "pointer" }} onClick={() => setShowMembers(!showMembers)}>
          <h3 style={{ margin: 0, color: C.navy }}>Détail des Nouveaux Membres</h3>
          <Btn variant="outline" size="sm" type="button" style={{ pointerEvents: "none" }}>{showMembers ? "Masquer" : "Afficher les détails"}</Btn>
        </div>
        
        {showMembers && (
          <div style={{ overflowX: "auto", animation: "fadeIn 0.3s" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 14 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}`, color: C.textMid }}>
                  <th style={{ padding: "12px 8px" }}>Date</th>
                  <th style={{ padding: "12px 8px" }}>Nom & Prénom</th>
                  <th style={{ padding: "12px 8px" }}>Contact</th>
                  <th style={{ padding: "12px 8px" }}>Invité par</th>
                </tr>
              </thead>
              <tbody>
                {fMembers.length === 0 ? (
                  <tr><td colSpan="4" style={{ padding: 32, textAlign: "center", color: C.textLight }}>Aucun membre pour cette période</td></tr>
                ) : (
                  fMembers.map(m => (
                    <tr key={m.id} className="dynamic-row" style={{ borderBottom: `1px solid ${C.border}` }}>
                      <td style={{ padding: "12px 8px" }}>{m.date || "N/A"}</td>
                      <td style={{ padding: "12px 8px", fontWeight: "bold" }}>{m.nom} {m.prenom}</td>
                      <td style={{ padding: "12px 8px" }}>{m.contact}</td>
                      <td style={{ padding: "12px 8px" }}>{m.nomEvangeliseur || "Spontané"}</td>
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

const EvangelizationUserView = ({ user, evang, onAdd, isAdding }) => {
  evang = evang.filter(e => !e.user_archived);
  const [form, setForm] = useState({ nom: "", prenom: "", nationalite: "", lieuResidence: "", lieuEvang: "", tel: "" });

  const submit = () => {
    if (!form.nom || !form.prenom) return;
    onAdd({ userId: user.id, userName: user.nom, date: new Date().toISOString().split("T")[0], ...form });
    setForm({ nom: "", prenom: "", nationalite: "", lieuResidence: "", lieuEvang: "", tel: "" });
  };

  const myEvang = evang.filter(e => e.userId === user.id);

  return (
    <div>
      <SH title="Évangélisation" sub="Enregistrez les âmes que vous avez gagnées au Seigneur" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
        <Card>
          <h3>Nouvelle Fiche Évangélisation</h3>
          <Inp label="Nom de la personne" value={form.nom} onChange={(v) => setForm({ ...form, nom: v })} required />
          <Inp label="Prénom" value={form.prenom} onChange={(v) => setForm({ ...form, prenom: v })} required />
          <Inp label="Téléphone" value={form.tel} onChange={(v) => setForm({ ...form, tel: v })} placeholder="Ex: +212..." suffix={<Icon name="phone" size={16} color={C.textLight} />} />
          <Inp label="Nationalité" value={form.nationalite} onChange={(v) => setForm({ ...form, nationalite: v })} />
          <Inp label="Résidence" value={form.lieuResidence} onChange={(v) => setForm({ ...form, lieuResidence: v })} />
          <Inp label="Lieu d'Évangélisation" value={form.lieuEvang} onChange={(v) => setForm({ ...form, lieuEvang: v })} />
          <Btn onClick={submit} variant="primary" full disabled={isAdding}>Enregistrer la fiche</Btn>
        </Card>
        <Card>
          <h3>Mes Évangélisations</h3>
          <Tbl headers={["Nom", "Prénom", "Téléphone", "Nationalité", "Résidence", "Lieu"]} rows={myEvang.map((e) => [e.nom, e.prenom, e.tel || "—", e.nationalite || "—", e.lieuResidence || "—", e.lieuEvang || "—"])} />
        </Card>
      </div>
    </div>
  );
};

const EvangelizationAdminView = ({ evang }) => {
  return (
    <div>
      <SH title="Registre Global des Évangélisations" sub="Vision en temps réel des âmes gagnées" />
      <Card>
        <Tbl headers={["Évangéliste", "Nom & Prénom", "Téléphone", "Nationalité", "Résidence", "Lieu", "Date"]} rows={evang.map((e) => [e.userName, `${e.nom} ${e.prenom}`, e.tel || "—", e.nationalite || "—", e.lieuResidence || "—", e.lieuEvang || "—", e.date])} />
      </Card>
    </div>
  );
};

const SuperAdminUsersView = ({ members }) => (
  <div>
    <SH title="Registre des Membres" sub="Liste complète des fidèles inscrits dans la base de données" />
    <Card>
      <Tbl 
        headers={["Nom", "Prénom", "Téléphone", "Responsabilité", "Profession", "Date Naissance", "Résidence"]} 
        rows={members.map((m) => [m.nom, m.prenom, m.tel || "—", m.responsabilite || "—", m.profession || "—", m.dateNaissance || "—", m.lieuResidence || "—"])} 
      />
    </Card>
  </div>
);

const MembersView = ({ members, onAdd, isAdding }) => {
  const [form, setForm] = useState({ nom: "", prenom: "", responsabilite: "", tel: "", profession: "", dateNaissance: "", lieuResidence: "" });

  const submit = () => {
    if (!form.nom || !form.prenom) return;
    onAdd(form);
    setForm({ nom: "", prenom: "", responsabilite: "", tel: "", profession: "", dateNaissance: "", lieuResidence: "" });
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
      <Card>
        <h3>Inscrire un nouveau fidèle</h3>
        <Inp label="Nom" value={form.nom} onChange={(v) => setForm({ ...form, nom: v })} required />
        <Inp label="Prénom" value={form.prenom} onChange={(v) => setForm({ ...form, prenom: v })} required />
        <Inp label="Téléphone" value={form.tel} onChange={(v) => setForm({ ...form, tel: v })} placeholder="Ex: +212..." />
        <Inp label="Responsabilité" value={form.responsabilite} onChange={(v) => setForm({ ...form, responsabilite: v })} placeholder="Ex: Pasteur, Ancien..." />
        <Inp label="Profession" value={form.profession} onChange={(v) => setForm({ ...form, profession: v })} placeholder="Ex: Étudiant, Ingénieur..." />
        <Inp label="Date de naissance" type="date" value={form.dateNaissance} onChange={(v) => setForm({ ...form, dateNaissance: v })} />
        <Inp label="Lieu de résidence" value={form.lieuResidence} onChange={(v) => setForm({ ...form, lieuResidence: v })} placeholder="Ex: Atlas" />
        <Btn onClick={submit} variant="primary" full disabled={isAdding}>Inscrire officiellement</Btn>
      </Card>
      <Card>
        <Tbl 
          headers={["Nom & Prénom", "Téléphone", "Responsabilité", "Profession", "Date Naissance", "Résidence"]} 
          rows={members.map((m) => [`${m.nom} ${m.prenom}`, m.tel || "—", m.responsabilite || "—", m.profession || "—", m.dateNaissance || "—", m.lieuResidence || "—"])} 
        />
      </Card>
    </div>
  );
};

const SecretariatControlReport = ({ user, onToast }) => {
  const [form, setForm] = useState({
    predicateur: "", responsabilite: "Compagnon d’œuvre", theme: "", texte_base: "",
    livre: "", respect: "Oui", actuel: "0", mobilise: "0", arrive: "0", global: "0",
    validePar: ""
  });
  
  const [nouveauxList, setNouveauxList] = useState([]);
  const [newPerson, setNewPerson] = useState({ nom: "", contact: "", quartier: "", invitePar: "" });

  const addNouveau = () => {
    if (!newPerson.nom) return;
    setNouveauxList([...nouveauxList, newPerson]);
    setNewPerson({ nom: "", contact: "", quartier: "", invitePar: "" });
  };

  const removeNouveau = (idx) => {
    setNouveauxList(nouveauxList.filter((_, i) => i !== idx));
  };

  const formattedNouveaux = nouveauxList.length > 0 ? nouveauxList.map((p, i) => `${i + 1}. Nom&Prénom : ${p.nom}\n- Contact : ${p.contact || "NC"}\n- Quartier : ${p.quartier || "NC"}\n- Invité par : ${p.invitePar || "NC"}`).join("\n\n") : "";

  const saveReport = async () => {
    const payload = {
      qg: user.qg, date: new Date().toISOString().split("T")[0], predicateur: form.predicateur,
      responsabilite: form.responsabilite, theme: form.theme, texte_base: form.texte_base, livre: form.livre,
      respect_orientations: form.respect, effectif_actuel: parseInt(form.actuel), effectif_mobilise: parseInt(form.mobilise),
      effectif_arrive: parseInt(form.arrive), nouvelles_personnes: nouveauxList.length, effectif_global: parseInt(form.global),
      details_nouveaux: formattedNouveaux, valide_par: form.validePar
    };
    const { error } = await supabase.from("cult_reports").insert([payload]);
    if (!error) {
      onToast("🚀 Rapport 120 QG enregistré !");
      setForm({ predicateur: "", responsabilite: "Compagnon d’œuvre", theme: "", texte_base: "", livre: "", respect: "Oui", actuel: "0", mobilise: "0", arrive: "0", global: "0", validePar: "" });
      setNouveauxList([]);
    } else {
      onToast("❌ Erreur d'enregistrement.");
    }
  };

  return (
    <Card>
      <h3>Modèle Rapport de Contrôle du Culte 120 QG</h3>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Inp label="Nom du Prédicateur" value={form.predicateur} onChange={(v) => setForm({...form, predicateur: v})} />
        <Sel label="Niveau de Responsabilité" value={form.responsabilite} onChange={(v) => setForm({...form, responsabilite: v})} options={["Pasteur", "Berger", "Compagnon d’œuvre"]} />
      </div>
      <Inp label="Thème Prêché" value={form.theme} onChange={(v) => setForm({...form, theme: v})} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Inp label="Texte de Base" value={form.texte_base} onChange={(v) => setForm({...form, texte_base: v})} />
        <Inp label="Livre d'Appui" value={form.livre} onChange={(v) => setForm({...form, livre: v})} />
      </div>
      <Sel label="A t-il respecté les orientations ?" value={form.respect} onChange={(v) => setForm({...form, respect: v})} options={["Oui", "Non"]} />
      
      <h4 style={{ marginTop: 16, color: C.navy }}>Opération 120 QG (Statistiques)</h4>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
        <Inp label="Effectif Actuel" type="number" value={form.actuel} onChange={(v) => setForm({...form, actuel: v})} />
        <Inp label="Effectif Mobilisé" type="number" value={form.mobilise} onChange={(v) => setForm({...form, mobilise: v})} />
        <Inp label="Arrivé au Culte" type="number" value={form.arrive} onChange={(v) => setForm({...form, arrive: v})} />
        <Inp label="Effectif Global (+ enfants)" type="number" value={form.global} onChange={(v) => setForm({...form, global: v})} />
      </div>

      <div style={{ padding: 16, background: C.bg, borderRadius: 8, marginTop: 16, marginBottom: 16, border: `1px solid ${C.border}` }}>
        <h4 style={{ margin: "0 0 12px", color: C.navy }}>Identification des Nouvelles Personnes ({nouveauxList.length})</h4>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <Inp label="Nom & Prénom" value={newPerson.nom} onChange={(v) => setNewPerson({...newPerson, nom: v})} />
          <Inp label="Contact" value={newPerson.contact} onChange={(v) => setNewPerson({...newPerson, contact: v})} />
          <Inp label="Quartier" value={newPerson.quartier} onChange={(v) => setNewPerson({...newPerson, quartier: v})} />
          <Inp label="Invité par" value={newPerson.invitePar} onChange={(v) => setNewPerson({...newPerson, invitePar: v})} />
        </div>
        <Btn onClick={addNouveau} variant="success" size="sm" style={{ marginTop: 10 }}>+ Ajouter cette personne</Btn>
        {nouveauxList.length > 0 && (
          <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
            {nouveauxList.map((p, idx) => (
              <div key={idx} style={{ padding: "8px 12px", background: C.white, borderRadius: 6, display: "flex", justifyContent: "space-between", alignItems: "center", border: `1px solid ${C.border}` }}>
                <span style={{ fontSize: 13 }}><strong>{p.nom}</strong> ({p.contact}) - {p.quartier} - <em>Invité(e) par {p.invitePar}</em></span>
                <button onClick={() => removeNouveau(idx)} style={{ background: "none", border: "none", color: C.danger, cursor: "pointer" }}><Icon name="trash" size={14} /></button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Inp label="Validé par (1er Responsable QG)" value={form.validePar} onChange={(v) => setForm({...form, validePar: v})} />
      <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
        <Btn onClick={() => {
          const txt = `⛔ *MODÈLE RAPPORT DE CONTRÔLE DU CULTE 120 QG*⛔\n\n# Pays : Maroc\n# QG : ${user.qg}\n# *Date* : ${new Date().toLocaleDateString('fr-FR')}\n- Nom du Prédicateur: ${form.predicateur || "//"}\n- Niveau de Responsabilité : ${form.responsabilite}\n\n♦️ *THÈME PRÊCHÉ* : ${form.theme || "//"}\n👉 *Texte de Base* : ${form.texte_base || "//"}\n👉 *Livre* : ${form.livre || "//"}\n\n⁉️ *A t-il RESPECTÉ les ORIENTATIONS* ? ${form.respect}\n\n👫 *OPÉRATION 120 QG*\n- Effectif actuel : ${form.actuel}\n- Effectif mobilisé : ${form.mobilise}\n- Effectif arrivé au Culte (sans les enfants) : ${form.arrive}\n- Nombre de nouvelles personnes : ${nouveauxList.length}\n- Effectif global(Avec les enfants) : ${form.global}\n\n*IDENTIFICATION DES NOUVELLES PERSONNES*:\n${formattedNouveaux || "//"}\n\n*Validé par le 1er Responsable de QG* : ${form.validePar || "//"}`;
          copyToClipboard(txt, onToast);
        }} full variant="outline"><Icon name="fileText" /> Copier (WhatsApp)</Btn>
        <Btn onClick={saveReport} full variant="primary">Enregistrer et valider la fiche de contrôle</Btn>
      </div>
    </Card>
  );
};

const SecretariatGlobalRegister = () => {
  const [reports, setReports] = useState([]);
  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from("cult_reports").select("*").order("id", { ascending: false });
      if (data) setReports(data);
    };
    load();
  }, []);

  const handleDeleteCultReport = async (id) => {
    if (window.confirm("Supprimer ce rapport ?")) {
      await supabase.from("cult_reports").update({ admin_archived: true }).eq("id", id);
      setReports(p => p.map(r => r.id === id ? { ...r, admin_archived: true } : r));
    }
  };

  return (
    <div>
      <SH title="Registre Global des Cultes (120 QG)" sub="Copiez chaque rapport pour l'envoyer au siège" />
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {reports.map(r => (
          <Card key={r.id}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
              <div>
                <strong>{r.date}</strong> - {r.predicateur || "Sans Prédicateur"}
                <div style={{ fontSize: 13, color: C.textMid }}>Thème: {r.theme} | Effectif arrivé: {r.effectif_arrive}</div>
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <Btn onClick={() => {
                  const txt = `⛔ *MODÈLE RAPPORT DE CONTRÔLE DU CULTE 120 QG*⛔\n\n# Pays : Maroc\n# QG : ${r.qg}\n# *Date* : ${r.date}\n- Nom du Prédicateur: ${r.predicateur || "//"}\n- Niveau de Responsabilité : ${r.responsabilite}\n\n♦️ *THÈME PRÊCHÉ* : ${r.theme || "//"}\n👉 *Texte de Base* : ${r.texte_base || "//"}\n👉 *Livre* : ${r.livre || "//"}\n\n⁉️ *A t-il RESPECTÉ les ORIENTATIONS* ? ${r.respect_orientations}\n\n👫 *OPÉRATION 120 QG*\n- Effectif actuel : ${r.effectif_actuel}\n- Effectif mobilisé : ${r.effectif_mobilise}\n- Effectif arrivé au Culte (sans les enfants) : ${r.effectif_arrive}\n- Nombre de nouvelles personnes : ${r.nouvelles_personnes}\n- Effectif global(Avec les enfants) : ${r.effectif_global}\n\n*IDENTIFICATION DES NOUVELLES PERSONNES*: ${r.nouvelles_personnes}\n${r.details_nouveaux ? `\n${r.details_nouveaux}\n` : "\n//\n"}\n*Validé par le 1er Responsable de QG* : ${r.valide_par || "//"}`;
                  copyToClipboard(txt, null);
                  alert("📋 Fiche copiée pour WhatsApp !");
                }} variant="outline" size="sm"><Icon name="fileText" size={14} /> Copier</Btn>
                <Btn onClick={() => handleDeleteCultReport(r.id)} variant="danger" size="sm"><Icon name="trash" size={14} /></Btn>
              </div>
            </div>
          </Card>
        ))}
        {reports.length === 0 && <p>Aucun rapport disponible.</p>}
      </div>
    </div>
  );
};

const SendReminder = ({ onNotif, notifs, user, onDeleteNotif, onUpdateNotifDate }) => {
  const [msg, setMsg] = useState("");
  const submit = () => {
    if (!msg.trim()) return;
    onNotif({ message: msg, date: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }), auteur: "Secrétariat", userId: "all", recipientType: "faithful_only" });
    setMsg("");
  };
  const sentMessages = notifs.filter(n => n.auteur === "Secrétariat");
  return (
    <div>
      <SH title="Envoyer un Rappel aux Fidèles" sub="Ce rappel sera visible uniquement par les fidèles et bergers" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
        <Card>
          <div style={{ padding: "10px 14px", background: C.purpleBg, borderRadius: 8, color: C.purple, fontSize: 13, marginBottom: 16, border: `1px solid ${C.purple}30` }}>
            <Icon name="info" size={14} style={{ marginRight: 6 }} /> Les admins ne verront pas ce rappel dans leurs notifications.
          </div>
          <Inp label="Rappel spirituel / Évangélisation" value={msg} onChange={setMsg} placeholder="Entrez votre rappel..." />
          <Btn onClick={submit} variant="primary" full><Icon name="send" size={16} /> Envoyer le rappel</Btn>
        </Card>
        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <Icon name="history" size={18} color={C.purple} /><h3 style={{ margin: 0, fontSize: 16, color: C.text }}>Historique des rappels envoyés</h3>
          </div>
          {sentMessages.length === 0 ? <p style={{ color: C.textLight, fontSize: 14 }}>Aucun rappel envoyé.</p> : (
            sentMessages.map((n) => (
              <div key={n.id} style={{ padding: "12px 14px", background: C.bg, borderRadius: 8, marginBottom: 10, display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                <div style={{ flex: 1 }}><div style={{ fontSize: 14, color: C.text, fontWeight: 500, marginBottom: 4 }}>{n.message}</div><div style={{ fontSize: 12, color: C.textLight }}>{n.date}</div></div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => onUpdateNotifDate(n.id)} style={{ background: C.purpleBg, border: `1px solid ${C.purple}30`, color: C.purple, cursor: "pointer", padding: "4px 8px", borderRadius: 4, display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600 }} title="Renvoyer"><Icon name="refresh" size={14} /> Renvoyer</button>
                  <button onClick={() => onDeleteNotif(n.id)} style={{ background: "none", border: "none", color: C.danger, cursor: "pointer", padding: "4px" }}><Icon name="trash" size={16} /></button>
                </div>
              </div>
            ))
          )}
        </Card>
      </div>
    </div>
  );
};


const getActiveWeekString = () => {
  const d = new Date();
  const day = d.getDay() || 7;
  const monday = new Date(d);
  monday.setDate(d.getDate() - day + 1);
  const sunday = new Date(d);
  sunday.setDate(d.getDate() - day + 7);
  return `DU LUNDI ${monday.toLocaleDateString('fr-FR')} AU DIMANCHE ${sunday.toLocaleDateString('fr-FR')}`;
};

const ReportView = ({ offerings, evang, members, user, type = "financier" }) => {
  const [filter, setFilter] = useState("week"); // week, month, daily
  const [dailyDate, setDailyDate] = useState(new Date().toISOString().split("T")[0]);

  const weekOfferings = offerings.filter(o => o.semaine === WK);
  const totalWeek = weekOfferings.reduce((sum, o) => sum + o.montant, 0);
  const totalMonth = offerings.reduce((sum, o) => sum + o.montant, 0);
  
  const dailyOfferings = offerings.filter(o => o.date === dailyDate);
  const totalDaily = dailyOfferings.reduce((sum, o) => sum + o.montant, 0);

  const triggerPrint = () => { window.print(); };

  return (
    <div>
      <div className="no-print" style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        <Btn onClick={() => setFilter("daily")} variant={filter === "daily" ? "primary" : "outline"}>Format Journalier</Btn>
        <Btn onClick={() => setFilter("week")} variant={filter === "week" ? "primary" : "outline"}>Format Semaine Type</Btn>
        <Btn onClick={() => setFilter("month")} variant={filter === "month" ? "primary" : "outline"}>Format Mensuel Complet</Btn>
        {filter === "daily" && (
          <input 
            type="date" 
            value={dailyDate} 
            onChange={(e) => setDailyDate(e.target.value)} 
            style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${C.border}` }} 
          />
        )}
        <Btn onClick={triggerPrint} variant="gold"><Icon name="download" /> Imprimer / Exporter PDF</Btn>
        <Btn onClick={() => {
          if (filter === "daily") {
            let txt = `*🇲🇦 RAPPORT DES OFFRANDES DU QG ${user.qg.toUpperCase()} le ${new Date(dailyDate).toLocaleDateString('fr-FR')} 🇲🇦*\n\n`;
            const dailyTypes = [...new Set(dailyOfferings.map(o => o.type))];
            if (dailyTypes.length === 0) {
              txt += `Aucune offrande enregistrée pour ce jour.\n\n`;
            } else {
              dailyTypes.forEach(type => {
                const totalType = dailyOfferings.filter(o => o.type === type).reduce((s, o) => s + o.montant, 0);
                if (totalType > 0) txt += `${type} : *${totalType}dh = ${totalType * 60}fcfa*\n`;
              });
              txt += `\nTotal : *${totalDaily}dh = ${totalDaily * 60}fcfa*\n\n`;
            }
            txt += `*🇲🇦 RECOUVREMENT MAROC, QG ${user.qg.toUpperCase()} 🇲🇦*`;
            copyToClipboard(txt, alert);
          } else if (filter === "week") {
            let txt = `*🇲🇦 RAPPORT DES OFFRANDES DU QG ${user.qg.toUpperCase()} 🇲🇦*\n*SEMAINE ACTIVE : ${getActiveWeekString()}*\n\n`;
            DAYS.forEach(j => {
              const dayItems = weekOfferings.filter(o => o.jour === j);
              if (j === "Dimanche") {
                txt += `*CULTE DU DIMANCHE OFFRANDES*\n\n`;
                const presentDimTypes = [...new Set(dayItems.map(o => o.type))];
                if (presentDimTypes.length === 0) txt += `Offrandes : *//* \n\n`;
                else presentDimTypes.forEach(type => {
                  const sundayTypeTotal = dayItems.filter(o => o.type === type).reduce((s, o) => s + o.montant, 0);
                  if (sundayTypeTotal > 0) txt += `${type} : *${sundayTypeTotal}dh = ${sundayTypeTotal * 60}fcfa*\n\n`;
                });
                const sTotal = dayItems.reduce((s, o) => s + o.montant, 0);
                if (sTotal > 0) txt += `*TOTAL CULTE : ${sTotal}dh = ${sTotal * 60}fcfa*\n\n`;
              } else {
                txt += `*${j.toUpperCase()}*\n`;
                if (dayItems.length === 0) txt += `Offrande : *//* \n\n`;
                else {
                  const presentDayTypes = [...new Set(dayItems.map(o => o.type))];
                  presentDayTypes.forEach(type => {
                    const dayTypeTotal = dayItems.filter(o => o.type === type).reduce((s, o) => s + o.montant, 0);
                    if (dayTypeTotal > 0) txt += `${type} : *${dayTypeTotal}dh = ${dayTypeTotal * 60}fcfa*\n`;
                  });
                  const dTotal = dayItems.reduce((s, o) => s + o.montant, 0);
                  if (dTotal > 0 && presentDayTypes.length > 1) txt += `\nTotal : *${dTotal}dh = ${dTotal * 60}fcfa*\n\n`;
                  else txt += `\n`;
                }
              }
            });
            txt += `*TOTAUX DE LA SEMAINE : ${totalWeek}dh = ${totalWeek * 60}fcfa*\n\n*🇲🇦 RECOUVREMENT MAROC, QG ${user.qg.toUpperCase()} 🇲🇦*`;
            copyToClipboard(txt, alert);
          } else {
            let txt = `*🇲🇦 RAPPORT MENSUEL DES FLUX FINANCIERS 🇲🇦*\n*DATE : ${new Date().toLocaleDateString('fr-FR')}*\n*VILLE : ${user.qg.toUpperCase()}*\n\n`;
            const monthTypes = [...new Set(offerings.map(o => o.type))];
            let hasMonthOfferings = false;
            monthTypes.forEach(type => {
              const totalType = offerings.filter(o => o.type === type).reduce((s, o) => s + o.montant, 0);
              if (totalType > 0) {
                txt += `🔺${type.toUpperCase()}: *${totalType}dh = ${totalType * 60}fcfa*\n\n`;
                hasMonthOfferings = true;
              }
            });
            if (!hasMonthOfferings) txt += `Aucune offrande ce mois.\n\n`;
            txt += `*TOTAL : ${totalMonth} dh = ${totalMonth * 60}fcfa*\n\n_🇲🇦 RECOUVREMENT MAROC, QG ${user.qg.toUpperCase()} 🇲🇦_`;
            copyToClipboard(txt, alert);
          }
        }} variant="success"><Icon name="fileText" /> Copier pour WhatsApp</Btn>
      </div>

      <div id="print-zone" style={{ background: C.white, padding: 40, borderRadius: 12, border: `1px solid ${C.border}`, fontFamily: "monospace" }}>
        {filter === "daily" && (
          <div>
            <h3 style={{ textAlign: "center", textTransform: "uppercase" }}>🇲🇦 RAPPORT DES OFFRANDES DU QG {user.qg.toUpperCase()} le {new Date(dailyDate).toLocaleDateString('fr-FR')} 🇲🇦</h3>
            <hr style={{ border: `1px dashed ${C.border}`, margin: "20px 0" }} />
            {[...new Set(dailyOfferings.map(o => o.type))].length === 0 ? <p style={{ textAlign: "center" }}>Aucune offrande pour ce jour.</p> : (
              [...new Set(dailyOfferings.map(o => o.type))].map(type => {
                const totalType = dailyOfferings.filter(o => o.type === type).reduce((s, o) => s + o.montant, 0);
                return totalType > 0 ? (
                  <p key={type} style={{ margin: "6px 0", fontSize: 14 }}>
                    • {type} : <strong>{fmtM(totalType)}</strong>
                  </p>
                ) : null;
              })
            )}
            <hr style={{ border: `1px dashed ${C.border}`, margin: "20px 0" }} />
            <h2 style={{ color: C.navy }}>*TOTAL DU JOUR : {fmtM(totalDaily)}*</h2>
            <p style={{ marginTop: 12, fontSize: 12, color: C.textLight }}>_🇲🇦 RECOUVREMENT MAROC, QG {user.qg.toUpperCase()} 🇲🇦_</p>
          </div>
        )}
        {filter === "week" && (
          <div>
            <h3 style={{ textAlign: "center", textTransform: "uppercase" }}>🇲🇦 RAPPORT DES OFFRANDES DU QG {user.qg.toUpperCase()} 🇲🇦</h3>
            <h4 style={{ textAlign: "center" }}>SEMAINE ACTIVE : {getActiveWeekString()}</h4>
            <hr style={{ border: `1px dashed ${C.border}`, margin: "20px 0" }} />
            
            {DAYS.map(j => {
              const dayItems = weekOfferings.filter(o => o.jour === j);
              const presentDayTypes = [...new Set(dayItems.map(o => o.type))];
              return (
                <div key={j} style={{ marginBottom: 16 }}>
                  <h4 style={{ margin: "4px 0", textTransform: "uppercase" }}>- *{j.toUpperCase()}*</h4>
                  {presentDayTypes.length === 0 ? <p style={{ color: C.textLight, margin: 0 }}>Offrande : //</p> : (
                    presentDayTypes.map(type => {
                      const dayTypeTotal = dayItems.filter(o => o.type === type).reduce((s, o) => s + o.montant, 0);
                      return dayTypeTotal > 0 ? (
                        <p key={type} style={{ margin: "2px 0 2px 20px" }}>
                          • {type} : <strong>{fmtM(dayTypeTotal)}</strong>
                        </p>
                      ) : null;
                    })
                  )}
                </div>
              );
            })}
            <hr style={{ border: `1px dashed ${C.border}`, margin: "20px 0" }} />
            <h3 style={{ margin: 0 }}>*TOTAUX DE LA SEMAINE : {fmtM(totalWeek)}*</h3>
            <p style={{ marginTop: 12, fontSize: 12, color: C.textLight }}>_🇲🇦 RECOUVREMENT MAROC, QG {user.qg.toUpperCase()} 🇲🇦_</p>
          </div>
        )}
        {filter === "month" && (
          <div>
            <h3 style={{ textAlign: "center" }}>🇲🇦 RAPPORT MENSUEL DES FLUX FINANCIERS 🇲🇦</h3>
            <h4 style={{ textAlign: "center" }}>VILLE QG : {user.qg.toUpperCase()} — GENERÉ LE : {new Date().toLocaleDateString('fr-FR')}</h4>
            <hr style={{ border: `1px dashed ${C.border}`, margin: "20px 0" }} />
            
            {[...new Set(offerings.map(o => o.type))].map(type => {
              const totalType = offerings.filter(o => o.type === type).reduce((s, o) => s + o.montant, 0);
              return totalType > 0 ? (
                <p key={type} style={{ margin: "6px 0", fontSize: 14 }}>
                  🔺 {type.toUpperCase()} : <strong>{fmtM(totalType)}</strong>
                </p>
              ) : null;
            })}
            <hr style={{ border: `1px dashed ${C.border}`, margin: "20px 0" }} />
            <h2 style={{ color: C.navy }}>*TOTAL DES ENTRÉES DU MOIS : {fmtM(totalMonth)}*</h2>
            <p style={{ marginTop: 12, fontSize: 12, color: C.textLight }}>_🇲🇦 RECOUVREMENT MAROC, QG {user.qg.toUpperCase()} 🇲🇦_</p>
          </div>
        )}
      </div>
    </div>
  );
};

const SuperAdminDash = ({ offerings, evang, members, onReset, setView }) => (
  <div>
    <SH title="Super Administration Générale" sub="Contrôle absolu de l'écosystème GMS" />
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16, marginBottom: 24 }}>
      <StatCard onClick={() => setView("finances")} icon="wallet" label="Fonds Cloud" value={fmtM(offerings.reduce((s, o) => s + o.montant, 0))} color={C.gold} sub="Cliquez pour voir les finances" />
      <StatCard onClick={() => setView("secretariat")} icon="book" label="Fiches Évang." value={evang.length} color={C.purple} sub="Cliquez pour voir le registre" />
      <StatCard onClick={() => setView("users")} icon="users" label="Membres" value={members.length} color={C.success} sub="Cliquez pour voir la liste" />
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
const Sidebar = ({ user, view, setView, notifCount, onLogout, isOnline, isMobile, isOpen, setIsOpen, groupReports, evang, seenEvangCount, onViewEvang }) => {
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


const ArchivesView = ({ archives, user, onArchive, onArchiveSecretariat, offerings = [], evang = [], groupReports = [], members = [], onDeleteArchive }) => {
  const defaultTab = user.role === "admin_secretariat" ? "secretariat" : "finances";
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState({});
  const [showArchiveForm, setShowArchiveForm] = useState(false);
  const [archiveName, setArchiveName] = useState("");
  const [archiveType, setArchiveType] = useState("semaine");

  const toggleExpand = (key) => setExpanded(p => ({ ...p, [key]: !p[key] }));

  const myArchives = archives.filter(a => user.role === "super_admin" || a.qg === user.qg);
  const canSeeFinances = user.role !== "admin_secretariat";
  const canSeeSecretariat = user.role !== "admin_financier";

  const tabArchives = myArchives.filter(a => {
    if (activeTab === "finances") return a.type === "finances";
    return a.type === "evangelisations" || a.type === "secretariat";
  }).filter(a => {
    if (!search) return true;
    const s = search.toLowerCase();
    return a.periode.toLowerCase().includes(s) || JSON.stringify(a.data).toLowerCase().includes(s);
  });

  const handleDoArchive = () => {
    if (!archiveName.trim()) { alert("Veuillez donner un nom à cette archive."); return; }
    if (activeTab === "finances" && onArchive) onArchive(archiveType, archiveName.trim());
    else if (activeTab === "secretariat" && onArchiveSecretariat) onArchiveSecretariat(archiveType, archiveName.trim());
    setArchiveName(""); setShowArchiveForm(false);
  };

  const exportPDF = (elementId, filename) => {
    const el = document.getElementById(elementId);
    if (!el) return;
    html2pdf().set({ margin: 10, filename: filename.replace(/\s+/g, "_") + ".pdf", image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2 }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } }).from(el).save();
  };

  const copyWhatsApp = (text) => {
    try {
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.focus(); ta.select();
      document.execCommand("copy"); document.body.removeChild(ta);
      alert("✅ Texte copié ! Collez-le dans WhatsApp.");
    } catch(e) { alert("❌ Copie non supportée."); }
  };

  const fmtWA = (montant) => `${montant} MAD = ${(montant * 60).toLocaleString()} FCFA`;

  // RENDER: Rapport Semaine Finances
  const renderWeekReport = (arch) => {
    const d = arch.data || {};
    const jours = d.jours || [];
    const total = d.grandTotal || 0;
    const elId = `fin-${arch.id}`;
    const txt = `💰 *RAPPORT SEMAINE FINANCES*\n*${arch.periode}* — QG: ${arch.qg}\n` +
      jours.map(j => `\n📅 *${j.jour}* (Total: ${fmtWA(j.total)})\n` + j.offrandes.map(o => `  - ${o.type}: ${fmtWA(o.montant)}`).join("\n")).join("") +
      `\n\n*💎 TOTAL SEMAINE: ${fmtWA(total)}*`;

    return (
      <Card key={arch.id} style={{ marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", marginBottom: 10 }} onClick={() => toggleExpand(`m-${arch.id}`)}>
          <div>
            <h4 style={{ margin: "0 0 4px", color: C.navy }}>📅 {arch.periode}</h4>
            <p style={{ margin: 0, fontSize: 12, color: C.textLight }}>QG: {arch.qg} · {jours.length} jour(s) · {new Date(arch.created_at).toLocaleDateString('fr-FR')}</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <strong style={{ color: C.gold }}>{fmtM(total)}</strong>
            <Icon name={expanded[`m-${arch.id}`] ? "chevronUp" : "chevronDown"} />
          </div>
        </div>
        {expanded[`m-${arch.id}`] && (
          <div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginBottom: 12 }}>
              <button onClick={() => copyWhatsApp(txt)} style={{ background: "#25D366", color: "#fff", border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>📱 WhatsApp</button>
              <button onClick={() => exportPDF(elId, `Rapport_Semaine_${arch.periode}`)} style={{ background: C.navy, color: "#fff", border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>📄 PDF</button>
            </div>
            <div id={elId}>
              <h5 style={{ margin: "0 0 12px", color: C.navy, textAlign: "center" }}>RAPPORT SEMAINE — {arch.periode} — QG: {arch.qg}</h5>
              {jours.map((jour, i) => (
                <div key={i} style={{ background: C.bgLight || "#F9F9F9", borderRadius: 8, padding: 10, marginBottom: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <strong style={{ color: C.navy }}>📅 {jour.jour}</strong>
                    <strong style={{ color: C.gold }}>{fmtM(jour.total)}</strong>
                  </div>
                  {jour.offrandes.map((o, j) => (
                    <div key={j} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", borderBottom: `1px solid ${C.border}`, fontSize: 13 }}>
                      <span style={{ color: C.textMid }}>{o.type}{o.donateur ? ` — ${o.donateur}` : ""}</span>
                      <span style={{ fontWeight: 600 }}>{fmtM(o.montant)}</span>
                    </div>
                  ))}
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 16px", background: C.navy, borderRadius: 8, marginTop: 8 }}>
                <strong style={{ color: "#fff" }}>💎 TOTAL SEMAINE</strong>
                <strong style={{ color: C.gold }}>{fmtM(total)}</strong>
              </div>
            </div>
          </div>
        )}
      </Card>
    );
  };

  // RENDER: Rapport Mois Finances
  const renderMonthReport = (arch) => {
    const d = arch.data || {};
    const semaines = d.semaines || [];
    const total = d.grandTotal || 0;
    const elId = `fin-${arch.id}`;
    const txt = `💰 *RAPPORT MENSUEL FINANCES*\n*${arch.periode}* — QG: ${arch.qg}\n` +
      semaines.map(s => `\n📆 *${s.semaine}* — Total: ${fmtWA(s.total)}\n` +
        (s.jours || []).map(j => `  📅 ${j.jour}: ${fmtWA(j.total)}`).join("\n")
      ).join("") +
      `\n\n*💎 TOTAL MOIS: ${fmtWA(total)}*`;

    return (
      <Card key={arch.id} style={{ marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", marginBottom: 10 }} onClick={() => toggleExpand(`m-${arch.id}`)}>
          <div>
            <h4 style={{ margin: "0 0 4px", color: C.navy }}>📆 {arch.periode}</h4>
            <p style={{ margin: 0, fontSize: 12, color: C.textLight }}>QG: {arch.qg} · {semaines.length} semaine(s) · {new Date(arch.created_at).toLocaleDateString('fr-FR')}</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <strong style={{ color: C.gold }}>{fmtM(total)}</strong>
            <Icon name={expanded[`m-${arch.id}`] ? "chevronUp" : "chevronDown"} />
          </div>
        </div>
        {expanded[`m-${arch.id}`] && (
          <div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginBottom: 12 }}>
              <button onClick={() => copyWhatsApp(txt)} style={{ background: "#25D366", color: "#fff", border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>📱 WhatsApp</button>
              <button onClick={() => exportPDF(elId, `Rapport_Mois_${arch.periode}`)} style={{ background: C.navy, color: "#fff", border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>📄 PDF</button>
            </div>
            <div id={elId}>
              <h5 style={{ margin: "0 0 12px", color: C.navy, textAlign: "center" }}>RAPPORT MENSUEL — {arch.periode} — QG: {arch.qg}</h5>
              {semaines.map((sem, i) => (
                <div key={i} style={{ background: C.bgLight || "#F9F9F9", borderRadius: 8, padding: 10, marginBottom: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, cursor: "pointer" }} onClick={() => toggleExpand(`s-${arch.id}-${i}`)}>
                    <strong style={{ color: C.navy }}>📆 {sem.semaine}</strong>
                    <div style={{ display: "flex", gap: 10 }}>
                      <strong style={{ color: C.gold }}>{fmtM(sem.total)}</strong>
                      <Icon name={expanded[`s-${arch.id}-${i}`] ? "chevronUp" : "chevronDown"} size={14} />
                    </div>
                  </div>
                  {expanded[`s-${arch.id}-${i}`] && (sem.jours || []).map((jour, j) => (
                    <div key={j} style={{ background: C.white, borderRadius: 6, padding: 8, marginBottom: 6, border: `1px solid ${C.border}` }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                        <strong style={{ fontSize: 13, color: C.navy }}>📅 {jour.jour}</strong>
                        <span style={{ color: C.gold, fontWeight: 600 }}>{fmtM(jour.total)}</span>
                      </div>
                      {jour.offrandes.map((o, k) => (
                        <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "3px 0", fontSize: 12, color: C.textMid }}>
                          <span>{o.type}{o.donateur ? ` — ${o.donateur}` : ""}</span>
                          <span style={{ fontWeight: 600 }}>{fmtM(o.montant)}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 16px", background: C.navy, borderRadius: 8, marginTop: 8 }}>
                <strong style={{ color: "#fff" }}>💎 TOTAL MOIS</strong>
                <strong style={{ color: C.gold }}>{fmtM(total)}</strong>
              </div>
            </div>
          </div>
        )}
      </Card>
    );
  };

  // RENDER: Rapport Secrétariat (semaine ou mois) - détails complets
  const renderSecReport = (arch) => {
    const isOld = Array.isArray(arch.data);
    const d = isOld ? { evang: arch.data, members: [], groupReports: [], cultReports: [] } : (arch.data || {});
    const evangList = d.evang || [];
    const pgfcList = d.groupReports || [];
    const cultList = d.cultReports || [];
    const membersList = d.members || [];
    const elId = `sec-${arch.id}`;

    const txt = `📋 *RAPPORT SECRÉTARIAT*\n*${arch.periode}* — QG: ${arch.qg}\n\n` +
      (cultList.length > 0 ? `🏛️ *CULTES 120 (${cultList.length})*\n` + cultList.map(r => `  - ${r.date}: Arrivée=${r.effectif_arrive || 0} / Départ=${r.effectif_depart || 0} | Conv: ${r.conversions || 0} | Rédédicace: ${r.rededications || 0}`).join("\n") + "\n\n" : "") +
      (pgfcList.length > 0 ? `📋 *RAPPORTS PGFC (${pgfcList.length})*\n` + pgfcList.map(r => `  - ${r.date} | ${r.userName}: ${r.sujet || "—"} | Présences: ${r.presences || 0} | Offrandes: ${r.offrandes || 0} MAD`).join("\n") + "\n\n" : "") +
      (evangList.length > 0 ? `🌍 *ÉVANGÉLISATIONS (${evangList.length})*\n` + evangList.map(e => `  - ${e.date}: ${e.userName} → ${e.nom || ""} ${e.prenom || ""}`).join("\n") + "\n\n" : "");

    return (
      <Card key={arch.id} style={{ marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }} onClick={() => toggleExpand(`m-${arch.id}`)}>
          <div>
            <h4 style={{ margin: "0 0 4px", color: C.navy }}>{arch.archiveType === "semaine" ? "📅" : "📆"} {arch.periode}</h4>
            <p style={{ margin: 0, fontSize: 12, color: C.textLight }}>QG: {arch.qg} · {new Date(arch.created_at).toLocaleDateString('fr-FR')}</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 12, color: C.textMid }}>{cultList.length} cultes · {pgfcList.length} PGFC · {evangList.length} evang</span>
            <Icon name={expanded[`m-${arch.id}`] ? "chevronUp" : "chevronDown"} />
          </div>
        </div>
        {expanded[`m-${arch.id}`] && (
          <div style={{ marginTop: 12 }}>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginBottom: 12 }}>
              <button onClick={() => copyWhatsApp(txt)} style={{ background: "#25D366", color: "#fff", border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>📱 WhatsApp résumé</button>
              <button onClick={() => exportPDF(elId, `Secretariat_${arch.periode}`)} style={{ background: C.navy, color: "#fff", border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>📄 PDF complet</button>
            </div>
            <div id={elId} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <h5 style={{ margin: "0 0 8px", color: C.navy, textAlign: "center", borderBottom: `2px solid ${C.navy}`, paddingBottom: 8 }}>RAPPORT SECRÉTARIAT — {arch.periode} — QG: {arch.qg}</h5>

              {/* Cultes 120 */}
              {cultList.length > 0 && (
                <div>
                  <h6 style={{ margin: "0 0 8px", color: C.navy, background: "#EEF2FF", padding: "6px 10px", borderRadius: 6 }}>🏛️ CULTES 120 ({cultList.length})</h6>
                  {cultList.map((r, i) => (
                    <div key={i} style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 6, padding: "8px 12px", marginBottom: 6 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <strong style={{ fontSize: 13 }}>📅 {r.date}</strong>
                        <span style={{ fontSize: 12, color: C.textMid }}>{r.semaine || ""}</span>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, fontSize: 12, color: C.textMid }}>
                        <span>🎤 Thème: <strong>{r.theme || "—"}</strong></span>
                        <span>👤 Prédicateur: <strong>{r.predicateur || "—"}</strong></span>
                        <span>📥 Arrivée: <strong style={{ color: C.success }}>{r.effectif_arrive || 0}</strong></span>
                        <span>📤 Départ: <strong>{r.effectif_depart || 0}</strong></span>
                        <span>✝️ Conversions: <strong style={{ color: C.gold }}>{r.conversions || 0}</strong></span>
                        <span>🙏 Rédédicace: <strong>{r.rededications || 0}</strong></span>
                      </div>
                      {r.observations && <p style={{ margin: "6px 0 0", fontSize: 12, color: C.textMid, fontStyle: "italic" }}>📝 {r.observations}</p>}
                    </div>
                  ))}
                </div>
              )}

              {/* Rapports PGFC */}
              {pgfcList.length > 0 && (
                <div>
                  <h6 style={{ margin: "0 0 8px", color: C.navy, background: "#F0FDF4", padding: "6px 10px", borderRadius: 6 }}>📋 RAPPORTS PGFC ({pgfcList.length})</h6>
                  {pgfcList.map((r, i) => (
                    <div key={i} style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 6, padding: "8px 12px", marginBottom: 6 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <strong style={{ fontSize: 13 }}>👤 {r.userName}</strong>
                        <span style={{ fontSize: 12, color: C.textLight }}>📅 {r.date}</span>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, fontSize: 12, color: C.textMid }}>
                        <span>📖 Sujet: <strong>{r.sujet || "—"}</strong></span>
                        <span>👥 Présences: <strong style={{ color: C.success }}>{r.presences || 0}</strong></span>
                        <span>💰 Offrandes: <strong style={{ color: C.gold }}>{fmtM(r.offrandes || 0)}</strong></span>
                        {r.hommes !== undefined && <span>👨 Hommes: <strong>{r.hommes || 0}</strong> · 👩 Femmes: <strong>{r.femmes || 0}</strong></span>}
                      </div>
                      {r.remarques && <p style={{ margin: "6px 0 0", fontSize: 12, color: C.textMid, fontStyle: "italic" }}>📝 {r.remarques}</p>}
                    </div>
                  ))}
                </div>
              )}

              {/* Évangélisations */}
              {evangList.length > 0 && (
                <div>
                  <h6 style={{ margin: "0 0 8px", color: C.navy, background: "#FFF7ED", padding: "6px 10px", borderRadius: 6 }}>🌍 ÉVANGÉLISATIONS ({evangList.length})</h6>
                  {evangList.map((e, i) => (
                    <div key={i} style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 6, padding: "8px 12px", marginBottom: 6, display: "flex", justifyContent: "space-between" }}>
                      <div>
                        <strong style={{ fontSize: 13 }}>🎯 {e.nom || ""} {e.prenom || ""}</strong>
                        <p style={{ margin: "2px 0 0", fontSize: 12, color: C.textMid }}>👤 Par: {e.userName} · 📅 {e.date}</p>
                        {e.tel && <p style={{ margin: "2px 0 0", fontSize: 12, color: C.textMid }}>📞 {e.tel}</p>}
                      </div>
                      {e.semaine && <span style={{ fontSize: 12, color: C.textLight, alignSelf: "center" }}>{e.semaine}</span>}
                    </div>
                  ))}
                </div>
              )}

              {/* Résumé */}
              <div style={{ background: C.navy, borderRadius: 8, padding: 12, display: "flex", justifyContent: "space-around", color: "#fff" }}>
                <div style={{ textAlign: "center" }}><div style={{ fontSize: 20, fontWeight: 700 }}>{cultList.length}</div><div style={{ fontSize: 11 }}>Cultes 120</div></div>
                <div style={{ textAlign: "center" }}><div style={{ fontSize: 20, fontWeight: 700 }}>{pgfcList.length}</div><div style={{ fontSize: 11 }}>Rapports PGFC</div></div>
                <div style={{ textAlign: "center" }}><div style={{ fontSize: 20, fontWeight: 700 }}>{evangList.length}</div><div style={{ fontSize: 11 }}>Évangélisations</div></div>
                <div style={{ textAlign: "center" }}><div style={{ fontSize: 20, fontWeight: 700, color: C.gold }}>{fmtM(pgfcList.reduce((s, r) => s + (r.offrandes || 0), 0))}</div><div style={{ fontSize: 11 }}>Total Offrandes PGFC</div></div>
              </div>
            </div>
          </div>
        )}
      </Card>
    );
  };

  const currentFinancesCount = offerings.filter(o => o.qg === user.qg && !o.admin_archived).length;
  const currentSecretariatCount = evang.filter(o => o.qg === user.qg && !o.admin_archived).length + groupReports.filter(o => o.qg === user.qg && !o.admin_archived).length;
  const canArchive = (activeTab === "finances" && canSeeFinances && !!onArchive) || (activeTab === "secretariat" && canSeeSecretariat && !!onArchiveSecretariat);
  const currentCount = activeTab === "finances" ? currentFinancesCount : currentSecretariatCount;

  return (
    <div>
      <SH title="Archives" sub="Consultation et gestion des archives" />

      {(canSeeFinances && canSeeSecretariat) && (
        <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
          <Btn onClick={() => setActiveTab("finances")} variant={activeTab === "finances" ? "primary" : "outline"} full>💰 Finances</Btn>
          <Btn onClick={() => setActiveTab("secretariat")} variant={activeTab === "secretariat" ? "primary" : "outline"} full>📋 Secrétariat</Btn>
        </div>
      )}

      {canArchive && (
        <div style={{ marginBottom: 16 }}>
          {!showArchiveForm ? (
            <div style={{ display: "flex", gap: 10, alignItems: "center", padding: "12px 16px", background: "#EFF6FF", borderRadius: 8, border: "1px solid #BFDBFE" }}>
              <span style={{ flex: 1, fontSize: 13, color: C.navy }}>{currentCount} enregistrement(s) en attente d'archivage</span>
              <Btn onClick={() => setShowArchiveForm(true)} variant="primary" size="sm">+ Créer une archive</Btn>
            </div>
          ) : (
            <div style={{ padding: 16, background: "#EFF6FF", borderRadius: 8, border: "1px solid #BFDBFE", display: "flex", flexDirection: "column", gap: 12 }}>
              <h4 style={{ margin: 0, color: C.navy }}>📁 Nouvelle archive</h4>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => setArchiveType("semaine")} style={{ flex: 1, padding: "8px", borderRadius: 6, border: `2px solid ${archiveType === "semaine" ? C.navy : C.border}`, background: archiveType === "semaine" ? C.navy : C.white, color: archiveType === "semaine" ? "#fff" : C.textMid, cursor: "pointer", fontWeight: 600 }}>📅 Semaine</button>
                <button onClick={() => setArchiveType("mois")} style={{ flex: 1, padding: "8px", borderRadius: 6, border: `2px solid ${archiveType === "mois" ? C.navy : C.border}`, background: archiveType === "mois" ? C.navy : C.white, color: archiveType === "mois" ? "#fff" : C.textMid, cursor: "pointer", fontWeight: 600 }}>📆 Mois</button>
              </div>
              <input type="text" placeholder={archiveType === "semaine" ? "Ex: Semaine 1 Mai" : "Ex: Rapport mois de Mai"} value={archiveName} onChange={e => setArchiveName(e.target.value)} style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 14, boxSizing: "border-box" }} />
              <div style={{ display: "flex", gap: 10 }}>
                <Btn onClick={handleDoArchive} variant="primary" full>✅ Archiver maintenant</Btn>
                <Btn onClick={() => setShowArchiveForm(false)} variant="outline">Annuler</Btn>
              </div>
            </div>
          )}
        </div>
      )}

      <input type="text" placeholder="Rechercher par semaine, mois, jour, nom..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 14, marginBottom: 16, boxSizing: "border-box" }} />

      {tabArchives.length === 0
        ? <p style={{ textAlign: "center", marginTop: 40, color: C.textLight }}>Aucune archive trouvée.</p>
        : <div>{tabArchives.map(arch => {
            if (arch.type === "finances") {
              return arch.archiveType === "semaine" ? renderWeekReport(arch) : renderMonthReport(arch);
            }
            return renderSecReport(arch);
          })}</div>
      }
    </div>
  );
};


export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState("dashboard");

  const [offerings, setOfferings] = useState([]);
  const [groupReports, setGroupReports] = useState([]);
  const [archives, setArchives] = useState([]);
  const [evang, setEvang] = useState([]);
  const [members, setMembers] = useState([]);
  
  // 🟢 CORRECTION INITIALISATION VIDE (Evite le clignotement)
  const [notifs, setNotifs] = useState([]);

  const [readNotifsIds, setReadNotifsIds] = useState([]);
  const [lastSeenEvangCount, setLastSeenEvangCount] = useState(() => parseInt(localStorage.getItem('gms_seen_evang') || '0', 10));
  const [deletedNotifsIds, setDeletedNotifsIds] = useState([]);

  const [isOnline, setIsOnline] = useState(true);
  const [authChecking, setAuthChecking] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [toast, setToast] = useState(null);
  const [activeCats, setActiveCats] = useState([]);

  const [isMobile, setIsMobile] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 800);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const addToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((current) => (current === msg ? null : current)), 4000);
  };

  useEffect(() => {
    if (user) {
      setReadNotifsIds(safeJSONParse(`gms_read_notifs_${user.id}`, []));
      setDeletedNotifsIds(safeJSONParse(`gms_deleted_notifs_${user.id}`, []));
    } else {
      setReadNotifsIds([]);
      setDeletedNotifsIds([]);
    }
  }, [user]);

  useEffect(() => {
    const timer = setTimeout(() => { setAuthChecking(false); }, 2000);
    return () => clearTimeout(timer);
  }, []);



  useEffect(() => {
    if (!user) return;

    // Fonction générique pour mettre à jour l'état local selon l'événement
    const handleRealtime = (payload, setStateFn) => {
      // Filtrage QG (sauf super_admin)
      if (payload.new && payload.new.qg && payload.new.qg !== user.qg && user.role !== "super_admin") return;
      
      if (payload.eventType === 'INSERT') {
        setStateFn((prev) => {
          if (prev.some(i => i.id === payload.new.id)) return prev;
          return [payload.new, ...prev];
        });
      } else if (payload.eventType === 'UPDATE') {
        setStateFn((prev) => prev.map(i => i.id === payload.new.id ? payload.new : i));
      } else if (payload.eventType === 'DELETE') {
        setStateFn((prev) => prev.filter(i => i.id !== payload.old.id));
      }
    };

    const channelName1 = `global-data-1-${user.id}-${Date.now()}`;
    const channelName2 = `global-data-2-${user.id}-${Date.now()}`;

    const sub1 = supabase
      .channel(channelName1)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifs' }, (p) => handleRealtime(p, setNotifs))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'offerings' }, (p) => handleRealtime(p, setOfferings))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'evang' }, (p) => handleRealtime(p, setEvang))
      .subscribe();

    const sub2 = supabase
      .channel(channelName2)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'members' }, (p) => handleRealtime(p, setMembers))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'group_reports' }, (p) => handleRealtime(p, setGroupReports))
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'archives' }, (payload) => {
        if (payload.new) setArchives(prev => prev.some(a => a.id === payload.new.id) ? prev : [payload.new, ...prev]);
      })
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          console.warn('Realtime hors-ligne');
        }
      });

    return () => { 
      supabase.removeChannel(sub1);
      supabase.removeChannel(sub2);
    };
  }, [user]);



  useEffect(() => {
    const checkActiveSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const { data: profile } = await supabase.from("profiles").select("*").eq("id", session.user.id).single();
          if (profile) { setUser(profile); localStorage.setItem("gms_cached_user", JSON.stringify(profile)); }
        }
      } catch (err) {
        // Ignorer l'erreur pour forcer la connexion
      } finally { setAuthChecking(false); }
    };
    checkActiveSession();
  }, []);

  useEffect(() => {
    const fetchDonnees = async () => {
      if (!navigator.onLine) {
        setOfferings(safeJSONParse("cache_offerings", []));
        setEvang(safeJSONParse("cache_evang", []));
        setMembers(safeJSONParse("cache_members", []));
        setActiveCats(safeJSONParse("cache_cats", []));
        return;
      }
      setDataLoading(true);
      try {
        const [offRes, evangRes, memRes, notifRes, catRes, grRes, archRes] = await Promise.all([
          supabase.from("offerings").select("*").eq("qg", user.qg).order("id", { ascending: false }),
          supabase.from("evang").select("*").eq("qg", user.qg).order("id", { ascending: false }),
          supabase.from("members").select("*").eq("qg", user.qg).order("id", { ascending: false }),
          localStorage.getItem(`gms_new_signup_${user.id}`) === 'true' 
            ? supabase.from("notifs").select("*").eq("userId", user.id).order("id", { ascending: false })
            : supabase.from("notifs").select("*").eq("qg", user.qg).or(`userId.eq.${user.id},userId.eq.all`).order("id", { ascending: false }).limit(50),
          supabase.from("active_categories").select("*").eq("qg", user.qg).order("id", { ascending: true }),
          supabase.from("group_reports").select("*").eq("qg", user.qg).order("id", { ascending: false }),
          user.role === "super_admin"
            ? supabase.from("archives").select("*").order("id", { ascending: false })
            : supabase.from("archives").select("*").eq("qg", user.qg).order("id", { ascending: false })
        ]);
        if (offRes.data) { setOfferings(offRes.data); localStorage.setItem("cache_offerings", JSON.stringify(offRes.data)); }
        if (evangRes.data) { setEvang(evangRes.data); localStorage.setItem("cache_evang", JSON.stringify(evangRes.data)); }
        if (memRes.data) { setMembers(memRes.data); localStorage.setItem("cache_members", JSON.stringify(memRes.data)); }
        if (catRes.data) { setActiveCats(catRes.data); localStorage.setItem("cache_cats", JSON.stringify(catRes.data)); }
        if (grRes && grRes.data) { setGroupReports(grRes.data); }
        if (archRes && archRes.data) { setArchives(archRes.data); }
        if (notifRes.data) setNotifs(prev => {
          // Fusionner les notifs existantes (ex: bienvenue) avec celles de la DB
          const merged = [...notifRes.data];
          prev.forEach(n => { if (!merged.some(m => m.id === n.id)) merged.unshift(n); });
          return merged.sort((a, b) => (b.id || 0) - (a.id || 0));
        });
      } catch (e) { } finally { setDataLoading(false); }
    };
    if (user) fetchDonnees();
  }, [user, isOnline]);

  const demanderPermissionPush = async (userId) => {
    if (Capacitor.isNativePlatform()) {
      await PushNotifications.removeAllListeners();
      const permStatus = await PushNotifications.requestPermissions();
      if (permStatus.receive === 'granted') { await PushNotifications.register(); }
      PushNotifications.addListener('registration', async (token) => {
        await supabase.from('profiles').update({ push_token: token.value }).eq('id', userId);
      });
    }
  };

  useEffect(() => { if (user) { demanderPermissionPush(user.id); } }, [user]);

  
  const handleArchiveFinances = async (type, customName) => {
    if (!isOnline) { addToast("⚠️ Connexion requise."); return; }
    try {
      const rawData = offerings.filter(o => o.qg === user.qg && !o.admin_archived);
      if (rawData.length === 0) { addToast("Aucune donnée à archiver."); return; }

      const periode = customName || (type === "semaine"
        ? `Semaine ${WK} - ${new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`
        : new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }));

      // Structure rapport SEMAINE: groupé par Jour
      const buildWeekReport = (data) => {
        const byDay = {};
        const DAYS_ORDER = ["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"];
        data.forEach(o => {
          const d = o.jour || "—";
          if (!byDay[d]) byDay[d] = { jour: d, offrandes: [], total: 0 };
          byDay[d].offrandes.push({ type: o.type, montant: o.montant, donateur: o.donateur || "" });
          byDay[d].total += (o.montant || 0);
        });
        const jours = DAYS_ORDER.filter(d => byDay[d]).map(d => byDay[d]);
        const grandTotal = jours.reduce((s, j) => s + j.total, 0);
        return { semaine: WK, jours, grandTotal };
      };

      // Structure rapport MOIS: groupé par Semaine → Jour
      const buildMonthReport = (data) => {
        const byWeek = {};
        data.forEach(o => {
          const w = o.semaine || "Sem";
          if (!byWeek[w]) byWeek[w] = { semaine: w, jours: {}, total: 0 };
          const d = o.jour || "—";
          if (!byWeek[w].jours[d]) byWeek[w].jours[d] = { jour: d, offrandes: [], total: 0 };
          byWeek[w].jours[d].offrandes.push({ type: o.type, montant: o.montant, donateur: o.donateur || "" });
          byWeek[w].jours[d].total += (o.montant || 0);
          byWeek[w].total += (o.montant || 0);
        });
        const semaines = Object.values(byWeek).map(w => ({
          ...w,
          jours: Object.values(w.jours)
        }));
        const grandTotal = semaines.reduce((s, w) => s + w.total, 0);
        return { semaines, grandTotal };
      };

      const reportData = type === "semaine" ? buildWeekReport(rawData) : buildMonthReport(rawData);
      const payload = { qg: user.qg, type: "finances", periode, archiveType: type, data: reportData };
      await supabase.from("archives").insert([payload]);

      if (type === "mois") {
        await supabase.from("offerings").update({ admin_archived: true }).eq("qg", user.qg);
        setOfferings((p) => p.map(o => o.qg === user.qg ? { ...o, admin_archived: true } : o));
      } else {
        await supabase.from("offerings").update({ admin_archived: true }).eq("qg", user.qg).eq("semaine", WK);
        setOfferings((p) => p.map(o => (o.qg === user.qg && o.semaine === WK) ? { ...o, admin_archived: true } : o));
      }
      const { data: archData } = await supabase.from('archives').select('*');
      if (archData) setArchives(archData);
      addToast(`✅ Archive "${periode}" créée.`);
    } catch (err) { addToast("❌ Erreur d'archivage."); }
  };
  const handleResetMonthFinances = () => handleArchiveFinances("mois");


  const handleResetUserWeek = async (semaine) => {
    if (!isOnline) { addToast("⚠️ Connexion requise pour réinitialiser."); return; }
    const confirm = window.confirm(`❓ Êtes-vous sûr de vouloir masquer vos données de la semaine ${semaine} ? (Elles resteront visibles pour l'administration)`);
    if (!confirm) return;
    try {
      await supabase.from("offerings").update({ user_archived: true }).eq("userId", user.id).eq("semaine", semaine);
      await supabase.from("evang").update({ user_archived: true }).eq("userId", user.id).eq("semaine", semaine);
      
      setOfferings(p => p.map(o => (o.userId === user.id && o.semaine === semaine) ? { ...o, user_archived: true } : o));
      setEvang(p => p.map(e => (e.userId === user.id && e.semaine === semaine) ? { ...e, user_archived: true } : e));
      
      addToast("🗑️ Semaine réinitialisée.");
    } catch (err) {
      addToast("❌ Erreur de réinitialisation.");
    }
  };

  const handleArchiveSecretariat = async (type, customName) => {
    if (!isOnline) { addToast("⚠️ Connexion requise."); return; }
    try {
      const monthEvang = evang.filter(o => o.qg === user.qg && !o.admin_archived);
      const monthMembers = members.filter(o => o.qg === user.qg);
      const monthGroupReports = groupReports.filter(o => o.qg === user.qg && !o.admin_archived);
      const { data: cultData } = await supabase.from("cult_reports").select("*").eq("qg", user.qg);
      const monthCultReports = (cultData || []).filter(r => !r.admin_archived && (type === "mois" || !r.semaine || r.semaine === WK));
      if (monthEvang.length === 0 && monthGroupReports.length === 0 && monthCultReports.length === 0) {
        addToast("Aucune donnée à archiver."); return;
      }
      const periode = customName || (type === "semaine"
        ? `Semaine ${WK} - ${new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`
        : new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }));
      const payload = { qg: user.qg, type: "evangelisations", periode, archiveType: type, data: { evang: monthEvang, members: monthMembers, groupReports: monthGroupReports, cultReports: monthCultReports } };
      await supabase.from("archives").insert([payload]);
      if (type === "mois") {
        await supabase.from("evang").update({ admin_archived: true }).eq("qg", user.qg);
        await supabase.from("group_reports").update({ admin_archived: true }).eq("qg", user.qg);
        await supabase.from("cult_reports").update({ admin_archived: true }).eq("qg", user.qg);
        setEvang((p) => p.map(o => o.qg === user.qg ? { ...o, admin_archived: true } : o));
        setGroupReports((p) => p.map(o => o.qg === user.qg ? { ...o, admin_archived: true } : o));
      } else {
        await supabase.from("evang").update({ admin_archived: true }).eq("qg", user.qg).eq("semaine", WK);
        await supabase.from("group_reports").update({ admin_archived: true }).eq("qg", user.qg).eq("semaine", WK);
        setEvang((p) => p.map(o => (o.qg === user.qg && o.semaine === WK) ? { ...o, admin_archived: true } : o));
        setGroupReports((p) => p.map(o => (o.qg === user.qg && o.semaine === WK) ? { ...o, admin_archived: true } : o));
      }
      const { data: archData } = await supabase.from('archives').select('*');
      if (archData) setArchives(archData);
      addToast(`✅ Archive "${periode}" créée.`);
    } catch (err) { addToast("❌ Erreur d'archivage."); }
  };
  const handleResetMonthEvang = () => handleArchiveSecretariat("mois");

  const handleAddOffering = async (newOff) => {
    const payload = { ...newOff, qg: user.qg };
    const localItem = { id: "temp-" + Date.now(), ...payload };
    setOfferings((p) => [localItem, ...p]);
    if (!isOnline) {
      const queue = safeJSONParse("gms_offline_queue", []); queue.push({ action: "offering", data: payload }); localStorage.setItem("gms_offline_queue", JSON.stringify(queue)); addToast("📥 Saisie locale enregistrée"); return;
    }
    setIsAdding(true);
    try {
      const { data } = await supabase.from("offerings").insert([payload]).select();
      if (data) {
        setOfferings((p) => {
          if (p.some(i => i.id === data[0].id && i.id !== localItem.id)) return p.filter(i => i.id !== localItem.id);
          return p.map((item) => (item.id === localItem.id ? data[0] : item));
        });
        addToast("✅ Offrande synchronisée !");
      }
    } catch (err) { } finally { setIsAdding(false); }
  };



  const handleDeleteOffering = async (id) => {
    if (!isOnline) { addToast("⚠️ Impossible de supprimer hors-ligne."); return; }
    if (window.confirm("🗑️ Êtes-vous sûr de vouloir supprimer cette offrande ?")) {
      try {
        await supabase.from("offerings").update({ admin_archived: true }).eq("id", id);
        setOfferings((p) => p.map(o => o.id === id ? { ...o, admin_archived: true } : o));
        addToast("🗑️ Offrande supprimée.");
      } catch (err) { addToast("❌ Erreur de suppression."); }
    }
  };

  const handleDeleteGroupReport = async (id) => {
    if (!window.confirm("Supprimer ce rapport définitivement ?")) return;
    if (!isOnline) { addToast("⚠️ Impossible de supprimer hors-ligne."); return; }
    try {
      await supabase.from("group_reports").delete().eq("id", id);
      setGroupReports((p) => p.filter(r => r.id !== id));
      addToast("🗑️ Rapport supprimé.");
    } catch (err) { addToast("❌ Erreur de suppression."); }
  };

  const handleDeleteArchive = async (id) => {
    if (!window.confirm("⚠️ Supprimer cette archive définitivement ? Cette action est irréversible.")) return;
    if (!isOnline) { addToast("⚠️ Impossible de supprimer hors-ligne."); return; }
    try {
      await supabase.from("archives").delete().eq("id", id);
      setArchives((p) => p.filter(a => a.id !== id));
      addToast("🗑️ Archive supprimée.");
    } catch (err) { addToast("❌ Erreur de suppression."); }
  };

  const handleEditOffering = async (id, newType) => {
    if (!isOnline) { addToast("⚠️ Impossible de modifier hors-ligne."); return; }
    try {
      await supabase.from("offerings").update({ type: newType }).eq("id", id);
      setOfferings((p) => p.map(o => o.id === id ? { ...o, type: newType } : o));
      addToast("✅ Offrande modifiée.");
    } catch (err) { addToast("❌ Erreur de modification."); }
  };

  const handleAddCategory = async (name) => {
    if (!name || !isOnline) return;
    try {
      const payload = { qg: user.qg, name };
      const { data } = await supabase.from("active_categories").insert([payload]).select();
      if (data) setActiveCats(p => [...p, data[0]]);
      addToast("✅ Catégorie ajoutée");
    } catch (e) { addToast("❌ Erreur d'ajout"); }
  };

  const handleDeleteCategory = async (id) => {
    if (!isOnline) return;
    try {
      await supabase.from("active_categories").delete().eq("id", id);
      setActiveCats(p => p.filter(c => c.id !== id));
      addToast("🗑️ Catégorie supprimée");
    } catch (e) { addToast("❌ Erreur de suppression"); }
  };

  const handleAddEvang = async (newEv) => {
    const payload = { ...newEv, qg: user.qg };
    const localItem = { id: "temp-" + Date.now(), ...payload }; setEvang((p) => [localItem, ...p]);
    if (!isOnline) {
      const queue = safeJSONParse("gms_offline_queue", []); queue.push({ action: "evang", data: payload }); localStorage.setItem("gms_offline_queue", JSON.stringify(queue)); addToast("📥 Fiche conservée localement"); return;
    }
    setIsAdding(true);
    try { 
      const { data } = await supabase.from("evang").insert([payload]).select(); 
      if (data) {
        setEvang((p) => {
          if (p.some(i => i.id === data[0].id && i.id !== localItem.id)) return p.filter(i => i.id !== localItem.id);
          return p.map((i) => (i.id === localItem.id ? data[0] : i));
        });
        addToast("✅ Fiche ajoutée !"); 
      }
    } catch (err) { } finally { setIsAdding(false); }
  };

  const handleAddMember = async (newMem) => {
    const payload = { ...newMem, qg: user.qg };
    const localItem = { id: "temp-" + Date.now(), ...payload }; setMembers((p) => [localItem, ...p]);
    if (!isOnline) return;
    setIsAdding(true);
    try { 
      const { data } = await supabase.from("members").insert([payload]).select(); 
      if (data) {
        setMembers((p) => {
          if (p.some(i => i.id === data[0].id && i.id !== localItem.id)) return p.filter(i => i.id !== localItem.id);
          return p.map((i) => (i.id === localItem.id ? data[0] : i));
        });
        addToast("✅ Inscrit !"); 
      }
    } catch (err) { } finally { setIsAdding(false); }
  };

  const handleAddNotif = async (n) => {
    const payload = {
      message: n.message,
      date: n.date,
      auteur: n.auteur,
      userId: n.userId,
      recipientType: n.recipientType || "all",
      qg: user.qg
    };
    if (isOnline) {
      const { error } = await supabase.from("notifs").insert([payload]);
      if (error) {
        addToast(`❌ Échec d'envoi Cloud : ${error.message}`);
      } else {
        addToast("📢 Message diffusé à votre QG !");
      }
    } else {
      setNotifs((p) => [{ ...payload, id: Date.now() }, ...p]);
      addToast("📢 Message enregistré localement (en attente de réseau).");
    }
  };

  const handleDeleteNotif = async (id) => {
    if (isOnline) {
      await supabase.from('notifs').update({ admin_archived: true }).eq('id', id);
    }
    setNotifs(p => p.map(n => n.id === id ? { ...n, admin_archived: true } : n));
    addToast("🗑️ Message supprimé de votre historique.");
  };

  const handleUpdateNotifDate = async (id) => {
    const current = notifs.find(n => n.id === id);
    if (!current) return;
    const newDate = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const payload = {
      message: current.message,
      date: newDate,
      auteur: current.auteur,
      userId: current.userId,
      recipientType: current.recipientType,
      qg: current.qg
    };
    
    // Pour que le message repasse en "non lu" chez tout le monde et remonte en haut de la liste, on le recrée.
    await supabase.from('notifs').delete().eq('id', id);
    const { data, error } = await supabase.from('notifs').insert([payload]).select();
    
    if (!error && data) {
      addToast("✅ Message renvoyé avec succès !");
    } else {
      addToast("❌ Erreur lors du renvoi.");
    }
  };

  const readNotif = (id) => {
    const updated = [...readNotifsIds, id];
    setReadNotifsIds(updated);
    if (user) localStorage.setItem(`gms_read_notifs_${user.id}`, JSON.stringify(updated));
  };

  const readAll = (ids) => {
    const updated = [...new Set([...readNotifsIds, ...ids])];
    setReadNotifsIds(updated);
    if (user) localStorage.setItem(`gms_read_notifs_${user.id}`, JSON.stringify(updated));
  };

  const deleteNotif = (id) => {
    const updated = [...deletedNotifsIds, id];
    setDeletedNotifsIds(updated);
    if (user) localStorage.setItem(`gms_deleted_notifs_${user.id}`, JSON.stringify(updated));
  };

  const deleteAllReadNotifs = () => {
    const newlyDeleted = readNotifsIds.filter(id => !deletedNotifsIds.includes(id));
    const updated = [...deletedNotifsIds, ...newlyDeleted];
    setDeletedNotifsIds(updated);
    if (user) localStorage.setItem(`gms_deleted_notifs_${user.id}`, JSON.stringify(updated));
  };

  // 🟢 CORRECTION DECONNEXION : Purge totale
  const handleLogout = async () => {
    if (user && Capacitor.isNativePlatform()) {
      await supabase.from('profiles').update({ push_token: null }).eq('id', user.id);
    }
    await supabase.auth.signOut();
    setUser(null);
    setOfferings([]);
    setEvang([]);
    setMembers([]);
    setNotifs([]);
    setReadNotifsIds([]);
    setDeletedNotifsIds([]);
    
    localStorage.removeItem("gms_cached_user");
    localStorage.removeItem("cache_offerings");
    localStorage.removeItem("cache_evang");
    localStorage.removeItem("cache_members");
    localStorage.removeItem("gms_offline_queue");

    window.location.reload(); 
  };

  const handleResetData = async () => {
    const confirm = window.confirm(`⚠️ Êtes-vous sûr de vouloir supprimer TOUTES les données du QG ${user.qg} ? Action irréversible.`);
    if (!confirm) return;
    try {
      if (isOnline) {
        await supabase.from('offerings').delete().eq('qg', user.qg);
        await supabase.from('evang').delete().eq('qg', user.qg);
        await supabase.from('members').delete().eq('qg', user.qg);
        await supabase.from('notifs').delete().eq('qg', user.qg);
      }
      setOfferings([]); setEvang([]); setMembers([]); setNotifs([]);
      setReadNotifsIds([]); setDeletedNotifsIds([]);
      localStorage.removeItem("cache_offerings");
      localStorage.removeItem("cache_evang");
      localStorage.removeItem("cache_members");
      if (user) {
        localStorage.removeItem(`gms_read_notifs_${user.id}`);
        localStorage.removeItem(`gms_deleted_notifs_${user.id}`);
      }
      localStorage.removeItem("gms_offline_queue");
      addToast(`🗑️ Base de données du QG ${user.qg} réinitialisée avec succès.`);
    } catch (e) {
      addToast("❌ Erreur lors de la suppression des données.");
    }
  };

  const onTouchStart = (e) => { setTouchEnd(null); setTouchStart(e.targetTouches[0].clientX); };
  const onTouchMove = (e) => setTouchEnd(e.targetTouches[0].clientX);
  const onTouchEndEvent = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > 50 && isMobile && isSidebarOpen) setIsSidebarOpen(false);
    if (distance < -50 && isMobile && !isSidebarOpen) setIsSidebarOpen(true);
  };

  if (authChecking) return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: C.bg, color: C.navy, fontSize: 18 }}>
      <Icon name="loader" size={40} style={{ animation: "spin 1s linear infinite", marginBottom: 16 }} />
      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
      <div>Initialisation du système...</div>
    </div>
  );
  if (!user) return <Login onAuthSuccess={(profile, welcomeNotif) => {
    setUser(profile);
    if (welcomeNotif) setNotifs([welcomeNotif]);
  }} onToast={addToast} />;

  const render = () => {
    if (dataLoading) return <div style={{ height: "60vh", display: "flex", alignItems: "center", justifyContent: "center", color: C.navy, fontSize: 16 }}>🔄 Synchronisation Cloud...</div>;
    const r = user.role;
    const adminOfferings = offerings.filter(o => !o.admin_archived);
    const adminEvang = evang.filter(e => !e.admin_archived);
    const adminGroupReports = groupReports.filter(g => !g.admin_archived);

    if (view === "notifications") return (
      <NotifPanel
        notifs={notifs}
        readNotifsIds={readNotifsIds}
        deletedNotifsIds={deletedNotifsIds}
        user={user}
        onRead={readNotif}
        onReadAll={readAll}
        onDelete={deleteNotif}
        onDeleteAllRead={deleteAllReadNotifs}
      />
    );

    if (r === "user") {
      if (view === "dashboard") return <UserAppDashboard user={user} offerings={offerings} />;
      if (view === "offerings") return <OfferingForm user={user} offerings={offerings} onAdd={handleAddOffering} isAdding={isAdding} activeCats={activeCats} />;
      if (view === "evangelizations") return <EvangelizationUserView user={user} evang={evang} onAdd={handleAddEvang} isAdding={isAdding} />;
      if (view === "recap") return <UserRecap user={user} offerings={offerings} onResetWeek={handleResetUserWeek} />;
    }
    if (r === "berger") {
      if (view === "dashboard") return <UserAppDashboard user={user} offerings={offerings} />;
      if (view === "offerings") return <OfferingForm user={user} offerings={offerings} onAdd={handleAddOffering} isAdding={isAdding} activeCats={activeCats} />;
      if (view === "groupe") return <BergerGroupe user={user} offerings={offerings} onAdd={handleAddOffering} isAdding={isAdding} activeCats={activeCats} />;
      if (view === "group_report") return <BergerGroupReportForm user={user} onToast={addToast} />;
      if (view === "evangelizations") return <EvangelizationUserView user={user} evang={evang} onAdd={handleAddEvang} isAdding={isAdding} />;
      if (view === "recap") return <UserRecap user={user} offerings={offerings} onResetWeek={handleResetUserWeek} />;
    }
    if (r === "admin_financier") {
      if (view === "dashboard") return <FinancierDashboard offerings={adminOfferings} onResetMonth={handleResetMonthFinances} />;
      if (view === "daily") return <FinancierRecap offerings={adminOfferings} period="daily" onDelete={handleDeleteOffering} onEdit={handleEditOffering} />;
      if (view === "weekly") return <FinancierRecap offerings={adminOfferings} period="weekly" onDelete={handleDeleteOffering} onEdit={handleEditOffering} />;
      if (view === "sunday") return <SundayManagement offerings={adminOfferings} onAdd={handleAddOffering} isAdding={isAdding} activeCats={activeCats} onAddCat={handleAddCategory} onDelCat={handleDeleteCategory} />;
      if (view === "messages") return <SundaySendMessage onNotif={handleAddNotif} notifs={notifs} user={user} onDeleteNotif={handleDeleteNotif} onUpdateNotifDate={handleUpdateNotifDate} />;
      if (view === "report") return <ReportView offerings={adminOfferings} evang={adminEvang} members={members} user={user} type="financier" />;
      if (view === "archives") return <ArchivesView archives={archives} user={user} onArchive={handleArchiveFinances} offerings={offerings} onDeleteArchive={handleDeleteArchive} />;
    }
    if (r === "admin_secretariat") {
      if (view === "dashboard") return <SecretariatDashboard evang={adminEvang} members={members} onResetMonth={handleResetMonthEvang} />;
      if (view === "evangelizations") return <EvangelizationAdminView evang={adminEvang} readOnly={true} />;
      if (view === "members") return <MembersView members={members} onAdd={handleAddMember} isAdding={isAdding} />;
      if (view === "control_report") return <SecretariatControlReport user={user} onToast={addToast} />;
      if (view === "report") return <SecretariatGlobalRegister />;
      if (view === "messages") return <SendReminder onNotif={handleAddNotif} notifs={notifs} user={user} onDeleteNotif={handleDeleteNotif} onUpdateNotifDate={handleUpdateNotifDate} />;
      if (view === "group_reports") return <SecretariatGroupReportsView groupReports={adminGroupReports} onDelete={handleDeleteGroupReport} />;
      if (view === "archives") return <ArchivesView archives={archives} user={user} onArchiveSecretariat={handleArchiveSecretariat} evang={evang} groupReports={groupReports} members={members} onDeleteArchive={handleDeleteArchive} />;
    }
    if (r === "super_admin") {
      if (view === "dashboard") return <SuperAdminDash offerings={adminOfferings} evang={adminEvang} members={members} onReset={handleResetData} setView={setView} />;
      if (view === "finances") return <FinancierDashboard offerings={adminOfferings} />;
      if (view === "secretariat") return <SecretariatDashboard evang={adminEvang} members={members} />;
      if (view === "users") return <SuperAdminUsersView members={members} />;
      if (view === "archives") return <ArchivesView archives={archives} user={user} onArchive={handleArchiveFinances} onArchiveSecretariat={handleArchiveSecretariat} offerings={offerings} evang={evang} groupReports={groupReports} members={members} onDeleteArchive={handleDeleteArchive} />;
    }

    return <div>Vue Introuvable</div>;
  };

  const unreadCount = notifs.filter((n) => {
    if (n.userId !== "all" && n.userId !== user?.id) return false;
    if (readNotifsIds.includes(n.id)) return false;
    if (deletedNotifsIds.includes(n.id)) return false;
    if (n.recipientType === "faithful_only" && ADMIN_ROLES.includes(user.role)) return false;
    return true;
  }).length;

  return (
    <div onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEndEvent} style={{ display: "flex", height: "100vh", width: "100vw", overflow: "hidden", background: C.bg, fontFamily: "system-ui, sans-serif" }}>
      {isMobile && isSidebarOpen && <div onClick={() => setIsSidebarOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 998 }} />}
      <Sidebar user={user} view={view} setView={setView} notifCount={unreadCount} onLogout={handleLogout} isOnline={isOnline} isMobile={isMobile} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} groupReports={groupReports} evang={evang} seenEvangCount={lastSeenEvangCount} onViewEvang={() => { const n = evang.length; setLastSeenEvangCount(n); localStorage.setItem('gms_seen_evang', String(n)); }} />
      <main style={{ flex: 1, display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden", position: "relative" }}>
        {isMobile && (
          <div className="no-print" style={{ background: C.white, padding: "16px 20px", display: "flex", alignItems: "center", borderBottom: `1px solid ${C.border}`, zIndex: 10 }}>
            <button onClick={() => setIsSidebarOpen(true)} style={{ background: "transparent", border: "none", cursor: "pointer", marginRight: 16, padding: 0, display: "flex" }}><Icon name="menu" size={24} color={C.navyDark} /></button>
            <h2 style={{ margin: 0, fontSize: 18, color: C.navyDark, fontWeight: 700 }}>VLR MANAGER</h2>
          </div>
        )}
        <div style={{ flex: 1, overflowY: "auto", padding: isMobile ? "20px 16px" : "32px 48px" }}>
          <div style={{ maxWidth: 1200, margin: "0 auto" }}>{render()}</div>
        </div>
      </main>
      {toast && (
        <div style={{ position: "fixed", bottom: isMobile ? 16 : 32, right: isMobile ? 16 : 32, left: isMobile ? 16 : "auto", background: C.navyDark, color: C.white, padding: "16px 24px", borderRadius: 12, boxShadow: "0 10px 30px rgba(0,0,0,0.2)", zIndex: 9999, display: "flex", alignItems: "center", gap: 14, animation: "slideIn 0.3s ease-out" }}>
          <style>{`@keyframes slideIn { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }`}</style>
          <div style={{ color: C.gold, display: "flex", alignItems: "center" }}><Icon name="bell" size={20} /></div>
          <div style={{ fontSize: 14, fontWeight: 500, flex: 1 }}>{toast}</div>
          <button onClick={() => setToast(null)} style={{ background: "none", border: "none", color: C.white, cursor: "pointer", fontSize: 16, padding: 0, opacity: 0.7 }}>×</button>
        </div>
      )}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          main { padding: 0 !important; overflow: visible !important; }
          #print-zone { border: none !important; padding: 0 !important; width: 100% !important; }
          body { background: white !important; color: black !important; }
        }
      `}</style>
    </div>
  );
}