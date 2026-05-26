/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : Login.jsx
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
export const ROLE_CODES = {
  berger: "BERGER-2026",
  admin_financier: "FINANCE-2026",
  admin_secretariat: "SECRETAIRE-2026",
  super_admin: "SUPER_ADMIN-2026"
};

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const Login = ({ onAuthSuccess, onToast }) => {
  // 📦 État local (State) : Variables réactives de l'interface
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nom, setNom] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("utilisateur");
  const [groupe, setGroupe] = useState("");
  const [qg, setQg] = useState("Fès");
  const [secretCode, setSecretCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorDetails, setErrorDetails] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [showSecret, setShowSecret] = useState(false);

  // ⚡ Fonction Gestionnaire (Handler) : Exécute une action métier ou UI
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!navigator.onLine) {
      setErrorDetails("Connexion Internet requise pour s'inscrire ou se connecter.");
      return;
    }
    setLoading(true);
    setErrorDetails("");

      // Bloc try/catch : Sécurisation de l'exécution contre les erreurs
    try {
      if (isSignUp) {
        if (role !== "utilisateur" && secretCode !== ROLE_CODES[role]) {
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

  // 🎨 Rendu Visuel (JSX) : Construit l'interface utilisateur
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
                <Sel label="Votre Rôle" value={role} onChange={setRole} options={[{ value: "utilisateur", label: "Fidèle" }, { value: "berger", label: "Berger" }, { value: "admin_financier", label: "Admin Financier" }, { value: "admin_secretariat", label: "Admin Secrétariat" }, { value: "super_admin", label: "Super Admin" }]} />
                {role !== "utilisateur" && (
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