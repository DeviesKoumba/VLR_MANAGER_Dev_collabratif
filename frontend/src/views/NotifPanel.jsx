/**
 * Ce fichier fait partie du frontend React de l'application VLR MANAGER.
 * Les variables d'etat, props et methodes principales ont ete francisees.
 *
 */
import React, { useEffect } from 'react';
import { C, Icon, ADMIN_ROLES } from '../utils/constants';
import { Card, Btn, SH } from '../components/ui';

export const NotifPanel = ({ notifs, readNotifsIds, deletedNotifsIds, user, onRead, onReadAll, onDelete, onDeleteAllRead }) => {
  const myNotifs = notifs.filter((n) => {
    if (n.userId !== "all" && n.userId !== user.id) return false;
    if (deletedNotifsIds.includes(n.id)) return false;
    if (n.recipientType === "faithful_only" && ADMIN_ROLES.includes(user.role)) return false;
    return true;
  });

  const hasReadMessages = myNotifs.some(n => readNotifsIds.includes(n.id));

  // Auto-marquage comme "lu" à l'ouverture de la vue
  useEffect(() => {
    const unreadIds = myNotifs.filter(n => !readNotifsIds.includes(n.id)).map(n => n.id);
    if (unreadIds.length > 0) {
      onReadAll(unreadIds);
    }
  }, [myNotifs, readNotifsIds, onReadAll]);

  return (
    <div>
      <SH title="Notifications Générales" />
      <Card>
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16, gap: 10, flexWrap: "wrap" }}>
          <Btn onClick={() => onReadAll(myNotifs.map(n => n.id))} variant="outline" size="sm">Tout marquer comme lu</Btn>
          {hasReadMessages && (
            <Btn onClick={onDeleteAllRead} variant="ghost" size="sm" style={{ color: C.danger, borderColor: C.danger }}>
              Supprimer les lus
            </Btn>
          )}
        </div>
        {myNotifs.length === 0 ? <p style={{ color: C.textMid }}>Aucune notification récente.</p> :
          myNotifs.map((n) => {
            const isRead = readNotifsIds.includes(n.id);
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