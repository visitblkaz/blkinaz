import { dirPath, type EventItem, eventPath } from "@/lib/data"
import { BODY_FONT, DISPLAY_FONT, drawCover, loadImage, roundRect, shortDay, themeColors, wrapLines } from "@/lib/companion"

export type Square = { id: string; title: string; sub: string; kind: "event" | "thing" | "free"; to?: string }
export type Mark = { photo?: string }
export const FREE_ID = "free"
export const CENTER = 12

/** Things to do any time in the month. They fill the card when there aren't 24 events. */
const THINGS: Square[] = [
  { id: "x-restaurant", title: "Eat at a Black-owned restaurant", sub: "Any day this month", kind: "thing", to: dirPath("restaurants") },
  { id: "x-cut", title: "Get a cut or a style at a Black-owned shop", sub: "Any day this month", kind: "thing", to: dirPath("barbers") },
  { id: "x-church", title: "Go to a Sunday service", sub: "Any Sunday", kind: "thing", to: dirPath("churches") },
  { id: "x-friend", title: "Bring a friend who's new to Arizona", sub: "To any event", kind: "thing" },
  { id: "x-shop", title: "Buy something from a Black-owned shop", sub: "Any day this month", kind: "thing", to: dirPath("retail") },
  { id: "x-newcity", title: "Go to an event in a different city", sub: "Not the one you live in", kind: "thing", to: "/events" },
  { id: "x-kids", title: "Take the kids to something", sub: "Any day this month", kind: "thing", to: "/kids" },
  { id: "x-music", title: "Hear live music", sub: "Any night this month", kind: "thing", to: "/events/concerts" },
  { id: "x-volunteer", title: "Volunteer somewhere", sub: "Any day this month", kind: "thing", to: "/events/community" },
  { id: "x-dance", title: "Dance at a day party", sub: "Any weekend", kind: "thing", to: "/events/social" },
  { id: "x-meet", title: "Meet someone new at a mixer", sub: "Any day this month", kind: "thing", to: "/events/business" },
  { id: "x-dish", title: "Try a dish you've never had", sub: "Anywhere Black-owned", kind: "thing", to: dirPath("restaurants") },
  { id: "x-sunset", title: "Watch an Arizona sunset with people you love", sub: "Any evening", kind: "thing" },
  { id: "x-submit", title: "Send in an event we missed", sub: "Takes two minutes", kind: "thing", to: "/submit" },
  { id: "x-email", title: "Get the weekly email", sub: "Free", kind: "thing", to: "/porch" },
  { id: "x-greek", title: "Catch a step show or a Greek event", sub: "Any day this month", kind: "thing", to: "/events/greek" },
  { id: "x-health", title: "Book a checkup with a Black doctor", sub: "Any day this month", kind: "thing", to: dirPath("health") },
  { id: "x-photo", title: "Take a group photo at an event", sub: "Then add it here", kind: "thing" },
  { id: "x-tag", title: "Tell a friend about BLK in AZ", sub: "Any day this month", kind: "thing" },
  { id: "x-market", title: "Shop a pop-up market", sub: "Any weekend", kind: "thing", to: "/events/business" },
]

export const freeSquare: Square = { id: FREE_ID, title: "BLK in AZ", sub: "Free square", kind: "free" }

/** Every square that could go on this month's card: the month's events first, then things to do. */
export function squarePool(events: EventItem[]): Square[] {
  return [
    ...events.map((e) => ({ id: `e-${e.slug}`, title: e.title, sub: `${shortDay(e.date)} · ${e.city}`, kind: "event" as const, to: eventPath(e) })),
    ...THINGS,
  ]
}

const shuffle = <T,>(list: T[]) => {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** A new card: up to 16 of the month's events, filled to 24 with things to do, shuffled, free square in the middle. */
export function newCardOrder(pool: Square[]): string[] {
  const events = shuffle(pool.filter((s) => s.kind === "event")).slice(0, 16)
  const things = shuffle(pool.filter((s) => s.kind === "thing")).slice(0, 24 - events.length)
  const ids = shuffle([...events, ...things]).map((s) => s.id)
  ids.splice(CENTER, 0, FREE_ID)
  return ids
}

export const LINES: number[][] = [
  ...[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4].map((c) => r * 5 + c)),
  ...[0, 1, 2, 3, 4].map((c) => [0, 1, 2, 3, 4].map((r) => r * 5 + c)),
  [0, 6, 12, 18, 24],
  [4, 8, 12, 16, 20],
]

/** The lines that are complete, given which squares are marked (the free square always counts). */
export const wonLines = (order: string[], marks: Record<string, Mark>) => LINES.filter((line) => line.every((i) => order[i] === FREE_ID || !!marks[order[i]]))

/** Draws the bingo card as a 1080×1350 picture for sharing. */
export async function drawBingo(opts: { month: string; squares: Square[]; marks: Record<string, Mark> }) {
  await document.fonts?.ready
  const c = themeColors()
  const W = 1080
  const H = 1350
  const pad = 60
  const gap = 12
  const cell = (W - pad * 2 - gap * 4) / 5
  const top = 290
  const order = opts.squares.map((s) => s.id)
  const lines = wonLines(order, opts.marks)
  const inLine = new Set(lines.flat())
  const marked = opts.squares.filter((s) => s.kind !== "free" && opts.marks[s.id]).length

  const canvas = document.createElement("canvas")
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext("2d")!
  ctx.fillStyle = c.paper
  ctx.fillRect(0, 0, W, H)

  ctx.fillStyle = c.ink
  ctx.fillRect(0, 0, W, 250)
  ctx.fillStyle = c.paper
  ctx.font = `800 150px ${DISPLAY_FONT}`
  ctx.fillText("BINGO", pad, 160)
  ctx.fillStyle = c.gold
  ctx.font = `700 32px ${BODY_FONT}`
  ctx.fillText(`BLACK ARIZONA · ${opts.month.toUpperCase()}`, pad, 212)
  ctx.textAlign = "right"
  ctx.font = `800 96px ${DISPLAY_FONT}`
  ctx.fillText(lines.length ? `${lines.length} BINGO${lines.length > 1 ? "S" : ""}` : `${marked}/24`, W - pad, 150)
  ctx.fillStyle = c.paper
  ctx.font = `600 28px ${BODY_FONT}`
  ctx.fillText(lines.length ? `${marked} of 24 squares` : "squares marked", W - pad, 200)
  ctx.textAlign = "left"

  const photos = await Promise.all(opts.squares.map((s) => (opts.marks[s.id]?.photo ? loadImage(opts.marks[s.id].photo!) : Promise.resolve(null))))

  opts.squares.forEach((s, i) => {
    const x = pad + (i % 5) * (cell + gap)
    const y = top + Math.floor(i / 5) * (cell + gap)
    const m = opts.marks[s.id]
    const img = photos[i]
    ctx.save()
    roundRect(ctx, x, y, cell, cell, 14)
    ctx.clip()
    if (s.kind === "free") ctx.fillStyle = c.gold
    else if (m) ctx.fillStyle = c.ink
    else ctx.fillStyle = c.muted
    ctx.fillRect(x, y, cell, cell)
    if (img) {
      drawCover(ctx, img, x, y, cell, cell)
      const g = ctx.createLinearGradient(0, y, 0, y + cell)
      g.addColorStop(0.35, "rgba(0,0,0,0)")
      g.addColorStop(1, "rgba(0,0,0,0.8)")
      ctx.fillStyle = g
      ctx.fillRect(x, y, cell, cell)
    }
    ctx.restore()

    const light = s.kind !== "free" && !!m
    ctx.fillStyle = s.kind === "free" ? c.goldInk : light ? c.paper : c.ink
    ctx.textBaseline = "top"
    if (s.kind === "free") {
      ctx.textAlign = "center"
      ctx.font = `800 52px ${DISPLAY_FONT}`
      ctx.fillText("FREE", x + cell / 2, y + cell / 2 - 46)
      ctx.font = `700 22px ${BODY_FONT}`
      ctx.fillText("BLK in AZ", x + cell / 2, y + cell / 2 + 12)
      ctx.textAlign = "left"
    } else {
      ctx.font = `700 21px ${BODY_FONT}`
      const ls = wrapLines(ctx, s.title, cell - 24, img ? 3 : 5)
      const startY = img ? y + cell - 14 - ls.length * 24 : y + 14
      ls.forEach((line, li) => ctx.fillText(line, x + 12, startY + li * 24))
    }
    ctx.textBaseline = "alphabetic"

    if (m && s.kind !== "free") {
      ctx.fillStyle = c.green
      ctx.beginPath()
      ctx.arc(x + cell - 26, y + 26, 18, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = c.greenInk
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(x + cell - 34, y + 26)
      ctx.lineTo(x + cell - 28, y + 33)
      ctx.lineTo(x + cell - 17, y + 19)
      ctx.stroke()
    }
    if (inLine.has(i)) {
      ctx.strokeStyle = c.gold
      ctx.lineWidth = 8
      roundRect(ctx, x + 4, y + 4, cell - 8, cell - 8, 12)
      ctx.stroke()
    }
  })

  ctx.fillStyle = c.ink
  ctx.font = `600 28px ${BODY_FONT}`
  ctx.fillText("My month in Black Arizona", pad, H - 34)
  ctx.textAlign = "right"
  ctx.fillText("blkinaz.com/month-ahead", W - pad, H - 34)
  ctx.textAlign = "left"
  return canvas
}
