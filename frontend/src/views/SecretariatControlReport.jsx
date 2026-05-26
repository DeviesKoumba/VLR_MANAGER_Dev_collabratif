/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : SecretariatControlReport.jsx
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
export const SecretariatControlReport = ({ utilisateur, onToast }) => {
  // 📦 État local (State) : Variables réactives de l'interface
  const [form, setForm] = useState({
    predicateur: "", responsabilite: "Compagnon d’œuvre", theme: "", texte_base: "",
    livre: "", respect: "Oui", actuel: "0", mobilise: "0", arrive: "0", global: "0",
    validePar: ""
  });
  
  // 📦 État local (State) : Variables réactives de l'interface
  const [nouveauxList, setNouveauxList] = useState([]);
  const [newPerson, setNewPerson] = useState({ nom: "", contact: "", quartier: "", invitePar: "" });

  const addNouveau = () => {
    if (!newPerson.nom) return;
    setNouveauxList([...nouveauxList, newPerson]);
    setNewPerson({ nom: "", contact: "", quartier: "", invitePar: "" });
  };

  const removeNouveau = (idx) => {
    setNouveauxList(nouveauxList.filter((_, i) => i !== idx));
  };

  const formattedNouveaux = nouveauxList.length > 0 ? nouveauxList.map((p, i) => `${i + 1}. Nom&Prénom : ${p.nom}\n- Contact : ${p.contact || "NC"}\n- Quartier : ${p.quartier || "NC"}\n- Invité par : ${p.invitePar || "NC"}`).join("\n\n") : "";

  const saveReport = async () => {
    const payload = {
      qg: utilisateur.qg, date: new Date().toISOString().split("T")[0], predicateur: form.predicateur,
      responsabilite: form.responsabilite, theme: form.theme, texte_base: form.texte_base, livre: form.livre,
      respect_orientations: form.respect, effectif_actuel: parseInt(form.actuel), effectif_mobilise: parseInt(form.mobilise),
      effectif_arrive: parseInt(form.arrive), nouvelles_personnes: nouveauxList.length, effectif_global: parseInt(form.global),
      details_nouveaux: formattedNouveaux, valide_par: form.validePar
    };
    const { error } = await supabase.from("cult_reports").insert([payload]);
    if (!error) {
      onToast("🚀 Rapport 120 QG enregistré !");
      setForm({ predicateur: "", responsabilite: "Compagnon d’œuvre", theme: "", texte_base: "", livre: "", respect: "Oui", actuel: "0", mobilise: "0", arrive: "0", global: "0", validePar: "" });
      setNouveauxList([]);
    } else {
      onToast("❌ Erreur d'enregistrement.");
    }
  };

  // 🎨 Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <Card>
      <h3>Modèle Rapport de Contrôle du Culte 120 QG</h3>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Inp label="Nom du Prédicateur" value={form.predicateur} onChange={(v) => setForm({...form, predicateur: v})} />
        <Sel label="Niveau de Responsabilité" value={form.responsabilite} onChange={(v) => setForm({...form, responsabilite: v})} options={["Pasteur", "Berger", "Compagnon d’œuvre"]} />
      </div>
      <Inp label="Thème Prêché" value={form.theme} onChange={(v) => setForm({...form, theme: v})} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Inp label="Texte de Base" value={form.texte_base} onChange={(v) => setForm({...form, texte_base: v})} />
        <Inp label="Livre d'Appui" value={form.livre} onChange={(v) => setForm({...form, livre: v})} />
      </div>
      <Sel label="A t-il respecté les orientations ?" value={form.respect} onChange={(v) => setForm({...form, respect: v})} options={["Oui", "Non"]} />
      
      <h4 style={{ marginTop: 16, color: C.navy }}>Opération 120 QG (Statistiques)</h4>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
        <Inp label="Effectif Actuel" type="number" value={form.actuel} onChange={(v) => setForm({...form, actuel: v})} />
        <Inp label="Effectif Mobilisé" type="number" value={form.mobilise} onChange={(v) => setForm({...form, mobilise: v})} />
        <Inp label="Arrivé au Culte" type="number" value={form.arrive} onChange={(v) => setForm({...form, arrive: v})} />
        <Inp label="Effectif Global (+ enfants)" type="number" value={form.global} onChange={(v) => setForm({...form, global: v})} />
      </div>

      <div style={{ padding: 16, background: C.bg, borderRadius: 8, marginTop: 16, marginBottom: 16, border: `1px solid ${C.border}` }}>
        <h4 style={{ margin: "0 0 12px", color: C.navy }}>Identification des Nouvelles Personnes ({nouveauxList.length})</h4>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <Inp label="Nom & Prénom" value={newPerson.nom} onChange={(v) => setNewPerson({...newPerson, nom: v})} />
          <Inp label="Contact" value={newPerson.contact} onChange={(v) => setNewPerson({...newPerson, contact: v})} />
          <Inp label="Quartier" value={newPerson.quartier} onChange={(v) => setNewPerson({...newPerson, quartier: v})} />
          <Inp label="Invité par" value={newPerson.invitePar} onChange={(v) => setNewPerson({...newPerson, invitePar: v})} />
        </div>
        <Btn onClick={addNouveau} variant="success" size="sm" style={{ marginTop: 10 }}>+ Ajouter cette personne</Btn>
        {nouveauxList.length > 0 && (
          <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
            {nouveauxList.map((p, idx) => (
              <div key={idx} style={{ padding: "8px 12px", background: C.white, borderRadius: 6, display: "flex", justifyContent: "space-between", alignItems: "center", border: `1px solid ${C.border}` }}>
                <span style={{ fontSize: 13 }}><strong>{p.nom}</strong> ({p.contact}) - {p.quartier} - <em>Invité(e) par {p.invitePar}</em></span>
                <button onClick={() => removeNouveau(idx)} style={{ background: "none", border: "none", color: C.danger, cursor: "pointer" }}><Icon name="trash" size={14} /></button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Inp label="Validé par (1er Responsable QG)" value={form.validePar} onChange={(v) => setForm({...form, validePar: v})} />
      <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
        <Btn onClick={() => {
          const txt = `⛔ *MODÈLE RAPPORT DE CONTRÔLE DU CULTE 120 QG*⛔\n\n# Pays : Maroc\n# QG : ${utilisateur.qg}\n# *Date* : ${new Date().toLocaleDateString('fr-FR')}\n- Nom du Prédicateur: ${form.predicateur || "//"}\n- Niveau de Responsabilité : ${form.responsabilite}\n\n♦️ *THÈME PRÊCHÉ* : ${form.theme || "//"}\n👉 *Texte de Base* : ${form.texte_base || "//"}\n👉 *Livre* : ${form.livre || "//"}\n\n⁉️ *A t-il RESPECTÉ les ORIENTATIONS* ? ${form.respect}\n\n👫 *OPÉRATION 120 QG*\n- Effectif actuel : ${form.actuel}\n- Effectif mobilisé : ${form.mobilise}\n- Effectif arrivé au Culte (sans les enfants) : ${form.arrive}\n- Nombre de nouvelles personnes : ${nouveauxList.length}\n- Effectif global(Avec les enfants) : ${form.global}\n\n*IDENTIFICATION DES NOUVELLES PERSONNES*:\n${formattedNouveaux || "//"}\n\n*Validé par le 1er Responsable de QG* : ${form.validePar || "//"}`;
          copyToClipboard(txt, onToast);
        }} full variant="outline"><Icon name="fileText" /> Copier (WhatsApp)</Btn>
        <Btn onClick={saveReport} full variant="primary">Enregistrer et valider la fiche de contrôle</Btn>
      </div>
    </Card>
  );
};