/**
 * useAuth.js
 * Responsabilité : Authentification et session utilisateur.
 * - Vérification de la session active au démarrage
 * - Déconnexion sécurisée (purge intelligente du cache)
 * - Demande de permission pour les notifications Push (Capacitor)
 */

import { useState, useEffect } from 'react';
import { PushNotifications } from '@capacitor/push-notifications';
import { Capacitor } from '@capacitor/core';
import { supabase, safeJSONParse } from '../utils/constants';

export function useAuth({ afficherAlerte, setNotifications }) {
  const [utilisateur, setUtilisateur]       = useState(null);
  const [verificationAuth, setVerificationAuth] = useState(true);

  // Vérifie si une session Supabase est encore active au montage du composant
  useEffect(() => {
    const checkActiveSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();
          if (profile) {
            setUtilisateur(profile);
            localStorage.setItem('gms_cached_user', JSON.stringify(profile));
          }
        }
      } catch (err) {
        // Ignorer l'erreur pour forcer la connexion
      } finally {
        setVerificationAuth(false);
      }
    };
    checkActiveSession();
  }, []);

  // Demander la permission pour les notifications Push (Capacitor/Android)
  const demanderPermissionPush = async (idUtilisateur) => {
    if (!Capacitor.isNativePlatform()) return;
    await PushNotifications.removeAllListeners();
    const permStatus = await PushNotifications.requestPermissions();
    if (permStatus.receive === 'granted') {
      await PushNotifications.register();
    }
    PushNotifications.addListener('registration', async (token) => {
      await supabase
        .from('profiles')
        .update({ push_token: token.value })
        .eq('id', idUtilisateur);
    });
  };

  useEffect(() => {
    if (utilisateur) demanderPermissionPush(utilisateur.id);
  }, [utilisateur]);

  // Déconnexion sécurisée : alerte si des données hors-ligne sont en attente
  const handleLogout = async () => {
    const queue = safeJSONParse('gms_offline_queue', []);
    if (queue.length > 0) {
      if (!window.confirm(
        ' ATTENTION : Vous avez des saisies hors-ligne non synchronisées. Si vous vous déconnectez, elles seront PERDUES. Voulez-vous vraiment continuer ?'
      )) return;
    }

    if (utilisateur && Capacitor.isNativePlatform()) {
      await supabase.from('profiles').update({ push_token: null }).eq('id', utilisateur.id);
    }
    await supabase.auth.signOut();
    setUtilisateur(null);
    localStorage.removeItem('gms_cached_user');
    localStorage.removeItem('gms_offline_queue');
    // On conserve les caches de données pour le mode hors-ligne
    window.location.reload();
  };

  return {
    utilisateur, setUtilisateur,
    verificationAuth,
    handleLogout,
  };
}
