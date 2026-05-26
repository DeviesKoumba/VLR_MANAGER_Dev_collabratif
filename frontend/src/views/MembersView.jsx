/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : MembersView.jsx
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
export const MembersView = ({ membres, onAdd, ajoutEnCours }) => {
  // 📦 État local (State) : Variables réactives de l'interface
  const [form, setForm] = useState({ nom: "", prenom: "", responsabilite: "", tel: "", profession: "", dateNaissance: "", lieuResidence: "" });

  const submit = () => {
    if (!form.nom || !form.prenom) return;
    onAdd(form);
    setForm({ nom: "", prenom: "", responsabilite: "", tel: "", profession: "", dateNaissance: "", lieuResidence: "" });
  };

  // 🎨 Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
      <Card>
        <h3>Inscrire un nouveau fidèle</h3>
        <Inp label="Nom" value={form.nom} onChange={(v) => setForm({ ...form, nom: v })} required />
        <Inp label="Prénom" value={form.prenom} onChange={(v) => setForm({ ...form, prenom: v })} required />
        <Inp label="Téléphone" value={form.tel} onChange={(v) => setForm({ ...form, tel: v })} placeholder="Ex: +212..." />
        <Inp label="Responsabilité" value={form.responsabilite} onChange={(v) => setForm({ ...form, responsabilite: v })} placeholder="Ex: Pasteur, Ancien..." />
        <Inp label="Profession" value={form.profession} onChange={(v) => setForm({ ...form, profession: v })} placeholder="Ex: Étudiant, Ingénieur..." />
        <Inp label="Date de naissance" type="date" value={form.dateNaissance} onChange={(v) => setForm({ ...form, dateNaissance: v })} />
        <Inp label="Lieu de résidence" value={form.lieuResidence} onChange={(v) => setForm({ ...form, lieuResidence: v })} placeholder="Ex: Atlas" />
        <Btn onClick={submit} variant="primary" full disabled={ajoutEnCours}>Inscrire officiellement</Btn>
      </Card>
      <Card>
        <Tbl 
          headers={["Nom & Prénom", "Téléphone", "Responsabilité", "Profession", "Date Naissance", "Résidence"]} 
          rows={membres.map((m) => [`${m.nom} ${m.prenom}`, m.tel || "—", m.responsabilite || "—", m.profession || "—", m.dateNaissance || "—", m.lieuResidence || "—"])} 
        />
      </Card>
    </div>
  );
};