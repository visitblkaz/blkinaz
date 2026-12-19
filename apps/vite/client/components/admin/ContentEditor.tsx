import { useEffect, useState, type FormEvent } from "react"
import { defaultContent, type SiteContent } from "@/lib/data"
import { errorMessage, readContent, saveContentPatch } from "@/lib/admin"

type TextKey = "announcement" | "footerHeadline" | "footerBlurb" | "endorsement" | "censusCaption"
const textFields: { key: TextKey; label: string; rows?: number; help?: string }[] = [
  { key: "announcement", label: "Banner at the top of every page", rows: 2, help: "Leave it blank and no banner shows." },
  { key: "endorsement", label: "The \"we don't endorse listings\" note", rows: 2, help: "Shows on every listing and event." },
  { key: "footerHeadline", label: "Big line in the footer", rows: 2, help: "Press Enter to start a new line." },
  { key: "footerBlurb", label: "Footer text", rows: 2 },
  { key: "censusCaption", label: "Line under the Census section", rows: 2, help: "The numbers themselves are on the Census screen." },
]

/** Words that show across all three doors. Door-specific words live on "The three doors & Digest". */
export function ContentEditor({ onChanged }: { onChanged: () => void }) {
  const [c, setC] = useState<Pick<SiteContent, TextKey> | null>(null)
  const [msg, setMsg] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    readContent()
      .then((saved) => setC(Object.fromEntries(textFields.map((f) => [f.key, saved[f.key] ?? defaultContent[f.key]])) as Pick<SiteContent, TextKey>))
      .catch((e) => setError(errorMessage(e)))
  }, [])

  if (!c) return error ? <p className="type-label rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground" role="alert">{error}</p> : <p className="type-body text-muted-foreground">Loading…</p>

  const save = async (ev: FormEvent) => {
    ev.preventDefault()
    setBusy(true)
    setMsg("")
    setError("")
    try {
      await saveContentPatch(c, "Update page text (webmaster)")
      setMsg("Saved. The site will show it in about 2 minutes.")
      onChanged()
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={save}>
      <div className="flex flex-wrap items-end justify-between gap-ds-md border-b border-border pb-ds-lg">
        <div>
          <h2 className="type-display text-[56px] uppercase">Page text</h2>
          <p className="type-body mt-ds-xs max-w-2xl text-muted-foreground">Words that show on all three sites. The words for each site are on "The three doors & Digest."</p>
        </div>
        <button type="submit" disabled={busy} className="ds-button ds-button-primary min-h-12 px-ds-lg">{busy ? "Saving…" : "Save"}</button>
      </div>
      {msg ? <p className="type-label mt-ds-md rounded-lg border-l-4 border-success bg-muted px-ds-md py-ds-sm" role="status">{msg}</p> : null}
      {error ? <p className="type-label mt-ds-md rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground" role="alert">{error}</p> : null}

      <div className="mt-ds-lg grid max-w-5xl gap-ds-md xl:grid-cols-2">
        {textFields.map((f) => (
          <div key={f.key} className="ds-field">
            <label htmlFor={`c-${f.key}`} className="ds-field-label">{f.label}</label>
            <textarea id={`c-${f.key}`} rows={f.rows ?? 2} value={c[f.key]} onChange={(e) => setC({ ...c, [f.key]: e.target.value })} className="ds-input" />
            {f.help ? <p className="type-caption text-muted-foreground">{f.help}</p> : null}
          </div>
        ))}
      </div>
    </form>
  )
}
