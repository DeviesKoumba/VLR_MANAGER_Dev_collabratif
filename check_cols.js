import { createClient } from '@supabase/supabase-js';

const supabase = createClient("https://enmfptrzmqjofgetcxnr.supabase.co", "sb_publishable_B7McHwaf5idAOF4LTWQqgQ_SWV52RZw");

async function checkCols() {
  const { data: e } = await supabase.from('evang').select('*').limit(1);
  const { data: g } = await supabase.from('group_reports').select('*').limit(1);
  const { data: c } = await supabase.from('cult_reports').select('*').limit(1);
  console.log("evang:", e && e[0] ? Object.keys(e[0]) : "empty");
  console.log("group_reports:", g && g[0] ? Object.keys(g[0]) : "empty");
  console.log("cult_reports:", c && c[0] ? Object.keys(c[0]) : "empty");
}
checkCols();
