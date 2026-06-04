/**
 * useUI.js
 * Responsabilité : Gestion de l'interface utilisateur locale.
 * - Détection mobile / redimensionnement fenêtre
 * - Gestion du menu latéral (ouvrir/fermer)
 * - Gestion des événements tactiles (swipe)
 * - Affichage des alertes toast
 * - Gestion de la vue active
 */

import { useState, useEffect } from 'react';

export function useUI() {
  const [vueActive, setVueActive]               = useState('dashboard');
  const [messageAlerte, setMessageAlerte]       = useState(null);
  const [estSurMobile, setEstSurMobile]         = useState(false);
  const [menuLateralOuvert, setMenuLateralOuvert] = useState(false);
  const [debutToucher, setDebutToucher]         = useState(null);
  const [finToucher, setFinToucher]             = useState(null);
  const [estEnLigne, setEstEnLigne]             = useState(true);

  // Détecter la taille de la fenêtre et la connectivité réseau
  useEffect(() => {
    const handleResize  = () => setEstSurMobile(window.innerWidth <= 800);
    const handleOnline  = () => setEstEnLigne(true);
    const handleOffline = () => setEstEnLigne(false);

    handleResize();
    setEstEnLigne(navigator.onLine);

    window.addEventListener('resize',  handleResize);
    window.addEventListener('online',  handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('resize',  handleResize);
      window.removeEventListener('online',  handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Affiche un message toast pendant 4 secondes
  const afficherAlerte = (msg) => {
    setMessageAlerte(msg);
    setTimeout(
      () => setMessageAlerte((current) => (current === msg ? null : current)),
      4000
    );
  };

  // Gestion du swipe mobile pour ouvrir/fermer le menu latéral
  const onTouchStart    = (e) => { setFinToucher(null); setDebutToucher(e.targetTouches[0].clientX); };
  const onTouchMove     = (e) => setFinToucher(e.targetTouches[0].clientX);
  const onTouchEndEvent = () => {
    if (!debutToucher || !finToucher) return;
    const distance = debutToucher - finToucher;
    if (distance > 50  && estSurMobile && menuLateralOuvert)  setMenuLateralOuvert(false);
    if (distance < -50 && estSurMobile && !menuLateralOuvert) setMenuLateralOuvert(true);
  };

  return {
    vueActive, setVueActive,
    messageAlerte, afficherAlerte,
    estSurMobile,
    menuLateralOuvert, setMenuLateralOuvert,
    debutToucher, finToucher,
    onTouchStart, onTouchMove, onTouchEndEvent,
    estEnLigne,
  };
}
