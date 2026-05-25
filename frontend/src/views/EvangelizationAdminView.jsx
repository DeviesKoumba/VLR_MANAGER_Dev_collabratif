/**
 * Ce fichier fait partie du frontend React de l'application VLR MANAGER.
 * Les variables d'etat, props et methodes principales ont ete francisees.
 *
 */
import React, { useState, useEffect, useRef } from 'react';
import { supabase, C, QG_LIST, ICON_PATHS, Icon, getActiveWeek, WK, WEDNESDAY_TYPES, SUNDAY_TYPES, ALL_FINANCIAL_TYPES, DAYS, ADMIN_ROLES, safeJSONParse, fmtM, copyToClipboard, fallbackCopy, roleName, roleColor, NAV } from '../utils/constants';
import { Card, StatCard, Btn, Inp, Sel, Tbl, SH } from '../components/ui';
import html2pdf from 'html2pdf.js';

export const EvangelizationAdminView = ({ evang }) => {
  return (
    <div>
      <SH title="Registre Global des Évangélisations" sub="Vision en temps réel des âmes gagnées" />
      <Card>
        <Tbl headers={["Évangéliste", "Nom & Prénom", "Téléphone", "Nationalité", "Résidence", "Lieu", "Date"]} rows={evang.map((e) => [e.userName, `${e.nom} ${e.prenom}`, e.tel || "—", e.nationalite || "—", e.lieuResidence || "—", e.lieuEvang || "—", e.date])} />
      </Card>
    </div>
  );
};
