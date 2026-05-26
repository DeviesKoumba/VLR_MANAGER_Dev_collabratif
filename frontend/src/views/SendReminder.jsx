/**
 * Ce fichier fait partie du frontend React de l'application VLR MANAGER.
 * Les variables d'etat, props et methodes principales ont ete francisees.
 * 
 * DESCRIPTION DU COMPOSANT :
 * Interface permettant aux administrateurs d'envoyer des notifications et rappels (WhatsApp ou in-app) aux membres ou responsables.
 * Ce composant a été abondamment commenté pour en faciliter la compréhension par l'équipe de développement.
 *
 */
import React, { useState, useEffect, useRef } from 'react';
import { supabase, C, QG_LIST, ICON_PATHS, Icon, getActiveWeek, WK, WEDNESDAY_TYPES, SUNDAY_TYPES, ALL_FINANCIAL_TYPES, DAYS, ADMIN_ROLES, safeJSONParse, fmtM, copyToClipboard, fallbackCopy, roleName, roleColor, NAV } from '../utils/constants';
import { Card, StatCard, Btn, Inp, Sel, Tbl, SH } from '../components/ui';
import html2pdf from 'html2pdf.js';

export const SendReminder = ({ onNotif, notifications, utilisateur, onDeleteNotif, onUpdateNotifDate }) => {
  const [msg, setMsg] = useState("");
  const submit = () => {
    if (!msg.trim()) return;
    onNotif({ message: msg, date: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }), auteur: "Secrétariat", userId: "all", recipientType: "faithful_only" });
    setMsg("");
  };
  const sentMessages = notifications.filter(n => n.auteur === "Secrétariat");
  return (
    <div>
      <SH title="Envoyer un Rappel aux Fidèles" sub="Ce rappel sera visible uniquement par les fidèles et bergers" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
        <Card>
          <div style={{ padding: "10px 14px", background: C.purpleBg, borderRadius: 8, color: C.purple, fontSize: 13, marginBottom: 16, border: `1px solid ${C.purple}30` }}>
            <Icon name="info" size={14} style={{ marginRight: 6 }} /> Les admins ne verront pas ce rappel dans leurs notifications.
          </div>
          <Inp label="Rappel spirituel / Évangélisation" value={msg} onChange={setMsg} placeholder="Entrez votre rappel..." />
          <Btn onClick={submit} variant="primary" full><Icon name="send" size={16} /> Envoyer le rappel</Btn>
        </Card>
        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <Icon name="history" size={18} color={C.purple} /><h3 style={{ margin: 0, fontSize: 16, color: C.text }}>Historique des rappels envoyés</h3>
          </div>
          {sentMessages.length === 0 ? <p style={{ color: C.textLight, fontSize: 14 }}>Aucun rappel envoyé.</p> : (
            sentMessages.map((n) => (
              <div key={n.id} style={{ padding: "12px 14px", background: C.bg, borderRadius: 8, marginBottom: 10, display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                <div style={{ flex: 1 }}><div style={{ fontSize: 14, color: C.text, fontWeight: 500, marginBottom: 4 }}>{n.message}</div><div style={{ fontSize: 12, color: C.textLight }}>{n.date}</div></div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => onUpdateNotifDate(n.id)} style={{ background: C.purpleBg, border: `1px solid ${C.purple}30`, color: C.purple, cursor: "pointer", padding: "4px 8px", borderRadius: 4, display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600 }} title="Renvoyer"><Icon name="refresh" size={14} /> Renvoyer</button>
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

