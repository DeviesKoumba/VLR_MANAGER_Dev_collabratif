/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : EvangelizationUserView.jsx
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
export const EvangelizationUserView = ({ utilisateur, evangelisations, onAdd, ajoutEnCours }) => {
  evangelisations = evangelisations.filter(e => !e.user_archived);
  //  État local (State) : Variables réactives de l'interface
  const [form, setForm] = useState({ nom: "", prenom: "", nationalite: "", lieuResidence: "", lieuEvang: "", tel: "", a_confesse: "" });

  const submit = () => {
    if (!form.nom || !form.prenom || !form.a_confesse) return;
    onAdd({ userId: utilisateur.id, userName: utilisateur.nom, date: new Date().toISOString().split("T")[0], ...form });
    setForm({ nom: "", prenom: "", nationalite: "", lieuResidence: "", lieuEvang: "", tel: "", a_confesse: "" });
  };

  const myEvang = evangelisations.filter(e => e.userId === utilisateur.id);

  //  Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <div>
      <SH title="Évangélisation" sub="Enregistrez les âmes que vous avez gagnées au Seigneur" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
        <Card>
          <h3>Nouvelle Fiche Évangélisation</h3>
          <Inp label="Nom de la personne" value={form.nom} onChange={(v) => setForm({ ...form, nom: v })} required />
          <Inp label="Prénom" value={form.prenom} onChange={(v) => setForm({ ...form, prenom: v })} required />
          <Sel label="A confessé Jésus ?" value={form.a_confesse} onChange={(v) => setForm({ ...form, a_confesse: v })} options={["", "Oui", "Non"]} required />
          <Inp label="Téléphone" value={form.tel} onChange={(v) => setForm({ ...form, tel: v })} placeholder="Ex: +212..." suffix={<Icon name="phone" size={16} color={C.textLight} />} />
          <Inp label="Nationalité" value={form.nationalite} onChange={(v) => setForm({ ...form, nationalite: v })} />
          <Inp label="Résidence" value={form.lieuResidence} onChange={(v) => setForm({ ...form, lieuResidence: v })} />
          <Inp label="Lieu d'Évangélisation" value={form.lieuEvang} onChange={(v) => setForm({ ...form, lieuEvang: v })} />
          <Btn onClick={submit} variant="primary" full disabled={ajoutEnCours}>Enregistrer la fiche</Btn>
        </Card>
        <Card>
          <h3>Mes Évangélisations</h3>
          <Tbl headers={["Nom", "Prénom", "Téléphone", "Nationalité", "Résidence", "Lieu", "Confessé ?"]} rows={myEvang.map((e) => [e.nom, e.prenom, e.tel || "", e.nationalite || "", e.lieuResidence || "", e.lieuEvang || "", e.a_confesse || ""])} />
        </Card>
      </div>
    </div>
  );
};