const fs = require('fs');
const path = require('path');

const walk = function(dir, done) {
  let results = [];
  fs.readdir(dir, function(err, list) {
    if (err) return done(err);
    let i = 0;
    (function next() {
      let file = list[i++];
      if (!file) return done(null, results);
      file = path.resolve(dir, file);
      fs.stat(file, function(err, stat) {
        if (stat && stat.isDirectory()) {
          walk(file, function(err, res) {
            results = results.concat(res);
            next();
          });
        } else {
          results.push(file);
          next();
        }
      });
    })();
  });
};

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let lines = content.split('\n');
  let inComponent = false;
  let newLines = [];

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    let trimmed = line.trim();

    // Skip if previous line was already a comment to avoid double commenting
    let prevIsComment = (newLines.length > 0 && newLines[newLines.length - 1].trim().startsWith('//'));

    if (trimmed.startsWith('export const') || trimmed.startsWith('export default function')) {
      if (!prevIsComment) {
        newLines.push('  // ============================================================================');
        newLines.push('  // DÉFINITION DU COMPOSANT PRINCIPAL OU DE LA FONCTION EXPORTÉE');
        newLines.push('  // ============================================================================');
      }
      inComponent = true;
    }
    else if (inComponent && trimmed.startsWith('useEffect(')) {
      if (!prevIsComment) newLines.push('  // 🔄 Hook useEffect : Gère les effets de bord (appels API, écouteurs, synchro)');
    }
    else if (inComponent && trimmed.startsWith('const [') && trimmed.includes('useState(')) {
      // Check if previous line was also useState to group them
      let prevTrimmed = i > 0 ? lines[i-1].trim() : '';
      let prevIsState = prevTrimmed.startsWith('const [') && prevTrimmed.includes('useState(');
      if (!prevIsComment && !prevIsState) {
        newLines.push('  // 📦 État local (State) : Variables réactives de l\'interface');
      }
    }
    else if (inComponent && (trimmed.startsWith('const handle') || trimmed.startsWith('const gerer'))) {
      if (!prevIsComment) newLines.push('  // ⚡ Fonction Gestionnaire (Handler) : Exécute une action métier ou UI');
    }
    else if (inComponent && trimmed.startsWith('return (')) {
      if (!prevIsComment) {
        newLines.push('  // 🎨 Rendu Visuel (JSX) : Construit l\'interface utilisateur');
      }
    }
    else if (inComponent && trimmed.startsWith('try {')) {
        if (!prevIsComment) newLines.push('      // Bloc try/catch : Sécurisation de l\'exécution contre les erreurs');
    }
    else if (inComponent && trimmed.startsWith('const fetch')) {
        if (!prevIsComment) newLines.push('  // 📡 Fonction de récupération de données (Fetch) depuis Supabase');
    }

    newLines.push(line);
  }

  fs.writeFileSync(filePath, newLines.join('\n'), 'utf8');
}

walk(path.join(__dirname, 'frontend', 'src'), function(err, results) {
  if (err) throw err;
  
  results.filter(f => f.endsWith('.jsx')).forEach(file => {
    processFile(file);
    console.log('Added inline comments to ' + path.basename(file));
  });
});
