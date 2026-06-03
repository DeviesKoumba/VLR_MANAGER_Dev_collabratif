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
export const SundayManagement = ({ utilisateur, offrandes, onAdd, ajoutEnCours, categoriesActives, onAddCat, onDelCat, onInitCat }) => {
  const isAdmin = !utilisateur || utilisateur.role === "admin_financier" || utilisateur.role === "super_admin";
  const [activeTab, setActiveTab] = useState(isAdmin ? "semaine" : "weekend");
  
  const allowedDays = activeTab === "semaine" 
    ? ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"] 
    : ["Samedi", "Dimanche"];

  const [jourCollecte, setJourCollecte] = useState(allowedDays[0]);

  // S'assurer que le jour sélectionné est valide quand on change d'onglet
  useEffect(() => {
    if (!allowedDays.includes(jourCollecte)) {
      setJourCollecte(allowedDays[0]);
    }
  }, [activeTab]);

  // Déterminer les options en fonction du jour
  const getOptionsForDay = () => {
    if (jourCollecte === "Dimanche" || jourCollecte === "Mercredi") {
      if (categoriesActives && categoriesActives.length > 0) {
        return categoriesActives.map(c => c.name);
      }
      return ["Aucune catégorie"];
    }
    if (jourCollecte === "Vendredi") return ["Culte de prières"];
    if (jourCollecte === "Samedi") return ["Offrandes PGFC"];
    return ["Offrande standard"];
  };

  const currentOptions = getOptionsForDay();

  //  État local (State) : Variables réactives de l'interface
  const [cat, setCat] = useState(currentOptions[0] || "");
  const [subSoutien, setSubSoutien] = useState("Soutien Communautaire");
  const [montant, setMontant] = useState("");
  const [donateur, setDonateur] = useState("");
  const [responsabilite, setResponsabilite] = useState("");
  const [newCatName, setNewCatName] = useState("");

  //  Hook useEffect : Gère les effets de bord (appels API, écouteurs, synchro)
  useEffect(() => {
    if (currentOptions.length > 0 && !currentOptions.includes(cat)) {
      setCat(currentOptions[0]);
    }
  }, [jourCollecte, categoriesActives]);

  const isAnonymous = [
    "vie", "compassion", 
    "1ere offrande", "1ère offrande", "premiere offrande", "première offrande", 
    "2eme offrande", "2ème offrande", "deuxieme offrande", "deuxième offrande"
  ].includes(cat.toLowerCase());
  const showDonateur = !isAnonymous && (jourCollecte === "Mercredi" || jourCollecte === "Dimanche");

  const submit = () => {
    if (!montant || isNaN(Number(montant))) return;
    if (!cat) return;
    if (showDonateur && (!donateur || !responsabilite)) {
      alert("Veuillez renseigner le nom et la responsabilité du donateur.");
      return;
    }
  
    const finalType = (cat === "Soutien" || cat === "Soutiens") ? subSoutien : cat;

    onAdd({ 
      userId: utilisateur ? utilisateur.id : "admin", 
      userName: utilisateur ? utilisateur.nom : "Admin Financier", 
      jour: jourCollecte, 
      type: finalType, 
      montant: Number(montant), 
      semaine: WK, 
      date: new Date().toISOString().split("T")[0], 
      isDimanche: jourCollecte === "Dimanche" || jourCollecte === "Samedi", 
      adminEntry: true,
      donateur: showDonateur ? donateur : null,
      responsabilite: showDonateur ? responsabilite : null
    });
    setMontant("");
    setDonateur("");
    setResponsabilite("");
  };

  //  Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <div>
      <SH title={isAdmin ? "Saisie des Offrandes" : "Saisie du Week-End"} sub={isAdmin ? "Saisie manuelle des offrandes par période" : "Saisie des offrandes du week-end (Samedi et Dimanche)"} />
      
      {isAdmin && (
        <div style={{ display: 'flex', gap: 10, background: C.bg, padding: 4, borderRadius: 30, marginBottom: 20, width: 'fit-content' }}>
          <button 
            onClick={() => setActiveTab('semaine')}
            style={{ padding: '8px 20px', borderRadius: 24, border: 'none', background: activeTab === 'semaine' ? C.navy : 'transparent', color: activeTab === 'semaine' ? C.white : C.textMid, cursor: 'pointer', fontWeight: 'bold', transition: 'all 0.2s' }}>
            En Semaine
          </button>
          <button 
            onClick={() => setActiveTab('weekend')}
            style={{ padding: '8px 20px', borderRadius: 24, border: 'none', background: activeTab === 'weekend' ? C.navy : 'transparent', color: activeTab === 'weekend' ? C.white : C.textMid, cursor: 'pointer', fontWeight: 'bold', transition: 'all 0.2s' }}>
            Week-End
          </button>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
        <Card>
          <h3 style={{ margin: "0 0 16px" }}>Saisir une Offrande</h3>
          <Sel label="Jour de culte" value={jourCollecte} onChange={setJourCollecte} options={allowedDays} />
          <Sel label="Catégorie d'offrande" value={cat} onChange={setCat} options={currentOptions} />
          
          {(cat === "Soutien" || cat === "Soutiens") && (
            <Sel label="Spécifier le type de Soutien" value={subSoutien} onChange={setSubSoutien} options={["Soutien Communautaire", "Soutien Impact", "Soutien Gaius 3j", "Soutien Missions"]} />
          )}

          {showDonateur && (
            <>
              <Inp label="Nom du donateur" value={donateur} onChange={setDonateur} required />
              <Inp label="Responsabilité" value={responsabilite} onChange={setResponsabilite} required />
            </>
          )}

          <Inp label={`Montant pour ${cat} (DH)`} value={montant} onChange={setMontant} type="number" required />
          <Btn onClick={submit} variant="primary" disabled={ajoutEnCours}>Enregistrer Collecte</Btn>
        </Card>

        {(!utilisateur || utilisateur.role === "admin_financier" || utilisateur.role === "super_admin") && (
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
              {(!categoriesActives || categoriesActives.length === 0) && (
                <div style={{ padding: 12, fontSize: 13, color: C.textMid, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  Aucune catégorie.
                  <Btn onClick={() => onInitCat(Array.from(new Set([...SUNDAY_TYPES, ...WEDNESDAY_TYPES])))} variant="primary" size="sm">
                    Initialiser les catégories par défaut
                  </Btn>
                </div>
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};