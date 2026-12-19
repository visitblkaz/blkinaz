import { useEffect, useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, Check, ImageDown, RotateCcw, Trash2 } from "lucide-react"
import { Shell } from "@/components/Shell"
import { DigestNav } from "@/components/digest/DigestNav"
import { PhotoButton } from "@/components/digest/PhotoButton"
import { FREE_ID, drawBingo, freeSquare, newCardOrder, squarePool, wonLines, type Mark, type Square } from "@/components/digest/bingo"
import { companionMonth, monthEvents, monthTitle, sharePicture, useDeviceState } from "@/lib/companion"
import { seo } from "@/lib/seoCore"
import { useMeta } from "@/lib/useMeta"

type BingoData = { order: string[]; marks: Record<string, Mark> }

/** A bingo card made from the month's events and things to do. Saved on the visitor's device only. */
export default function DigestBingo() {
  const month = useMemo(companionMonth, [])
  const label = monthTitle(month)
  const meta = seo.bingo(label)
  useMeta(meta.title, meta.description, undefined, { path: meta.path })

  const pool = useMemo(() => squarePool(monthEvents(month)), [month])
  const byId = useMemo(() => new Map([...pool, freeSquare].map((s) => [s.id, s])), [pool])
  const [data, update, storageError] = useDeviceState<BingoData>(`blkinaz-bingo-${month}`, () => ({ order: newCardOrder(pool), marks: {} }))

  // If events were removed from the data files, deal a fresh card (marks on squares that are still there carry over).
  useEffect(() => {
    if (data.order.length !== 25 || data.order.some((id) => !byId.has(id))) update((d) => ({ ...d, order: newCardOrder(pool) }))
  }, [data.order, byId, pool, update])

  const squares: Square[] = data.order.map((id) => byId.get(id)).filter((s): s is Square => !!s)
  const [selected, setSelected] = useState<string>(() => data.order.find((id) => id !== FREE_ID) ?? "")
  const [note, setNote] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const panel = useRef<HTMLElement>(null)

  const lines = wonLines(data.order, data.marks)
  const inLine = new Set(lines.flat())
  const marked = squares.filter((s) => s.kind !== "free" && data.marks[s.id]).length
  const sq = byId.get(selected)
  const mark = sq ? data.marks[sq.id] : undefined

  const choose = (id: string) => {
    if (id === FREE_ID) return
    setSelected(id)
    setError("")
    setNote("")
    if (window.innerWidth < 1024) setTimeout(() => panel.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50)
  }
  const setMark = (id: string, m: Mark | undefined) =>
    update((d) => {
      const marks = { ...d.marks }
      if (m) marks[id] = m
      else delete marks[id]
      return { ...d, marks }
    })
  const startOver = () => {
    if (!window.confirm("Start a new card? Your marks and photos on this card will be cleared.")) return
    update(() => ({ order: newCardOrder(pool), marks: {} }))
  }

  const share = async () => {
    setBusy(true)
    setError("")
    try {
      const canvas = await drawBingo({ month: label, squares, marks: data.marks })
      const how = await sharePicture(canvas, `black-arizona-bingo-${month}.png`, `My ${label} bingo card`)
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
        <header className="flex flex-col gap-ds-sm border-b-2 border-foreground pb-ds-lg lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="type-mono text-muted-foreground">{`Play · ${label}`}</p>
            <h1 className="type-display mt-ds-xs text-[56px] uppercase md:text-[104px]">Bingo</h1>
          </div>
          <p className="type-body max-w-md text-muted-foreground">Five in a row wins: across, down or corner to corner.</p>
        </header>
        <p className="type-label mt-ds-md inline-flex items-center gap-ds-sm rounded-full bg-muted px-ds-md py-ds-sm">
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-accent" />
          Play on your phone or with us on social.
        </p>

        <div className="mt-ds-xl grid gap-ds-lg lg:grid-cols-12 lg:items-start">
          {/* ---------- The card (built to screenshot) ---------- */}
          <article aria-label={`Bingo card for ${label}`} className="overflow-hidden rounded-xl border-4 border-foreground bg-background lg:col-span-8">
            <div className="flex flex-wrap items-end justify-between gap-ds-md bg-primary p-ds-md text-primary-foreground md:p-ds-lg">
              <div>
                <p className="type-display text-[64px] leading-none md:text-[104px]">BINGO</p>
                <p className="type-label mt-ds-xs uppercase text-accent">{`Black Arizona · ${label}`}</p>
              </div>
              <div className="text-right" aria-live="polite">
                <p className="type-display text-[56px] leading-none text-accent md:text-[88px]">{lines.length ? `${lines.length} bingo${lines.length > 1 ? "s" : ""}` : `${marked}/24`}</p>
                <p className="type-label">{lines.length ? `${marked} of 24 squares` : "squares marked"}</p>
              </div>
            </div>

            <ol className="grid grid-cols-5 gap-ds-xs p-ds-sm md:gap-ds-sm md:p-ds-lg">
              {squares.map((s, index) =>
                s.kind === "free" ? (
                  <li key={s.id} data-index={index} data-line={inLine.has(index)} className="flex aspect-square flex-col items-center justify-center rounded-lg bg-accent text-accent-foreground data-[line=true]:ring-4 data-[line=true]:ring-foreground">
                    <span className="type-display text-[22px] leading-none md:text-[44px]">FREE</span>
                    <span className="type-label hidden text-[12px] md:block">BLK in AZ</span>
                  </li>
                ) : (
                  <li key={s.id} data-index={index}>
                    <button
                      type="button"
                      onClick={() => choose(s.id)}
                      aria-pressed={!!data.marks[s.id]}
                      data-selected={selected === s.id}
                      data-line={inLine.has(index)}
                      data-has-photo={!!data.marks[s.id]?.photo}
                      aria-label={`${s.title}${data.marks[s.id] ? ", marked" : ""}`}
                      className="group relative flex aspect-square w-full flex-col justify-start overflow-hidden rounded-lg bg-muted p-ds-xs text-left outline-none transition-colors hover:bg-secondary aria-pressed:bg-primary aria-pressed:text-primary-foreground data-[line=true]:ring-4 data-[line=true]:ring-accent data-[selected=true]:outline-4 data-[selected=true]:outline-offset-2 data-[selected=true]:outline-foreground focus-visible:outline-4 focus-visible:outline-foreground md:p-ds-sm"
                    >
                      {data.marks[s.id]?.photo ? (
                        <>
                          <img src={data.marks[s.id].photo} alt="" className="absolute inset-0 h-full w-full object-cover" />
                          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary via-primary/40 to-transparent" />
                        </>
                      ) : null}
                      <span className="type-label relative line-clamp-4 text-[10px] leading-tight sm:text-[13px] lg:text-[15px] group-data-[has-photo=true]:mt-auto">{s.title}</span>
                      <span className="type-caption relative mt-auto hidden text-[12px] opacity-70 lg:block group-data-[has-photo=true]:lg:hidden">{s.sub}</span>
                      <span className="absolute right-ds-xs top-ds-xs hidden h-5 w-5 items-center justify-center rounded-full bg-success text-success-foreground group-aria-pressed:flex md:h-7 md:w-7">
                        <Check className="h-3 w-3 md:h-4 md:w-4" />
                      </span>
                    </button>
                  </li>
                ),
              )}
            </ol>

            <div className="flex flex-wrap items-center justify-between gap-ds-sm border-t-4 border-foreground px-ds-md py-ds-sm md:px-ds-lg">
              <p className="type-label">My month in Black Arizona</p>
              <p className="type-mono text-muted-foreground">blkinaz.com/month-ahead</p>
            </div>
          </article>

          {/* ---------- Selected square ---------- */}
          <aside ref={panel} className="flex scroll-mt-ds-xl flex-col gap-ds-md lg:sticky lg:top-ds-lg lg:col-span-4">
            {lines.length ? (
              <p className="type-display rounded-xl bg-accent px-ds-md py-ds-sm text-center text-[40px] uppercase text-accent-foreground" role="status">{lines.length > 1 ? `Bingo. ${lines.length} lines.` : "Bingo."}</p>
            ) : null}

            {sq && sq.kind !== "free" ? (
              <section aria-labelledby="bg-title" className="rounded-xl border-2 border-foreground p-ds-md md:p-ds-lg">
                <p className="type-label uppercase text-muted-foreground">{sq.kind === "event" ? "Event this month" : "Something to do"}</p>
                <h2 id="bg-title" className="type-heading mt-ds-xs">{sq.title}</h2>
                <p className="type-mono mt-ds-xs text-muted-foreground">{sq.sub}</p>

                {mark?.photo ? (
                  <div className="mt-ds-md aspect-square overflow-hidden rounded-lg border-4 border-success bg-muted">
                    <img src={mark.photo} alt={`Your photo for ${sq.title}`} className="h-full w-full object-cover" />
                  </div>
                ) : null}

                <div className="mt-ds-md flex flex-col gap-ds-sm">
                  {mark ? (
                    <p className="type-label flex min-h-12 items-center gap-ds-sm rounded-full bg-success px-ds-md text-success-foreground">
                      <Check className="h-5 w-5" /> Marked. Nice.
                    </p>
                  ) : (
                    <button type="button" onClick={() => setMark(sq.id, {})} className="ds-button ds-button-primary min-h-14 text-[17px]">
                      <Check className="h-5 w-5" /> I did this
                    </button>
                  )}
                  <PhotoButton
                    label={mark?.photo ? "Change the photo" : "Add my photo from it"}
                    onPhoto={(photo) => setMark(sq.id, { photo })}
                    onError={setError}
                    className="ds-button ds-button-secondary min-h-12 hover:bg-primary hover:text-primary-foreground"
                  />
                  {mark ? (
                    <button type="button" onClick={() => setMark(sq.id, mark.photo ? {} : undefined)} className="type-label inline-flex min-h-11 items-center gap-ds-xs self-start underline underline-offset-4 hover:no-underline">
                      <Trash2 className="h-4 w-4" />
                      {mark.photo ? "Take the photo off" : "Unmark this square"}
                    </button>
                  ) : null}
                </div>

                {sq.to ? (
                  <Link to={sq.to} className="type-label mt-ds-md inline-flex min-h-11 items-center gap-ds-xs underline underline-offset-4 hover:no-underline">
                    {sq.kind === "event" ? "See the event" : "Find a place"} <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : null}
              </section>
            ) : null}

            {error || storageError ? <p className="type-label rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground" role="alert">{error || storageError}</p> : null}

          </aside>
        </div>

        <div className="mt-ds-2xl border-t border-border pt-ds-2xl md:pt-ds-3xl">
            <section aria-labelledby="bg-share" className="max-w-3xl rounded-xl bg-muted p-ds-lg md:p-ds-xl">
              <h2 id="bg-share" className="type-heading text-[32px] uppercase">Share your card</h2>
              <button type="button" disabled={busy} onClick={share} className="ds-button min-h-12 mt-ds-sm w-full bg-accent text-accent-foreground hover:bg-primary hover:text-primary-foreground">
                <ImageDown className="h-5 w-5" /> {busy ? "Making your picture…" : "Save it as a picture"}
              </button>
              {note ? <p className="type-label mt-ds-sm rounded-lg border-l-4 border-success bg-background px-ds-md py-ds-sm" role="status">{note}</p> : null}
              <button type="button" onClick={startOver} className="type-label mt-ds-md inline-flex min-h-11 items-center gap-ds-xs underline underline-offset-4 hover:no-underline">
                <RotateCcw className="h-4 w-4" /> Start a new card
              </button>
            </section>

        </div>
      </main>
    </Shell>
  )
}

