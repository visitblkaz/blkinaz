import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import { siteConfig } from "@/lib/siteConfig"
import { isSupabaseConfigured } from "@/lib/supabase"

/*
 * Optional "Save my passport": email link only, no password, no profile.
 * Only stamps (date stamped) and bingo marks are saved. Photos are stripped before anything leaves
 * the phone. Uses the public anon key; row level security lets each person read and write only
 * their own passport rows (see apps/vite/supabase/schema.sql).
 *
 * Separate session storage from the webmaster login, and the PKCE link flow, so the two never mix.
 */
export const passportSaveOn = isSupabaseConfigured

export const passportAuth: SupabaseClient | null = passportSaveOn
  ? createClient(siteConfig.supabaseUrl, siteConfig.supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce", storageKey: "blkinaz-passport-save" },
    })
  : null

/** Removes every photo (and any other picture data) from a value before it is saved online. */
export function stripPhotos(v: unknown): unknown {
  if (typeof v === "string") return v.startsWith("data:") || v.startsWith("blob:") ? undefined : v
  if (Array.isArray(v)) return v.map(stripPhotos)
  if (v && typeof v === "object") {
    const out: Record<string, unknown> = {}
    for (const [k, x] of Object.entries(v)) {
      if (k === "photo") continue
      const clean = stripPhotos(x)
      if (clean !== undefined) out[k] = clean
    }
    return out
  }
  return v
}

/** Emails the sign-in link. It brings them back to the passport page. */
export async function sendPassportLink(email: string) {
  if (!passportAuth) throw new Error("off")
  const back = `${window.location.origin}${import.meta.env.BASE_URL}`.replace(/\/+$/, "") + "/month-ahead/passport"
  const { error } = await passportAuth.auth.signInWithOtp({ email, options: { emailRedirectTo: back, shouldCreateUser: true } })
  if (error) throw error
}

export type SavedPassport = { name: string | null; stamps: Record<string, { at: string }> | null; bingo: Record<string, unknown> | null }
