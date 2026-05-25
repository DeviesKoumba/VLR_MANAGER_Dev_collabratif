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
  
  for (const qg of qgs) {
    console.log(`Inserting for QG: ${qg}`);
    
    // insert 'Radah de l'Avocat'
    await supabase.from('active_categories').insert({
      qg,
      name: "Radah de l'Avocat"
    });
    
    // insert 'Arrivée de la femme de Bishop Dag'
    await supabase.from('active_categories').insert({
      qg,
      name: "Arrivée de la femme de Bishop Dag"
    });
  }
  
  console.log("Done.");
}

run();
