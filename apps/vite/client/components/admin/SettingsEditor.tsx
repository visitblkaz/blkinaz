import { useEffect, useState, type FormEvent } from "react"
import { defaultContent } from "@/lib/data"
import { errorMessage, readContent, saveContentPatch } from "@/lib/admin"
import { githubConfigured, repoLabel } from "@/lib/github"
import { pushConfigured } from "@/lib/push"
import { siteConfig } from "@/lib/siteConfig"
import { isSupabaseConfigured } from "@/lib/supabase"

type Fields = { brevoFormUrl: string; submitEmail: string; sampleData: boolean }

/** Plain-language settings. The first three save to site.json; the rest are set once on GitHub. */
export function SettingsEditor({ onChanged }: { onChanged: () => void }) {
  const [f, setF] = useState<Fields | null>(null)
  const [msg, setMsg] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    readContent()
      .then((c) => setF({ brevoFormUrl: c.brevoFormUrl ?? "", submitEmail: c.submitEmail ?? defaultContent.submitEmail, sampleData: !!c.sampleData }))
      .catch((e) => setError(errorMessage(e)))
  }, [])

  if (!f) return error ? <p className="type-label rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground" role="alert">{error}</p> : <p className="type-body text-muted-foreground">Loading…</p>

  const save = async (ev: FormEvent) => {
    ev.preventDefault()
    setMsg("")
    const brevo = f.brevoFormUrl.trim()
    if (/xkeysib-|xsmtpsib-/i.test(brevo)) {
      return setError("That's a Brevo API key, not a form link. Don't paste it anywhere on the site. Delete that key in Brevo (SMTP & API) and copy the form link instead.")
    }
    if (brevo && !/^https:\/\//i.test(brevo)) return setError("The Brevo form link needs to start with https://")
    if (f.submitEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.submitEmail.trim())) return setError("That email address doesn't look right.")
    setError("")
    setBusy(true)
    try {
      await saveContentPatch({ brevoFormUrl: brevo, submitEmail: f.submitEmail.trim(), sampleData: f.sampleData }, "Update settings (webmaster)")
      setMsg("Saved. The site will use it in about 2 minutes.")
      onChanged()
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const fixed: { label: string; ok: boolean; on: string; off: string; where: string }[] = [
    { label: "Where your changes are saved", ok: githubConfigured, on: `Your GitHub project, ${repoLabel}.`, off: "Not set yet.", where: "Set once, when the site was published from GitHub." },
    { label: "Visitor numbers (Google Analytics)", ok: !!siteConfig.gaMeasurementId, on: `On. ID ${siteConfig.gaMeasurementId}.`, off: "Off.", where: "To turn it on, add your ID (it starts with G-) on GitHub as GA_MEASUREMENT_ID." },
    { label: "Phone alerts (OneSignal)", ok: pushConfigured, on: "On. People can get alerts by city and event type.", off: "Off.", where: "To turn it on, add your OneSignal app ID on GitHub as ONESIGNAL_APP_ID." },
    { label: "Inbox (optional, Supabase)", ok: isSupabaseConfigured, on: "On. Things people send in show up under Inbox.", off: "Off. Things people send in come to your email instead.", where: "Optional. It only collects submissions. Your events and listings never live there." },
  ]

  return (
    <div>
      <div className="border-b border-border pb-ds-lg">
        <h2 className="type-display text-[56px] uppercase">Settings</h2>
        <p className="type-body mt-ds-xs max-w-2xl text-muted-foreground">Change the top three here. The rest are set once on GitHub and rarely change.</p>
      </div>

      <form onSubmit={save} className="mt-ds-lg grid gap-ds-md rounded-xl border-2 border-foreground p-ds-lg xl:grid-cols-2">
        <div className="ds-field xl:col-span-2">
          <label htmlFor="s-brevo" className="ds-field-label">Brevo signup form link</label>
          <input id="s-brevo" type="url" placeholder="https://…sibforms.com/serve/…" value={f.brevoFormUrl} onChange={(e) => setF({ ...f, brevoFormUrl: e.target.value })} className="ds-input font-mono" />
          <p className="type-caption text-muted-foreground">This is where the weekly email signup goes. To find it in Brevo, go to Contacts, then Forms, open your signup form, then go to Share and copy the link. Paste the form link only. Never paste an API key.</p>
          {!f.brevoFormUrl && siteConfig.brevoFormUrl ? <p className="type-caption text-muted-foreground">{`Right now the site uses the link set on GitHub: ${siteConfig.brevoFormUrl}`}</p> : null}
        </div>
        <div className="ds-field">
          <label htmlFor="s-email" className="ds-field-label">Email for submissions</label>
          <input id="s-email" type="email" value={f.submitEmail} onChange={(e) => setF({ ...f, submitEmail: e.target.value })} className="ds-input" />
          <p className="type-caption text-muted-foreground">If the inbox isn't set up, things people send in come here.</p>
        </div>
        <label className="type-body flex min-h-11 cursor-pointer items-center gap-ds-sm self-center">
          <input type="checkbox" checked={f.sampleData} onChange={(e) => setF({ ...f, sampleData: e.target.checked })} className="h-5 w-5 accent-primary" />
          The site still has sample listings (shows a note to visitors)
        </label>
        {msg ? <p className="type-label rounded-lg border-l-4 border-success bg-muted px-ds-md py-ds-sm xl:col-span-2" role="status">{msg}</p> : null}
        {error ? <p className="type-label rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground xl:col-span-2" role="alert">{error}</p> : null}
        <button type="submit" disabled={busy} className="ds-button ds-button-primary min-h-12 justify-self-start px-ds-lg">{busy ? "Saving…" : "Save"}</button>
      </form>

      <h3 className="type-heading mt-ds-xl">Set once on GitHub</h3>
      <p className="type-caption mt-ds-xs text-muted-foreground">On GitHub, open your project, then go to Settings, Secrets and variables, Actions, Variables. Only add public IDs there. Never add passwords or secret keys.</p>
      <ul className="mt-ds-md divide-y divide-border rounded-xl border border-border">
        {fixed.map((s, index) => (
          <li key={s.label} data-index={index} className="grid gap-ds-sm p-ds-md md:grid-cols-[110px_minmax(0,1fr)_minmax(0,1fr)] md:items-center">
            <span data-ok={s.ok} className="type-label inline-flex h-7 items-center justify-self-start rounded-full border-2 border-foreground px-ds-sm data-[ok=true]:border-success data-[ok=true]:bg-success data-[ok=true]:text-success-foreground">{s.ok ? "On" : "Off"}</span>
            <div>
              <p className="type-body font-semibold">{s.label}</p>
              <p className="type-caption text-muted-foreground">{s.ok ? s.on : s.off}</p>
            </div>
            <p className="type-caption text-muted-foreground">{s.where}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
