import type { EventItem } from "@/lib/data"
import { BODY_FONT, DISPLAY_FONT, drawCover, loadImage, roundRect, shortDay, themeColors, wrapLines } from "@/lib/companion"

export type Stamp = { at: string; photo?: string }

/** Draws the passport as one tall picture for sharing (1080px wide, at least 1350px tall). */
export async function drawPassport(opts: { month: string; name: string; events: EventItem[]; stamps: Record<string, Stamp> }) {
  await document.fonts?.ready
  const c = themeColors()
  const { events, stamps } = opts
  const W = 1080
  const pad = 60
  const cols = 4
  const gap = 24
  const cell = (W - pad * 2 - gap * (cols - 1)) / cols
  const rowH = cell + 84
  const rows = Math.max(1, Math.ceil(events.length / cols))
  const top = 330
  const H = Math.max(1350, top + rows * rowH + 150)

  const canvas = document.createElement("canvas")
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext("2d")!

  ctx.fillStyle = c.paper
  ctx.fillRect(0, 0, W, H)

  // Cover band
  ctx.fillStyle = c.ink
  ctx.fillRect(0, 0, W, 280)
  ctx.fillStyle = c.paper
  ctx.font = `800 128px ${DISPLAY_FONT}`
  ctx.textBaseline = "alphabetic"
  ctx.fillText("PASSPORT", pad, 150)
  ctx.fillStyle = c.gold
  ctx.font = `700 34px ${BODY_FONT}`
  ctx.fillText(`BLACK ARIZONA · ${opts.month.toUpperCase()}`, pad, 205)
  ctx.fillStyle = c.paper
  ctx.font = `400 28px ${BODY_FONT}`
  ctx.fillText(opts.name ? `Holder: ${opts.name}` : "Holder: ____________", pad, 250)

  const done = events.filter((e) => stamps[e.slug]).length
  ctx.textAlign = "right"
  ctx.fillStyle = c.gold
  ctx.font = `800 120px ${DISPLAY_FONT}`
  ctx.fillText(`${done}/${events.length}`, W - pad, 150)
  ctx.fillStyle = c.paper
  ctx.font = `600 28px ${BODY_FONT}`
  ctx.fillText("events stamped", W - pad, 195)
  ctx.textAlign = "left"

  const photos = await Promise.all(events.map((e) => (stamps[e.slug]?.photo ? loadImage(stamps[e.slug].photo!) : Promise.resolve(null))))

  events.forEach((e, i) => {
    const x = pad + (i % cols) * (cell + gap)
    const y = top + Math.floor(i / cols) * rowH
    const s = stamps[e.slug]
    const img = photos[i]

    if (s) {
      ctx.save()
      roundRect(ctx, x, y, cell, cell, 20)
      ctx.clip()
      if (img) drawCover(ctx, img, x, y, cell, cell)
      else {
        ctx.fillStyle = c.ink
        ctx.fillRect(x, y, cell, cell)
      }
      ctx.restore()
      ctx.lineWidth = 8
      ctx.strokeStyle = c.green
      roundRect(ctx, x + 4, y + 4, cell - 8, cell - 8, 18)
      ctx.stroke()
      // Stamp mark
      ctx.save()
      ctx.translate(x + cell / 2, y + cell - 44)
      ctx.rotate(-0.08)
      ctx.fillStyle = c.green
      roundRect(ctx, -cell / 2 + 18, -22, cell - 36, 44, 22)
      ctx.fill()
      ctx.fillStyle = c.greenInk
      ctx.font = `700 20px ${BODY_FONT}`
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(`BEEN THERE · ${shortDay(e.date).toUpperCase()}`, 0, 1)
      ctx.restore()
    } else {
      ctx.setLineDash([10, 8])
      ctx.lineWidth = 3
      ctx.strokeStyle = c.mutedInk
      roundRect(ctx, x + 2, y + 2, cell - 4, cell - 4, 20)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = c.mutedInk
      ctx.font = `700 22px ${BODY_FONT}`
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(shortDay(e.date).toUpperCase(), x + cell / 2, y + cell / 2)
    }
    ctx.textAlign = "left"
    ctx.textBaseline = "top"
    ctx.fillStyle = c.ink
    ctx.font = `700 22px ${BODY_FONT}`
    wrapLines(ctx, e.title, cell, 2).forEach((line, li) => ctx.fillText(line, x, y + cell + 12 + li * 26))
    ctx.textBaseline = "alphabetic"
  })

  ctx.fillStyle = c.ink
  ctx.fillRect(0, H - 90, W, 90)
  ctx.fillStyle = c.paper
  ctx.font = `600 28px ${BODY_FONT}`
  ctx.fillText("My month in Black Arizona", pad, H - 34)
  ctx.textAlign = "right"
  ctx.fillStyle = c.gold
  ctx.fillText("blkinaz.com/month-ahead", W - pad, H - 34)
  ctx.textAlign = "left"
  return canvas
}
