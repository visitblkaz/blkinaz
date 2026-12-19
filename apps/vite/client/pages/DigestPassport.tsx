import { useCallback, useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, Check, ImageDown, Trash2 } from "lucide-react"
import { Shell } from "@/components/Shell"
import { DigestNav } from "@/components/digest/DigestNav"
import { PhotoButton } from "@/components/digest/PhotoButton"
import { SavePassport } from "@/components/digest/SavePassport"
import type { SavedPassport } from "@/lib/passportSave"
import { drawPassport, type Stamp } from "@/components/digest/passportPicture"
import { eventCat, eventPath, todayISO } from "@/lib/data"
import { companionMonth, monthEvents, monthTitle, sharePicture, shortDay, useDeviceState } from "@/lib/companion"
import { seo } from "@/lib/seoCore"
import { useMeta } from "@/lib/useMeta"

type PassportData = { name: string; stamps: Record<string, Stamp> }

/** The month's events as a passport. Visitors stamp the ones they went to and add a photo. Saved on their device only. */
export default function DigestPassport() {
  const month = useMemo(companionMonth, [])
  const label = monthTitle(month)
  const meta = seo.passport(label)
  useMeta(meta.title, meta.description, undefined, { path: meta.path })

  const events = useMemo(() => monthEvents(month), [month])
  const [data, update, storageError] = useDeviceState<PassportData>(`blkinaz-passport-${month}`, () => ({ name: "", stamps: {} }))
  const [selected, setSelected] = useState(() => events.find((e) => !data.stamps[e.slug])?.slug ?? events[0]?.slug ?? "")
  const [note, setNote] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const panel = useRef<HTMLElement>(null)

  const e = events.find((x) => x.slug === selected)
  const stamp = e ? data.stamps[e.slug] : undefined
  const stampedCount = events.filter((x) => data.stamps[x.slug]).length

  const choose = (slug: string) => {
    setSelected(slug)
    setError("")
    setNote("")
    if (window.innerWidth < 1024) setTimeout(() => panel.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50)
  }
  const setStamp = (slug: string, s: Stamp | undefined) =>
    update((d) => {
      const stamps = { ...d.stamps }
      if (s) stamps[slug] = s
      else delete stamps[slug]
      return { ...d, stamps }
    })

  const mergeSaved = useCallback(
    (saved: SavedPassport) =>
      update((d) => {
        const stamps = { ...d.stamps }
        for (const [slug, s] of Object.entries(saved.stamps ?? {})) {
          if (!stamps[slug] && s?.at) stamps[slug] = { at: s.at }
        }
        return { ...d, name: d.name || saved.name || "", stamps }
      }),
    [update],
  )

  const share = async () => {
    setBusy(true)
    setError("")
    try {
      const canvas = await drawPassport({ month: label, name: data.name, events, stamps: data.stamps })
      const how = await sharePicture(canvas, `black-arizona-passport-${month}.png`, `My ${label} passport`)
      setNote(how === "saved" ? "Saved to your downloads. Post it anywhere." : "")
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell>
      <DigestNav />
      <main className="mx-auto max-w-[1400px] px-ds-md pb-ds-2xl pt-ds-lg md:px-ds-xl">
        <header className="flex flex-col gap-ds-sm border-b-2 border-foreground pb-ds-md lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="type-mono text-muted-foreground">{`Play · ${label}`}</p>
            <h1 className="type-display mt-ds-xs text-[56px] uppercase md:text-[104px]">Your passport</h1>
          </div>
          <p className="type-body max-w-md text-muted-foreground">Went to something this month? Stamp it and add a photo of you there.</p>
        </header>
        <p className="type-label mt-ds-md inline-flex items-center gap-ds-sm rounded-full bg-muted px-ds-md py-ds-sm">
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-accent" />
          Play on your phone or with us on social.
        </p>

        {events.length === 0 ? null : (
          <div className="mt-ds-xl grid gap-ds-lg lg:grid-cols-12 lg:items-start">
            {/* ---------- The passport (built to screenshot) ---------- */}
            <article aria-label={`Passport for ${label}`} className="overflow-hidden rounded-xl border-4 border-foreground bg-background lg:col-span-8">
              <div className="flex flex-wrap items-end justify-between gap-ds-md bg-primary p-ds-md text-primary-foreground md:p-ds-lg">
                <div>
                  <p className="type-display text-[56px] leading-none md:text-[88px]">PASSPORT</p>
                  <p className="type-label mt-ds-xs uppercase text-accent">{`Black Arizona · ${label}`}</p>
                  {data.name ? <p className="type-body mt-ds-xs text-primary-foreground/80">{`Holder: ${data.name}`}</p> : null}
                </div>
                <div className="text-right">
                  <p className="type-display text-[64px] leading-none text-accent md:text-[96px]">{`${stampedCount}/${events.length}`}</p>
                  <p className="type-label">events stamped</p>
                </div>
              </div>

              <ol className="grid grid-cols-2 gap-ds-md p-ds-md sm:grid-cols-3 md:p-ds-lg xl:grid-cols-4">
                {events.map((ev, index) => {
                  const s = data.stamps[ev.slug]
                  const Icon = eventCat(ev.category).icon
                  return (
                    <li key={ev.slug} data-index={index}>
                      <button
                        type="button"
                        onClick={() => choose(ev.slug)}
                        aria-pressed={!!s}
                        data-selected={selected === ev.slug}
                        aria-label={`${ev.title}, ${shortDay(ev.date)}${s ? ", stamped" : ""}`}
                        className="group flex w-full flex-col gap-ds-xs rounded-lg p-ds-xs text-left outline-none ring-offset-2 ring-offset-background data-[selected=true]:ring-4 data-[selected=true]:ring-foreground focus-visible:ring-4 focus-visible:ring-foreground"
                      >
                        <span className="relative block aspect-square overflow-hidden rounded-lg border-[3px] border-dashed border-muted-foreground bg-muted group-aria-pressed:border-solid group-aria-pressed:border-success group-aria-pressed:bg-primary">
                          {s?.photo ? <img src={s.photo} alt="" className="absolute inset-0 h-full w-full object-cover" /> : null}
                          {!s ? (
                            <span className="absolute inset-0 flex flex-col items-center justify-center gap-ds-xs text-muted-foreground">
                              <Icon className="h-8 w-8" strokeWidth={1.5} />
                              <span className="type-label uppercase">{shortDay(ev.date)}</span>
                            </span>
                          ) : null}
                          {s ? (
                            <span className="type-label absolute inset-x-ds-sm bottom-ds-sm -rotate-3 rounded-full bg-success px-ds-sm py-ds-xs text-center text-[12px] uppercase text-success-foreground shadow-[0_2px_0_hsl(0_0%_0%/0.25)]">{`Been there · ${shortDay(ev.date)}`}</span>
                          ) : null}
                        </span>
                        <span className="type-label line-clamp-2 text-[15px]">{ev.title}</span>
                        <span className="type-caption text-muted-foreground">{ev.city}</span>
                      </button>
                    </li>
                  )
                })}
              </ol>

              <div className="flex flex-wrap items-center justify-between gap-ds-sm border-t-4 border-foreground px-ds-md py-ds-sm md:px-ds-lg">
                <p className="type-label">My month in Black Arizona</p>
                <p className="type-mono text-muted-foreground">blkinaz.com/month-ahead</p>
              </div>
            </article>

            {/* ---------- Selected event ---------- */}
            <aside ref={panel} className="flex scroll-mt-ds-xl flex-col gap-ds-md lg:sticky lg:top-ds-lg lg:col-span-4">
              {e ? (
                <section aria-labelledby="pp-title" className="rounded-xl border-2 border-foreground p-ds-md md:p-ds-lg">
                  <p className="type-label uppercase text-muted-foreground">{eventCat(e.category).label}</p>
                  <h2 id="pp-title" className="type-heading mt-ds-xs">{e.title}</h2>
                  <p className="type-mono mt-ds-xs text-muted-foreground">{`${shortDay(e.date)} · ${e.start} · ${e.venue}, ${e.city}`}</p>

                  {stamp?.photo ? (
                    <div className="relative mt-ds-md aspect-square overflow-hidden rounded-lg border-4 border-success bg-muted">
                      <img src={stamp.photo} alt={`You at ${e.title}`} className="h-full w-full object-cover" />
                    </div>
                  ) : null}

                  <div className="mt-ds-md flex flex-col gap-ds-sm">
                    {stamp ? (
                      <p className="type-label flex min-h-12 items-center gap-ds-sm rounded-full bg-success px-ds-md text-success-foreground">
                        <Check className="h-5 w-5" />
                        {`Stamped. You went on ${shortDay(e.date)}.`}
                      </p>
                    ) : (
                      <button type="button" onClick={() => setStamp(e.slug, { at: todayISO() })} className="ds-button ds-button-primary min-h-14 text-[17px]">
                        <Check className="h-5 w-5" /> I went to this
                      </button>
                    )}
                    <PhotoButton
                      label={stamp?.photo ? "Change the photo" : "Add a photo of you there"}
                      onPhoto={(photo) => setStamp(e.slug, { at: stamp?.at ?? todayISO(), photo })}
                      onError={setError}
                      className="ds-button ds-button-secondary min-h-12 hover:bg-primary hover:text-primary-foreground"
                    />
                    {stamp ? (
                      <button type="button" onClick={() => setStamp(e.slug, stamp.photo ? { at: stamp.at } : undefined)} className="type-label inline-flex min-h-11 items-center gap-ds-xs self-start underline underline-offset-4 hover:no-underline">
                        <Trash2 className="h-4 w-4" />
                        {stamp.photo ? "Take the photo off" : "Take the stamp off"}
                      </button>
                    ) : null}
                  </div>

                  <Link to={eventPath(e)} className="type-label mt-ds-md inline-flex min-h-11 items-center gap-ds-xs underline underline-offset-4 hover:no-underline">
                    See the event <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to={`/month-ahead/frame?event=${e.slug}`} className="type-label mt-ds-xs flex min-h-11 items-center gap-ds-xs underline underline-offset-4 hover:no-underline">
                    Put your photo in the Add Yours frame <ArrowRight className="h-4 w-4" />
                  </Link>
                </section>
              ) : null}

              {error || storageError ? <p className="type-label rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground" role="alert">{error || storageError}</p> : null}

            </aside>
          </div>
        )}

        {events.length === 0 ? null : (
          <div className="mt-ds-2xl grid gap-ds-lg border-t border-border pt-ds-2xl md:pt-ds-3xl lg:grid-cols-2 lg:items-start">
              <section aria-labelledby="pp-share" className="rounded-xl bg-muted p-ds-lg md:p-ds-xl">
                <h2 id="pp-share" className="type-heading text-[32px] uppercase">Share it</h2>
                <div className="ds-field mt-ds-sm">
                  <label htmlFor="pp-name" className="ds-field-label">Name on your passport (optional)</label>
                  <input id="pp-name" value={data.name} maxLength={40} onChange={(ev) => { const name = ev.target.value; update((d) => ({ ...d, name })) }} placeholder="First name is fine" className="ds-input min-h-12" />
                </div>
                <button type="button" disabled={busy} onClick={share} className="ds-button min-h-12 mt-ds-md w-full bg-accent text-accent-foreground hover:bg-primary hover:text-primary-foreground">
                  <ImageDown className="h-5 w-5" /> {busy ? "Making your picture…" : "Save it as a picture"}
                </button>
                {note ? <p className="type-label mt-ds-sm rounded-lg border-l-4 border-success bg-background px-ds-md py-ds-sm" role="status">{note}</p> : null}
              </section>

              <SavePassport month={month} name={data.name} stamps={data.stamps} total={events.length} onMerge={mergeSaved} />

          </div>
        )}
      </main>
    </Shell>
  )
}
