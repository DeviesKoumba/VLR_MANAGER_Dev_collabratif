/**
 * Ce fichier fait partie du frontend React de l'application VLR MANAGER.
 * Les variables d'etat, props et methodes principales ont ete francisees.
 * 
 * DESCRIPTION DU COMPOSANT :
 * Interface permettant aux fidèles de déclarer leurs évangélisations personnelles de la semaine.
 * Ce composant a été abondamment commenté pour en faciliter la compréhension par l'équipe de développement.
 *
 */
import React, { useState, useEffect, useRef } from 'react';
import { supabase, C, QG_LIST, ICON_PATHS, Icon, getActiveWeek, WK, WEDNESDAY_TYPES, SUNDAY_TYPES, ALL_FINANCIAL_TYPES, DAYS, ADMIN_ROLES, safeJSONParse, fmtM, copyToClipboard, fallbackCopy, roleName, roleColor, NAV } from '../utils/constants';
import { Card, StatCard, Btn, Inp, Sel, Tbl, SH } from '../components/ui';
import html2pdf from 'html2pdf.js';

export const EvangelizationUserView = ({ utilisateur, evangelisations, onAdd, ajoutEnCours }) => {
  evangelisations = evangelisations.filter(e => !e.user_archived);
  const [form, setForm] = useState({ nom: "", prenom: "", nationalite: "", lieuResidence: "", lieuEvang: "", tel: "" });

  const submit = () => {
    if (!form.nom || !form.prenom) return;
    onAdd({ userId: utilisateur.id, userName: utilisateur.nom, date: new Date().toISOString().split("T")[0], ...form });
    setForm({ nom: "", prenom: "", nationalite: "", lieuResidence: "", lieuEvang: "", tel: "" });
  };

  const myEvang = evangelisations.filter(e => e.userId === utilisateur.id);

  return (
    <div>
      <SH title="Évangélisation" sub="Enregistrez les âmes que vous avez gagnées au Seigneur" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
        <Card>
          <h3>Nouvelle Fiche Évangélisation</h3>
          <Inp label="Nom de la personne" value={form.nom} onChange={(v) => setForm({ ...form, nom: v })} required />
          <Inp label="Prénom" value={form.prenom} onChange={(v) => setForm({ ...form, prenom: v })} required />
          <Inp label="Téléphone" value={form.tel} onChange={(v) => setForm({ ...form, tel: v })} placeholder="Ex: +212..." suffix={<Icon name="phone" size={16} color={C.textLight} />} />
          <Inp label="Nationalité" value={form.nationalite} onChange={(v) => setForm({ ...form, nationalite: v })} />
          <Inp label="Résidence" value={form.lieuResidence} onChange={(v) => setForm({ ...form, lieuResidence: v })} />
          <Inp label="Lieu d'Évangélisation" value={form.lieuEvang} onChange={(v) => setForm({ ...form, lieuEvang: v })} />
          <Btn onClick={submit} variant="primary" full disabled={ajoutEnCours}>Enregistrer la fiche</Btn>
        </Card>
        <Card>
          <h3>Mes Évangélisations</h3>
          <Tbl headers={["Nom", "Prénom", "Téléphone", "Nationalité", "Résidence", "Lieu"]} rows={myEvang.map((e) => [e.nom, e.prenom, e.tel || "—", e.nationalite || "—", e.lieuResidence || "—", e.lieuEvang || "—"])} />
        </Card>
      </div>
    </div>
  );
};
