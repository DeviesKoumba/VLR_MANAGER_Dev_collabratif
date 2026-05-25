const fs = require('fs');
const path = require('path');

const filePath = path.join('C:', 'Users', 'DELL', 'eglise-gms', 'src', 'App.jsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Fix the Promise.all order
const badPromiseArray = `const [offRes, evangRes, memRes, notifRes, catRes, grRes] = await Promise.all([
          supabase.from("group_reports").select("*").eq("qg", user.qg).order("id", { ascending: false }),
          supabase.from("offerings").select("*").eq("qg", user.qg).order("id", { ascending: false }),
          supabase.from("evang").select("*").eq("qg", user.qg).order("id", { ascending: false }),
          supabase.from("members").select("*").eq("qg", user.qg).order("id", { ascending: false }),
          // 🟢 CORRECTION FILTRE FETCH NOTIFS
          supabase.from("notifs").select("*").eq("qg", user.qg).or(\`userId.eq.\${user.id},userId.eq.all\`).order("id", { ascending: false }),
          supabase.from("active_categories").select("*").eq("qg", user.qg).order("id", { ascending: true })
        ]);`;

const goodPromiseArray = `const [offRes, evangRes, memRes, notifRes, catRes, grRes] = await Promise.all([
          supabase.from("offerings").select("*").eq("qg", user.qg).order("id", { ascending: false }),
          supabase.from("evang").select("*").eq("qg", user.qg).order("id", { ascending: false }),
          supabase.from("members").select("*").eq("qg", user.qg).order("id", { ascending: false }),
          // 🟢 CORRECTION FILTRE FETCH NOTIFS
          supabase.from("notifs").select("*").eq("qg", user.qg).or(\`userId.eq.\${user.id},userId.eq.all\`).order("id", { ascending: false }),
          supabase.from("active_categories").select("*").eq("qg", user.qg).order("id", { ascending: true }),
          supabase.from("group_reports").select("*").eq("qg", user.qg).order("id", { ascending: false })
        ]);`;

content = content.replace(badPromiseArray, goodPromiseArray);

// 2. Add badges to Sidebar
// Find Sidebar component declaration
content = content.replace(
  `const Sidebar = ({ user, view, setView, isMobile, isOpen, setIsOpen, notifs, readNotifsIds, deletedNotifsIds, onLogout }) => {`,
  `const Sidebar = ({ user, view, setView, isMobile, isOpen, setIsOpen, notifs, readNotifsIds, deletedNotifsIds, onLogout, groupReports, evang }) => {`
);

// Find the badge render
content = content.replace(
  `{it.v === "notifications" && notifCount > 0 && <span style={{ background: C.danger, color: C.white, borderRadius: 12, fontSize: 11, fontWeight: 700, padding: "2px 8px" }}>{notifCount}</span>}`,
  `{it.v === "notifications" && notifCount > 0 && <span style={{ background: C.danger, color: C.white, borderRadius: 12, fontSize: 11, fontWeight: 700, padding: "2px 8px" }}>{notifCount}</span>}
            {it.v === "group_reports" && groupReports?.length > 0 && <span style={{ background: "#3b82f6", color: C.white, borderRadius: 12, fontSize: 11, fontWeight: 700, padding: "2px 8px" }}>{groupReports.length}</span>}
            {it.v === "evangelizations" && evang?.length > 0 && <span style={{ background: "#3b82f6", color: C.white, borderRadius: 12, fontSize: 11, fontWeight: 700, padding: "2px 8px" }}>{evang.length}</span>}`
);

// Update Sidebar usage in App
content = content.replace(
  `<Sidebar user={user} view={view} setView={setView} isMobile={isMobile} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} notifs={notifs} readNotifsIds={readNotifsIds} deletedNotifsIds={deletedNotifsIds} onLogout={handleLogout} />`,
  `<Sidebar user={user} view={view} setView={setView} isMobile={isMobile} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} notifs={notifs} readNotifsIds={readNotifsIds} deletedNotifsIds={deletedNotifsIds} onLogout={handleLogout} groupReports={groupReports} evang={evang} />`
);

fs.writeFileSync(filePath, content);
console.log("App.jsx fixed successfully");
