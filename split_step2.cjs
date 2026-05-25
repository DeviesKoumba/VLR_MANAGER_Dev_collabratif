const fs = require('fs');
const path = require('path');

const appPath = path.join('C:', 'Users', 'DELL', 'eglise-gms', 'frontend', 'src', 'App.jsx');
const viewsPath = path.join('C:', 'Users', 'DELL', 'eglise-gms', 'frontend', 'src', 'views');

if (!fs.existsSync(viewsPath)) fs.mkdirSync(viewsPath, { recursive: true });

const lines = fs.readFileSync(appPath, 'utf8').split('\n');

const views = [
  { name: 'Login', start: 12, end: 162 },
  { name: 'NotifPanel', start: 163, end: 211 },
  { name: 'UserAppDashboard', start: 212, end: 243 },
  { name: 'OfferingForm', start: 244, end: 300 },
  { name: 'UserRecap', start: 301, end: 333 },
  { name: 'BergerGroupe', start: 334, end: 387 },
  { name: 'BergerGroupReportForm', start: 388, end: 477 },
  { name: 'FinancierDashboard', start: 478, end: 545 },
  { name: 'FinancierRecap', start: 546, end: 599 },
  { name: 'SundayManagement', start: 600, end: 674 },
  { name: 'SundaySendMessage', start: 675, end: 720 },
  { name: 'GroupReportCard', start: 721, end: 777 },
  { name: 'SecretariatGroupReportsView', start: 778, end: 792 },
  { name: 'SecretariatDashboard', start: 793, end: 910 },
  { name: 'EvangelizationUserView', start: 911, end: 945 },
  { name: 'EvangelizationAdminView', start: 946, end: 956 },
  { name: 'SuperAdminUsersView', start: 957, end: 968 },
  { name: 'MembersView', start: 969, end: 1000 },
  { name: 'SecretariatControlReport', start: 1001, end: 1095 },
  { name: 'SecretariatGlobalRegister', start: 1096, end: 1140 },
  { name: 'SendReminder', start: 1141, end: 1181 },
  { name: 'ReportView', start: 1182, end: 1357 },
  { name: 'SuperAdminDash', start: 1358, end: 1381 },
  { name: 'Sidebar', start: 1382, end: 1417 },
  { name: 'ArchivesView', start: 1418, end: 1758 }
];

const genericImports = `import React, { useState, useEffect, useRef } from 'react';
import { supabase, C, QG_LIST, ICON_PATHS, Icon, getActiveWeek, WK, WEDNESDAY_TYPES, SUNDAY_TYPES, ALL_FINANCIAL_TYPES, DAYS, ADMIN_ROLES, safeJSONParse, fmtM, copyToClipboard, fallbackCopy, roleName, roleColor, NAV } from '../utils/constants';
import { Card, StatCard, Btn, Inp, Sel, Tbl, SH } from '../components/ui';
import html2pdf from 'html2pdf.js';\n\n`;

const extractedLinesIndex = new Set();
const importsToAdd = [];

for (const v of views) {
  let viewLines = lines.slice(v.start - 1, v.end);
  
  // Add 'export' to the component declaration
  viewLines = viewLines.map(line => {
    if (line.startsWith('const ' + v.name + ' = ') || line.startsWith('const ROLE_CODES =') || line.startsWith('const getActiveWeekString =')) {
      return line.replace(/^const /, 'export const ');
    }
    return line;
  });

  const content = genericImports + viewLines.join('\n');
  fs.writeFileSync(path.join(viewsPath, v.name + '.jsx'), content, 'utf8');
  console.log('Extracted ' + v.name);
  
  for (let i = v.start - 1; i < v.end; i++) {
    extractedLinesIndex.add(i);
  }
  
  importsToAdd.push(`import { ${v.name} } from './views/${v.name}';`);
}

const newAppLines = [];
let importsAdded = false;

for (let i = 0; i < lines.length; i++) {
  if (!extractedLinesIndex.has(i)) {
    if (!importsAdded && i > 10) { // arbitrary point after initial imports
      newAppLines.push(importsToAdd.join('\n'));
      importsAdded = true;
    }
    newAppLines.push(lines[i]);
  }
}

fs.writeFileSync(appPath, newAppLines.join('\n'), 'utf8');
console.log('App.jsx updated.');
