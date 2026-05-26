/**
 * Ce fichier fait partie du frontend React de l'application VLR MANAGER.
 * Les variables d'etat, props et methodes principales ont ete francisees.
 * 
 * DESCRIPTION DU COMPOSANT :
 * Interface de gestion des comptes utilisateurs, attributions de rôles, et gestion des accès sécurisés.
 * Ce composant a été abondamment commenté pour en faciliter la compréhension par l'équipe de développement.
 *
 */
import React, { useState, useEffect, useRef } from 'react';
import { supabase, C, QG_LIST, ICON_PATHS, Icon, getActiveWeek, WK, WEDNESDAY_TYPES, SUNDAY_TYPES, ALL_FINANCIAL_TYPES, DAYS, ADMIN_ROLES, safeJSONParse, fmtM, copyToClipboard, fallbackCopy, roleName, roleColor, NAV } from '../utils/constants';
import { Card, StatCard, Btn, Inp, Sel, Tbl, SH } from '../components/ui';
import html2pdf from 'html2pdf.js';

export const SuperAdminUsersView = ({ membres }) => (
  <div>
    <SH title="Registre des Membres" sub="Liste complète des fidèles inscrits dans la base de données" />
    <Card>
      <Tbl 
        headers={["Nom", "Prénom", "Téléphone", "Responsabilité", "Profession", "Date Naissance", "Résidence"]} 
        rows={membres.map((m) => [m.nom, m.prenom, m.tel || "—", m.responsabilite || "—", m.profession || "—", m.dateNaissance || "—", m.lieuResidence || "—"])} 
      />
    </Card>
  </div>
);
