const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, 'frontend', 'src', 'App.jsx');
let appContent = fs.readFileSync(appPath, 'utf8');

appContent = appContent.replace(
  /if \(r === "utilisateur"\) \{/g,
  `if (r === "utilisateur" || r === "user") {`
);

fs.writeFileSync(appPath, appContent, 'utf8');
console.log('Fixed role checking in App.jsx');
