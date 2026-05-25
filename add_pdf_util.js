const fs = require('fs');
let content = fs.readFileSync('frontend/src/utils/constants.jsx', 'utf8');

const additionalImports = `
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import html2pdf from 'html2pdf.js';
`;

const pdfUtil = `
export const exportPDFFromElement = async (elementId, filename) => {
  const el = document.getElementById(elementId);
  if (!el) {
    alert("Élément introuvable pour l'export.");
    return;
  }
  const cleanFilename = filename.replace(/\\s+/g, "_") + ".pdf";
  const opt = {
    margin: 10,
    filename: cleanFilename,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };

  if (!Capacitor.isNativePlatform()) {
    html2pdf().set(opt).from(el).save();
    return;
  }

  // Version Mobile (Capacitor)
  try {
    const pdfBase64 = await html2pdf().set(opt).from(el).outputPdf('datauristring');
    const base64Data = pdfBase64.split(',')[1];
    
    const savedFile = await Filesystem.writeFile({
      path: cleanFilename,
      data: base64Data,
      directory: Directory.Cache
    });

    await Share.share({
      title: 'Rapport PDF',
      text: 'Voici le document PDF exporté',
      url: savedFile.uri,
    });
  } catch (e) {
    console.error("Erreur d'export PDF:", e);
    alert("Erreur d'export : " + e.message);
  }
};
`;

// Prepend imports if not there
if (!content.includes('@capacitor/filesystem')) {
  content = content.replace("import { createClient } from '@supabase/supabase-js';", "import { createClient } from '@supabase/supabase-js';" + additionalImports);
}

// Append util
if (!content.includes('exportPDFFromElement')) {
  content += pdfUtil;
}

fs.writeFileSync('frontend/src/utils/constants.jsx', content, 'utf8');
