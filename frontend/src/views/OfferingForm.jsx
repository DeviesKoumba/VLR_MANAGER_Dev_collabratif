/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : OfferingForm.jsx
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
export const OfferingForm = ({ utilisateur, onAdd, offrandes, ajoutEnCours, categoriesActives }) => {
  const allowedDays = ["utilisateur", "baptise", "berger"].includes(utilisateur.role) ? ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"] : DAYS;
  //  État local (State) : Variables réactives de l'interface
  const [jour, setJour] = useState("Lundi");
  
  const sundayOptions = categoriesActives && categoriesActives.length > 0 ? categoriesActives.map(c => c.name) : ["Aucune catégorie"];
  const wednesdayOptions = categoriesActives && categoriesActives.length > 0 ? categoriesActives.map(c => c.name) : ["Aucune catégorie"];

  //  État local (State) : Variables réactives de l'interface
  const [type, setType] = useState("Offrande standard");
  const [subSoutien, setSubSoutien] = useState("Soutien Communautaire");
  const [montant, setMontant] = useState("");

  //  Hook useEffect : Gère les effets de bord (appels API, écouteurs, synchro)
  useEffect(() => {
    if (jour === "Mercredi") setType(wednesdayOptions[0] || WEDNESDAY_TYPES[0]);
    else if (jour === "Dimanche") setType(sundayOptions[0] || SUNDAY_TYPES[0]);
    else if (jour === "Vendredi") setType("Offrande de prière");
    else setType("Offrande standard");
  }, [jour, categoriesActives]);

  const submit = () => {
    if (!montant || isNaN(Number(montant))) return;
    const finalType = (type === "Soutien" || type === "Soutiens") ? subSoutien : type;
    onAdd({ userId: utilisateur.id, userName: utilisateur.nom, jour, type: finalType, montant: Number(montant), semaine: WK, date: new Date().toISOString().split("T")[0] });
    setMontant("");
  };

  //  Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <div>
      <SH title="Saisir une Contribution" sub="Remplissez les informations de vos offrandes" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
        <Card>
          <Sel label="Jour de collecte" value={jour} onChange={setJour} options={allowedDays} />
          {jour === "Mercredi" ? (
            <Sel label="Catégorie (Culte Enseignement)" value={type} onChange={setType} options={wednesdayOptions} />
          ) : jour === "Dimanche" ? (
            <Sel label="Catégorie (Culte Dimanche)" value={type} onChange={setType} options={sundayOptions} />
          ) : (
            <div style={{ marginBottom: 16, padding: "10px", background: C.infoBg, borderRadius: 8, color: C.info, fontSize: 14 }}>
              <strong>Type défini :</strong> {type}
            </div>
          )}

          {(type === "Soutien" || type === "Soutiens") && (
            <Sel label="Spécifier le type de Soutien" value={subSoutien} onChange={setSubSoutien} options={["Soutien Communautaire", "Soutien Impact", "Soutien Gaius 3j", "Soutien Missions"]} />
          )}

          <Inp label="Montant en Dirhams (DH)" value={montant} onChange={setMontant} type="number" required />
          <div style={{ fontSize: 12, color: C.textMid, marginBottom: 12 }}>
             Équivalence estimée : <strong>{montant ? (Number(montant) * 60).toLocaleString() : 0} FCFA</strong>
          </div>
          <Btn onClick={submit} variant="primary" full disabled={ajoutEnCours}>Valider l'enregistrement</Btn>
        </Card>
        <Card>
          <h3>Vos saisies de la semaine</h3>
          {offrandes.filter((o) => o.userId === utilisateur.id && o.semaine === WK && !o.isGroupe && !o.user_archived).map((o) => (
            <div key={o.id} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: `1px solid ${C.border}` }}>
              <span>{o.jour} - {o.type}</span><strong>{fmtM(o.montant)}</strong>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
};