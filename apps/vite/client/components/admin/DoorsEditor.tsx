import { useEffect, useState, type FormEvent } from "react"
import { ArrowDown, ArrowUp } from "lucide-react"
import { DOMAINS } from "@/lib/doors"
import { defaultContent, normalizeRoutes, type PorchRoute, type SiteContent } from "@/lib/data"
import { errorMessage, readContent, saveContentPatch } from "@/lib/admin"

type DoorFields = Pick<
  SiteContent,
  "hubIntro" | "eventsHeadline" | "eventsIntro" | "mapHeadline" | "mapIntro" | "highlightLabel" | "porchIntro" | "porchRoutes" | "digestMonth" | "digestOrderBy" | "digestBuyUrl"
>

const pick = (c: Partial<SiteContent>): DoorFields => ({
  hubIntro: c.hubIntro ?? defaultContent.hubIntro,
  eventsHeadline: c.eventsHeadline ?? defaultContent.eventsHeadline,
  eventsIntro: c.eventsIntro ?? defaultContent.eventsIntro,
  mapHeadline: c.mapHeadline ?? defaultContent.mapHeadline,
  mapIntro: c.mapIntro ?? defaultContent.mapIntro,
  highlightLabel: c.highlightLabel ?? defaultContent.highlightLabel,
  porchIntro: c.porchIntro ?? defaultContent.porchIntro,
  porchRoutes: normalizeRoutes(c.porchRoutes),
  digestMonth: c.digestMonth ?? "",
  digestOrderBy: c.digestOrderBy ?? "",
  digestBuyUrl: c.digestBuyUrl ?? "",
})

const whereItGoes: Record<PorchRoute["id"], string> = {
  thisweek: "Goes to This Week in Black Arizona",
  hub: "Goes to Visit Black Arizona",
  directory: "Goes to the directory",
  digest: "Goes to The Month Ahead",
  submit: "Goes to the form for sending in an event",
}

/** The three doors (Visit Black Arizona, This Week, the BLK in AZ porch) and the printed digest order details. Saved to site.json. */
export function DoorsEditor({ onChanged }: { onChanged: () => void }) {
  const [d, setD] = useState<DoorFields | null>(null)
  const [msg, setMsg] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    readContent()
      .then((saved) => setD(pick(saved)))
      .catch((e) => setError(errorMessage(e)))
  }, [])

  if (!d) return error ? <p className="type-label rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground" role="alert">{error}</p> : <p className="type-body text-muted-foreground">Loading…</p>

  const set = (patch: Partial<DoorFields>) => setD({ ...d, ...patch })
  const setRoute = (i: number, patch: Partial<PorchRoute>) => set({ porchRoutes: d.porchRoutes.map((r, j) => (j === i ? { ...r, ...patch } : r)) })
  const move = (i: number, by: -1 | 1) => {
    const next = [...d.porchRoutes]
    const j = i + by
    if (j < 0 || j >= next.length) return
    ;[next[i], next[j]] = [next[j], next[i]]
    set({ porchRoutes: next })
  }

  const save = async (ev: FormEvent) => {
    ev.preventDefault()
    setMsg("")
    if (d.digestBuyUrl && !/^https:\/\//i.test(d.digestBuyUrl.trim())) return setError("The link for buying the digest needs to start with https://")
    if (!d.porchRoutes.some((r) => r.show)) return setError("Leave at least one route showing on the porch page.")
    if (d.porchRoutes.some((r) => r.show && !r.title.trim())) return setError("Every route that's showing needs a name.")
    setError("")
    setBusy(true)
    try {
      await saveContentPatch({ ...d, digestBuyUrl: d.digestBuyUrl.trim() }, "Update doors and digest (webmaster)")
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
          <h2 className="type-display text-[56px] uppercase">The three doors & Digest</h2>
          <p className="type-body mt-ds-xs max-w-2xl text-muted-foreground">BLK in AZ has three front doors, and each one has its own job. Change the words on each one here, plus the order of the porch page and this month's digest.</p>
        </div>
        <button type="submit" disabled={busy} className="ds-button ds-button-primary min-h-12 px-ds-lg">{busy ? "Saving…" : "Save"}</button>
      </div>
      {msg ? <p className="type-label mt-ds-md rounded-lg border-l-4 border-success bg-muted px-ds-md py-ds-sm" role="status">{msg}</p> : null}
      {error ? <p className="type-label mt-ds-md rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground" role="alert">{error}</p> : null}

      <div className="mt-ds-lg grid gap-ds-lg xl:grid-cols-2">
        {/* ---------- Visit Black Arizona ---------- */}
        <section aria-labelledby="door-hub" className="grid content-start gap-ds-md rounded-xl border border-border p-ds-lg">
          <div>
            <p className="type-mono text-muted-foreground">{DOMAINS.hub}</p>
            <h3 id="door-hub" className="type-heading">Visit Black Arizona</h3>
            <p className="type-caption text-muted-foreground">The travel guide for visitors and people moving here. It has the directory, the Census numbers and the newcomer handbook.</p>
          </div>
          <div className="ds-field">
            <label htmlFor="d-hubIntro" className="ds-field-label">Line under the big heading</label>
            <textarea id="d-hubIntro" rows={3} value={d.hubIntro} onChange={(e) => set({ hubIntro: e.target.value })} className="ds-input" />
          </div>
        </section>

        {/* ---------- This Week ---------- */}
        <section aria-labelledby="door-week" className="grid content-start gap-ds-md rounded-xl border border-border p-ds-lg">
          <div>
            <p className="type-mono text-muted-foreground">{DOMAINS.thisweek}</p>
            <h3 id="door-week" className="type-heading">This Week in Black Arizona</h3>
            <p className="type-caption text-muted-foreground">The events page. Events are sorted by type, and people can narrow them down by city.</p>
          </div>
          <div className="ds-field">
            <label htmlFor="d-eventsIntro" className="ds-field-label">Line next to the heading</label>
            <textarea id="d-eventsIntro" rows={2} value={d.eventsIntro} onChange={(e) => set({ eventsIntro: e.target.value })} className="ds-input" />
          </div>
          <div className="grid gap-ds-md sm:grid-cols-2">
            <div className="ds-field">
              <label htmlFor="d-highlightLabel" className="ds-field-label">Tag on the featured event</label>
              <input id="d-highlightLabel" value={d.highlightLabel} onChange={(e) => set({ highlightLabel: e.target.value })} className="ds-input" />
            </div>
            <div className="ds-field">
              <label htmlFor="d-eventsHeadline" className="ds-field-label">Heading above the event types</label>
              <input id="d-eventsHeadline" value={d.eventsHeadline} onChange={(e) => set({ eventsHeadline: e.target.value })} className="ds-input" />
            </div>
            <div className="ds-field">
              <label htmlFor="d-mapHeadline" className="ds-field-label">Map heading</label>
              <input id="d-mapHeadline" value={d.mapHeadline} onChange={(e) => set({ mapHeadline: e.target.value })} className="ds-input" />
            </div>
            <div className="ds-field">
              <label htmlFor="d-mapIntro" className="ds-field-label">Line under the map heading</label>
              <input id="d-mapIntro" value={d.mapIntro} onChange={(e) => set({ mapIntro: e.target.value })} className="ds-input" />
            </div>
          </div>
          <p className="type-caption text-muted-foreground">To pick the featured event, open it under Events and tick "Feature it as the pick of the week."</p>
        </section>

        {/* ---------- Porch ---------- */}
        <section aria-labelledby="door-porch" className="grid content-start gap-ds-md rounded-xl border border-border p-ds-lg xl:col-span-2">
          <div>
            <p className="type-mono text-muted-foreground">{DOMAINS.porch}</p>
            <h3 id="door-porch" className="type-heading">BLK in AZ porch page</h3>
            <p className="type-caption text-muted-foreground">The welcome page. Its only job is to send people where they want to go. The routes show in this order, top to bottom.</p>
          </div>
          <div className="ds-field max-w-3xl">
            <label htmlFor="d-porchIntro" className="ds-field-label">Line next to "Where are you headed?"</label>
            <textarea id="d-porchIntro" rows={2} value={d.porchIntro} onChange={(e) => set({ porchIntro: e.target.value })} className="ds-input" />
          </div>
          <ol className="divide-y divide-border rounded-xl border border-border">
            {d.porchRoutes.map((r, index) => (
              <li key={r.id} data-index={index} data-show={r.show} className="grid gap-ds-md p-ds-md data-[show=false]:bg-muted lg:grid-cols-[64px_minmax(0,1fr)_minmax(0,1.6fr)_auto] lg:items-end">
                <p className="type-display text-[40px] leading-none">{String(index + 1).padStart(2, "0")}</p>
                <div className="ds-field">
                  <label htmlFor={`r-${r.id}-t`} className="ds-field-label">Name</label>
                  <input id={`r-${r.id}-t`} value={r.title} onChange={(e) => setRoute(index, { title: e.target.value })} className="ds-input" />
                  <p className="type-caption text-muted-foreground">{whereItGoes[r.id]}</p>
                </div>
                <div className="ds-field">
                  <label htmlFor={`r-${r.id}-b`} className="ds-field-label">Short line under it</label>
                  <input id={`r-${r.id}-b`} value={r.blurb} onChange={(e) => setRoute(index, { blurb: e.target.value })} className="ds-input" />
                  <p className="type-caption text-muted-foreground">Only shows on bigger screens.</p>
                </div>
                <div className="flex items-center gap-ds-xs lg:pb-ds-lg">
                  <label className="type-label flex min-h-11 cursor-pointer items-center gap-ds-sm pr-ds-sm">
                    <input type="checkbox" checked={r.show} onChange={(e) => setRoute(index, { show: e.target.checked })} className="h-5 w-5 accent-primary" />
                    Show
                  </label>
                  <button type="button" aria-label={`Move ${r.title} up`} disabled={index === 0} onClick={() => move(index, -1)} className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-foreground hover:bg-primary hover:text-primary-foreground disabled:opacity-30">
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button type="button" aria-label={`Move ${r.title} down`} disabled={index === d.porchRoutes.length - 1} onClick={() => move(index, 1)} className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-foreground hover:bg-primary hover:text-primary-foreground disabled:opacity-30">
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- Digest ---------- */}
        <section aria-labelledby="door-digest" className="grid content-start gap-ds-md rounded-xl border border-border p-ds-lg xl:col-span-2">
          <div>
            <p className="type-mono text-muted-foreground">/digest</p>
            <h3 id="door-digest" className="type-heading">The printed digest</h3>
            <p className="type-caption text-muted-foreground">The newspaper-style page with the whole month's events. It fills itself in from your events. Just set which month this issue covers and how people can buy it.</p>
          </div>
          <div className="grid gap-ds-md md:grid-cols-3">
            <div className="ds-field">
              <label htmlFor="d-digestMonth" className="ds-field-label">Month this issue covers</label>
              <input id="d-digestMonth" type="month" value={d.digestMonth} onChange={(e) => set({ digestMonth: e.target.value })} className="ds-input" />
              <p className="type-caption text-muted-foreground">The digest opens on this month.</p>
            </div>
            <div className="ds-field">
              <label htmlFor="d-digestOrderBy" className="ds-field-label">Last day to order</label>
              <input id="d-digestOrderBy" type="date" value={d.digestOrderBy} onChange={(e) => set({ digestOrderBy: e.target.value })} className="ds-input" />
              <p className="type-caption text-muted-foreground">After this day, the order button goes away.</p>
            </div>
            <div className="ds-field">
              <label htmlFor="d-digestBuyUrl" className="ds-field-label">Link to buy it</label>
              <input id="d-digestBuyUrl" type="url" placeholder="https://" value={d.digestBuyUrl} onChange={(e) => set({ digestBuyUrl: e.target.value })} className="ds-input" />
              <p className="type-caption text-muted-foreground">Your checkout page from Stripe, Square, Shopify or similar. Leave it blank to hide the order box.</p>
            </div>
          </div>
        </section>
      </div>
    </form>
  )
}
