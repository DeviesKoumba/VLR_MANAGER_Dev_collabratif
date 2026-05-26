/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : BergerGroupReportForm.jsx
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
export const BergerGroupReportForm = ({ utilisateur, onToast }) => {
  // 📦 État local (State) : Variables réactives de l'interface
  const [jour, setJour] = useState("Samedi");
  const [theme, setTheme] = useState("");
  const [presents, setPresents] = useState("");
  const [nomsPresents, setNomsPresents] = useState("");
  const [nomsAbsents, setNomsAbsents] = useState("");
  const [offrande, setOffrande] = useState("");
  const [remarques, setRemarques] = useState("");
  const [nouvellesPersonnes, setNouvellesPersonnes] = useState([]);
  const [npForm, setNpForm] = useState({ nomPrenom: "", contact: "", quartier: "", invitePar: "" });
  const [loading, setLoading] = useState(false);

  const addNp = () => {
    if (!npForm.nomPrenom) return;
    setNouvellesPersonnes([...nouvellesPersonnes, npForm]);
    setNpForm({ nomPrenom: "", contact: "", quartier: "", invitePar: "" });
  };

  const removeNp = (idx) => {
    setNouvellesPersonnes(nouvellesPersonnes.filter((_, i) => i !== idx));
  };

  const sendReport = async () => {
    if (!theme || !presents || !offrande) { onToast("⚠️ Veuillez remplir tous les champs obligatoires"); return; }
    setLoading(true);
    const combinedRemarques = `Présents: ${nomsPresents || "NC"} | Absents: ${nomsAbsents || "NC"} | Remarques: ${remarques || "NC"}`;
    const payload = {
      userId: utilisateur.id, userName: utilisateur.nom, qg: utilisateur.qg, groupeName: utilisateur.groupe,
      date: new Date().toISOString().split("T")[0], jour, theme, presents: parseInt(presents),
      offrande_pgfc: parseInt(offrande), remarques: combinedRemarques,
      nouvelles_personnes_details: nouvellesPersonnes
    };
    const { error } = await supabase.from("group_reports").insert([payload]);
    setLoading(false);
    if (!error) {
      onToast("✅ Rapport de Petit Groupe envoyé avec succès !");
      setTheme(""); setPresents(""); setNomsPresents(""); setNomsAbsents(""); setOffrande(""); setRemarques(""); setNouvellesPersonnes([]);
    } else {
      onToast("❌ Erreur lors de l'envoi du rapport.");
    }
  };

  // 🎨 Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <Card>
      <h3>Rapport de Culte Petit Groupe (PGFC)</h3>
      <Sel label="Jour du culte" value={jour} onChange={setJour} options={["Samedi", "Dimanche"]} />
      <Inp label="Thème Partagé" value={theme} onChange={setTheme} placeholder="Texte ou message partagé..." required />
      <Inp label="Effectif Présent" type="number" value={presents} onChange={setPresents} required />
      <Inp label="Noms des personnes présentes" value={nomsPresents} onChange={setNomsPresents} placeholder="Ex: Jean, Sarah..." />
      <Inp label="Noms des personnes absentes" value={nomsAbsents} onChange={setNomsAbsents} placeholder="Ex: Paul, Marie..." />
      <Inp label="Offrandes du PGFC (DH)" type="number" value={offrande} onChange={setOffrande} required />
      <Inp label="Remarques / Sujets de prière" value={remarques} onChange={setRemarques} placeholder="Évolutions, besoins..." />
      
      <div style={{ marginTop: 24, padding: 16, background: C.bg, borderRadius: 8, border: `1px solid ${C.border}` }}>
        <h4 style={{ margin: "0 0 16px", color: C.navy }}>Identification des Nouvelles Personnes ({nouvellesPersonnes.length})</h4>
        
        {nouvellesPersonnes.map((np, idx) => (
           <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "8px 12px", background: "#fff", borderRadius: 6, marginBottom: 8, fontSize: 14 }}>
             <div style={{ lineHeight: "1.5" }}>
                <div>{idx + 1}. <strong>Nom&Prénom :</strong> {np.nomPrenom}</div>
                <div>* <strong>Contact :</strong> {np.contact}</div>
                <div>* <strong>Quartier :</strong> {np.quartier}</div>
                <div>* <strong>Invité par :</strong> {np.invitePar}</div>
             </div>
             <button type="button" onClick={() => removeNp(idx)} style={{ background: "none", border: "none", color: C.danger, cursor: "pointer", marginTop: 4 }}><Icon name="trash" size={16}/></button>
           </div>
        ))}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
          <Inp label="Nom & Prénom" value={npForm.nomPrenom} onChange={(v) => setNpForm({...npForm, nomPrenom: v})} />
          <Inp label="Contact" value={npForm.contact} onChange={(v) => setNpForm({...npForm, contact: v})} />
          <Inp label="Quartier" value={npForm.quartier} onChange={(v) => setNpForm({...npForm, quartier: v})} />
          <Inp label="Invité par" value={npForm.invitePar} onChange={(v) => setNpForm({...npForm, invitePar: v})} />
        </div>
        <Btn type="button" onClick={addNp} variant="success" size="sm">+ Ajouter cette personne</Btn>
      </div>

      <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
        <Btn onClick={() => {
          if (!theme || !presents || !offrande) { onToast("⚠️ Veuillez remplir tous les champs obligatoires"); return; }
          const npText = nouvellesPersonnes.length > 0 ? nouvellesPersonnes.map((p, i) => `${i + 1}. Nom&Prénom : ${p.nomPrenom}\n* Contact : ${p.contact}\n* Quartier : ${p.quartier}\n* Invité par : ${p.invitePar}`).join("\n\n") : "Aucune";
          const txt = `*RAPPORT DE CULTE DE PETIT GROUPE*\nQG : ${utilisateur.qg}\nPGFC : ${utilisateur.groupe}\nJour : ${jour}\n\nThème : ${theme}\nEffectif : ${presents}\nPersonnes Présentes : ${nomsPresents || "//"}\nPersonnes Absentes : ${nomsAbsents || "//"}\nOffrandes PGFC : ${offrande} dh = ${offrande * 60} fcfa\n\nNouvelles Personnes:\n${npText}\n\nRemarques : ${remarques || "//"}`;
          copyToClipboard(txt, onToast);
        }} full variant="outline"><Icon name="fileText" /> Copier (WhatsApp)</Btn>
        <Btn onClick={sendReport} disabled={loading} full variant="success">Transmettre le Rapport au Cloud</Btn>
      </div>
    </Card>
  );
};