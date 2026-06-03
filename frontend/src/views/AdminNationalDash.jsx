import React, { useState } from 'react';
import { C, QG_LIST, Icon } from '../utils/constants';
import { Sel, SH } from '../components/ui';
import { FinancierDashboard } from './FinancierDashboard';
import { SecretariatDashboard } from './SecretariatDashboard';
import { SystemAdminView } from './SystemAdminView';

export const AdminNationalDash = ({ utilisateur, offrandes, evangelisations, membres, setVueActive, rapportsGroupes }) => {
  const [selectedQg, setSelectedQg] = useState(QG_LIST[0]);
  const [activeTab, setActiveTab] = useState("finances");

  const filteredOffrandes = offrandes.filter(o => o.qg === selectedQg);
  const filteredEvang = evangelisations.filter(e => e.qg === selectedQg);
  const filteredMembres = membres.filter(m => m.qg === selectedQg);

  const renderContent = () => {
    if (activeTab === "finances") {
      return <FinancierDashboard offrandes={filteredOffrandes} />;
    }
    if (activeTab === "secretariat") {
      return <SecretariatDashboard evangelisations={filteredEvang} membres={filteredMembres} />;
    }
    if (activeTab === "utilisateurs") {
      // Pass a fake user with the selected QG so SystemAdminView fetches codes for that QG
      return <SystemAdminView utilisateur={{ ...utilisateur, qg: selectedQg }} onToast={(msg) => alert(msg)} mode="users" globalData={{ membres }} />;
    }
    if (activeTab === "codes") {
      return <SystemAdminView utilisateur={{ ...utilisateur, qg: selectedQg }} onToast={(msg) => alert(msg)} mode="codes" />;
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", gap: 16 }}>
      <SH title="Administration Nationale" sub="Supervision globale des Quartiers Généraux" />

      {/* Barre de contrôle */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, background: C.white, padding: 16, borderRadius: 12, boxShadow: "0 4px 6px rgba(0,0,0,0.05)", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 250 }}>
          <Icon name="map-pin" color={C.primary} />
          <strong style={{ color: C.text }}>Quartier Général :</strong>
          <div style={{ flex: 1 }}>
            <Sel value={selectedQg} onChange={setSelectedQg} options={QG_LIST} />
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginLeft: "auto" }}>
          <button 
            onClick={() => setActiveTab('finances')}
            style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: activeTab === 'finances' ? C.gold : C.bg, color: activeTab === 'finances' ? C.white : C.textMid, cursor: 'pointer', fontWeight: 'bold' }}>
            <Icon name="wallet" /> Intendance
          </button>
          <button 
            onClick={() => setActiveTab('secretariat')}
            style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: activeTab === 'secretariat' ? C.primary : C.bg, color: activeTab === 'secretariat' ? C.white : C.textMid, cursor: 'pointer', fontWeight: 'bold' }}>
            <Icon name="users" /> Secrétariat
          </button>
          <button 
            onClick={() => setActiveTab('utilisateurs')}
            style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: activeTab === 'utilisateurs' ? C.navy : C.bg, color: activeTab === 'utilisateurs' ? C.white : C.textMid, cursor: 'pointer', fontWeight: 'bold' }}>
            <Icon name="user-check" /> Utilisateurs
          </button>
          <button 
            onClick={() => setActiveTab('codes')}
            style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: activeTab === 'codes' ? C.danger : C.bg, color: activeTab === 'codes' ? C.white : C.textMid, cursor: 'pointer', fontWeight: 'bold' }}>
            <Icon name="settings" /> Codes d'accès
          </button>
        </div>
      </div>

      {/* Contenu dynamique */}
      <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden" }}>
        {renderContent()}
      </div>
    </div>
  );
};
