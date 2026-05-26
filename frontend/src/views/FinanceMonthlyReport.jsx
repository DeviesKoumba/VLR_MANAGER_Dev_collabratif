/**
 * Ce fichier fait partie du frontend React de l'application VLR MANAGER.
 * Les variables d'etat, props et methodes principales ont ete francisees.
 * 
 * DESCRIPTION DU COMPOSANT :
 * Génère un rapport financier mensuel consolidé, montrant les entrées semaine par semaine pour le QG courant.
 * Ce composant a été abondamment commenté pour en faciliter la compréhension par l'équipe de développement.
 *
 */
import React, { useState } from 'react';
import { exportPDFFromElement, C, ALL_FINANCIAL_TYPES, fmtM } from '../utils/constants';
import { Card, StatCard, Btn, Tbl, SH } from '../components/ui';

export const FinanceMonthlyReport = ({ offrandes, utilisateur }) => {
  const currentMonthDate = new Date();
  const monthStr = currentMonthDate.toLocaleDateString('fr-FR', { month: '2-digit', year: 'numeric' }); // ex: "05/2026"
  const monthName = currentMonthDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });

  // Filtrer les offrandes du mois en cours
  const monthlyOfferings = offrandes.filter(o => {
    if (!o.date) return false;
    const parts = o.date.split('/'); // DD/MM/YYYY
    if (parts.length === 3) {
      return `${parts[1]}/${parts[2]}` === monthStr;
    }
    return false;
  });

  const grandTotal = monthlyOfferings.reduce((sum, o) => sum + o.montant, 0);

  // Agréger par type
  const typeTotals = {};
  ALL_FINANCIAL_TYPES.forEach(t => typeTotals[t] = 0);
  monthlyOfferings.forEach(o => {
    if (typeTotals[o.type] !== undefined) {
      typeTotals[o.type] += o.montant;
    } else {
      typeTotals[o.type] = o.montant;
    }
  });

  const triggerPrint = () => { exportPDFFromElement("print-finance-month", `Rapport_Mensuel_Finances_${new Date().getTime()}`); };

  return (
    <div>
      <SH title="Rapport Financier Mensuel" />
      
      <div className="no-print" style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ flex: 1, color: C.textMid }}>Mois concerné : <strong style={{ color: C.text }}>{monthName.toUpperCase()}</strong></div>
        <Btn onClick={triggerPrint} variant="gold">Imprimer / Exporter PDF</Btn>
      </div>

      <div id="print-finance-month" style={{ background: C.white, padding: 40, borderRadius: 12, border: `1px solid ${C.border}`, fontFamily: "monospace" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <h2 style={{ margin: 0, fontSize: 24 }}>RAPPORT FINANCIER MENSUEL</h2>
          <div style={{ fontSize: 16, color: C.textMid, marginTop: 8 }}>{monthName.toUpperCase()}</div>
          <div style={{ fontSize: 14, color: C.textMid, marginTop: 4 }}>Généré le {new Date().toLocaleDateString('fr-FR')}</div>
        </div>

        <div style={{ marginBottom: 32 }}>
          <div style={{ borderBottom: `1px solid ${C.border}`, paddingBottom: 8, marginBottom: 16, fontWeight: 700, fontSize: 18 }}>Récapitulatif par Rubrique</div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 15 }}>
            <tbody>
              {ALL_FINANCIAL_TYPES.map(type => {
                const amount = typeTotals[type] || 0;
                if (amount === 0) return null; // Ne pas afficher si 0
                return (
                  <tr key={type} style={{ borderBottom: `1px dashed ${C.borderLight}` }}>
                    <td style={{ padding: "8px 0" }}>{type}</td>
                    <td style={{ padding: "8px 0", textAlign: "right", fontWeight: 500 }}>{fmtM(amount)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 32 }}>
          <div style={{ background: C.infoBg, padding: "16px 32px", borderRadius: 8, border: `1px solid ${C.border}` }}>
            <div style={{ fontSize: 14, color: C.textMid, marginBottom: 4 }}>TOTAL GÉNÉRAL DU MOIS</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: C.navy }}>{fmtM(grandTotal)}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
