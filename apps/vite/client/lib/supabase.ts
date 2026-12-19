import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import { siteConfig } from "@/lib/siteConfig"

/**
 * OPTIONAL submissions inbox only. Site content never lives here: events, listings, categories,
 * cities, page text and Census figures are the JSON files in apps/vite/data, edited through GitHub.
 * Supabase just collects what visitors send through the public forms (and a backup copy of email
 * signups), because those forms can't write to GitHub without a secret on the website.
 */
export const isSupabaseConfigured = Boolean(siteConfig.supabaseUrl && siteConfig.supabaseAnonKey)

/** Browser client using the public anon key. Row level security decides what each request may do. */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(siteConfig.supabaseUrl, siteConfig.supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: "blkinaz-webmaster" },
    })
  : null
