import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowUpRight, ImageDown, RotateCcw } from "lucide-react"
import { Shell } from "@/components/Shell"
import { DigestNav } from "@/components/digest/DigestNav"
import { dirCat, eventPath, listingPath } from "@/lib/data"
import { BODY_FONT, DISPLAY_FONT, sharePicture, useDeviceState, wrapLines } from "@/lib/companion"
import { TW_DOMAIN, TW_HANDLE, addDays, eventUrl, isLate, isSunday, listingUrl, listingsIn, newCanvas, weekDay, weekEvents } from "@/lib/games"
import { seo } from "@/lib/seoCore"
import { useMeta } from "@/lib/useMeta"

type SlotId = "headliner" | "first" | "late" | "sunday"
type Option = { key: string; kind: "event" | "place"; title: string; when: string; city: string; path: string; url: string }
const SLOTS: { id: SlotId; name: string; hint: string }[] = [
  { id: "headliner", name: "Headliner", hint: "The main event of your weekend." },
  { id: "first", name: "First Stop", hint: "Where you eat before it starts." },
  { id: "late", name: "Late Night", hint: "Where the night ends." },
  { id: "sunday", name: "Sunday Reset", hint: "Church, or something easy on Sunday." },
]

type Lineup = Partial<Record<SlotId, string>>


async function drawLineup(week: string, picks: { name: string; o: Option }[]) {
  await document.fonts?.ready
  const { canvas, ctx, c } = newCanvas(1080, 1350)
  const pad = 72
  const W = 1080
  ctx.fillStyle = c.ink
  ctx.fillRect(0, 0, W, 1350)
  ctx.fillStyle = c.gold
  ctx.fillRect(0, 0, W, 20)
  ctx.font = `700 34px ${BODY_FONT}`
  ctx.fillText(`MY WEEKEND · ${week.toUpperCase()}`, pad, 120)
  ctx.fillStyle = c.paper
  ctx.font = `800 132px ${DISPLAY_FONT}`
  ctx.fillText("THE LINEUP", pad, 250)
  ctx.fillRect(pad, 290, W - pad * 2, 4)

  let y = 370
  const head = picks.find((p) => p.name === "Headliner")
  if (head) {
    ctx.fillStyle = c.gold
    ctx.font = `700 30px ${BODY_FONT}`
    ctx.fillText("HEADLINER", pad, y)
    ctx.fillStyle = c.paper
    ctx.font = `800 104px ${DISPLAY_FONT}`
    const lines = wrapLines(ctx, head.o.title.toUpperCase(), W - pad * 2, 3)
    lines.forEach((l, i) => ctx.fillText(l, pad, y + 106 + i * 100))
    y += 106 + lines.length * 100 - 30
    ctx.fillStyle = c.paper
    ctx.font = `500 32px ${BODY_FONT}`
    ctx.fillText(wrapLines(ctx, `${head.o.when} · ${head.o.city}`, W - pad * 2, 1)[0], pad, y + 40)
    y += 110
  }
  for (const p of picks.filter((x) => x.name !== "Headliner")) {
    ctx.fillStyle = c.mutedInk
    ctx.fillRect(pad, y - 50, W - pad * 2, 2)
    ctx.fillStyle = c.gold
    ctx.font = `700 28px ${BODY_FONT}`
    ctx.fillText(p.name.toUpperCase(), pad, y)
    ctx.fillStyle = c.paper
    ctx.font = `800 64px ${DISPLAY_FONT}`
    ctx.fillText(wrapLines(ctx, p.o.title.toUpperCase(), W - pad * 2, 1)[0], pad, y + 70)
    ctx.font = `500 28px ${BODY_FONT}`
    ctx.fillText(wrapLines(ctx, `${p.o.when} · ${p.o.city}`, W - pad * 2, 1)[0], pad, y + 115)
    y += 190
  }
  ctx.fillStyle = c.paper
  ctx.font = `700 32px ${BODY_FONT}`
  ctx.fillText(`BUILD YOURS · TAG ${TW_HANDLE.toUpperCase()}`, pad, 1290)
  ctx.textAlign = "right"
  ctx.fillStyle = c.mutedInk
  ctx.font = `600 26px ${BODY_FONT}`
  ctx.fillText(TW_DOMAIN, W - pad, 1290)
  ctx.textAlign = "left"
  return canvas
}

/** Build Your Lineup: a weekend poster made only from this week's real events and listings. */
export default function DigestLineup() {
  const week = useMemo(() => weekEvents(10), [])
  const weekLabel = weekDay(week.start)
  const range = `${weekDay(week.start)} to ${weekDay(addDays(week.start, 6))}`
  const meta = seo.lineup(weekLabel)
  useMeta(meta.title, meta.description, undefined, { path: meta.path })

  const opts = useMemo(() => {
    const ev = (list: typeof week.events): Option[] =>
      list.map((e) => ({ key: `e:${e.slug}`, kind: "event", title: e.title, when: `${weekDay(e.date)} · ${e.start}`, city: e.city, path: eventPath(e), url: eventUrl(e) }))
    const pl = (cats: string[]): Option[] =>
      listingsIn(cats).map((l) => ({ key: `l:${l.slug}`, kind: "place", title: l.name, when: dirCat(l.category).label, city: l.city, path: listingPath(l), url: listingUrl(l) }))
    const sundayEvents = week.events.filter((e) => isSunday(e.date) && ["church", "family", "community"].includes(e.category))
    return {
      headliner: ev(week.events),
      first: pl(["restaurants"]),
      late: [...ev(week.events.filter(isLate)), ...pl(["nightlife"])],
      sunday: [...ev(sundayEvents), ...pl(["churches"])],
    } as Record<SlotId, Option[]>
  }, [week])
  const all = useMemo(() => new Map(Object.values(opts).flat().map((o) => [o.key, o])), [opts])

  const [lineup, update, storageError] = useDeviceState<Lineup>(`blkinaz-lineup-${week.start}`, () => ({}))
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState("")
  const [error, setError] = useState("")

  const picks = SLOTS.map((s) => ({ name: s.name, o: lineup[s.id] ? all.get(lineup[s.id]!) : undefined })).filter((p): p is { name: string; o: Option } => !!p.o)
  const head = picks.find((p) => p.name === "Headliner")
  const rest = picks.filter((p) => p.name !== "Headliner")

  const save = async () => {
    setBusy(true)
    setError("")
    try {
      const how = await sharePicture(await drawLineup(range, picks), `weekend-lineup-${week.start}.png`, "My weekend lineup")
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
      <main className="mx-auto max-w-[1400px] px-ds-md pb-ds-xl pt-ds-xl md:px-ds-xl md:pt-ds-2xl">
        <header className="grid gap-ds-md border-b-2 border-foreground pb-ds-lg lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="type-mono text-muted-foreground">{`This Week in Black Arizona · ${range}`}</p>
            <h1 className="type-display mt-ds-xs text-[56px] uppercase md:text-[104px]">Build your lineup</h1>
          </div>
          <p className="type-body text-muted-foreground lg:col-span-5">{`Four picks for your weekend. Save the poster and tag ${TW_HANDLE}.`}</p>
        </header>

        <div className="mt-ds-xl grid gap-ds-lg lg:grid-cols-12 lg:items-start lg:gap-ds-xl">
          {/* ---------- Poster preview ---------- */}
          <article aria-label="Your lineup poster" className="flex aspect-[4/5] flex-col overflow-hidden rounded-xl border-t-[10px] border-accent bg-primary p-ds-lg text-primary-foreground md:p-ds-xl lg:sticky lg:top-ds-lg lg:col-span-5">
            <p className="type-label uppercase text-accent">{`My weekend · ${range}`}</p>
            <p className="type-display mt-ds-xs border-b-4 border-primary-foreground pb-ds-sm text-[56px] uppercase leading-none md:text-[72px]">The lineup</p>
            {head ? (
              <div className="mt-ds-md">
                <p className="type-label uppercase text-accent">Headliner</p>
                <p className="type-display mt-ds-xs line-clamp-3 text-[40px] uppercase leading-none md:text-[56px]">{head.o.title}</p>
                <p className="type-caption mt-ds-xs text-primary-foreground/80">{`${head.o.when} · ${head.o.city}`}</p>
              </div>
            ) : null}
            <ul className="mt-ds-md flex flex-col divide-y divide-primary-foreground/30">
              {rest.map((p, index) => (
                <li key={p.name} data-index={index} className="py-ds-sm">
                  <p className="type-label text-[12px] uppercase text-accent">{p.name}</p>
                  <p className="type-display truncate text-[28px] uppercase leading-tight">{p.o.title}</p>
                  <p className="type-caption text-primary-foreground/70">{`${p.o.when} · ${p.o.city}`}</p>
                </li>
              ))}
            </ul>
            <p className="type-label mt-auto pt-ds-sm uppercase">{`Build yours · tag ${TW_HANDLE}`}</p>
          </article>

          {/* ---------- Picks ---------- */}
          <div className="flex flex-col gap-ds-md lg:col-span-7">
            {SLOTS.map((s, index) => {
              const list = opts[s.id]
              const events = list.filter((o) => o.kind === "event")
              const places = list.filter((o) => o.kind === "place")
              const usedElsewhere = new Set(SLOTS.filter((x) => x.id !== s.id).map((x) => lineup[x.id]).filter(Boolean))
              const chosen = lineup[s.id] ? all.get(lineup[s.id]!) : undefined
              if (list.length === 0) return null
              return (
                <section key={s.id} data-index={index} aria-labelledby={`slot-${s.id}`} className="rounded-xl border-2 border-foreground p-ds-md md:p-ds-lg">
                  <div className="flex flex-wrap items-baseline justify-between gap-ds-sm">
                    <h2 id={`slot-${s.id}`} className="type-heading text-[24px]">{s.name}</h2>
                    <p className="type-caption text-muted-foreground">{s.hint}</p>
                  </div>
                  {(
                    <div className="ds-field mt-ds-sm">
                      <label htmlFor={`sel-${s.id}`} className="ds-field-label">{`Your ${s.name.toLowerCase()}`}</label>
                      <select id={`sel-${s.id}`} value={lineup[s.id] ?? ""} onChange={(ev) => { const v = ev.target.value; update((l) => ({ ...l, [s.id]: v || undefined })) }} className="ds-input min-h-12">
                        <option value="">Leave it off</option>
                        {events.length ? (
                          <optgroup label="Events">
                            {events.map((o) => (
                              <option key={o.key} value={o.key} disabled={usedElsewhere.has(o.key)}>{`${o.title} · ${o.when} · ${o.city}`}</option>
                            ))}
                          </optgroup>
                        ) : null}
                        {places.length ? (
                          <optgroup label="Places">
                            {places.map((o) => (
                              <option key={o.key} value={o.key} disabled={usedElsewhere.has(o.key)}>{`${o.title} · ${o.city}`}</option>
                            ))}
                          </optgroup>
                        ) : null}
                      </select>
                    </div>
                  )}
                  {chosen ? (
                    <Link to={chosen.path} className="type-label mt-ds-sm inline-flex min-h-11 items-center gap-ds-xs underline underline-offset-4 hover:no-underline">
                      {chosen.kind === "event" ? "See the event" : "See the place"} <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  ) : null}
                </section>
              )
            })}

            <div className="flex flex-col gap-ds-sm sm:flex-row">
              <button type="button" disabled={busy || picks.length === 0} onClick={save} className="ds-button min-h-14 bg-accent px-ds-xl text-accent-foreground hover:bg-primary hover:text-primary-foreground disabled:opacity-60">
                <ImageDown className="h-5 w-5" />
                {busy ? "Making your poster…" : "Save the poster"}
              </button>
              <button type="button" disabled={picks.length === 0} onClick={() => update(() => ({}))} className="ds-button ds-button-secondary min-h-14 px-ds-lg hover:bg-primary hover:text-primary-foreground disabled:opacity-40">
                <RotateCcw className="h-5 w-5" />
                Start over
              </button>
            </div>
            {note ? <p className="type-label rounded-lg border-l-4 border-success bg-muted px-ds-md py-ds-sm" role="status">{note}</p> : null}
            {error || storageError ? <p className="type-label rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground" role="alert">{error || storageError}</p> : null}
          </div>
        </div>
      </main>
    </Shell>
  )
}
