import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

// Game Stalls DB client (Write access via Service Role)
export const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
        persistSession: false,
        autoRefreshToken: false,
    },
});


