import { createClient } from '@supabase/supabase-js';

// Fallbacks keep the app booting even if the dev server started before .env
// was written (import.meta.env is read once at server startup).
const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://ivrulbhjczeyeiouwwxe.supabase.co';
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_lESHJwUg1ylMpnjaoR3Z5w_KJcmWrsa';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
