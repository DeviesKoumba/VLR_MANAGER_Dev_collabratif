/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : SundaySendMessage.jsx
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
export const SundaySendMessage = ({ onNotif, notifications, utilisateur, onDeleteNotif, onUpdateNotifDate }) => {
  // 📦 État local (State) : Variables réactives de l'interface
  const [msg, setMsg] = useState("");

  const submit = () => {
    if (!msg.trim()) return;
    onNotif({ message: msg, date: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }), auteur: "Admin Financier", userId: "all", recipientType: "faithful_only" });
    setMsg("");
  };

  const sentMessages = notifications.filter(n => n.auteur === "Admin Financier" && !n.admin_archived);

  // 🎨 Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <div>
      <SH title="Envoyer un Message aux Fidèles" sub="Ce message sera visible uniquement par les fidèles et bergers" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
        <Card>
          <div style={{ padding: "10px 14px", background: C.goldBg, borderRadius: 8, color: C.goldDark, fontSize: 13, marginBottom: 16, border: `1px solid ${C.gold}40` }}>
            <Icon name="info" size={14} style={{ marginRight: 6 }} /> Les admins ne verront pas ce message dans leurs notifications.
          </div>
          <Inp label="Message général aux fidèles" value={msg} onChange={setMsg} placeholder="Entrez votre annonce..." />
          <Btn onClick={submit} variant="gold" full><Icon name="send" size={16} /> Diffuser l'annonce</Btn>
        </Card>

        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <Icon name="history" size={18} color={C.navy} />
            <h3 style={{ margin: 0, fontSize: 16, color: C.text }}>Historique des messages envoyés</h3>
          </div>
          {sentMessages.length === 0 ? <p style={{ color: C.textLight, fontSize: 14 }}>Aucun message.</p> : (
            sentMessages.map((n) => (
              <div key={n.id} style={{ padding: "12px 14px", background: C.bg, borderRadius: 8, marginBottom: 10, display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                <div style={{ flex: 1 }}><div style={{ fontSize: 14, color: C.text, fontWeight: 500, marginBottom: 4 }}>{n.message}</div><div style={{ fontSize: 12, color: C.textLight }}>{n.date}</div></div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => onUpdateNotifDate(n.id)} style={{ background: C.goldBg, border: `1px solid ${C.gold}40`, color: C.goldDark, cursor: "pointer", padding: "4px 8px", borderRadius: 4, display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600 }} title="Renvoyer"><Icon name="refresh" size={14} /> Renvoyer</button>
                  <button onClick={() => onDeleteNotif(n.id)} style={{ background: "none", border: "none", color: C.danger, cursor: "pointer", padding: "4px" }}><Icon name="trash" size={16} /></button>
                </div>
              </div>
            ))
          )}
        </Card>
      </div>
    </div>
  );
};