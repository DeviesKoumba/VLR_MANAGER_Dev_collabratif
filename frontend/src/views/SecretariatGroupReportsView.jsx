/**
 * Ce fichier fait partie du frontend React de l'application VLR MANAGER.
 * Les variables d'etat, props et methodes principales ont ete francisees.
 *
 */
import React, { useState, useEffect, useRef } from 'react';
import { supabase, C, QG_LIST, ICON_PATHS, Icon, getActiveWeek, WK, WEDNESDAY_TYPES, SUNDAY_TYPES, ALL_FINANCIAL_TYPES, DAYS, ADMIN_ROLES, safeJSONParse, fmtM, copyToClipboard, fallbackCopy, roleName, roleColor, NAV } from '../utils/constants';
import { Card, StatCard, Btn, Inp, Sel, Tbl, SH } from '../components/ui';
import html2pdf from 'html2pdf.js';

export const SecretariatGroupReportsView = ({ groupReports, onDelete }) => {
  return (
    <div>
      <SH title="Rapports Petit Groupe (PGFC)" sub="Suivi des cellules et des nouvelles personnes" />
      {groupReports.length === 0 ? (
        <Card><p style={{ textAlign: "center", color: C.textLight }}>Aucun rapport soumis pour le moment.</p></Card>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16 }}>
          {groupReports.map(r => <GroupReportCard key={r.id} r={r} onDelete={onDelete} />)}
        </div>
      )}
    </div>
  );
};
