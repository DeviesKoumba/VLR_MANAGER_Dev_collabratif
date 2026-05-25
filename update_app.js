const fs = require('fs');

let content = fs.readFileSync('frontend/src/App.jsx', 'utf8');

const target1 = `        if (notifRes.data) setNotifs(prev => {
          // Fusionner les notifs existantes (ex: bienvenue) avec celles de la DB
          const merged = [...notifRes.data];
          prev.forEach(n => { if (!merged.some(m => m.id === n.id)) merged.unshift(n); });
          return merged.sort((a, b) => (b.id || 0) - (a.id || 0));
        });`;

const replacement1 = `        if (notifRes.data) setNotifs(prev => {
          // Filtrer les notifs de plus de 7 jours (si created_at est disponible)
          const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
          const validNotifs = notifRes.data.filter(n => !n.created_at || new Date(n.created_at).getTime() > sevenDaysAgo);
          
          const merged = [...validNotifs];
          prev.forEach(n => { 
            if ((!n.created_at || new Date(n.created_at).getTime() > sevenDaysAgo) && !merged.some(m => m.id === n.id)) {
              merged.unshift(n); 
            }
          });
          return merged.sort((a, b) => (b.id || 0) - (a.id || 0));
        });`;

const target2 = `  const unreadCount = notifs.filter((n) => {
    if (n.userId !== "all" && n.userId !== user?.id) return false;
    if (readNotifsIds.includes(n.id)) return false;
    if (deletedNotifsIds.includes(n.id)) return false;
    if (n.recipientType === "faithful_only" && ADMIN_ROLES.includes(user.role)) return false;
    return true;
  }).length;`;

const replacement2 = `  const unreadCount = notifs.filter((n) => {
    if (n.userId !== "all" && n.userId !== user?.id) return false;
    if (readNotifsIds.includes(n.id)) return false;
    if (deletedNotifsIds.includes(n.id)) return false;
    if (n.recipientType === "faithful_only" && ADMIN_ROLES.includes(user.role)) return false;
    
    if (n.created_at) {
      const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      if (new Date(n.created_at).getTime() < sevenDaysAgo) return false;
    }
    return true;
  }).length;`;

content = content.replace(target1, replacement1);
content = content.replace(target2, replacement2);

fs.writeFileSync('frontend/src/App.jsx', content, 'utf8');
