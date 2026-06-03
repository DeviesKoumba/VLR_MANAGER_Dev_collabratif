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

// Codes secrets d'accès gérés dynamiquement via la base de données Supabase

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const Login = ({ onAuthSuccess, onToast }) => {
  //  État local (State) : Variables réactives de l'interface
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

  //  Fonction Gestionnaire (Handler) : Exécute une action métier ou UI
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
        if (role !== "utilisateur" && role !== "baptise") {
          const finalQg = role === "admin_national" ? "NATIONAL" : qg;
          const { data: codeData, error: codeError } = await supabase
            .from("access_codes")
            .select("code")
            .eq("role", role)
            .eq("qg", finalQg)
            .single();

          if (codeError || !codeData || secretCode !== codeData.code) {
            setErrorDetails(`Code secret invalide pour le rôle: ${roleName(role)}.`);
            setLoading(false);
            return;
          }
        }

        const finalQgForSignup = role === "admin_national" ? "NATIONAL" : qg;
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email, password, options: { data: { nom, role, phone, groupe: role === "berger" ? groupe : null, qg: finalQgForSignup } }
        });

        if (authError) { setErrorDetails(authError.message); setLoading(false); return; }
        if (authData?.user) {
          onToast(" Compte créé avec succès !");

          // Récupère la session active : soit celle du signUp, soit on tente une connexion directe
          let activeSession = authData.session;
          if (!activeSession) {
            // Supabase Cloud peut exiger une confirmation email  on tente quand même une connexion
            const { data: loginData } = await supabase.auth.signInWithPassword({ email, password });
            activeSession = loginData?.session || null;
          }

          if (activeSession) {
            // Le trigger SQL peut prendre un court instant  on réessaie jusqu'à 5 fois
            let profile = null;
            let profileError = null;
            for (let attempt = 0; attempt < 5; attempt++) {
              await new Promise(r => setTimeout(r, 600));
              const { data, error } = await supabase.from("profiles").select("*").eq("id", authData.user.id).single();
              if (data) { profile = data; break; }
              if (error) { profileError = error.message; }
            }

            if (profile) {
              if (profile.is_active === false) {
                setErrorDetails("Votre compte a été désactivé par un administrateur.");
                setLoading(false);
                return;
              }
              localStorage.setItem(`gms_new_signup_${profile.id}`, 'true');
              const welcomePayload = {
                  message: " BIENVENUE SUR LA PLATEFORME VLR MANAGER !",
                  date: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
                  auteur: "Système",
                  qg: profile.qg,
                  userId: profile.id,
                  recipientType: "all"
              };
              const { data: welcomeData } = await supabase.from("notifs").insert([welcomePayload]).select().single();
              onAuthSuccess(profile, welcomeData || welcomePayload);
            } else {
              // Profil introuvable même après retries  informer l'utilisateur avec l'erreur exacte
              setErrorDetails(`Profil non chargé. Détail de l'erreur : ${profileError || 'Inconnue'}. Avez-vous exécuté le script SQL dans Supabase ?`);
              setIsSignUp(false);
            }
          } else {
            // Pas de session possible  rediriger vers la connexion
            setErrorDetails("Compte créé ! Vérifiez votre email si demandé, puis connectez-vous.");
            setIsSignUp(false);
          }
        }
      } else {
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) { setErrorDetails(authError.message); setLoading(false); return; }
        if (authData?.user) {
          const { data: profile } = await supabase.from("profiles").select("*").eq("id", authData.user.id).single();
          if (profile) {
            if (profile.is_active === false) {
              setErrorDetails("Votre compte a été désactivé par l'administrateur système.");
              setLoading(false);
              return;
            }
            onAuthSuccess(profile);
            onToast(` Bienvenue, ${profile.nom} !`);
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

  //  Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <div style={{ minHeight: "100vh", background: `linear-gradient(135deg, ${C.navyDark} 0%, ${C.navy} 50%, ${C.navyLight} 100%)`, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 480 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ display: "inline-flex", background: "rgba(255,255,255,0.1)", padding: 16, borderRadius: 20, marginBottom: 16 }}><Icon name="church" size={40} color={C.white} /></div>
          <h1 style={{ color: C.white, fontSize: 32, fontWeight: 800, margin: 0 }}>VLR MANAGER </h1>
        </div>
        <div style={{ background: C.white, borderRadius: 16, padding: 32, boxShadow: "0 20px 40px rgba(0,0,0,0.2)" }}>
          <h3 style={{ color: C.text, margin: "0 0 6px 0", fontSize: 18, fontWeight: 600 }}>{isSignUp ? "Créer un compte" : "Connexion"}</h3>
          {errorDetails && <div style={{ background: C.dangerBg, color: C.danger, padding: "12px 16px", borderRadius: 8, fontSize: 13, fontWeight: 500, marginBottom: 20, border: `1px solid ${C.danger}30` }}><strong> Erreur :</strong> {errorDetails}</div>}
          <form onSubmit={handleSubmit}>
            {isSignUp && (
              <>
                {role !== "admin_national" && (
                  <Sel label="Votre Quartier Général (QG)" value={qg} onChange={setQg} options={QG_LIST} required />
                )}
                <Inp label="Nom complet" value={nom} onChange={setNom} required placeholder="Ex: Devies KOUMBA" />
                <Inp label="Numéro de Téléphone" value={phone} onChange={setPhone} placeholder="Ex: +212..." />
                <Sel label="Votre Rôle" value={role} onChange={setRole} options={[{ value: "utilisateur", label: "Membre" }, { value: "baptise", label: "Baptisé(e)" }, { value: "berger", label: "Berger" }, { value: "admin_financier", label: "Admin Financier" }, { value: "admin_secretariat", label: "Admin Secrétariat" }, { value: "super_admin", label: "Super Admin" }, { value: "admin_national", label: "Admin National" }]} />
                {role !== "utilisateur" && role !== "baptise" && (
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
              placeholder=""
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

//  VIEWS SUB-COMPONENTS 