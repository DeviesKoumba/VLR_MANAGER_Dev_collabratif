/**
 * ============================================================================
 * VLR MANAGER - FICHIER TECHNIQUE & DOCUMENTATION
 * Fichier : NotifPanel.jsx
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

import React, { useEffect } from 'react';
import { C, Icon, ADMIN_ROLES } from '../utils/constants';
import { Card, Btn, SH } from '../components/ui';

  // ============================================================================
  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE
  // ============================================================================
export const NotifPanel = ({ notifications, idsNotifsLues, idsNotifsSupprimees, utilisateur, onRead, onReadAll, onDelete, onDeleteAllRead }) => {
  const mesNotifications = notifications.filter((n) => {
    if (n.userId !== "all" && n.userId !== utilisateur.id) return false;
    if (idsNotifsSupprimees.includes(n.id)) return false;
    if (n.recipientType === "faithful_only" && ADMIN_ROLES.includes(utilisateur.role)) return false;
    return true;
  });

  const hasReadMessages = mesNotifications.some(n => idsNotifsLues.includes(n.id));

  // Auto-marquage comme "lu" à l'ouverture de la vue
  useEffect(() => {
    const unreadIds = mesNotifications.filter(n => !idsNotifsLues.includes(n.id)).map(n => n.id);
    if (unreadIds.length > 0) {
      onReadAll(unreadIds);
    }
  }, [mesNotifications, idsNotifsLues, onReadAll]);

  // 🎨 Rendu Visuel (JSX) : Construit l'interface utilisateur
  return (
    <div>
      <SH title="Notifications Générales" />
      <Card>
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16, gap: 10, flexWrap: "wrap" }}>
          <Btn onClick={() => onReadAll(mesNotifications.map(n => n.id))} variant="outline" size="sm">Tout marquer comme lu</Btn>
          {hasReadMessages && (
            <Btn onClick={onDeleteAllRead} variant="ghost" size="sm" style={{ color: C.danger, borderColor: C.danger }}>
              Supprimer les lus
            </Btn>
          )}
        </div>
        {mesNotifications.length === 0 ? <p style={{ color: C.textMid }}>Aucune notification récente.</p> :
          mesNotifications.map((n) => {
            const isRead = idsNotifsLues.includes(n.id);
  // 🎨 Rendu Visuel (JSX) : Construit l'interface utilisateur
            return (
              <div key={n.id} style={{ padding: "16px", borderBottom: `1px solid ${C.border}`, background: isRead ? "transparent" : C.infoBg, borderRadius: 8, marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: isRead ? 500 : 700, color: C.text }}>{n.message}</div>
                  <div style={{ fontSize: 12, color: C.textMid, marginTop: 4 }}>{n.date} - De: {n.auteur}</div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  {!isRead ? (
                    <Btn onClick={() => onRead(n.id)} size="sm">Marquer lu</Btn>
                  ) : (
                    <Btn onClick={() => onDelete(n.id)} size="sm" variant="ghost" style={{ color: C.danger, borderColor: "transparent", padding: "6px 8px" }}>
                      <Icon name="trash" size={16} />
                    </Btn>
                  )}
                </div>
              </div>
            );
          })}
      </Card>
    </div>
  );
};