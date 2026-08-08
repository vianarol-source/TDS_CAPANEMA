import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = (Constants.expoConfig?.extra?.supabaseUrl as string) || "https://placeholder.supabase.co";
const supabaseAnonKey = (Constants.expoConfig?.extra?.supabaseAnonKey as string) || "placeholder-anon-key";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
