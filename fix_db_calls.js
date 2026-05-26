const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'frontend', 'src');

const replacements = [
  { target: /supabase\.from\("offrandes"\)/g, replacement: 'supabase.from("offerings")' },
  { target: /supabase\.from\('offrandes'\)/g, replacement: "supabase.from('offerings')" },
  { target: /supabase\.from\("evangelisations"\)/g, replacement: 'supabase.from("evang")' },
  { target: /supabase\.from\('evangelisations'\)/g, replacement: "supabase.from('evang')" },
  { target: /supabase\.from\("membres"\)/g, replacement: 'supabase.from("members")' },
  { target: /supabase\.from\('membres'\)/g, replacement: "supabase.from('members')" },
  { target: /supabase\.from\("notifications"\)/g, replacement: 'supabase.from("notifs")' },
  { target: /supabase\.from\('notifications'\)/g, replacement: "supabase.from('notifs')" },
  { target: /table: 'offrandes'/g, replacement: "table: 'offerings'" },
  { target: /table: 'evangelisations'/g, replacement: "table: 'evang'" },
  { target: /table: 'membres'/g, replacement: "table: 'members'" },
  { target: /table: 'notifications'/g, replacement: "table: 'notifs'" }
];

function processDirectory(directory) {
  const files = fs.readdirSync(directory);
  for (const file of files) {
    const fullPath = path.join(directory, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.js')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let changed = false;
      
      replacements.forEach(({ target, replacement }) => {
        if (target.test(content)) {
          content = content.replace(target, replacement);
          changed = true;
        }
      });
      
      if (changed) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log('Fixed DB calls in ' + fullPath);
      }
    }
  }
}

processDirectory(srcDir);
