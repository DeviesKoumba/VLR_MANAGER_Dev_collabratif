/**
 * VlrLogo.jsx
 * Logo circulaire SVG inspiré du logo Mission VLR Internationale
 * Couleurs extraites : bleu royal globe, anneau argenté, flamme orange-or
 */
import React from 'react';

export function VlrLogo({ size = 80, animated = false }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      style={animated ? { animation: 'vlrPulse 2.5s ease-in-out infinite' } : {}}
    >
      <defs>
        {/* Anneau argenté */}
        <radialGradient id="ringGrad" cx="50%" cy="35%" r="65%">
          <stop offset="0%"   stopColor="#e8eef4" />
          <stop offset="40%"  stopColor="#c0cad4" />
          <stop offset="80%"  stopColor="#8a9ab0" />
          <stop offset="100%" stopColor="#6a7a90" />
        </radialGradient>

        {/* Globe bleu */}
        <radialGradient id="globeGrad" cx="38%" cy="30%" r="70%">
          <stop offset="0%"   stopColor="#4a90e2" />
          <stop offset="40%"  stopColor="#1a4fbf" />
          <stop offset="100%" stopColor="#0d2d7a" />
        </radialGradient>

        {/* Fond ivoire (bible) */}
        <radialGradient id="ivoireGrad" cx="50%" cy="50%" r="60%">
          <stop offset="0%"   stopColor="#fdfaf4" />
          <stop offset="100%" stopColor="#ede8da" />
        </radialGradient>

        {/* Flamme */}
        <linearGradient id="flameGrad" x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%"   stopColor="#ffd000" />
          <stop offset="35%"  stopColor="#ff8c00" />
          <stop offset="70%"  stopColor="#ff4500" />
          <stop offset="100%" stopColor="#cc1500" />
        </linearGradient>
        <linearGradient id="flameInner" x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%"   stopColor="#fffde0" />
          <stop offset="60%"  stopColor="#ffd000" />
          <stop offset="100%" stopColor="#ff8c00" />
        </linearGradient>

        {/* Texte VLR chrome */}
        <linearGradient id="vlrGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor="#d8e4f0" />
          <stop offset="45%"  stopColor="#ffffff" />
          <stop offset="100%" stopColor="#8aadcc" />
        </linearGradient>

        {/* Clip intérieur */}
        <clipPath id="innerClip">
          <circle cx="50" cy="50" r="41" />
        </clipPath>
      </defs>

      {/* ── Anneau extérieur argenté ── */}
      <circle cx="50" cy="50" r="49" fill="url(#ringGrad)" />
      <circle cx="50" cy="50" r="46" fill="none" stroke="#d0dae4" strokeWidth="0.5" />
      <circle cx="50" cy="50" r="42" fill="none" stroke="#b0bec8" strokeWidth="0.5" />

      {/* ── Fond ivoire (bible ouverte) ── */}
      <circle cx="50" cy="50" r="41" fill="url(#ivoireGrad)" />

      {/* ── Lignes style "pages de bible" (subtiles) ── */}
      {[38,41,44,47,50,53,56,59,62].map((y, i) => (
        <line key={i} x1="12" y1={y} x2="88" y2={y} stroke="#c8bfa8" strokeWidth="0.3" opacity="0.5" clipPath="url(#innerClip)" />
      ))}

      {/* ── Globe bleu ── */}
      <circle cx="50" cy="36" r="22" fill="url(#globeGrad)" />
      {/* Continents stylisés */}
      <ellipse cx="44" cy="30" rx="7" ry="9" fill="#3a6fd8" opacity="0.5" />
      <ellipse cx="57" cy="34" rx="6" ry="7" fill="#3a6fd8" opacity="0.45" />
      <ellipse cx="48" cy="42" rx="5" ry="4" fill="#3a6fd8" opacity="0.4" />
      {/* Reflet globe */}
      <ellipse cx="43" cy="28" rx="7" ry="5" fill="white" opacity="0.18" />

      {/* ── Lettres VLR ── */}
      <text
        x="50" y="43"
        textAnchor="middle"
        fontSize="14"
        fontWeight="900"
        fontFamily="'Arial Black', Arial, sans-serif"
        fill="url(#vlrGrad)"
        stroke="#4a6a9a"
        strokeWidth="0.4"
        letterSpacing="-0.5"
      >
        VLR
      </text>

      {/* ── Flamme ── */}
      {/* Flamme extérieure */}
      <path
        d="M50,72 C46,68 43,63 45,58 C46,55 48,57 49,55 C50,51 50,47 52,49 C54,51 54,56 55,57 C57,60 57,66 54,70 Z"
        fill="url(#flameGrad)"
        opacity="0.95"
      />
      {/* Flamme intérieure */}
      <path
        d="M50,70 C48,67 47,63 48.5,60 C49,58.5 50,60 50.5,58.5 C51.5,56 51,53 52.5,55 C53.5,57 53,62 51.5,66 Z"
        fill="url(#flameInner)"
        opacity="0.9"
      />

      {/* ── Texte circulaire (simulé avec arcs) ── */}
      {/* Haut : MISSION VLR INTERNATIONALE */}
      <path id="topArc" d="M 12,50 A 38,38 0 0 1 88,50" fill="none" />
      <text fontSize="4.2" fontWeight="700" fontFamily="Arial, sans-serif" fill="#3a4a5a" letterSpacing="1.2">
        <textPath href="#topArc" startOffset="8%">MISSION VLR INTERNATIONALE</textPath>
      </text>

      {/* Bas : INTERNATIONAL VLR MISSION */}
      <path id="botArc" d="M 12,50 A 38,38 0 0 0 88,50" fill="none" />
      <text fontSize="4.2" fontWeight="700" fontFamily="Arial, sans-serif" fill="#3a4a5a" letterSpacing="1.2">
        <textPath href="#botArc" startOffset="8%">INTERNATIONAL VLR MISSION</textPath>
      </text>

      {/* ── Éclat final sur l'anneau ── */}
      <circle cx="50" cy="50" r="48" fill="none" stroke="white" strokeWidth="0.8" opacity="0.3" />
    </svg>
  );
}
