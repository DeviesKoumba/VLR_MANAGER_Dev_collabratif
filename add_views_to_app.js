const fs = require('fs');

let content = fs.readFileSync('frontend/src/App.jsx', 'utf8');

const imports = `import { ArchivesView } from './views/ArchivesView';
import { FinanceMonthlyReport } from './views/FinanceMonthlyReport';
import { SecretariatCumulativeReport } from './views/SecretariatCumulativeReport';`;

content = content.replace("import { ArchivesView } from './views/ArchivesView';", imports);

const adminFin = `      if (view === "weekly") return <FinancierRecap offerings={adminOfferings} period="weekly" onDelete={handleDeleteOffering} onEdit={handleEditOffering} />;
      if (view === "monthly_finance") return <FinanceMonthlyReport offerings={adminOfferings} user={user} />;`;

content = content.replace(`      if (view === "weekly") return <FinancierRecap offerings={adminOfferings} period="weekly" onDelete={handleDeleteOffering} onEdit={handleEditOffering} />;`, adminFin);

const adminSec = `      if (view === "group_reports") return <SecretariatGroupReportsView groupReports={adminGroupReports} onDelete={handleDeleteGroupReport} />;
      if (view === "cumulative_report") return <SecretariatCumulativeReport evang={adminEvang} groupReports={adminGroupReports} />;`;

content = content.replace(`      if (view === "group_reports") return <SecretariatGroupReportsView groupReports={adminGroupReports} onDelete={handleDeleteGroupReport} />;`, adminSec);

fs.writeFileSync('frontend/src/App.jsx', content, 'utf8');
