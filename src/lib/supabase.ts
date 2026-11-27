import { createClient } from '@supabase/supabase-js';

/**
 * Public Supabase values. The anon key is safe in the browser because every table
 * is protected by Row Level Security. All real secrets (RPC, Firecrawl, Gemini,
 * ElevenLabs) live only inside the Edge Functions.
 */
export const SUPABASE_URL: string | undefined = import.meta.env.VITE_SUPABASE_URL;
export const SUPABASE_ANON_KEY: string | undefined = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isBackendConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const supabase = createClient(
    SUPABASE_URL || 'http://localhost:54321',
    SUPABASE_ANON_KEY || 'missing-anon-key',
    { auth: { persistSession: false } },
);
