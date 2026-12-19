import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, ArrowRight, Copy, ImageDown, RotateCcw } from "lucide-react"
import { Shell } from "@/components/Shell"
import { DigestNav } from "@/components/digest/DigestNav"
import { categoryPath, eventCat } from "@/lib/data"
import { BODY_FONT, DISPLAY_FONT, companionMonth, monthEvents, monthTitle, sharePicture, themeColors, wrapLines } from "@/lib/companion"
import { seo } from "@/lib/seoCore"
import { useMeta } from "@/lib/useMeta"

/** Our social handle. Change it here if it's different. */
const HANDLE = "@blkinaz"

type Option = { text: string; points: Record<string, number> }
const QUESTIONS: { q: string; options: Option[] }[] = [
  {
    q: "The group chat says \"y'all outside?\" You say…",
    options: [
      { text: "Already parked", points: { social: 2 } },
      { text: "Only if there's a live band", points: { concerts: 2 } },
      { text: "After service", points: { church: 2 } },
      { text: "Bringing the kids", points: { family: 2 } },
    ],
  },
  {
    q: "On a Saturday, you're wearing…",
    options: [
      { text: "Letters, colors, the whole thing", points: { greek: 2 } },
      { text: "Something I can dance in", points: { social: 2 } },
      { text: "Business casual. I might meet somebody", points: { business: 2 } },
      { text: "A volunteer T-shirt", points: { community: 2 } },
    ],
  },
  {
    q: "At the cookout, you're the one who…",
    options: [
      { text: "Runs the playlist", points: { concerts: 2 } },
      { text: "Runs the kids' games", points: { family: 2 } },
      { text: "Says grace", points: { church: 2 } },
      { text: "Is selling plates on the side", points: { business: 2 } },
    ],
  },
  {
    q: "Pick a summer in Arizona.",
    options: [
      { text: "Pool day party, no question", points: { social: 2 } },
      { text: "Indoors at a show with the AC on", points: { concerts: 2 } },
      { text: "Handing out water at a community event", points: { community: 2 } },
      { text: "Step show at a convention", points: { greek: 2 } },
    ],
  },
  {
    q: "People call you when they need…",
    options: [
      { text: "A plug", points: { business: 2 } },
      { text: "Prayer", points: { church: 2 } },
      { text: "Somebody to show up", points: { community: 2 } },
      { text: "A plan for the whole family", points: { family: 2 } },
    ],
  },
]

const TYPES: Record<string, { name: string; line: string }> = {
  concerts: { name: "The Front Row", line: "You know the setlist before the band does." },
  social: { name: "The Day Party Captain", line: "If you're not there, it's not a party yet." },
  church: { name: "The Choir Stand", line: "Sunday is your whole personality, and that's fine." },
  greek: { name: "The Yard Legend", line: "You hear a call and answer it from across the room." },
  community: { name: "The Block Captain", line: "You're the first one there and the last one stacking chairs." },
  business: { name: "The Plug", line: "You know a guy. For everything." },
  family: { name: "The Cookout Coordinator", line: "You've got snacks, wipes and a backup plan." },
}

async function drawCard(name: string, line: string, picks: string[]) {
  await document.fonts?.ready
  const c = themeColors()
  const W = 1080
  const H = 1350
  const pad = 80
  const canvas = document.createElement("canvas")
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext("2d")!
  ctx.fillStyle = c.ink
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = c.gold
  ctx.fillRect(0, 0, W, 18)
  ctx.font = `700 36px ${BODY_FONT}`
  ctx.fillText("MY BLACK AZ TYPE IS", pad, 170)
  ctx.fillStyle = c.paper
  ctx.font = `800 150px ${DISPLAY_FONT}`
  const nameLines = wrapLines(ctx, name.toUpperCase(), W - pad * 2, 3)
  nameLines.forEach((l, i) => ctx.fillText(l, pad, 330 + i * 145))
  let y = 330 + nameLines.length * 145 + 20
  ctx.font = `400 40px ${BODY_FONT}`
  ctx.fillStyle = c.paper
  wrapLines(ctx, line, W - pad * 2, 3).forEach((l, i) => ctx.fillText(l, pad, y + i * 52))
  y += 220
  if (picks.length) {
    ctx.fillStyle = c.gold
    ctx.font = `700 30px ${BODY_FONT}`
    ctx.fillText("WHERE YOU'LL FIND ME THIS MONTH", pad, y)
    ctx.fillStyle = c.paper
    ctx.font = `600 34px ${BODY_FONT}`
    picks.slice(0, 3).forEach((p, i) => ctx.fillText(wrapLines(ctx, `• ${p}`, W - pad * 2, 1)[0], pad, y + 64 + i * 56))
  }
  ctx.fillStyle = c.gold
  ctx.fillRect(pad, H - 230, W - pad * 2, 130)
  ctx.fillStyle = c.goldInk
  ctx.font = `800 64px ${DISPLAY_FONT}`
  ctx.textAlign = "center"
  ctx.fillText(`WHAT'S YOURS? TAG ${HANDLE.toUpperCase()}`, W / 2, H - 145)
  ctx.fillStyle = c.paper
  ctx.font = `600 30px ${BODY_FONT}`
  ctx.fillText("blkinaz.com/month-ahead/quiz", W / 2, H - 50)
  return canvas
}

/** "What's your Black AZ type?" Five fun questions, a shareable result card that tags us. */
export default function DigestQuiz() {
  const month = useMemo(companionMonth, [])
  const label = monthTitle(month)
  const meta = seo.quiz(label)
  useMeta(meta.title, meta.description, undefined, { path: meta.path })

  const events = useMemo(() => monthEvents(month), [month])
  const [answers, setAnswers] = useState<number[]>([])
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState("")
  const step = answers.length
  const done = step >= QUESTIONS.length

  const scores: Record<string, number> = {}
  answers.forEach((a, i) => Object.entries(QUESTIONS[i].options[a].points).forEach(([k, v]) => (scores[k] = (scores[k] ?? 0) + v)))
  const top = Object.keys(TYPES).sort((a, b) => (scores[b] ?? 0) - (scores[a] ?? 0) || events.filter((e) => e.category === b).length - events.filter((e) => e.category === a).length)[0]
  const type = TYPES[top]
  const inType = events.filter((e) => e.category === top)
  const TypeIcon = eventCat(top).icon
  const caption = `My Black AZ type is ${type.name}. What's yours? ${HANDLE} blkinaz.com/month-ahead/quiz`

  const share = async () => {
    setBusy(true)
    setNote("")
    try {
      const canvas = await drawCard(type.name, type.line, [])
      const how = await sharePicture(canvas, "my-black-az-type.png", caption)
      setNote(how === "saved" ? `Saved to your downloads. Post it and tag ${HANDLE}.` : "")
    } catch (e) {
      setNote((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(caption)
      setNote("Caption copied. Paste it with your post.")
    } catch {
      setNote(caption)
    }
  }

  return (
    <Shell>
      <DigestNav />
      <main className="mx-auto max-w-[1400px] px-ds-md pb-ds-xl pt-ds-xl md:px-ds-xl md:pt-ds-2xl">
        <header className="flex flex-col gap-ds-sm border-b-2 border-foreground pb-ds-lg lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="type-mono text-muted-foreground">Five questions</p>
            <h1 className="type-display mt-ds-xs text-[56px] uppercase md:text-[104px]">What's your Black AZ type?</h1>
          </div>
          <p className="type-body max-w-md text-muted-foreground">{`Answer five quick questions, get your type, then post your card and tag us at ${HANDLE}.`}</p>
        </header>

        <div className="mt-ds-lg flex gap-ds-xs" aria-hidden="true">
          {QUESTIONS.map((_, i) => (
            <span key={i} data-on={i < step} className="h-2 flex-1 rounded-full bg-muted transition-colors duration-300 data-[on=true]:bg-accent" />
          ))}
        </div>

        {!done ? (
          <section aria-labelledby="q-title" className="mx-auto mt-ds-xl max-w-4xl">
            <p className="type-label uppercase text-muted-foreground">{`Question ${step + 1} of ${QUESTIONS.length}`}</p>
            <h2 id="q-title" className="type-display mt-ds-xs text-[44px] uppercase md:text-[72px]">{QUESTIONS[step].q}</h2>
            <ul className="mt-ds-lg grid gap-ds-sm md:grid-cols-2">
              {QUESTIONS[step].options.map((o, index) => (
                <li key={o.text} data-index={index}>
                  <button type="button" onClick={() => setAnswers([...answers, index])} className="group flex min-h-20 w-full items-center justify-between gap-ds-md rounded-xl border-2 border-foreground px-ds-lg text-left transition-colors hover:bg-primary hover:text-primary-foreground">
                    <span className="type-heading text-[22px] md:text-[26px]">{o.text}</span>
                    <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" />
                  </button>
                </li>
              ))}
            </ul>
            {step > 0 ? (
              <button type="button" onClick={() => setAnswers(answers.slice(0, -1))} className="type-label mt-ds-lg inline-flex min-h-11 items-center gap-ds-xs underline underline-offset-4 hover:no-underline">
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
            ) : null}
          </section>
        ) : (
          <section aria-labelledby="r-title" aria-live="polite" className="mt-ds-xl grid gap-ds-lg lg:grid-cols-12 lg:items-start">
            {/* The card people post */}
            <article className="flex aspect-[4/5] flex-col overflow-hidden rounded-xl border-t-[10px] border-accent bg-primary p-ds-md text-primary-foreground md:p-ds-xl lg:col-span-6">
              <p className="type-label uppercase text-accent">My Black AZ type is</p>
              <span className="mt-ds-md flex h-20 w-20 items-center justify-center rounded-2xl bg-accent text-accent-foreground"><TypeIcon className="h-12 w-12" /></span>
              <h2 id="r-title" className="type-display mt-ds-md text-[56px] uppercase md:text-[96px]">{type.name}</h2>
              <p className="type-body mt-ds-sm text-[20px] text-primary-foreground/80">{type.line}</p>
              <p className="type-display mt-auto rounded-lg bg-accent px-ds-md py-ds-sm text-center text-[28px] uppercase text-accent-foreground md:text-[40px]">{`What's yours? Tag ${HANDLE}`}</p>
            </article>

            <div className="flex flex-col gap-ds-lg lg:col-span-6">
              <div className="rounded-xl bg-muted p-ds-md md:p-ds-lg">
                <h3 className="type-heading">Post it and tag us</h3>
                <p className="type-body mt-ds-xs text-muted-foreground">{`Share your card on Instagram, TikTok or Facebook and tag ${HANDLE}.`}</p>
                <div className="mt-ds-md flex flex-wrap gap-ds-sm">
                  <button type="button" disabled={busy} onClick={share} className="ds-button min-h-12 bg-accent px-ds-lg text-accent-foreground hover:bg-primary hover:text-primary-foreground">
                    <ImageDown className="h-5 w-5" /> {busy ? "Making your card…" : "Share my card"}
                  </button>
                  <button type="button" onClick={copy} className="ds-button ds-button-secondary min-h-12 px-ds-lg hover:bg-primary hover:text-primary-foreground">
                    <Copy className="h-4 w-4" /> Copy the caption
                  </button>
                </div>
                <p className="type-mono mt-ds-sm break-words text-muted-foreground">{caption}</p>
                {note ? <p className="type-label mt-ds-sm rounded-lg border-l-4 border-success bg-background px-ds-md py-ds-sm" role="status">{note}</p> : null}
              </div>

              {inType.length ? (
                <Link to={categoryPath(top)} className="group flex min-h-16 items-center justify-between gap-ds-md rounded-xl border-2 border-foreground px-ds-md hover:bg-primary hover:text-primary-foreground">
                  <span className="type-label text-[16px]">{`See every ${eventCat(top).label.toLowerCase()} event and pick your own`}</span>
                  <ArrowRight className="h-5 w-5" />
                </Link>
              ) : null}

              <button type="button" onClick={() => { setAnswers([]); setNote("") }} className="type-label inline-flex min-h-11 items-center gap-ds-xs self-start underline underline-offset-4 hover:no-underline">
                <RotateCcw className="h-4 w-4" /> Take it again
              </button>
            </div>
          </section>
        )}
      </main>
    </Shell>
  )
}
