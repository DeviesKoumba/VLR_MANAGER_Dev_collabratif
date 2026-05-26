const fs = require('fs');
let c = fs.readFileSync('frontend/src/views/ArchivesView.jsx', 'utf8');
c = c.replace(
  'return a.type === "evangelisations" || a.type === "secretariat";',
  'return a.type === "evangelisations" || a.type === "evang" || a.type === "secretariat";'
);
fs.writeFileSync('frontend/src/views/ArchivesView.jsx', c);
