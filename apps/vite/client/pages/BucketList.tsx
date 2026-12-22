import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, Check, ImageDown, RotateCcw } from "lucide-react"
import { Shell } from "@/components/Shell"
import { BUCKET_LIST } from "@/lib/bucketList"
import { listings, listingPath, todayISO } from "@/lib/data"
import { DISPLAY_FONT, sharePicture, themeColors, useDeviceState, wrapLines } from "@/lib/companion"
import { seo } from "@/lib/seoCore"
import { useMeta } from "@/lib/useMeta"

type BucketData = { done: Record<string, string> }

/** Draws the share card: the count big, the finished stops listed under it. */
function drawCard(doneCount: number, finished: string[]) {
  const c = themeColors()
  const canvas = document.createElement("canvas")
  canvas.width = 1080
  canvas.height = 1350
  const ctx = canvas.getContext("2d")!
  ctx.fillStyle = c.ink
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = c.gold
  ctx.font = `900 190px ${DISPLAY_FONT}`
  ctx.fillText(`${doneCount}/25`, 72, 250)
  ctx.fillStyle = c.paper
  ctx.font = `700 64px ${DISPLAY_FONT}`
  ctx.fillText(doneCount === 25 ? "THE WHOLE LIST. DONE." : "ON OUR BUCKET LIST", 72, 350)
  ctx.font = `500 34px ${DISPLAY_FONT}`
  ctx.fillStyle = c.gold
  ctx.fillText("25 places, one year, all ours", 72, 410)
  ctx.fillStyle = c.paper
  ctx.font = `500 30px ${DISPLAY_FONT}`
  let y = 500
  for (const name of finished.slice(0, 18)) {
    for (const line of wrapLines(ctx, `✓  ${name}`, 936, 1)) {
      ctx.fillText(line, 72, y)
      y += 44
    }
    if (y > 1240) break
  }
  if (finished.length > 18) ctx.fillText(`…and ${finished.length - 18} more`, 72, y)
  ctx.fillStyle = c.gold
  ctx.font = `700 32px ${DISPLAY_FONT}`
  ctx.fillText("visitblackarizona.com/visit/bucket-list", 72, 1290)
  return canvas
}

/** 25 places to check off across a year. Saved on the visitor's device only. */
export default function BucketList() {
  const meta = seo.bucketList()
  useMeta(meta.title, meta.description, undefined, { path: meta.path })

  const bySlug = useMemo(() => new Map(listings.map((l) => [l.slug, l])), [])
  const stops = BUCKET_LIST.filter((s) => bySlug.has(s.slug))
  const [data, update, storageError] = useDeviceState<BucketData>("blkinaz-bucket-list-v1", () => ({ done: {} }))
  const [confirmReset, setConfirmReset] = useState(false)
  const [note, setNote] = useState("")
  const [busy, setBusy] = useState(false)

  const doneCount = stops.filter((s) => data.done[s.slug]).length
  const toggle = (slug: string) =>
    update((d) => {
      const done = { ...d.done }
      if (done[slug]) delete done[slug]
      else done[slug] = todayISO()
      return { done }
    })

  const share = async () => {
    setBusy(true)
    try {
      const finished = stops.filter((s) => data.done[s.slug]).map((s) => bySlug.get(s.slug)!.name)
      const how = await sharePicture(drawCard(doneCount, finished), "our-bucket-list.png", "Our bucket list")
      setNote(how === "saved" ? "Saved to your downloads. Post it anywhere." : "")
    } catch {
      setNote("Couldn't make the picture. Try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell variant="visit">
      <main className="mx-auto max-w-[1200px] px-ds-md pb-ds-2xl pt-ds-xl md:px-ds-xl">
        <header className="border-b-2 border-foreground pb-ds-xl">
          <p className="type-mono text-muted-foreground">Visit · One year</p>
          <h1 className="type-display mt-ds-sm text-[56px] uppercase md:text-[104px]">The bucket list</h1>
          <p className="type-body mt-ds-md max-w-2xl text-[18px] text-muted-foreground">
            25 of our places, from Phoenix to Tucson to Flagstaff. Check each one off as you go — your list saves on this device, no account needed.
          </p>
          <div className="mt-ds-lg flex flex-wrap items-end gap-ds-lg">
            <p className="type-display text-[72px] leading-none text-accent md:text-[96px]">{`${doneCount}/25`}</p>
            <div className="pb-ds-sm">
              <p className="type-label">{doneCount === 25 ? "The whole list. Done." : doneCount === 0 ? "Nothing checked off yet. Start anywhere." : `${25 - doneCount} to go.`}</p>
              <div className="mt-ds-sm h-3 w-64 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={doneCount} aria-valuemin={0} aria-valuemax={25} aria-label="Bucket list progress">
                <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(doneCount / 25) * 100}%` }} />
              </div>
            </div>
          </div>
        </header>

        <ol className="mt-ds-xl grid gap-ds-sm md:grid-cols-2">
          {stops.map((stop, index) => {
            const listing = bySlug.get(stop.slug)!
            const done = !!data.done[stop.slug]
            return (
              <li key={stop.slug} data-index={index}>
                <div className="flex h-full items-start gap-ds-md rounded-lg border-2 border-foreground p-ds-md data-[done=true]:bg-primary data-[done=true]:text-primary-foreground" data-done={done}>
                  <button
                    type="button"
                    onClick={() => toggle(stop.slug)}
                    aria-pressed={done}
                    aria-label={`${done ? "Uncheck" : "Check off"}: ${stop.do}`}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-current aria-pressed:bg-accent aria-pressed:text-accent-foreground"
                  >
                    {done ? <Check className="h-6 w-6" aria-hidden="true" /> : <span className="type-mono">{index + 1}</span>}
                  </button>
                  <div className="min-w-0">
                    <p className="type-label text-[16px]">{stop.do}</p>
                    <p className="type-caption mt-ds-xs opacity-70">{stop.city}</p>
                    <Link to={listingPath(listing)} className="type-label mt-ds-sm inline-flex min-h-11 items-center gap-ds-xs underline underline-offset-4 hover:no-underline">
                      See the listing <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </li>
            )
          })}
        </ol>

        {storageError ? <p className="type-label mt-ds-md rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs" role="alert">{storageError}</p> : null}

        <section aria-labelledby="bucket-share" className="mt-ds-2xl rounded-xl bg-muted p-ds-lg md:p-ds-xl">
          <h2 id="bucket-share" className="type-heading text-[32px] uppercase">{doneCount === 25 ? "You finished it" : "Show your progress"}</h2>
          <p className="type-body mt-ds-sm max-w-xl text-muted-foreground">
            {doneCount === 25 ? "All 25, checked off. Save the card and show everybody." : "Save a card with your count so far, and post it wherever you like."}
          </p>
          <button type="button" disabled={busy || doneCount === 0} onClick={share} className="ds-button mt-ds-md min-h-12 bg-accent text-accent-foreground hover:bg-primary hover:text-primary-foreground disabled:opacity-50">
            <ImageDown className="h-5 w-5" aria-hidden="true" /> {busy ? "Making your picture…" : "Save it as a picture"}
          </button>
          {note ? <p className="type-label mt-ds-sm" role="status">{note}</p> : null}
          {doneCount > 0 ? (
            confirmReset ? (
              <p className="mt-ds-lg flex flex-wrap items-center gap-ds-md">
                <span className="type-label">Start the list over?</span>
                <button type="button" onClick={() => { update(() => ({ done: {} })); setConfirmReset(false) }} className="type-label inline-flex min-h-11 items-center underline underline-offset-4">Yes, clear my checks</button>
                <button type="button" onClick={() => setConfirmReset(false)} className="type-label inline-flex min-h-11 items-center underline underline-offset-4">Keep them</button>
              </p>
            ) : (
              <button type="button" onClick={() => setConfirmReset(true)} className="type-label mt-ds-lg inline-flex min-h-11 items-center gap-ds-xs underline underline-offset-4 hover:no-underline">
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Start over
              </button>
            )
          ) : null}
        </section>
      </main>
    </Shell>
  )
}
