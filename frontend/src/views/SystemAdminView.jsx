/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : SystemAdminView.jsx
 * ============================================================================
 * Vue de gestion système pour les Super Admin (Codes secrets et Utilisateurs)
 */

import React, { useState, useEffect } from 'react';
import { supabase, C, QG_LIST, Icon } from '../utils/constants';
import { Card, Btn, Inp, Sel, SH } from '../components/ui';

export const SystemAdminView = ({ utilisateur, onToast, mode = "users" }) => {
  const [codes, setCodes] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [activeTab, setActiveTab] = useState("admins");
  const [showCodes, setShowCodes] = useState(false);

  useEffect(() => {
    fetchCodes();
    fetchProfiles();
  }, [utilisateur.qg]);

  const fetchCodes = async () => {
    const { data } = await supabase.from('access_codes').select('*').eq('qg', utilisateur.qg).order('id');
    if (data) setCodes(data);
  };

  const fetchProfiles = async () => {
    const { data } = await supabase.from('profiles').select('*').eq('qg', utilisateur.qg).order('created_at', { ascending: false });
    if (data) setProfiles(data);
  };

  const updateCode = async (id, newCode) => {
    setLoading(true);
    const { error } = await supabase.from('access_codes').update({ code: newCode }).eq('id', id);
    if (!error) {
      setMsg(" Code mis à jour avec succès !");
      setTimeout(() => setMsg(""), 3000);
      fetchCodes();
    } else {
      setMsg(" Erreur de modification.");
    }
    setLoading(false);
  };

  const updateProfile = async (id, field, value) => {
    setLoading(true);
    const { error } = await supabase.from('profiles').update({ [field]: value }).eq('id', id);
    if (!error) {
      onToast(" Profil mis à jour !");
      fetchProfiles();
    } else {
      onToast(" Erreur lors de la mise à jour : " + error.message);
    }
    setLoading(false);
  };

  const adminRoles = ["super_admin", "admin_financier", "admin_secretariat"];
  const memberRoles = ["utilisateur", "berger"];

  const currentList = activeTab === "admins" 
    ? profiles.filter(p => adminRoles.includes(p.role)) 
    : profiles.filter(p => memberRoles.includes(p.role));

  const showGroupe = activeTab === "membres";

  return (
    <div>
      <SH title="Administration Système" sub="Gestion des utilisateurs de l'application" />
      
      {/* SECTION CODES SECRETS */}
      {mode === "codes" && (
        <div style={{ marginTop: 24, padding: 24, background: C.white, borderRadius: 12, boxShadow: "0 4px 6px rgba(0,0,0,0.05)" }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ color: C.text, margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="settings" size={20} /> Gestion des Codes d'Accès
            </h3>
            <Btn onClick={() => setShowCodes(!showCodes)} variant={showCodes ? "outline" : "primary"}>
              {showCodes ? "Masquer les codes" : "Afficher les codes secrets"}
            </Btn>
          </div>
          {msg && <div style={{ padding: 10, background: C.cardBg, borderRadius: 8, marginBottom: 16, color: msg.includes('') ? C.danger : C.success }}>{msg}</div>}
          
          {showCodes && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
              {codes.filter(c => utilisateur.role === "admin_national" ? c.role !== "admin_national" : c.role !== "super_admin").map(c => (
                <div key={c.id} style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 16, border: `1px solid ${C.border}`, borderRadius: 8 }}>
                  <div style={{ fontWeight: 'bold', color: C.primary, textTransform: 'uppercase' }}>{c.role.replace('_', ' ')}</div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <Inp 
                      value={c.code} 
                      type="text"
                      onChange={(val) => {
                        const newCodes = [...codes];
                        const idx = newCodes.findIndex(x => x.id === c.id);
                        newCodes[idx].code = val;
                        setCodes(newCodes);
                      }} 
                    />
                    <Btn onClick={() => updateCode(c.id, c.code)} disabled={loading}>Enregistrer</Btn>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SECTION UTILISATEURS */}
      {mode === "users" && (
      <div style={{ marginTop: 24, padding: 24, background: C.white, borderRadius: 12, boxShadow: "0 4px 6px rgba(0,0,0,0.05)" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 20 }}>
          <h3 style={{ color: C.text, margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon name="users" size={20} /> Comptes Utilisateurs
          </h3>
          
          <div style={{ display: 'flex', gap: 10, background: C.bg, padding: 4, borderRadius: 30 }}>
            <button 
              onClick={() => setActiveTab('admins')}
              style={{ padding: '8px 20px', borderRadius: 24, border: 'none', background: activeTab === 'admins' ? C.navy : 'transparent', color: activeTab === 'admins' ? C.white : C.textMid, cursor: 'pointer', fontWeight: 'bold', transition: 'all 0.2s' }}>
              Staff & Admins
            </button>
            <button 
              onClick={() => setActiveTab('membres')}
              style={{ padding: '8px 20px', borderRadius: 24, border: 'none', background: activeTab === 'membres' ? C.navy : 'transparent', color: activeTab === 'membres' ? C.white : C.textMid, cursor: 'pointer', fontWeight: 'bold', transition: 'all 0.2s' }}>
              Bergers & Fidèles
            </button>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: 700 }}>
            <thead>
              <tr style={{ background: C.bg, borderBottom: `2px solid ${C.border}` }}>
                <th style={{ padding: 12 }}>Nom</th>
                <th style={{ padding: 12 }}>Rôle (Poste)</th>
                <th style={{ padding: 12 }}>QG</th>
                {showGroupe && <th style={{ padding: 12 }}>Groupe (PGFC)</th>}
                <th style={{ padding: 12 }}>Statut</th>
              </tr>
            </thead>
            <tbody>
              {currentList.map(p => {
                const isMe = p.id === utilisateur?.id;
                return (
                <tr key={p.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                  <td style={{ padding: 12, fontWeight: 'bold' }}>
                    {p.nom} {isMe && <span style={{ color: C.textLight, fontSize: 12 }}>(Vous)</span>}
                  </td>
                  <td style={{ padding: 12 }}>
                    <span style={{ textTransform: 'capitalize' }}>{p.role.replace('_', ' ')}</span>
                  </td>
                  <td style={{ padding: 12 }}>
                    <span>{p.qg}</span>
                  </td>
                  {showGroupe && (
                    <td style={{ padding: 12 }}>
                      <span>{p.groupe || ""}</span>
                    </td>
                  )}
                  <td style={{ padding: 12 }}>
                    <button 
                      onClick={() => {
                        const actionText = p.is_active === false ? "activer" : "désactiver";
                        if (window.confirm(`Voulez-vous réellement ${actionText} ce compte ?`)) {
                          updateProfile(p.id, 'is_active', p.is_active === false ? true : false);
                        }
                      }}
                      disabled={loading || isMe}
                      style={{ 
                        padding: '6px 12px', 
                        borderRadius: 20, 
                        border: 'none', 
                        background: p.is_active === false ? C.dangerBg : C.successBg, 
                        color: p.is_active === false ? C.danger : C.success,
                        cursor: isMe ? 'not-allowed' : 'pointer',
                        fontWeight: 'bold',
                        opacity: isMe ? 0.5 : 1
                      }}
                    >
                      {p.is_active === false ? "Inactif" : "Actif"}
                    </button>
                  </td>
                </tr>
              )})}
            </tbody>
          </table>
          {currentList.length === 0 && (
            <div style={{ padding: 24, textAlign: "center", color: C.textLight }}>
              Aucun profil trouvé dans cette catégorie.
            </div>
          )}
        </div>
      </div>
      )}
    </div>
  );
};
