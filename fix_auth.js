const fs = require('fs');
const path = require('path');

const fixFile = (filePath, rules) => {
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    let changed = false;
    rules.forEach(({ target, replacement }) => {
      if (target.test(content)) {
        content = content.replace(target, replacement);
        changed = true;
      }
    });
    if (changed) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Fixed ${path.basename(filePath)}`);
    }
  }
};

const appPath = path.join(__dirname, 'frontend', 'src', 'App.jsx');
const loginPath = path.join(__dirname, 'frontend', 'src', 'views', 'Login.jsx');

fixFile(appPath, [
  { target: /session\?\.utilisateur/g, replacement: 'session?.user' },
  { target: /session\.utilisateur\.id/g, replacement: 'session.user.id' },
  { target: /session\.utilisateur/g, replacement: 'session.user' }
]);

fixFile(loginPath, [
  { target: /authData\?\.utilisateur/g, replacement: 'authData?.user' },
  { target: /authData\.utilisateur\.id/g, replacement: 'authData.user.id' },
  { target: /authData\.utilisateur/g, replacement: 'authData.user' }
]);

