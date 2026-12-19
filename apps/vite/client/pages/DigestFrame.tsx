import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { ArrowRight, Camera, Check, Copy, ImageDown } from "lucide-react"
import { Shell } from "@/components/Shell"
import { DigestNav } from "@/components/digest/DigestNav"
import { current, eventPath, todayISO, type EventItem } from "@/lib/data"
import { BODY_FONT, DISPLAY_FONT, companionMonth, drawCover, loadImage, monthEvents, roundRect, sharePicture, shortDay, shrinkPhoto, themeColors, wrapLines } from "@/lib/companion"
import { TW_DOMAIN, TW_HANDLE } from "@/lib/games"
import { seo } from "@/lib/seoCore"
import { useMeta } from "@/lib/useMeta"

const W = 1080
const H = 1920

/** Draws the "I was there" frame into the given canvas (1080 × 1920, Story size). */
function drawFrame(canvas: HTMLCanvasElement, e: EventItem | undefined, img: HTMLImageElement | null) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  const c = themeColors()
  const pad = 72
  ctx.textAlign = "left"
  ctx.textBaseline = "alphabetic"
  ctx.fillStyle = c.ink
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = c.gold
  ctx.fillRect(0, 0, W, 20)
  ctx.font = `700 36px ${BODY_FONT}`
  ctx.fillText("ADD YOURS", pad, 130)
  ctx.fillStyle = c.paper
  ctx.font = `800 150px ${DISPLAY_FONT}`
  ctx.fillText("I WAS THERE", pad, 280)

  const px = pad
  const py = 340
  const pw = W - pad * 2
  const ph = 1170
  ctx.save()
  roundRect(ctx, px, py, pw, ph, 36)
  ctx.clip()
  if (img) drawCover(ctx, img, px, py, pw, ph)
  else {
    ctx.fillStyle = c.mutedInk
    ctx.fillRect(px, py, pw, ph)
    ctx.fillStyle = c.paper
    ctx.font = `800 80px ${DISPLAY_FONT}`
    ctx.textAlign = "center"
    ctx.fillText("YOUR PHOTO", W / 2, py + ph / 2)
    ctx.textAlign = "left"
  }
  ctx.restore()
  ctx.lineWidth = 12
  ctx.strokeStyle = c.gold
  roundRect(ctx, px, py, pw, ph, 36)
  ctx.stroke()

  // Tilted badge on the photo
  ctx.save()
  ctx.translate(W - pad - 250, py + ph - 70)
  ctx.rotate(-0.06)
  ctx.fillStyle = c.gold
  roundRect(ctx, -230, -42, 460, 84, 42)
  ctx.fill()
  ctx.fillStyle = c.goldInk
  ctx.font = `700 30px ${BODY_FONT}`
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText(e ? `THIS WEEK IN BLK AZ · ${shortDay(e.date).toUpperCase()}` : "THIS WEEK IN BLK AZ", 0, 2)
  ctx.restore()
  ctx.textAlign = "left"
  ctx.textBaseline = "alphabetic"

  ctx.fillStyle = c.paper
  ctx.font = `800 80px ${DISPLAY_FONT}`
  const lines = wrapLines(ctx, (e?.title ?? "Pick your event").toUpperCase(), W - pad * 2, 2)
  lines.forEach((l, i) => ctx.fillText(l, pad, 1620 + i * 78))
  if (e) {
    ctx.fillStyle = c.gold
    ctx.font = `600 32px ${BODY_FONT}`
    ctx.fillText(wrapLines(ctx, `${e.venue}, ${e.city}`.toUpperCase(), W - pad * 2, 1)[0], pad, 1620 + lines.length * 78 + 10)
  }
  ctx.fillStyle = c.paper
  ctx.font = `700 34px ${BODY_FONT}`
  ctx.fillText(`TAG ${TW_HANDLE}`, pad, 1870)
  ctx.textAlign = "right"
  ctx.fillStyle = c.mutedInk
  ctx.font = `600 28px ${BODY_FONT}`
  ctx.fillText(TW_DOMAIN, W - pad, 1870)
  ctx.textAlign = "left"
}

/** Add Yours: a branded "I was there" frame. The photo is only used on this page and never leaves the phone. */
export default function DigestFrame() {
  const meta = seo.frame()
  useMeta(meta.title, meta.description, undefined, { path: meta.path })
  const [params] = useSearchParams()
  const month = useMemo(companionMonth, [])
  const today = todayISO()
  const options = useMemo(() => {
    const list = monthEvents(month)
    const asked = current.events.find((e) => e.slug === params.get("event"))
    return asked && !list.some((e) => e.slug === asked.slug) ? [asked, ...list] : list
  }, [month, params])
  const [slug, setSlug] = useState(() => params.get("event") || [...options].reverse().find((e) => e.date <= today)?.slug || options[0]?.slug || "")
  const e = options.find((x) => x.slug === slug)
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState("")
  const [error, setError] = useState("")
  const [copied, setCopied] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let live = true
    const draw = async () => {
      await document.fonts?.ready
      if (live && canvas.current) drawFrame(canvas.current, e, photo)
    }
    draw()
    return () => {
      live = false
    }
  }, [e, photo])

  const pick = async (ev: ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0]
    ev.target.value = ""
    if (!file) return
    setError("")
    try {
      const img = await loadImage(await shrinkPhoto(file, 1400))
      if (!img) throw new Error("That file didn't open as a photo. Try a different one.")
      setPhoto(img)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  const save = async () => {
    if (!canvas.current) return
    setBusy(true)
    setError("")
    try {
      const how = await sharePicture(canvas.current, `i-was-there-${e?.slug ?? "event"}.png`, "I was there")
      setNote(how === "saved" ? "Saved to your downloads. Post it to your Story and tag us." : "")
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const copyTag = async () => {
    try {
      await navigator.clipboard.writeText(TW_HANDLE)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <Shell>
      <DigestNav />
      <main className="mx-auto max-w-[1400px] px-ds-md pb-ds-xl pt-ds-xl md:px-ds-xl md:pt-ds-2xl">
        <header className="grid gap-ds-md border-b-2 border-foreground pb-ds-lg lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="type-mono text-muted-foreground">This Week in Black Arizona</p>
            <h1 className="type-display mt-ds-xs text-[56px] uppercase md:text-[104px]">Add Yours</h1>
          </div>
          <p className="type-body text-muted-foreground lg:col-span-5">{`Went to something? Put your photo in our frame and tag ${TW_HANDLE}.`}</p>
        </header>

        {options.length === 0 ? null : (
          <div className="mt-ds-xl grid gap-ds-lg lg:grid-cols-12 lg:items-start lg:gap-ds-xl">
            <div className="order-2 lg:order-1 lg:col-span-5">
              <canvas ref={canvas} width={W} height={H} aria-label={`Frame preview for ${e?.title ?? "your event"}`} className="mx-auto block aspect-[9/16] w-full max-w-[420px] rounded-xl border-2 border-foreground bg-primary" />
            </div>

            <div className="order-1 flex flex-col gap-ds-md lg:order-2 lg:col-span-7">
              <section aria-labelledby="fr-1" className="rounded-xl border-2 border-foreground p-ds-md md:p-ds-lg">
                <h2 id="fr-1" className="type-label uppercase text-muted-foreground">1. Which event?</h2>
                <div className="ds-field mt-ds-sm">
                  <label htmlFor="fr-event" className="ds-field-label">Event</label>
                  <select id="fr-event" value={slug} onChange={(ev) => setSlug(ev.target.value)} className="ds-input min-h-12">
                    {options.map((x) => (
                      <option key={x.slug} value={x.slug}>{`${shortDay(x.date)} · ${x.title}`}</option>
                    ))}
                  </select>
                </div>
                {e ? (
                  <Link to={eventPath(e)} className="type-label mt-ds-sm inline-flex min-h-11 items-center gap-ds-xs underline underline-offset-4 hover:no-underline">
                    See the event <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : null}
              </section>

              <section aria-labelledby="fr-2" className="rounded-xl border-2 border-foreground p-ds-md md:p-ds-lg">
                <h2 id="fr-2" className="type-label uppercase text-muted-foreground">2. Your photo</h2>
                <input ref={input} type="file" accept="image/*" onChange={pick} className="sr-only" tabIndex={-1} aria-hidden="true" />
                <button type="button" onClick={() => input.current?.click()} className="ds-button ds-button-primary mt-ds-sm min-h-14 w-full px-ds-lg sm:w-auto">
                  <Camera className="h-5 w-5" />
                  {photo ? "Use a different photo" : "Add your photo"}
                </button>
              </section>

              <section aria-labelledby="fr-3" className="rounded-xl bg-muted p-ds-md md:p-ds-lg">
                <h2 id="fr-3" className="type-label uppercase text-muted-foreground">3. Post it</h2>
                <div className="mt-ds-sm flex flex-col gap-ds-sm sm:flex-row sm:flex-wrap">
                  <button type="button" disabled={busy} onClick={save} className="ds-button min-h-14 bg-accent px-ds-lg text-accent-foreground hover:bg-primary hover:text-primary-foreground disabled:opacity-60">
                    <ImageDown className="h-5 w-5" />
                    {busy ? "Making it…" : "Save it for your Story"}
                  </button>
                  <button type="button" onClick={copyTag} className="ds-button ds-button-secondary min-h-14 px-ds-lg hover:bg-primary hover:text-primary-foreground">
                    {copied ? <Check className="h-5 w-5 text-success" /> : <Copy className="h-5 w-5" />}
                    {copied ? "Copied" : `Copy ${TW_HANDLE}`}
                  </button>
                </div>
                <p className="type-caption mt-ds-sm text-muted-foreground">In Instagram, add the Add Yours sticker.</p>
                {note ? <p className="type-label mt-ds-sm rounded-lg border-l-4 border-success bg-background px-ds-md py-ds-sm" role="status">{note}</p> : null}
                {error ? <p className="type-label mt-ds-sm rounded-md border-2 border-foreground bg-background px-ds-sm py-ds-xs text-foreground" role="alert">{error}</p> : null}
              </section>

              <Link to="/month-ahead/passport" className="group flex min-h-16 items-center justify-between gap-ds-md rounded-xl border-2 border-foreground px-ds-md hover:bg-primary hover:text-primary-foreground">
                <span className="type-label text-[16px]">Stamp it in your passport too</span>
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        )}
      </main>
    </Shell>
  )
}
