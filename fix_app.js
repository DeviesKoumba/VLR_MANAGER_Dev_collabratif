const fs = require('fs');

let appContent = fs.readFileSync('frontend/src/App.jsx', 'utf8');
appContent = appContent.replace("import { FinanceMonthlyReport } from './views/FinanceMonthlyReport';\n", "");
const lines = appContent.split('\n');
const filtered = lines.filter(l => !l.includes('vueActive === "monthly_finance"'));
fs.writeFileSync('frontend/src/App.jsx', filtered.join('\n'), 'utf8');
