/**
 * LoadingScreen.jsx
 * Écran de chargement premium avec logo VLR animé + flamme pulsante
 */
import React from 'react';
import { VlrLogo } from './VlrLogo';

export function LoadingScreen({ message = 'Synchronisation...' }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: 'var(--vlr-bg-gradient)',
      gap: 28,
    }}>

      {/* ── Orbes lumineuses d'arrière-plan (glassmorphisme ambient) ── */}
      <div style={{
        position: 'absolute', top: '15%', left: '20%',
        width: 300, height: 300, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(26,79,191,0.18) 0%, transparent 70%)',
        filter: 'blur(40px)', pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: '20%', right: '15%',
        width: 250, height: 250, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(240,180,41,0.14) 0%, transparent 70%)',
        filter: 'blur(40px)', pointerEvents: 'none',
      }} />

      {/* ── Logo avec halo pulsant ── */}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {/* Halo externe animé */}
        <div style={{
          position: 'absolute',
          width: 130, height: 130, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(26,79,191,0.25) 0%, transparent 65%)',
          animation: 'haloBreath 2.2s ease-in-out infinite',
        }} />
        {/* Cercle argenté animé */}
        <div style={{
          position: 'absolute',
          width: 110, height: 110, borderRadius: '50%',
          border: '2px solid rgba(192,202,212,0.4)',
          animation: 'ringRotate 8s linear infinite',
        }} />
        <div style={{
          position: 'absolute',
          width: 116, height: 116, borderRadius: '50%',
          border: '1px solid rgba(192,202,212,0.2)',
          animation: 'ringRotate 12s linear infinite reverse',
        }} />

        {/* Logo principal */}
        <div style={{ animation: 'logoFloat 3s ease-in-out infinite' }}>
          <VlrLogo size={96} />
        </div>
      </div>

      {/* ── Texte ── */}
      <div style={{ textAlign: 'center' }}>
        <h2 style={{
          fontSize: 20, fontWeight: 800,
          background: 'var(--vlr-text-gradient)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          letterSpacing: '-.02em', margin: '0 0 8px',
          fontFamily: "'Inter', sans-serif",
        }}>
          VLR Manager
        </h2>
        <p style={{
          fontSize: 13, color: 'var(--vlr-text-sub)',
          fontFamily: "'Inter', sans-serif", margin: 0,
          fontWeight: 500, letterSpacing: '.02em',
        }}>
          {message}
        </p>
      </div>

      {/* ── Barre de progression animée ── */}
      <div style={{
        width: 200, height: 3, borderRadius: 99,
        background: 'rgba(26,79,191,0.12)',
        overflow: 'hidden',
      }}>
        <div style={{
          height: '100%', borderRadius: 99,
          background: 'linear-gradient(90deg, #1a4fbf, #f0b429, #1a4fbf)',
          backgroundSize: '200% 100%',
          animation: 'progressShimmer 1.8s ease-in-out infinite',
        }} />
      </div>

      {/* ── Styles internes ── */}
      <style>{`
        @keyframes haloBreath {
          0%, 100% { transform: scale(1);    opacity: .7; }
          50%       { transform: scale(1.18); opacity: 1; }
        }
        @keyframes ringRotate {
          to { transform: rotate(360deg); }
        }
        @keyframes logoFloat {
          0%, 100% { transform: translateY(0px);  }
          50%       { transform: translateY(-6px); }
        }
        @keyframes progressShimmer {
          0%   { background-position: 200% center; }
          100% { background-position: -200% center; }
        }
        @keyframes vlrPulse {
          0%, 100% { filter: drop-shadow(0 0 6px rgba(26,79,191,0.3)); }
          50%       { filter: drop-shadow(0 0 18px rgba(240,180,41,0.5)); }
        }
      `}</style>
    </div>
  );
}

/**
 * DataLoadingOverlay — Overlay léger pendant le rechargement des données
 * (affiché dans la zone de contenu principal, pas en plein écran)
 */
export function DataLoadingOverlay({ message = 'Synchronisation Cloud...' }) {
  return (
    <div style={{
      height: '60vh',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: 20,
    }}>
      {/* Logo compact */}
      <div style={{ animation: 'logoFloat 3s ease-in-out infinite' }}>
        <VlrLogo size={64} animated />
      </div>

      {/* Barres de chargement style "skeleton" */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: 220, alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 6 }}>
          {[1,2,3].map(i => (
            <div key={i} style={{
              width: 10, height: 10, borderRadius: '50%',
              background: i === 1 ? '#1a4fbf' : i === 2 ? '#f0b429' : '#1a4fbf',
              animation: `dotBounce 1.2s ease-in-out ${(i-1) * 0.2}s infinite`,
            }} />
          ))}
        </div>
        <p style={{
          fontSize: 13, color: 'var(--vlr-text-sub)',
          fontFamily: "'Inter', sans-serif", margin: 0,
          fontWeight: 500,
        }}>
          {message}
        </p>
      </div>

      <style>{`
        @keyframes dotBounce {
          0%, 80%, 100% { transform: scale(1);    opacity: .4; }
          40%            { transform: scale(1.5);  opacity: 1; }
        }
        @keyframes logoFloat {
          0%, 100% { transform: translateY(0px);  }
          50%       { transform: translateY(-5px); }
        }
        @keyframes vlrPulse {
          0%, 100% { filter: drop-shadow(0 0 6px rgba(26,79,191,0.3)); }
          50%       { filter: drop-shadow(0 0 16px rgba(240,180,41,0.45)); }
        }
      `}</style>
    </div>
  );
}
