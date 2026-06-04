const fs = require('fs');
const path = require('path');

const appLogicPath = path.join(__dirname, 'frontend', 'src', 'hooks', 'useAppLogic.js');
const appLayoutPath = path.join(__dirname, 'frontend', 'src', 'core', 'AppLayout.jsx');

// Fix useAppLogic.js
let logicContent = fs.readFileSync(appLogicPath, 'utf8');

// Fix useCallback closing
logicContent = logicContent.replace(
  '    } finally {\n      setAjoutEnCours(false);\n    }\n  };',
  '    } finally {\n      setAjoutEnCours(false);\n    }\n  }, [estEnLigne, utilisateur, offrandes]);'
);

// Remove UI returns from hook
const uiBlockRegex = /if \(verificationAuth\) return \([\s\S]*?\}\} onToast=\{afficherAlerte\} \/>;/m;
logicContent = logicContent.replace(uiBlockRegex, '');

fs.writeFileSync(appLogicPath, logicContent);

// Fix AppLayout.jsx
let layoutContent = fs.readFileSync(appLayoutPath, 'utf8');

// Remove duplicate unreadCount definition
const unreadCountRegex = /const unreadCount = notifications\.filter\(\(n\) => \{[\s\S]*?\}\)\.length;/m;
layoutContent = layoutContent.replace(unreadCountRegex, '');

fs.writeFileSync(appLayoutPath, layoutContent);

console.log("Errors fixed!");
