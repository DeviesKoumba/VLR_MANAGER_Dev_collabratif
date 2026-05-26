/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : SundayManagement.jsx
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
export const SundayManagement = ({ offrandes, onAdd, ajoutEnCours, categoriesActives, onAddCat, onDelCat }) => {
  const sundayOptions = categoriesActives && categoriesActives.length > 0 ? categoriesActives.map(c => c.name) : SUNDAY_TYPES;
  // 📦 État local (State) : Variables réactives de l'interface
  const [cat, setCat] = useState(sundayOptions[0] || "");
  const [montant, setMontant] = useState("");
  const [donateur, setDonateur] = useState("");
  const [responsabilite, setResponsabilite] = useState("");
  const [newCatName, setNewCatName] = useState("");

  const isStandardCat = ["Vie", "Compassion", "1ère Offrande", "2ème Offrande", "Offrande standard"].includes(cat);

  // 🔄 Hook useEffect : Gère les effets de bord (appels API, écouteurs, synchro)
  useEffect(() => {
    if (sundayOptions.length > 0 && !sundayOptions.includes(cat)) {
      setCat(sundayOptions[0]);
    }
  }, [sundayOptions, cat]);

  const submit = () => {
    if (!montant || isNaN(Number(montant))) return;
    if (!cat) return;
    onAdd({ 
      userId: "admin", 
      userName: "Admin Financier", 
      jour: "Dimanche", 
      type: cat, 
      montant: Number(montant), 
      semaine: WK, 
      date: new Date().toISOString().split("T")[0], 
      isDimanche: true, 
      adminEntry: true,
      donateur: !isStandardCat ? donateur : null,
      responsabilite: !isStandardCat ? responsabilite : null
    });
    setMontant("");
    setDonateur("");
    setResponsabilite("");
  };

  // 🎨 Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <div>
      <SH title="Gestion du Culte d'Ensemble" sub="Saisie des offrandes du Dimanche par catégorie" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
        <Card>
          <h3 style={{ margin: "0 0 16px" }}>Saisir une Offrande</h3>
          <Sel label="Catégorie d'offrande" value={cat} onChange={setCat} options={sundayOptions} />
          {!isStandardCat && (
            <>
              <Inp label="Nom du donateur (Optionnel)" value={donateur} onChange={setDonateur} />
              <Inp label="Responsabilité (Optionnel)" value={responsabilite} onChange={setResponsabilite} />
            </>
          )}
          <Inp label={`Montant pour ${cat} (DH)`} value={montant} onChange={setMontant} type="number" required />
          <Btn onClick={submit} variant="primary" disabled={ajoutEnCours}>Enregistrer Collecte</Btn>
        </Card>

        <Card>
          <h3 style={{ margin: "0 0 16px" }}>Gérer les Catégories (Dimanche & PGFC)</h3>
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            <Inp value={newCatName} onChange={setNewCatName} placeholder="Nouvelle catégorie..." style={{ flex: 1, marginBottom: 0 }} />
            <Btn onClick={() => { onAddCat(newCatName); setNewCatName(""); }} variant="success" size="sm">Ajouter</Btn>
          </div>
          <div style={{ maxHeight: 200, overflowY: "auto", border: `1px solid ${C.border}`, borderRadius: 8 }}>
            {categoriesActives && categoriesActives.map(c => (
              <div key={c.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 12px", borderBottom: `1px solid ${C.border}` }}>
                <span style={{ fontSize: 14 }}>{c.name}</span>
                <button onClick={() => { if(window.confirm("Supprimer cette catégorie ?")) onDelCat(c.id); }} style={{ background: "none", border: "none", color: C.danger, cursor: "pointer" }}><Icon name="trash" size={14} /></button>
              </div>
            ))}
            {(!categoriesActives || categoriesActives.length === 0) && <div style={{ padding: 12, fontSize: 13, color: C.textMid }}>Aucune catégorie.</div>}
          </div>
        </Card>
      </div>
    </div>
  );
};