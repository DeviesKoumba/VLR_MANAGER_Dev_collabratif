/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : BergerGroupe.jsx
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
export const BergerGroupe = ({ utilisateur, offrandes, onAdd, ajoutEnCours, categoriesActives }) => {
  //  État local (State) : Variables réactives de l'interface
  const [jour, setJour] = useState("Samedi");
  const defaultCats = ["Vie", "Compassion", "1ère Offrande", "2ème Offrande"];
  const optionsDim = categoriesActives && categoriesActives.length > 0 ? categoriesActives.map(c => c.name) : defaultCats;
  //  État local (State) : Variables réactives de l'interface
  const [catDimanche, setCatDimanche] = useState(optionsDim[0] || "");
  const [subSoutien, setSubSoutien] = useState("Soutien Communautaire");
  const [montant, setMontant] = useState("");
  const isDimanche = jour === "Dimanche";

  //  Hook useEffect : Gère les effets de bord (appels API, écouteurs, synchro)
  useEffect(() => {
    if (optionsDim.length > 0 && !optionsDim.includes(catDimanche)) {
      setCatDimanche(optionsDim[0]);
    }
  }, [optionsDim, catDimanche]);

  const submit = () => {
    if (!montant || isNaN(Number(montant))) return;
    const finalDimType = (catDimanche === "Soutien" || catDimanche === "Soutiens") ? subSoutien : catDimanche;
    onAdd({
      userId: utilisateur.id, userName: utilisateur.nom, jour,
      type: jour === "Samedi" ? "Offrandes PGFC" : finalDimType,
      montant: Number(montant), semaine: WK, date: new Date().toISOString().split("T")[0],
      isGroupe: true, groupeName: utilisateur.groupe, isDimanche: isDimanche, dimType: finalDimType
    });
    setMontant("");
  };
  //  Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <div>
      <SH title={`Gestions des Offrandes PGFC: ${utilisateur.groupe}`} sub="Uniquement Samedi et Dimanche" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
        <Card>
          <Sel label="Jour de collecte" value={jour} onChange={setJour} options={["Samedi", "Dimanche"]} />
          {isDimanche ? (
            <>
              <Sel label="Catégorie (Culte PGFC)" value={catDimanche} onChange={setCatDimanche} options={optionsDim} />
              {(catDimanche === "Soutien" || catDimanche === "Soutiens") && (
                <Sel label="Spécifier le type de Soutien" value={subSoutien} onChange={setSubSoutien} options={["Soutien Communautaire", "Soutien Impact", "Soutien Gaius 3j", "Soutien Missions"]} />
              )}
            </>
          ) : (
            <div style={{ marginBottom: 16, padding: "10px", background: C.infoBg, borderRadius: 8, color: C.info, fontSize: 14 }}>
              <strong>Type :</strong> Offrandes PGFC
            </div>
          )}
          <Inp label="Montant collecté (DH)" value={montant} onChange={setMontant} type="number" required />
          <div style={{ fontSize: 12, color: C.textMid, marginBottom: 12 }}> Équivalence : <strong>{montant ? (Number(montant) * 60).toLocaleString() : 0} FCFA</strong></div>
          <Btn onClick={submit} variant="primary" full disabled={ajoutEnCours}>Envoyer au Cloud</Btn>
        </Card>
        <Card>
          <h3>Historique Collectes ({WK})</h3>
          {offrandes.filter((o) => o.userId === utilisateur.id && o.semaine === WK && o.isGroupe).map((o) => (
            <div key={o.id} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: `1px solid ${C.border}` }}>
              <span>{o.jour} ({o.type})</span><strong>{fmtM(o.montant)}</strong>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
};