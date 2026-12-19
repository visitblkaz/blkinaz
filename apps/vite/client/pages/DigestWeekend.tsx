import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, ArrowRight, ImageDown, RotateCcw } from "lucide-react"
import { Shell } from "@/components/Shell"
import { DigestNav } from "@/components/digest/DigestNav"
import { EventActions } from "@/components/EventActions"
import { eventCat, eventPath, type EventItem } from "@/lib/data"
import { BODY_FONT, DISPLAY_FONT, sharePicture, wrapLines } from "@/lib/companion"
import { TW_DOMAIN, TW_HANDLE, eventUrl, isLate, newCanvas, shortUrl, weekDay, weekEvents } from "@/lib/games"
import { seo } from "@/lib/seoCore"
import { useMeta } from "@/lib/useMeta"

type Points = Partial<Record<string, number>>
type Answer = { points: Points; late?: boolean; early?: boolean }

const W = 1080
const H = 1920

async function drawCard(e: EventItem, week: string) {
  await document.fonts?.ready
  const { canvas, ctx, c } = newCanvas(W, H)
  const pad = 80
  ctx.fillStyle = c.ink
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = c.gold
  ctx.fillRect(0, 0, W, 24)
  ctx.font = `700 36px ${BODY_FONT}`
  ctx.fillText(`THIS WEEK IN BLACK ARIZONA · ${week.toUpperCase()}`, pad, 150)
  ctx.fillStyle = c.paper
  ctx.font = `800 120px ${DISPLAY_FONT}`
  ctx.fillText("MY WEEKEND IS", pad, 330)
  ctx.fillRect(pad, 380, W - pad * 2, 6)
  ctx.fillStyle = c.gold
  ctx.font = `800 150px ${DISPLAY_FONT}`
  const lines = wrapLines(ctx, e.title.toUpperCase(), W - pad * 2, 5)
  lines.forEach((l, i) => ctx.fillText(l, pad, 560 + i * 150))
  let y = 560 + lines.length * 150 + 40
  ctx.fillStyle = c.paper
  ctx.font = `600 44px ${BODY_FONT}`
  ctx.fillText(wrapLines(ctx, `${weekDay(e.date)} · ${e.start}`, W - pad * 2, 1)[0], pad, y)
  y += 64
  ctx.fillText(wrapLines(ctx, `${e.venue}, ${e.city}`, W - pad * 2, 1)[0], pad, y)
  y += 64
  ctx.fillStyle = c.mutedInk
  ctx.font = `500 34px ${BODY_FONT}`
  ctx.fillText(wrapLines(ctx, shortUrl(eventUrl(e)), W - pad * 2, 1)[0], pad, y)
  ctx.fillStyle = c.gold
  ctx.fillRect(pad, 1620, W - pad * 2, 140)
  ctx.fillStyle = c.goldInk
  ctx.font = `800 64px ${DISPLAY_FONT}`
  ctx.textAlign = "center"
  ctx.fillText(`WHAT'S YOURS? TAG ${TW_HANDLE.toUpperCase()}`, W / 2, 1696)
  ctx.fillStyle = c.mutedInk
  ctx.font = `600 30px ${BODY_FONT}`
  ctx.fillText(TW_DOMAIN, W / 2, 1840)
  ctx.textAlign = "left"
  return canvas
}

/** Scores this week's real events against the answers. Ties go to the soonest one. */
function match(events: EventItem[], answers: Answer[]): EventItem | undefined {
  const pts: Points = {}
  for (const a of answers) for (const [k, v] of Object.entries(a.points)) pts[k] = (pts[k] ?? 0) + (v ?? 0)
  const late = answers.some((a) => a.late)
  const early = answers.some((a) => a.early)
  const score = (e: EventItem) => (pts[e.category] ?? 0) + (late && isLate(e) ? 2 : 0) + (early && !isLate(e) ? 1 : 0)
  return [...events].sort((a, b) => score(b) - score(a) || a.date.localeCompare(b.date))[0]
}

/** Which Weekend Are You? Three taps, matched to one of this week's real events. */
export default function DigestWeekend() {
  const week = useMemo(() => weekEvents(8), [])
  const weekLabel = weekDay(week.start)
  const meta = seo.whichWeekend(weekLabel)
  useMeta(meta.title, meta.description, undefined, { path: meta.path })

  const [answers, setAnswers] = useState<Answer[]>([])
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState("")
  const [error, setError] = useState("")
  const step = answers.length
  const result = step >= 3 ? match(week.events, answers) : undefined
  const pick = (a: Answer) => setAnswers([...answers, a])
  const option = "group flex min-h-20 w-full items-center justify-between gap-ds-md rounded-xl border-2 border-foreground px-ds-lg text-left type-heading text-[22px] transition-colors hover:bg-primary hover:text-primary-foreground md:text-[26px]"

  const share = async () => {
    if (!result) return
    setBusy(true)
    setError("")
    try {
      const how = await sharePicture(await drawCard(result, weekLabel), `my-weekend-${week.start}.png`, "My weekend")
      setNote(how === "saved" ? "Saved to your downloads. Post it to your Story." : "")
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const again = () => {
    setAnswers([])
    setNote("")
    setError("")
  }

  return (
    <Shell>
      <DigestNav />
      <main className="mx-auto max-w-[1400px] px-ds-md pb-ds-xl pt-ds-xl md:px-ds-xl md:pt-ds-2xl">
        <header className="grid gap-ds-md border-b-2 border-foreground pb-ds-lg lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="type-mono text-muted-foreground">{`This Week in Black Arizona · Week of ${weekLabel}`}</p>
            <h1 className="type-display mt-ds-xs text-[56px] uppercase md:text-[104px]">Which weekend are you?</h1>
          </div>
          <p className="type-body text-muted-foreground lg:col-span-5">Three questions. One event for your weekend.</p>
        </header>

        {week.events.length === 0 ? (
          <div className="mt-ds-xl rounded-xl border-2 border-dashed border-foreground p-ds-lg">
            <p className="type-heading">No events this week yet.</p>
            <Link to="/events" className="ds-button ds-button-primary mt-ds-md min-h-12 px-ds-lg">See what's coming up</Link>
          </div>
        ) : result ? (
          <section aria-labelledby="ww-result" aria-live="polite" className="mt-ds-xl grid gap-ds-lg lg:grid-cols-12 lg:items-start">
            <article className="flex aspect-[9/16] max-h-[760px] flex-col overflow-hidden rounded-xl border-t-[10px] border-accent bg-primary p-ds-lg text-primary-foreground md:p-ds-xl lg:col-span-5">
              <p className="type-label uppercase text-accent">My weekend is</p>
              <h2 id="ww-result" className="type-display mt-ds-md line-clamp-5 text-[48px] uppercase leading-none text-accent md:text-[72px]">{result.title}</h2>
              <p className="type-body mt-ds-md text-[19px]">{`${weekDay(result.date)} · ${result.start}`}</p>
              <p className="type-body text-primary-foreground/80">{`${result.venue}, ${result.city}`}</p>
              <p className="type-display mt-auto rounded-lg bg-accent px-ds-md py-ds-sm text-center text-[24px] uppercase text-accent-foreground md:text-[32px]">{`What's yours? Tag ${TW_HANDLE}`}</p>
            </article>

            <div className="flex flex-col gap-ds-lg lg:col-span-7">
              <div className="rounded-xl border-2 border-foreground p-ds-md md:p-ds-lg">
                <p className="type-label uppercase text-muted-foreground">{eventCat(result.category).label}</p>
                <Link to={eventPath(result)} className="type-heading mt-ds-xs inline-flex items-center gap-ds-xs hover:underline">
                  {result.title} <ArrowRight className="h-5 w-5" />
                </Link>
                <p className="type-body mt-ds-xs text-muted-foreground">{result.description}</p>
                {result.link ? (
                  <a href={result.link} target="_blank" rel="noopener noreferrer" className="type-label mt-ds-xs inline-flex min-h-12 items-center gap-ds-xs underline underline-offset-4 hover:no-underline">
                    {result.linkLabel || "Event page"} <ArrowRight className="h-4 w-4" />
                  </a>
                ) : null}
                <EventActions event={result} variant="full" className="mt-ds-md" />
              </div>

              <div className="rounded-xl bg-muted p-ds-md md:p-ds-lg">
                <h3 className="type-heading">Post it and tag us</h3>
                <p className="type-body mt-ds-xs text-muted-foreground">{`Share your card to your Story and tag ${TW_HANDLE}.`}</p>
                <button type="button" disabled={busy} onClick={share} className="ds-button mt-ds-md min-h-12 bg-accent px-ds-lg text-accent-foreground hover:bg-primary hover:text-primary-foreground">
                  <ImageDown className="h-5 w-5" /> {busy ? "Making your card…" : "Share my card"}
                </button>
                {note ? <p className="type-label mt-ds-sm rounded-lg border-l-4 border-success bg-background px-ds-md py-ds-sm" role="status">{note}</p> : null}
                {error ? <p className="type-label mt-ds-sm rounded-md border-2 border-foreground bg-background px-ds-sm py-ds-xs" role="alert">{error}</p> : null}
              </div>

              <button type="button" onClick={again} className="type-label inline-flex min-h-11 items-center gap-ds-xs self-start underline underline-offset-4 hover:no-underline">
                <RotateCcw className="h-4 w-4" /> Take it again
              </button>
            </div>
          </section>
        ) : (
          <section aria-labelledby="ww-q" className="mt-ds-xl max-w-3xl">
            <p className="type-mono text-muted-foreground">{`Question ${step + 1} of 3`}</p>
            {step === 0 ? (
              <>
                <h2 id="ww-q" className="type-display mt-ds-lg text-[44px] uppercase md:text-[72px]">What's the mood this weekend?</h2>
                <ul className="mt-ds-lg flex flex-col gap-ds-sm">
                  <li><button type="button" onClick={() => pick({ points: { concerts: 3 } })} className={option}>Loud. Live music.<ArrowRight className="h-5 w-5 shrink-0" /></button></li>
                  <li><button type="button" onClick={() => pick({ points: { social: 3, greek: 2 } })} className={option}>Dressed up and out with people<ArrowRight className="h-5 w-5 shrink-0" /></button></li>
                  <li><button type="button" onClick={() => pick({ points: { church: 3 } })} className={option}>Quiet. Good for the soul.<ArrowRight className="h-5 w-5 shrink-0" /></button></li>
                  <li><button type="button" onClick={() => pick({ points: { community: 3, business: 2 } })} className={option}>Doing something useful<ArrowRight className="h-5 w-5 shrink-0" /></button></li>
                </ul>
              </>
            ) : step === 1 ? (
              <>
                <h2 id="ww-q" className="type-display mt-ds-lg text-[44px] uppercase md:text-[72px]">Who's coming with you?</h2>
                <ul className="mt-ds-lg flex flex-col gap-ds-sm">
                  <li><button type="button" onClick={() => pick({ points: { social: 2, concerts: 1, greek: 1 } })} className={option}>My crew<ArrowRight className="h-5 w-5 shrink-0" /></button></li>
                  <li><button type="button" onClick={() => pick({ points: { family: 3 } })} className={option}>The kids<ArrowRight className="h-5 w-5 shrink-0" /></button></li>
                  <li><button type="button" onClick={() => pick({ points: { concerts: 2, church: 1 } })} className={option}>Just the two of us<ArrowRight className="h-5 w-5 shrink-0" /></button></li>
                  <li><button type="button" onClick={() => pick({ points: { business: 3, community: 1 } })} className={option}>People I haven't met yet<ArrowRight className="h-5 w-5 shrink-0" /></button></li>
                </ul>
              </>
            ) : (
              <>
                <h2 id="ww-q" className="type-display mt-ds-lg text-[44px] uppercase md:text-[72px]">When are you at your best?</h2>
                <ul className="mt-ds-lg flex flex-col gap-ds-sm">
                  <li><button type="button" onClick={() => pick({ points: { church: 1, community: 1, family: 1 }, early: true })} className={option}>Morning<ArrowRight className="h-5 w-5 shrink-0" /></button></li>
                  <li><button type="button" onClick={() => pick({ points: { social: 1, business: 1, family: 1 } })} className={option}>Afternoon<ArrowRight className="h-5 w-5 shrink-0" /></button></li>
                  <li><button type="button" onClick={() => pick({ points: { concerts: 1, social: 1 }, late: true })} className={option}>After dark<ArrowRight className="h-5 w-5 shrink-0" /></button></li>
                </ul>
              </>
            )}
            {step > 0 ? (
              <button type="button" onClick={() => setAnswers(answers.slice(0, -1))} className="type-label mt-ds-lg inline-flex min-h-11 items-center gap-ds-xs underline underline-offset-4 hover:no-underline">
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
            ) : null}
          </section>
        )}
      </main>
    </Shell>
  )
}
