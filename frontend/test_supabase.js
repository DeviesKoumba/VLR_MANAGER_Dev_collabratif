import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://enmfptrzmqjofgetcxnr.supabase.co";
const supabaseKey = "sb_publishable_B7McHwaf5idAOF4LTWQqgQ_SWV52RZw";
const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
  console.log("1. Création d'un utilisateur de test...");
  const email = `test-${Date.now()}@test.com`;
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password: "password123",
    options: {
      data: { nom: "Test", role: "utilisateur", qg: "Fès" }
    }
  });

  if (authError) {
    console.error("Erreur Inscription:", authError.message);
    return;
  }
  
  console.log("Utilisateur créé avec ID:", authData.user.id);
  
  // Attendre un peu que le trigger s'exécute
  await new Promise(r => setTimeout(r, 2000));
  
  console.log("2. Vérification du profil...");
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", authData.user.id)
    .single();
    
  if (profileError) {
    console.error("Erreur Profil:", profileError.message);
  } else {
    console.log("Profil chargé:", profile);
  }
  
  console.log("3. Test d'insertion d'une offrande...");
  const payload = {
    qg: "Fès",
    type: "Dîmes",
    montant: 100,
    donateur: "Test",
    jour: "Lundi",
    semaine: "S23-2026",
    userId: authData.user.id
  };
  
  const { data: offrande, error: offrandeError } = await supabase
    .from("offerings")
    .insert([payload])
    .select();
    
  if (offrandeError) {
    console.error("ERREUR LORS DE L'INSERTION OFFRANDE:", offrandeError.message);
  } else {
    console.log("Offrande insérée avec succès:", offrande);
  }
  
  console.log("4. Test de lecture des offrandes...");
  const { data: offrandesList, error: readError } = await supabase
    .from("offerings")
    .select("*")
    .eq("qg", "Fès");
    
  if (readError) {
    console.error("ERREUR LORS DE LA LECTURE:", readError.message);
  } else {
    console.log(" Offrandes lues, nombre:", offrandesList?.length);
  }
}

test();
