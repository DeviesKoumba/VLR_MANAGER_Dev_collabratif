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
    <div className="relative min-h-screen flex items-center justify-center p-6 overflow-hidden bg-navy-950">
      {/* ── Background Immersif (Orbes + Logo Géant Flouté) ── */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Orbe Bleu */}
        <div className="absolute -top-20 -left-20 w-[400px] h-[400px] rounded-full bg-navy-500 opacity-20 blur-[80px]" />
        {/* Orbe Or */}
        <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] rounded-full bg-gold-500 opacity-15 blur-[100px]" />
        
        {/* Logo géant en filigrane */}
        <img 
          src="/logo-vlr.png" 
          alt="Fond" 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] object-cover rounded-full opacity-[0.03] blur-[4px]" 
        />
      </div>

      {/* ── Carte de Connexion (Glassmorphisme Fort) ── */}
      <div className="relative z-10 w-full max-w-[440px] fade-in">
        
        {/* En-tête avec Vraie Image */}
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="relative mb-6 flex items-center justify-center">
            <div className="absolute inset-0 bg-gold-500 rounded-full blur-xl opacity-30 animate-pulse-slow"></div>
            <div className="relative w-32 h-32 rounded-full overflow-hidden shadow-lg ring-2 ring-white/20">
              <img 
                src="/logo-vlr.png" 
                alt="Logo VLR" 
                className="w-full h-full object-cover scale-[1.15] -translate-x-[3%] translate-y-[2%]" 
              />
            </div>
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter drop-shadow-sm">VLR MANAGER</h1>
          <p className="text-navy-200 mt-2 font-medium tracking-wide">Plateforme de Gestion QG</p>
        </div>

        {/* Formulaire Glassmorphism */}
        <div className="glass-dark rounded-3xl p-8 shadow-glass-dark border-t border-l border-white/10 backdrop-blur-xl">
          <h3 className="text-xl font-bold text-white mb-6">
            {isSignUp ? "Créer un compte" : "Connexion"}
          </h3>
          
          {errorDetails && (
            <div className="bg-danger-600/20 text-danger-100 border border-danger-500/30 p-3.5 rounded-xl text-sm font-medium mb-6 anim-alert backdrop-blur-md">
              <span className="font-bold text-danger-400">Erreur :</span> {errorDetails}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <>
                {role !== "admin_national" && (
                  <Sel label={<span className="text-navy-100">Votre QG</span>} value={qg} onChange={setQg} options={QG_LIST} required className="!mb-0" />
                )}
                <Inp label={<span className="text-navy-100">Nom complet</span>} value={nom} onChange={setNom} required placeholder="Ex: Devies KOUMBA" className="!mb-0" />
                <Inp label={<span className="text-navy-100">Téléphone</span>} value={phone} onChange={setPhone} placeholder="Ex: +212..." className="!mb-0" />
                <Sel label={<span className="text-navy-100">Votre Rôle</span>} value={role} onChange={setRole} options={[{ value: "utilisateur", label: "Membre" }, { value: "baptise", label: "Baptisé(e)" }, { value: "berger", label: "Berger" }, { value: "admin_financier", label: "Admin Financier" }, { value: "admin_secretariat", label: "Admin Secrétariat" }, { value: "super_admin", label: "Admin QG" }, { value: "admin_national", label: "Admin National" }]} className="!mb-0" />
                {role !== "utilisateur" && role !== "baptise" && (
                  <Inp
                    label={<span className="text-navy-100">Code secret</span>}
                    value={secretCode}
                    onChange={setSecretCode}
                    type={showSecret ? "text" : "password"}
                    required
                    placeholder="Autorisation"
                    className="!mb-0"
                    suffix={
                      <button type="button" onClick={() => setShowSecret(!showSecret)} className="text-navy-300 hover:text-white transition-colors">
                        <Icon name={showSecret ? "eyeOff" : "eye"} size={18} />
                      </button>
                    }
                  />
                )}
                {role === "berger" && (
                  <Inp label={<span className="text-navy-100">Nom PGFC</span>} value={groupe} onChange={setGroupe} required placeholder="Ex: PGFC 1" className="!mb-0" />
                )}
              </>
            )}
            
            <Inp 
              label={<span className="text-navy-100">Adresse Email</span>} 
              type="email" value={email} onChange={setEmail} required placeholder="nom@eglise.com" 
              className="!mb-0" 
            />
            <Inp
              label={<span className="text-navy-100">Mot de passe</span>}
              type={showPwd ? "text" : "password"}
              value={password}
              onChange={setPassword}
              required
              placeholder="••••••••"
              className="!mb-0"
              suffix={
                <button type="button" onClick={() => setShowPwd(!showPwd)} className="text-navy-300 hover:text-white transition-colors">
                  <Icon name={showPwd ? "eyeOff" : "eye"} size={18} />
                </button>
              }
            />
            
            <div className="pt-2">
              <Btn type="submit" variant="gold" full disabled={loading} className="py-3 text-[15px]">
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Icon name="loader" size={18} className="animate-spin" />
                    Chargement...
                  </span>
                ) : isSignUp ? "S'inscrire" : "Se connecter"}
              </Btn>
            </div>
          </form>

          <div className="text-center mt-6 text-sm text-navy-300 font-medium">
            <button 
              type="button"
              onClick={() => { setIsSignUp(!isSignUp); setErrorDetails(""); setLoading(false); setShowPwd(false); setShowSecret(false); }} 
              className="hover:text-gold-400 transition-colors bg-transparent border-none cursor-pointer"
            >
              {isSignUp ? "Déjà un compte ? Se connecter" : "Créer un nouveau compte"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

//  VIEWS SUB-COMPONENTS 