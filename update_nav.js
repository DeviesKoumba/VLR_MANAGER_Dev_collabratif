const fs = require('fs');

let content = fs.readFileSync('frontend/src/utils/constants.jsx', 'utf8');

content = content.replace(
  '{ v: "weekly", icon: "calendar", label: "R\\u00e9cap Hebdo" },',
  '{ v: "weekly", icon: "calendar", label: "Récap Hebdo" },\n    { v: "monthly_finance", icon: "chart", label: "Rapport Mensuel" },'
);
content = content.replace(
  '{ v: "weekly", icon: "calendar", label: "Récap Hebdo" },',
  '{ v: "weekly", icon: "calendar", label: "Récap Hebdo" },\n    { v: "monthly_finance", icon: "chart", label: "Rapport Mensuel" },'
);

content = content.replace(
  '{ v: "group_reports", icon: "clipboard", label: "Rapports PGFC" },',
  '{ v: "group_reports", icon: "clipboard", label: "Rapports PGFC" },\n    { v: "cumulative_report", icon: "chart", label: "Rapports Cumulés" },'
);

fs.writeFileSync('frontend/src/utils/constants.jsx', content, 'utf8');
