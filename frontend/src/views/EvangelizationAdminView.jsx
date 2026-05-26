/**
 * Ce fichier fait partie du frontend React de l'application VLR MANAGER.
 * Les variables d'etat, props et methodes principales ont ete francisees.
 * 
 * DESCRIPTION DU COMPOSANT :
 * Tableau de bord administratif pour consulter toutes les évangélisations enregistrées dans le QG, avec options de filtrage.
 * Ce composant a été abondamment commenté pour en faciliter la compréhension par l'équipe de développement.
 *
 */
import React, { useState, useEffect, useRef } from 'react';
import { supabase, C, QG_LIST, ICON_PATHS, Icon, getActiveWeek, WK, WEDNESDAY_TYPES, SUNDAY_TYPES, ALL_FINANCIAL_TYPES, DAYS, ADMIN_ROLES, safeJSONParse, fmtM, copyToClipboard, fallbackCopy, roleName, roleColor, NAV } from '../utils/constants';
import { Card, StatCard, Btn, Inp, Sel, Tbl, SH } from '../components/ui';
import html2pdf from 'html2pdf.js';

export const EvangelizationAdminView = ({ evangelisations }) => {
  return (
    <div>
      <SH title="Registre Global des Évangélisations" sub="Vision en temps réel des âmes gagnées" />
      <Card>
        <Tbl headers={["Évangéliste", "Nom & Prénom", "Téléphone", "Nationalité", "Résidence", "Lieu", "Date"]} rows={evangelisations.map((e) => [e.userName, `${e.nom} ${e.prenom}`, e.tel || "—", e.nationalite || "—", e.lieuResidence || "—", e.lieuEvang || "—", e.date])} />
      </Card>
    </div>
  );
};
