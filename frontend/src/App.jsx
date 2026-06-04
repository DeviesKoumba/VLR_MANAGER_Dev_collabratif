import React from 'react';
import { useAppLogic } from './hooks/useAppLogic';
import { AppLayout }   from './core/AppLayout';
import { Login }       from './views/Login';
import { LoadingScreen } from './components/LoadingScreen';
import { C, Icon }     from './utils/constants';

export default function App() {
  const appLogic = useAppLogic();
  const { utilisateur, setUtilisateur, verificationAuth, afficherAlerte } = appLogic;

  // ── Garde 1 : Vérification de la session en cours ──────────────────────────
  if (verificationAuth) {
    return <LoadingScreen message="Initialisation du système..." />;
  }

  // ── Garde 2 : Utilisateur non connecté → afficher Login ───────────────────
  if (!utilisateur) {
    return (
      <Login
        onAuthSuccess={(profile, welcomeNotif) => {
          appLogic.setUtilisateur(profile);
          if (welcomeNotif) appLogic.setNotifications([welcomeNotif]);
        }}
        onToast={appLogic.afficherAlerte}
      />
    );
  }

  // ── Rendu principal : utilisateur authentifié ──────────────────────────────
  return <AppLayout {...appLogic} />;
}
