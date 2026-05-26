/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : ReportView.jsx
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
import { supabase, exportPDFFromElement, C, QG_LIST, ICON_PATHS, Icon, getActiveWeek, WK, WEDNESDAY_TYPES, SUNDAY_TYPES, ALL_FINANCIAL_TYPES, DAYS, ADMIN_ROLES, safeJSONParse, fmtM, copyToClipboard, fallbackCopy, roleName, roleColor, NAV } from '../utils/constants';
import { Card, StatCard, Btn, Inp, Sel, Tbl, SH } from '../components/ui';

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const getActiveWeekString = () => {
  const d = new Date();
  const day = d.getDay() || 7;
  const monday = new Date(d);
  monday.setDate(d.getDate() - day + 1);
  const sunday = new Date(d);
  sunday.setDate(d.getDate() - day + 7);
  return `DU LUNDI ${monday.toLocaleDateString('fr-FR')} AU DIMANCHE ${sunday.toLocaleDateString('fr-FR')}`;
};

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const ReportView = ({ offrandes, evangelisations, membres, utilisateur, type = "financier" }) => {
  // 📦 État local (State) : Variables réactives de l'interface
  const [filter, setFilter] = useState("week"); // week, month, daily
  const [dailyDate, setDailyDate] = useState(new Date().toISOString().split("T")[0]);

  const weekOfferings = offrandes.filter(o => o.semaine === WK);
  const totalWeek = weekOfferings.reduce((sum, o) => sum + o.montant, 0);
  const totalMonth = offrandes.reduce((sum, o) => sum + o.montant, 0);
  
  const dailyOfferings = offrandes.filter(o => o.date === dailyDate);
  const totalDaily = dailyOfferings.reduce((sum, o) => sum + o.montant, 0);

  const triggerPrint = () => { exportPDFFromElement("print-zone", `Rapport_${type}_${new Date().getTime()}`); };

  // 🎨 Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <div>
      <div className="no-print" style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        <Btn onClick={() => setFilter("daily")} variant={filter === "daily" ? "primary" : "outline"}>Format Journalier</Btn>
        <Btn onClick={() => setFilter("week")} variant={filter === "week" ? "primary" : "outline"}>Format Semaine Type</Btn>
        <Btn onClick={() => setFilter("month")} variant={filter === "month" ? "primary" : "outline"}>Format Mensuel Complet</Btn>
        {filter === "daily" && (
          <input 
            type="date" 
            value={dailyDate} 
            onChange={(e) => setDailyDate(e.target.value)} 
            style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${C.border}` }} 
          />
        )}
        <Btn onClick={triggerPrint} variant="gold"><Icon name="download" /> Imprimer / Exporter PDF</Btn>
        <Btn onClick={() => {
          if (filter === "daily") {
            let txt = `*🇲🇦 RAPPORT DES OFFRANDES DU QG ${utilisateur.qg.toUpperCase()} le ${new Date(dailyDate).toLocaleDateString('fr-FR')} 🇲🇦*\n\n`;
            const dailyTypes = [...new Set(dailyOfferings.map(o => o.type))];
            if (dailyTypes.length === 0) {
              txt += `Aucune offrande enregistrée pour ce jour.\n\n`;
            } else {
              dailyTypes.forEach(type => {
                const totalType = dailyOfferings.filter(o => o.type === type).reduce((s, o) => s + o.montant, 0);
                if (totalType > 0) txt += `${type} : *${totalType}dh = ${totalType * 60}fcfa*\n`;
              });
              txt += `\nTotal : *${totalDaily}dh = ${totalDaily * 60}fcfa*\n\n`;
            }
            txt += `*🇲🇦 RECOUVREMENT MAROC, QG ${utilisateur.qg.toUpperCase()} 🇲🇦*`;
            copyToClipboard(txt, alert);
          } else if (filter === "week") {
            let txt = `*🇲🇦 RAPPORT DES OFFRANDES DU QG ${utilisateur.qg.toUpperCase()} 🇲🇦*\n*SEMAINE ACTIVE : ${getActiveWeekString()}*\n\n`;
            DAYS.forEach(j => {
              const dayItems = weekOfferings.filter(o => o.jour === j);
              if (j === "Dimanche") {
                txt += `*CULTE DU DIMANCHE OFFRANDES*\n\n`;
                const presentDimTypes = [...new Set(dayItems.map(o => o.type))];
                if (presentDimTypes.length === 0) txt += `Offrandes : *//* \n\n`;
                else presentDimTypes.forEach(type => {
                  const sundayTypeTotal = dayItems.filter(o => o.type === type).reduce((s, o) => s + o.montant, 0);
                  if (sundayTypeTotal > 0) txt += `${type} : *${sundayTypeTotal}dh = ${sundayTypeTotal * 60}fcfa*\n\n`;
                });
                const sTotal = dayItems.reduce((s, o) => s + o.montant, 0);
                if (sTotal > 0) txt += `*TOTAL CULTE : ${sTotal}dh = ${sTotal * 60}fcfa*\n\n`;
              } else {
                txt += `*${j.toUpperCase()}*\n`;
                if (dayItems.length === 0) txt += `Offrande : *//* \n\n`;
                else {
                  const presentDayTypes = [...new Set(dayItems.map(o => o.type))];
                  presentDayTypes.forEach(type => {
                    const dayTypeTotal = dayItems.filter(o => o.type === type).reduce((s, o) => s + o.montant, 0);
                    if (dayTypeTotal > 0) txt += `${type} : *${dayTypeTotal}dh = ${dayTypeTotal * 60}fcfa*\n`;
                  });
                  const dTotal = dayItems.reduce((s, o) => s + o.montant, 0);
                  if (dTotal > 0 && presentDayTypes.length > 1) txt += `\nTotal : *${dTotal}dh = ${dTotal * 60}fcfa*\n\n`;
                  else txt += `\n`;
                }
              }
            });
            txt += `*TOTAUX DE LA SEMAINE : ${totalWeek}dh = ${totalWeek * 60}fcfa*\n\n*🇲🇦 RECOUVREMENT MAROC, QG ${utilisateur.qg.toUpperCase()} 🇲🇦*`;
            copyToClipboard(txt, alert);
          } else {
            let txt = `*🇲🇦 RAPPORT MENSUEL DES FLUX FINANCIERS 🇲🇦*\n*DATE : ${new Date().toLocaleDateString('fr-FR')}*\n*VILLE : ${utilisateur.qg.toUpperCase()}*\n\n`;
            const monthTypes = [...new Set(offrandes.map(o => o.type))];
            let hasMonthOfferings = false;
            monthTypes.forEach(type => {
              const totalType = offrandes.filter(o => o.type === type).reduce((s, o) => s + o.montant, 0);
              if (totalType > 0) {
                txt += `🔺${type.toUpperCase()}: *${totalType}dh = ${totalType * 60}fcfa*\n\n`;
                hasMonthOfferings = true;
              }
            });
            if (!hasMonthOfferings) txt += `Aucune offrande ce mois.\n\n`;
            txt += `*TOTAL : ${totalMonth} dh = ${totalMonth * 60}fcfa*\n\n_🇲🇦 RECOUVREMENT MAROC, QG ${utilisateur.qg.toUpperCase()} 🇲🇦_`;
            copyToClipboard(txt, alert);
          }
        }} variant="success"><Icon name="fileText" /> Copier pour WhatsApp</Btn>
      </div>

      <div id="print-zone" style={{ background: C.white, padding: 40, borderRadius: 12, border: `1px solid ${C.border}`, fontFamily: "monospace" }}>
        {filter === "daily" && (
          <div>
            <h3 style={{ textAlign: "center", textTransform: "uppercase" }}>🇲🇦 RAPPORT DES OFFRANDES DU QG {utilisateur.qg.toUpperCase()} le {new Date(dailyDate).toLocaleDateString('fr-FR')} 🇲🇦</h3>
            <hr style={{ border: `1px dashed ${C.border}`, margin: "20px 0" }} />
            {[...new Set(dailyOfferings.map(o => o.type))].length === 0 ? <p style={{ textAlign: "center" }}>Aucune offrande pour ce jour.</p> : (
              [...new Set(dailyOfferings.map(o => o.type))].map(type => {
                const totalType = dailyOfferings.filter(o => o.type === type).reduce((s, o) => s + o.montant, 0);
                return totalType > 0 ? (
                  <p key={type} style={{ margin: "6px 0", fontSize: 14 }}>
                    • {type} : <strong>{fmtM(totalType)}</strong>
                  </p>
                ) : null;
              })
            )}
            <hr style={{ border: `1px dashed ${C.border}`, margin: "20px 0" }} />
            <h2 style={{ color: C.navy }}>*TOTAL DU JOUR : {fmtM(totalDaily)}*</h2>
            <p style={{ marginTop: 12, fontSize: 12, color: C.textLight }}>_🇲🇦 RECOUVREMENT MAROC, QG {utilisateur.qg.toUpperCase()} 🇲🇦_</p>
          </div>
        )}
        {filter === "week" && (
          <div>
            <h3 style={{ textAlign: "center", textTransform: "uppercase" }}>🇲🇦 RAPPORT DES OFFRANDES DU QG {utilisateur.qg.toUpperCase()} 🇲🇦</h3>
            <h4 style={{ textAlign: "center" }}>SEMAINE ACTIVE : {getActiveWeekString()}</h4>
            <hr style={{ border: `1px dashed ${C.border}`, margin: "20px 0" }} />
            
            {DAYS.map(j => {
              const dayItems = weekOfferings.filter(o => o.jour === j);
              const presentDayTypes = [...new Set(dayItems.map(o => o.type))];
  // 🎨 Rendu Visuel (JSX) : Construit l'interface utilisateur
              return (
                <div key={j} style={{ marginBottom: 16 }}>
                  <h4 style={{ margin: "4px 0", textTransform: "uppercase" }}>- *{j.toUpperCase()}*</h4>
                  {presentDayTypes.length === 0 ? <p style={{ color: C.textLight, margin: 0 }}>Offrande : //</p> : (
                    presentDayTypes.map(type => {
                      const dayTypeTotal = dayItems.filter(o => o.type === type).reduce((s, o) => s + o.montant, 0);
                      return dayTypeTotal > 0 ? (
                        <p key={type} style={{ margin: "2px 0 2px 20px" }}>
                          • {type} : <strong>{fmtM(dayTypeTotal)}</strong>
                        </p>
                      ) : null;
                    })
                  )}
                </div>
              );
            })}
            <hr style={{ border: `1px dashed ${C.border}`, margin: "20px 0" }} />
            <h3 style={{ margin: 0 }}>*TOTAUX DE LA SEMAINE : {fmtM(totalWeek)}*</h3>
            <p style={{ marginTop: 12, fontSize: 12, color: C.textLight }}>_🇲🇦 RECOUVREMENT MAROC, QG {utilisateur.qg.toUpperCase()} 🇲🇦_</p>
          </div>
        )}
        {filter === "month" && (
          <div>
            <h3 style={{ textAlign: "center" }}>🇲🇦 RAPPORT MENSUEL DES FLUX FINANCIERS 🇲🇦</h3>
            <h4 style={{ textAlign: "center" }}>VILLE QG : {utilisateur.qg.toUpperCase()} — GENERÉ LE : {new Date().toLocaleDateString('fr-FR')}</h4>
            <hr style={{ border: `1px dashed ${C.border}`, margin: "20px 0" }} />
            
            {[...new Set(offrandes.map(o => o.type))].map(type => {
              const totalType = offrandes.filter(o => o.type === type).reduce((s, o) => s + o.montant, 0);
              return totalType > 0 ? (
                <p key={type} style={{ margin: "6px 0", fontSize: 14 }}>
                  🔺 {type.toUpperCase()} : <strong>{fmtM(totalType)}</strong>
                </p>
              ) : null;
            })}
            <hr style={{ border: `1px dashed ${C.border}`, margin: "20px 0" }} />
            <h2 style={{ color: C.navy }}>*TOTAL DES ENTRÉES DU MOIS : {fmtM(totalMonth)}*</h2>
            <p style={{ marginTop: 12, fontSize: 12, color: C.textLight }}>_🇲🇦 RECOUVREMENT MAROC, QG {utilisateur.qg.toUpperCase()} 🇲🇦_</p>
          </div>
        )}
      </div>
    </div>
  );
};