/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : EvangelizationAdminView.jsx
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
export const EvangelizationAdminView = ({ evangelisations }) => {
  //  Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <div>
      <SH title="Registre Global des Évangélisations" sub="Vision en temps réel des âmes gagnées" />
      <Card>
        <Tbl headers={["Évangéliste", "Nom & Prénom", "Téléphone", "Nationalité", "Résidence", "Lieu", "Confessé ?", "Date"]} rows={evangelisations.map((e) => [e.userName, `${e.nom} ${e.prenom}`, e.tel || "", e.nationalite || "", e.lieuResidence || "", e.lieuEvang || "", e.a_confesse || "", e.date])} />
      </Card>
    </div>
  );
};