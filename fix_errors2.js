const fs = require('fs');
const path = require('path');

const appLogicPath = path.join(__dirname, 'frontend', 'src', 'hooks', 'useAppLogic.js');

// Fix useAppLogic.js
let logicContent = fs.readFileSync(appLogicPath, 'utf8');

// Fix useCallback closing using regex to handle Windows CRLF
const closingRegex = /    \} finally \{\r?\n      setAjoutEnCours\(false\);\r?\n    \}\r?\n  \};/g;
logicContent = logicContent.replace(closingRegex, '    } finally {\n      setAjoutEnCours(false);\n    }\n  }, [estEnLigne, utilisateur, offrandes]);');

fs.writeFileSync(appLogicPath, logicContent);

console.log("Regex replace applied!");
