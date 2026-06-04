import { supabase } from './constants';

export const callArchiveFinancesRpc = async (qg, role, typeArchive, periode, data) => {
  const { error } = await supabase.rpc('archive_and_update_finances', {
    p_qg: qg,
    p_role: role,
    p_periode: periode,
    p_type_archive: typeArchive,
    p_data: data
  });
  if (error) throw error;
};

export const callArchiveSecretariatRpc = async (qg, role, typeArchive, periode, semaine, data) => {
  const { error } = await supabase.rpc('archive_and_update_secretariat', {
    p_qg: qg,
    p_role: role,
    p_periode: periode,
    p_type_archive: typeArchive,
    p_semaine: semaine || null,
    p_data: data
  });
  if (error) throw error;
};

// Fonction pour récupérer les données initiales de manière paginée/limitée
export const fetchInitialData = async (utilisateur) => {
  let offQuery = supabase.from("offerings").select("*").order("id", { ascending: false }).limit(300);
  let evangQuery = supabase.from("evang").select("*").order("id", { ascending: false }).limit(300);
  let memQuery = supabase.from("members").select("*").order("id", { ascending: false }).limit(300);
  let catQuery = supabase.from("active_categories").select("*").order("id", { ascending: true });
  let grQuery = supabase.from("group_reports").select("*").order("id", { ascending: false }).limit(200);
  let archQuery = supabase.from("archives").select("*").order("id", { ascending: false }).limit(50);
  let notifQuery = supabase.from("notifs").select("*").order("id", { ascending: false }).limit(50);
  let cultQuery = supabase.from("cult_reports").select("*").order("id", { ascending: false }).limit(50);
  let profQuery = supabase.from("profiles").select("id, nom, role, qg");

  if (utilisateur.role !== "admin_national") {
      offQuery = offQuery.eq("qg", utilisateur.qg);
      evangQuery = evangQuery.eq("qg", utilisateur.qg);
      memQuery = memQuery.eq("qg", utilisateur.qg);
      catQuery = catQuery.eq("qg", utilisateur.qg);
      grQuery = grQuery.eq("qg", utilisateur.qg);
      cultQuery = cultQuery.eq("qg", utilisateur.qg);
      profQuery = profQuery.eq("qg", utilisateur.qg);
      
      if (utilisateur.role !== "super_admin") {
        archQuery = archQuery.eq("qg", utilisateur.qg);
      }
      
      if (localStorage.getItem(`gms_new_signup_${utilisateur.id}`) === 'true') {
        notifQuery = supabase.from("notifs").select("*").eq("userId", utilisateur.id).order("id", { ascending: false }).limit(50);
      } else {
        notifQuery = notifQuery.eq("qg", utilisateur.qg).or(`userId.eq.${utilisateur.id},userId.eq.all`);
      }
  }

  const [offRes, evangRes, memRes, notifRes, catRes, grRes, archRes, cultRes, profRes] = await Promise.all([
    offQuery, evangQuery, memQuery, notifQuery, catQuery, grQuery, archQuery, cultQuery, profQuery
  ]);

  return {
    offrandes: offRes.data || [],
    evangelisations: evangRes.data || [],
    membres: memRes.data || [],
    categories: catRes.data || [],
    rapportsGroupes: grRes.data || [],
    archives: archRes.data || [],
    notifications: notifRes.data || [],
    cultReports: cultRes.data || [],
    profils: profRes.data || []
  };
};
