import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://uicgijgekumbtjnyoafd.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_vFidNMoFlXsnD3Gpb2w3wQ_XpVBywtw';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
