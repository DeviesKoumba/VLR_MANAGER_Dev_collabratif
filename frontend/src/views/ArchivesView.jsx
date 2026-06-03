/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : ArchivesView.jsx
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
import html2pdf from 'html2pdf.js';


  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const ArchivesView = ({ archives, utilisateur, onArchive, onArchiveSecretariat, offerings = [], evang = [], groupReports = [], members = [], onDeleteArchive }) => {
  const ongletParDefaut = utilisateur.role === "admin_secretariat" ? "secretariat" : "finances";
  //  État local (State) : Variables réactives de l'interface
  const [ongletActif, setOngletActif] = useState(ongletParDefaut);
  const [recherche, setRecherche] = useState("");
  const [elementsDeplies, setElementsDeplies] = useState({});
  const [afficherFormulaireArchive, setAfficherFormulaireArchive] = useState(false);
  const [nomArchive, setNomArchive] = useState("");
  const [typeArchive, setTypeArchive] = useState("semaine");

  const toggleExpand = (key) => setElementsDeplies(p => ({ ...p, [key]: !p[key] }));

  const mesArchives = archives.filter(a => {
    if (a.qg !== utilisateur.qg) return false;
    const creatorRole = a.data?.role || (a.type === "finances" ? "admin_financier" : "admin_secretariat");
    return creatorRole === utilisateur.role;
  });
  const peutVoirFinances = utilisateur.role !== "admin_secretariat";
  const peutVoirSecretariat = utilisateur.role !== "admin_financier";

  const archivesDeLOnglet = mesArchives.filter(a => {
    if (ongletActif === "finances") return a.type === "finances";
    return a.type === "evangelisations" || a.type === "evang" || a.type === "secretariat";
  }).filter(a => {
    if (!recherche) return true;
    const s = recherche.toLowerCase();
    return a.periode.toLowerCase().includes(s) || JSON.stringify(a.data).toLowerCase().includes(s);
  });

  //  Fonction Gestionnaire (Handler) : Exécute une action métier ou UI
  const gererCreationArchive = () => {
    if (!nomArchive.trim()) { alert("Veuillez donner un nom à cette archive."); return; }
    if (ongletActif === "finances" && onArchive) onArchive(typeArchive, nomArchive.trim());
    else if (ongletActif === "secretariat" && onArchiveSecretariat) onArchiveSecretariat(typeArchive, nomArchive.trim());
    setNomArchive(""); setAfficherFormulaireArchive(false);
  };

  const exportPDF = (elementId, filename) => {
    const el = document.getElementById(elementId);
    if (!el) return;
    html2pdf().set({ margin: 10, filename: filename.replace(/\s+/g, "_") + ".pdf", image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2 }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } }).from(el).save();
  };

  const copyWhatsApp = (text) => {
      // Bloc try/catch : Sécurisation de l'exécution contre les erreurs
    try {
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.focus(); ta.select();
      document.execCommand("copy"); document.body.removeChild(ta);
      alert(" Texte copié ! Collez-le dans WhatsApp.");
    } catch(e) { alert(" Copie non supportée."); }
  };

  const fmtWA = (montant) => `${montant} MAD = ${(montant * 60).toLocaleString()} FCFA`;

  // RENDER: Rapport Semaine Finances
  const renderWeekReport = (arch) => {
    const d = arch.data || {};
    const jours = d.jours || [];
    const total = d.grandTotal || 0;
    const elId = `fin-${arch.id}`;
    const txt = ` RAPPORT DES OFFRANDES DU QG ${arch.qg.toUpperCase()} ${arch.periode} \n\n` +
      jours.map(j => ` ${j.jour.toUpperCase()} \n` + j.offrandes.map(o => `  - ${o.type} : ${o.montant} dh = ${o.montant * 60} fcfa`).join("\n")).join("\n\n") +
      `\n\n RECOUVREMENT MAROC, ET LE QG ${arch.qg.toUpperCase()} \nTOTAL SEMAINE : ${total} dh = ${total * 60} fcfa`;

  //  Rendu Visuel (JSX) : Construit l'interface utilisateur
    return (
      <Card key={arch.id} style={{ marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", marginBottom: 10 }} onClick={() => toggleExpand(`m-${arch.id}`)}>
          <div>
            <h4 style={{ margin: "0 0 4px", color: C.navy }}> {arch.periode}</h4>
            <p style={{ margin: 0, fontSize: 12, color: C.textLight }}>QG: {arch.qg} · {jours.length} jour(s) · {new Date(arch.created_at).toLocaleDateString('fr-FR')}</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <strong style={{ color: C.gold }}>{fmtM(total)}</strong>
            <Icon name={elementsDeplies[`m-${arch.id}`] ? "chevronUp" : "chevronDown"} />
          </div>
        </div>
        {elementsDeplies[`m-${arch.id}`] && (
          <div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginBottom: 12 }}>
              {onDeleteArchive && <button onClick={(e) => { e.stopPropagation(); onDeleteArchive(arch.id); }} style={{ background: C.danger || "#DC2626", color: "#fff", border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}> Supprimer</button>}
              <button onClick={() => copyWhatsApp(txt)} style={{ background: "#25D366", color: "#fff", border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}> WhatsApp</button>
              <button onClick={() => exportPDF(elId, `Rapport_Semaine_${arch.periode}`)} style={{ background: C.navy, color: "#fff", border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}> PDF</button>
            </div>
            <div id={elId} style={{ background: C.white, padding: 40, borderRadius: 12, border: `1px solid ${C.border}`, fontFamily: "monospace" }}>
              <h3 style={{ textAlign: "center", textTransform: "uppercase" }}> RAPPORT DES OFFRANDES DU QG {arch.qg.toUpperCase()} </h3>
              <h4 style={{ textAlign: "center", textTransform: "uppercase" }}>SEMAINE ACTIVE : {arch.periode}</h4>
              <hr style={{ border: `1px dashed ${C.border}`, margin: "20px 0" }} />
              
              {["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"].map(j => {
                const dayData = jours.find(d => d.jour === j);
  //  Rendu Visuel (JSX) : Construit l'interface utilisateur
                return (
                  <div key={j} style={{ marginBottom: 16 }}>
                    <h4 style={{ margin: "4px 0", textTransform: "uppercase" }}>- *{j.toUpperCase()}*</h4>
                    {(!dayData || dayData.offrandes.length === 0) ? <p style={{ color: C.textLight, margin: 0 }}>Offrande : //</p> : (
                      dayData.offrandes.map((o, k) => (
                        <p key={k} style={{ margin: "2px 0 2px 20px" }}>
                           {o.type} : <strong>{o.montant} dhs = {(o.montant * 60).toLocaleString('fr-FR')} fcfa</strong>
                        </p>
                      ))
                    )}
                  </div>
                );
              })}
              <hr style={{ border: `1px dashed ${C.border}`, margin: "20px 0" }} />
              <h3 style={{ margin: 0 }}>*TOTAUX DE LA SEMAINE : {total} dhs = {(total * 60).toLocaleString('fr-FR')} fcfa*</h3>
              <p style={{ marginTop: 12, fontSize: 12, color: C.textLight }}>_ RECOUVREMENT MAROC, QG {arch.qg.toUpperCase()} _</p>
            </div>
          </div>
        )}
      </Card>
    );
  };
  // RENDER: Rapport Mois Finances
  const renderMonthReport = (arch) => {
    const d = arch.data || {};
    const semaines = d.semaines || [];
    const total = d.grandTotal || 0;
    const elId = `fin-${arch.id}`;
    
    const typeTotals = {};
    semaines.forEach(sem => {
      (sem.jours || []).forEach(jour => {
        jour.offrandes.forEach(o => {
          typeTotals[o.type] = (typeTotals[o.type] || 0) + o.montant;
        });
      });
    });
    
    const txt = ` RAPPORT DES OFFRANDES DU QG ${arch.qg.toUpperCase()} \n${arch.periode}\n\n` +
      semaines.map(s => ` ${s.semaine.toUpperCase()} \n` +
        (s.jours || []).map(j => `  ${j.jour} : ${j.total} dh = ${j.total * 60} fcfa`).join("\n")
      ).join("\n\n") +
      `\n\n RECOUVREMENT MAROC, ET LE QG ${arch.qg.toUpperCase()} \nTOTAL MOIS : ${total} dh = ${total * 60} fcfa`;

  //  Rendu Visuel (JSX) : Construit l'interface utilisateur
    return (
      <Card key={arch.id} style={{ marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", marginBottom: 10 }} onClick={() => toggleExpand(`m-${arch.id}`)}>
          <div>
            <h4 style={{ margin: "0 0 4px", color: C.navy }}> {arch.periode}</h4>
            <p style={{ margin: 0, fontSize: 12, color: C.textLight }}>QG: {arch.qg} · {semaines.length} semaine(s) · {new Date(arch.created_at).toLocaleDateString('fr-FR')}</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <strong style={{ color: C.gold }}>{fmtM(total)}</strong>
            <Icon name={elementsDeplies[`m-${arch.id}`] ? "chevronUp" : "chevronDown"} />
          </div>
        </div>
        {elementsDeplies[`m-${arch.id}`] && (
          <div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginBottom: 12 }}>
              {onDeleteArchive && <button onClick={(e) => { e.stopPropagation(); onDeleteArchive(arch.id); }} style={{ background: C.danger || "#DC2626", color: "#fff", border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}> Supprimer</button>}
              <button onClick={() => copyWhatsApp(txt)} style={{ background: "#25D366", color: "#fff", border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}> WhatsApp</button>
              <button onClick={() => exportPDF(elId, `Rapport_Mois_${arch.periode}`)} style={{ background: C.navy, color: "#fff", border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}> PDF</button>
            </div>
            <div id={elId} style={{ background: C.white, padding: 40, borderRadius: 12, border: `1px solid ${C.border}`, fontFamily: "monospace" }}>
              <h3 style={{ textAlign: "center", textTransform: "uppercase" }}> RAPPORT MENSUEL DES FLUX FINANCIERS </h3>
              <h4 style={{ textAlign: "center", textTransform: "uppercase" }}>VILLE QG : {arch.qg.toUpperCase()}  GENERÉ LE : {new Date(arch.created_at).toLocaleDateString('fr-FR')}</h4>
              <hr style={{ border: `1px dashed ${C.border}`, margin: "20px 0" }} />
              
              {Object.keys(typeTotals).length === 0 ? <p style={{ textAlign: "center" }}>Aucune offrande ce mois.</p> : (
                Object.keys(typeTotals).map(type => (
                  <p key={type} style={{ margin: "6px 0", fontSize: 14 }}>
                     {type.toUpperCase()} : <strong>{typeTotals[type]} dhs = {(typeTotals[type] * 60).toLocaleString('fr-FR')} fcfa</strong>
                  </p>
                ))
              )}
              <hr style={{ border: `1px dashed ${C.border}`, margin: "20px 0" }} />
              <h2 style={{ color: C.navy, fontSize: 18 }}>*TOTAL DES ENTRÉES DU MOIS : {total} dhs = {(total * 60).toLocaleString('fr-FR')} fcfa*</h2>
              <p style={{ marginTop: 12, fontSize: 12, color: C.textLight }}>_ RECOUVREMENT MAROC, QG {arch.qg.toUpperCase()} _</p>
            </div>
          </div>
        )}
      </Card>
    );
  };
  // RENDER: Rapport Secrétariat (semaine ou mois) - détails complets
  const renderSecReport = (arch) => {
    const isOld = Array.isArray(arch.data);
    const d = isOld ? { evang: arch.data, members: [], groupReports: [], cultReports: [] } : (arch.data || {});
    const evangList = d.evang || [];
    const pgfcList = d.groupReports || [];
    const cultList = d.cultReports || [];
    const membersList = d.members || [];
    const elId = `sec-${arch.id}`;

    const txt = ` RAPPORT SECRÉTARIAT DU QG ${arch.qg.toUpperCase()} \n${arch.periode}\n\n` +
      (cultList.length > 0 ? ` *CULTES 120 (${cultList.length})*\n` + cultList.map(r => `  - ${r.date}: Arrivée=${r.effectif_arrive || 0} / Départ=${r.effectif_depart || 0} | Conv: ${r.conversions || 0} | Rédédicace: ${r.rededications || 0}`).join("\n") + "\n\n" : "") +
      (pgfcList.length > 0 ? ` *RAPPORTS PGFC (${pgfcList.length})*\n` + pgfcList.map(r => `  - ${r.date} | ${r.userName}: ${r.sujet || ""} | Présences: ${r.presences || 0} | Offrandes: ${r.offrandes || 0} MAD`).join("\n") + "\n\n" : "") +
      (evangList.length > 0 ? ` *ÉVANGÉLISATIONS (${evangList.length})*\n` + evangList.map(e => `  - ${e.date}: ${e.userName}  ${e.nom || ""} ${e.prenom || ""}`).join("\n") : "");

  //  Rendu Visuel (JSX) : Construit l'interface utilisateur
    return (
      <Card key={arch.id} style={{ marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }} onClick={() => toggleExpand(`m-${arch.id}`)}>
          <div>
            <h4 style={{ margin: "0 0 4px", color: C.navy }}>{(arch.data?.typeArchive || (arch.periode.includes("Semaine") ? "semaine" : "mois")) === "semaine" ? "" : ""} {arch.periode}</h4>
            <p style={{ margin: 0, fontSize: 12, color: C.textLight }}>QG: {arch.qg} · {new Date(arch.created_at).toLocaleDateString('fr-FR')}</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 12, color: C.textMid }}>{cultList.length} cultes · {pgfcList.length} PGFC · {evangList.length} evang</span>
            <Icon name={elementsDeplies[`m-${arch.id}`] ? "chevronUp" : "chevronDown"} />
          </div>
        </div>
        {elementsDeplies[`m-${arch.id}`] && (
          <div style={{ marginTop: 12 }}>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginBottom: 12 }}>
              {onDeleteArchive && <button onClick={(e) => { e.stopPropagation(); onDeleteArchive(arch.id); }} style={{ background: C.danger || "#DC2626", color: "#fff", border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}> Supprimer</button>}
              <button onClick={() => copyWhatsApp(txt)} style={{ background: "#25D366", color: "#fff", border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}> WhatsApp résumé</button>
              <button onClick={() => exportPDF(elId, `Secretariat_${arch.periode}`)} style={{ background: C.navy, color: "#fff", border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}> PDF complet</button>
            </div>
            <div id={elId} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <h5 style={{ margin: "0 0 8px", color: C.navy, textAlign: "center", borderBottom: `2px solid ${C.navy}`, paddingBottom: 8 }}>RAPPORT SECRÉTARIAT  {arch.periode}  QG: {arch.qg}</h5>

              {/* Cultes 120 */}
              {cultList.length > 0 && (
                <div>
                  <h6 style={{ margin: "0 0 8px", color: C.navy, background: "#EEF2FF", padding: "6px 10px", borderRadius: 6 }}> CULTES 120 ({cultList.length})</h6>
                  {cultList.map((r, i) => (
                    <div key={i} style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 6, padding: "8px 12px", marginBottom: 6 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <strong style={{ fontSize: 13 }}> {r.date}</strong>
                        <span style={{ fontSize: 12, color: C.textMid }}>{r.semaine || ""}</span>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, fontSize: 12, color: C.textMid }}>
                        <span> Thème: <strong>{r.theme || ""}</strong></span>
                        <span> Prédicateur: <strong>{r.predicateur || ""}</strong></span>
                        <span> Arrivée: <strong style={{ color: C.success }}>{r.effectif_arrive || 0}</strong></span>
                        <span> Départ: <strong>{r.effectif_depart || 0}</strong></span>
                        <span> Conversions: <strong style={{ color: C.gold }}>{r.conversions || 0}</strong></span>
                        <span> Rédédicace: <strong>{r.rededications || 0}</strong></span>
                      </div>
                      {r.observations && <p style={{ margin: "6px 0 0", fontSize: 12, color: C.textMid, fontStyle: "italic" }}> {r.observations}</p>}
                    </div>
                  ))}
                </div>
              )}

              {/* Rapports PGFC */}
              {pgfcList.length > 0 && (
                <div>
                  <h6 style={{ margin: "0 0 8px", color: C.navy, background: "#F0FDF4", padding: "6px 10px", borderRadius: 6 }}> RAPPORTS PGFC ({pgfcList.length})</h6>
                  {pgfcList.map((r, i) => (
                    <div key={i} style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 6, padding: "8px 12px", marginBottom: 6 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <strong style={{ fontSize: 13 }}> {r.userName}</strong>
                        <span style={{ fontSize: 12, color: C.textLight }}> {r.date}</span>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, fontSize: 12, color: C.textMid }}>
                        <span> Sujet: <strong>{r.sujet || ""}</strong></span>
                        <span> Présences: <strong style={{ color: C.success }}>{r.presences || 0}</strong></span>
                        <span> Offrandes: <strong style={{ color: C.gold }}>{fmtM(r.offrandes || 0)}</strong></span>
                        {r.hommes !== undefined && <span> Hommes: <strong>{r.hommes || 0}</strong> ·  Femmes: <strong>{r.femmes || 0}</strong></span>}
                      </div>
                      {r.remarques && <p style={{ margin: "6px 0 0", fontSize: 12, color: C.textMid, fontStyle: "italic" }}> {r.remarques}</p>}
                    </div>
                  ))}
                </div>
              )}

              {/* Évangélisations */}
              {evangList.length > 0 && (
                <div>
                  <h6 style={{ margin: "0 0 8px", color: C.navy, background: "#FFF7ED", padding: "6px 10px", borderRadius: 6 }}> ÉVANGÉLISATIONS ({evangList.length})</h6>
                  {evangList.map((e, i) => (
                    <div key={i} style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 6, padding: "8px 12px", marginBottom: 6, display: "flex", justifyContent: "space-between" }}>
                      <div>
                        <strong style={{ fontSize: 13 }}> {e.nom || ""} {e.prenom || ""}</strong>
                        <p style={{ margin: "2px 0 0", fontSize: 12, color: C.textMid }}> Par: {e.userName} ·  {e.date}</p>
                        {e.tel && <p style={{ margin: "2px 0 0", fontSize: 12, color: C.textMid }}> {e.tel}</p>}
                      </div>
                      {e.semaine && <span style={{ fontSize: 12, color: C.textLight, alignSelf: "center" }}>{e.semaine}</span>}
                    </div>
                  ))}
                </div>
              )}

              {/* Résumé */}
              <div style={{ background: C.navy, borderRadius: 8, padding: 12, display: "flex", justifyContent: "space-around", color: "#fff" }}>
                <div style={{ textAlign: "center" }}><div style={{ fontSize: 20, fontWeight: 700 }}>{cultList.length}</div><div style={{ fontSize: 11 }}>Cultes 120</div></div>
                <div style={{ textAlign: "center" }}><div style={{ fontSize: 20, fontWeight: 700 }}>{pgfcList.length}</div><div style={{ fontSize: 11 }}>Rapports PGFC</div></div>
                <div style={{ textAlign: "center" }}><div style={{ fontSize: 20, fontWeight: 700 }}>{evangList.length}</div><div style={{ fontSize: 11 }}>Évangélisations</div></div>
                <div style={{ textAlign: "center" }}><div style={{ fontSize: 20, fontWeight: 700, color: C.gold }}>{fmtM(pgfcList.reduce((s, r) => s + (r.offrandes || 0), 0))}</div><div style={{ fontSize: 11 }}>Total Offrandes PGFC</div></div>
              </div>
            </div>
          </div>
        )}
      </Card>
    );
  };

  const currentFinancesCount = offerings.filter(o => o.qg === utilisateur.qg && !o.admin_archived).length;
  const currentSecretariatCount = evang.filter(o => o.qg === utilisateur.qg && !o.admin_archived).length + groupReports.filter(o => o.qg === utilisateur.qg && !o.admin_archived).length;
  const canArchive = (ongletActif === "finances" && peutVoirFinances && !!onArchive) || (ongletActif === "secretariat" && peutVoirSecretariat && !!onArchiveSecretariat);
  const currentCount = ongletActif === "finances" ? currentFinancesCount : currentSecretariatCount;

  //  Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <div>
      <SH title="Archives" sub="Consultation et gestion des archives" />

      {(peutVoirFinances && peutVoirSecretariat) && (
        <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
          <Btn onClick={() => setOngletActif("finances")} variant={ongletActif === "finances" ? "primary" : "outline"} full> Finances</Btn>
          <Btn onClick={() => setOngletActif("secretariat")} variant={ongletActif === "secretariat" ? "primary" : "outline"} full> Secrétariat</Btn>
        </div>
      )}

      {canArchive && (
        <div style={{ marginBottom: 16 }}>
          {!afficherFormulaireArchive ? (
            <div style={{ display: "flex", gap: 10, alignItems: "center", padding: "12px 16px", background: "#EFF6FF", borderRadius: 8, border: "1px solid #BFDBFE" }}>
              <span style={{ flex: 1, fontSize: 13, color: C.navy }}>{} créez une nouvelle archive</span>
              <Btn onClick={() => setAfficherFormulaireArchive(true)} variant="primary" size="sm">+ Créer une archive</Btn>
            </div>
          ) : (
            <div style={{ padding: 16, background: "#EFF6FF", borderRadius: 8, border: "1px solid #BFDBFE", display: "flex", flexDirection: "column", gap: 12 }}>
              <h4 style={{ margin: 0, color: C.navy }}> Nouvelle archive</h4>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => setTypeArchive("semaine")} style={{ flex: 1, padding: "8px", borderRadius: 6, border: `2px solid ${typeArchive === "semaine" ? C.navy : C.border}`, background: typeArchive === "semaine" ? C.navy : C.white, color: typeArchive === "semaine" ? "#fff" : C.textMid, cursor: "pointer", fontWeight: 600 }}> Semaine</button>
                <button onClick={() => setTypeArchive("mois")} style={{ flex: 1, padding: "8px", borderRadius: 6, border: `2px solid ${typeArchive === "mois" ? C.navy : C.border}`, background: typeArchive === "mois" ? C.navy : C.white, color: typeArchive === "mois" ? "#fff" : C.textMid, cursor: "pointer", fontWeight: 600 }}> Mois</button>
              </div>
              <input type="text" placeholder={typeArchive === "semaine" ? "Ex: Semaine 1 Mai" : "Ex: Rapport mois de Mai"} value={nomArchive} onChange={e => setNomArchive(e.target.value)} style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 14, boxSizing: "border-box" }} />
              <div style={{ display: "flex", gap: 10 }}>
                <Btn onClick={gererCreationArchive} variant="primary" full> Archiver maintenant</Btn>
                <Btn onClick={() => setAfficherFormulaireArchive(false)} variant="outline">Annuler</Btn>
              </div>
            </div>
          )}
        </div>
      )}

      <input type="text" placeholder="Rechercher par semaine, mois, jour, nom..." value={recherche} onChange={(e) => setRecherche(e.target.value)} style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 14, marginBottom: 16, boxSizing: "border-box" }} />

      {archivesDeLOnglet.length === 0
        ? <p style={{ textAlign: "center", marginTop: 40, color: C.textLight }}>Aucune archive trouvée.</p>
        : <div>{archivesDeLOnglet.map(arch => {
            if (arch.type === "finances") {
  //  Rendu Visuel (JSX) : Construit l'interface utilisateur
              return (arch.data?.typeArchive || (arch.periode.includes("Semaine") ? "semaine" : "mois")) === "semaine" ? renderWeekReport(arch) : renderMonthReport(arch);
            }
            return renderSecReport(arch);
          })}</div>
      }
    </div>
  );
};