import { createClient } from "@supabase/supabase-js";

// Fallback só evita que o build/SSG quebre quando as env vars ainda não
// foram configuradas (scaffold). Em runtime, sem as env vars reais o
// login simplesmente falha — configure .env.local antes de usar.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
