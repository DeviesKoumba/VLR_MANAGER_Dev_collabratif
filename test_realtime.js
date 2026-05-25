import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://enmfptrzmqjofgetcxnr.supabase.co";
const supabaseKey = "sb_publishable_B7McHwaf5idAOF4LTWQqgQ_SWV52RZw";
const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  const { data, error } = await supabase.rpc('get_realtime_tables'); // This RPC probably doesn't exist, I'll try to query information_schema instead.
  
  const { data: tables, error: err2 } = await supabase.from('active_categories').select('*').limit(1);
  console.log("active_categories readable?", !err2);
  
  process.exit(0);
}

run();
