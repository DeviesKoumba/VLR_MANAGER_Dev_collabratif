const fs = require('fs');
const path = require('path');

const appPath = path.join('C:', 'Users', 'DELL', 'eglise-gms', 'frontend', 'src', 'App.jsx');
const utilsPath = path.join('C:', 'Users', 'DELL', 'eglise-gms', 'frontend', 'src', 'utils');
const uiPath = path.join('C:', 'Users', 'DELL', 'eglise-gms', 'frontend', 'src', 'components', 'ui');

if (!fs.existsSync(utilsPath)) fs.mkdirSync(utilsPath, { recursive: true });
if (!fs.existsSync(uiPath)) fs.mkdirSync(uiPath, { recursive: true });

const lines = fs.readFileSync(appPath, 'utf8').split('\n');

// Lines 7-330 (0-indexed: 6 to 329)
let constantsLines = lines.slice(6, 330);
// Add export to consts
constantsLines = constantsLines.map(line => {
  if (line.startsWith('const ')) return line.replace(/^const /, 'export const ');
  return line;
});

const constantsContent = `import React from 'react';\nimport { createClient } from '@supabase/supabase-js';\n\n` + constantsLines.join('\n');
fs.writeFileSync(path.join(utilsPath, 'constants.jsx'), constantsContent, 'utf8');
console.log('Created utils/constants.jsx');

// Lines 332-441 (0-indexed: 331 to 440)
let uiLines = lines.slice(331, 441);
uiLines = uiLines.map(line => {
  if (line.startsWith('const ')) return line.replace(/^const /, 'export const ');
  return line;
});

const uiContent = `import React from 'react';\nimport { C, Icon } from '../../utils/constants';\n\n` + uiLines.join('\n');
fs.writeFileSync(path.join(uiPath, 'index.jsx'), uiContent, 'utf8');
console.log('Created components/ui/index.jsx');

// Modify App.jsx
const importsToAdd = `import { C, QG_LIST, ICON_PATHS, Icon, supabase, getActiveWeek, WK, WEDNESDAY_TYPES, SUNDAY_TYPES, ALL_FINANCIAL_TYPES, DAYS, ADMIN_ROLES, safeJSONParse, fmtM, copyToClipboard, fallbackCopy, roleName, roleColor, NAV } from './utils/constants';
import { Card, StatCard, Btn, Inp, Sel, Tbl, SH } from './components/ui';
`;

const newAppLines = [
  ...lines.slice(0, 6), // Keep imports at the top
  importsToAdd,
  ...lines.slice(441)
];

fs.writeFileSync(appPath, newAppLines.join('\n'), 'utf8');
console.log('Updated App.jsx with imports and removed extracted lines.');
