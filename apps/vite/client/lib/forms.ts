import { content } from "@/lib/data"
import { siteConfig } from "@/lib/siteConfig"
import { supabase } from "@/lib/supabase"

const MIN_FILL_MS = 3000

export type SpamGuard = { honeypot: string; startedAt: number }

/** Basic spam filter: hidden honeypot field + minimum time-to-fill. The database adds size limits. */
export function looksLikeSpam({ honeypot, startedAt }: SpamGuard) {
  return honeypot.trim().length > 0 || Date.now() - startedAt < MIN_FILL_MS
}

const trimFields = (fields: Record<string, string>) =>
  Object.fromEntries(Object.entries(fields).map(([k, v]) => [k.slice(0, 60), String(v).slice(0, 4000)]))

/**
 * Delivers a submission. With the database connected it lands in the webmaster inbox (/admin);
 * otherwise a hosted form endpoint is used if set, and finally a pre-filled email.
 */
export async function sendForm(subject: string, fields: Record<string, string>) {
  if (supabase) {
    const { error } = await supabase.from("submissions").insert({ kind: subject.slice(0, 120), payload: trimFields(fields) })
    if (error) throw new Error("Submission failed")
    return "sent" as const
  }
  if (siteConfig.formEndpoint) {
    const res = await fetch(siteConfig.formEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ subject, ...fields }),
    })
    if (!res.ok) throw new Error("Submission failed")
    return "sent" as const
  }
  const body = Object.entries(fields)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n")
  window.location.href = `mailto:${content.submitEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  return "mailto" as const
}

/** True when signups go straight to the Brevo list. */
/** Brevo form link: the one saved in /admin → Settings (site.json), or siteConfig as a fallback. */
export const brevoFormUrl = () => (content.brevoFormUrl ?? "").trim() || siteConfig.brevoFormUrl
export const brevoConnected = () => Boolean(brevoFormUrl())

/**
 * Weekly email signup.
 *  1. Brevo (the site's email platform): posted to the Brevo subscription form, which adds the
 *     contact to the weekly list (Brevo sends its confirmation email if double opt-in is on).
 *  2. Also kept in the optional Supabase inbox (subscribers table) as a backup, if that's set up.
 *  3. With neither connected, falls back to a pre-filled email.
 */
export async function subscribe(email: string) {
  const clean = email.trim().toLowerCase()
  let delivered = false
  const brevo = brevoFormUrl()
  if (brevo) {
    const body = new FormData()
    body.append("EMAIL", clean)
    body.append("email_address_check", "") // Brevo's own honeypot field — must stay empty
    body.append("locale", "en")
    // Brevo forms don't allow reading the reply cross-site; a network error still throws.
    await fetch(brevo, { method: "POST", mode: "no-cors", body })
    delivered = true
  }
  if (supabase) {
    const { error } = await supabase.from("subscribers").insert({ email: clean })
    if (error && error.code !== "23505" && !delivered) throw new Error("Signup failed") // 23505 = already subscribed
    delivered = true
  }
  if (delivered) return "sent" as const
  return sendForm("Weekly email signup", { email: clean })
}
