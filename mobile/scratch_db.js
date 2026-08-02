const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const envFile = fs.readFileSync('./.env.local', 'utf8');
const SUPABASE_URL = envFile.match(/EXPO_PUBLIC_SUPABASE_URL=(.*)/)[1];
const SUPABASE_KEY = envFile.match(/EXPO_PUBLIC_SUPABASE_KEY=(.*)/)[1];

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, { db: { schema: 'ai' } });

async function check() {
  const { data, error } = await supabase.schema('partners').from('partner_services').select('*').limit(2);
  console.log("Data:", JSON.stringify(data, null, 2), "Error:", error);
}

check();
