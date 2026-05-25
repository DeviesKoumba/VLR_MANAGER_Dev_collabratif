import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://enmfptrzmqjofgetcxnr.supabase.co";
const supabaseKey = "sb_publishable_B7McHwaf5idAOF4LTWQqgQ_SWV52RZw";
const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  console.log("Fetching profiles to get unique QGs...");
  const { data: profiles, error } = await supabase.from('profiles').select('qg');
  if (error) {
    console.error("Error fetching profiles:", error);
    return;
  }
  
  const qgs = [...new Set(profiles.map(p => p.qg).filter(Boolean))];
  console.log("Found QGs:", qgs);
  
  const ALL_TYPES = ["Vie", "Compassion", "1ère Offrande", "2ème Offrande", "Galates 6:6", "Dîmes", "Soutiens", "Anakarios", "Pièces"];
  
  for (const qg of qgs) {
    console.log(`Processing QG: ${qg}`);
    
    // Fetch existing categories for this QG
    const { data: existingCats } = await supabase
      .from('active_categories')
      .select('name')
      .eq('qg', qg);
      
    const existingNames = existingCats ? existingCats.map(c => c.name) : [];
    
    for (const catName of ALL_TYPES) {
      if (!existingNames.includes(catName)) {
        console.log(`Inserting '${catName}' for QG: ${qg}`);
        await supabase.from('active_categories').insert({
          qg,
          name: catName
        });
      }
    }
  }
  
  console.log("Done.");
}

run();
