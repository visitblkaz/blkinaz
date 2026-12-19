import type { EventItem } from "@/lib/data"
import { BODY_FONT, DISPLAY_FONT, roundRect, wrapLines } from "@/lib/companion"
import { TW_DOMAIN, TW_HANDLE, addDays, eventUrl, newCanvas, shortUrl, weekDay } from "@/lib/games"

export type Match = { id: string; round: number; a?: EventItem; b?: EventItem; day: string; winner?: EventItem }

/** Featured events first, then one from each category in turn, so the bracket isn't all one kind of thing. */
function spread(list: EventItem[]): EventItem[] {
  const out = list.filter((e) => e.featured)
  const groups = new Map<string, EventItem[]>()
  for (const e of list.filter((x) => !x.featured)) groups.set(e.category, [...(groups.get(e.category) ?? []), e])
  while (Array.from(groups.values()).some((g) => g.length)) {
    for (const g of groups.values()) {
      const next = g.shift()
      if (next) out.push(next)
    }
  }
  return out
}

/** The week's own events are seeded ahead of any added from later in the month. */
export const seedEvents = (events: EventItem[], inWeek: number) => [...spread(events.slice(0, inWeek)), ...spread(events.slice(inWeek))].slice(0, 8)

export const bracketSize = (n: number) => (n >= 8 ? 8 : n >= 4 ? 4 : n >= 2 ? 2 : 0)

/** 1 v 8, 4 v 5, 2 v 7, 3 v 6. */
const FIELD: Record<number, number[]> = { 8: [0, 7, 3, 4, 1, 6, 2, 5], 4: [0, 3, 1, 2], 2: [0, 1] }
/** Days after Monday each matchup runs. The final is always Friday. */
const DAYS: Record<number, number[][]> = { 8: [[0, 0, 1, 1], [2, 3], [4]], 4: [[1, 2], [4]], 2: [[4]] }
const NAMES: Record<number, string[]> = { 8: ["First round", "Semifinals", "Final"], 4: ["Semifinals", "Final"], 2: ["Final"] }
export const roundNames = (size: number) => NAMES[size] ?? []

export function buildBracket(seeds: EventItem[], monday: string, winners: Record<string, string>): Match[][] {
  const size = bracketSize(seeds.length)
  if (!size) return []
  let entrants: (EventItem | undefined)[] = FIELD[size].map((i) => seeds[i])
  return DAYS[size].map((days, r) => {
    const matches = days.map((d, m) => {
      const a = entrants[m * 2]
      const b = entrants[m * 2 + 1]
      const id = `r${r}m${m}`
      const w = winners[id]
      const winner = a && w === a.slug ? a : b && w === b.slug ? b : undefined
      return { id, round: r, a, b, day: addDays(monday, d), winner }
    })
    entrants = matches.map((m) => m.winner)
    return matches
  })
}

const meta = (e: EventItem) => `${weekDay(e.date)} · ${e.start} · ${e.city}`.toUpperCase()

/** Story-size poll template (1080 × 1920). The middle is left clear for the poll sticker. */
export async function drawPollStory(m: Match, roundName: string) {
  await document.fonts?.ready
  const { canvas, ctx, c } = newCanvas(1080, 1920)
  const pad = 72
  const W = 1080
  ctx.fillStyle = c.paper
  ctx.fillRect(0, 0, W, 1920)
  ctx.fillStyle = c.ink
  ctx.fillRect(0, 0, W, 340)
  ctx.fillStyle = c.paper
  ctx.font = `800 120px ${DISPLAY_FONT}`
  ctx.fillText("WEEKEND BRACKET", pad, 180)
  ctx.fillStyle = c.gold
  ctx.font = `700 38px ${BODY_FONT}`
  ctx.fillText(`${roundName} · ${weekDay(m.day)}`.toUpperCase(), pad, 260)

  ctx.fillStyle = c.ink
  ctx.font = `800 150px ${DISPLAY_FONT}`
  ctx.fillText("WHICH ONE?", pad, 520)

  const box = (e: EventItem | undefined, y: number, filled: boolean, tag: string) => {
    const h = 400
    roundRect(ctx, pad, y, W - pad * 2, h, 36)
    if (filled) {
      ctx.fillStyle = c.ink
      ctx.fill()
    } else {
      ctx.lineWidth = 8
      ctx.strokeStyle = c.ink
      ctx.stroke()
    }
    ctx.fillStyle = c.gold
    ctx.font = `800 64px ${DISPLAY_FONT}`
    ctx.fillText(tag, pad + 48, y + 100)
    ctx.fillStyle = filled ? c.paper : c.ink
    ctx.font = `800 84px ${DISPLAY_FONT}`
    const lines = wrapLines(ctx, (e?.title ?? "TBD").toUpperCase(), W - pad * 2 - 96, 2)
    lines.forEach((l, i) => ctx.fillText(l, pad + 48, y + 196 + i * 84))
    if (e) {
      ctx.fillStyle = filled ? c.gold : c.mutedInk
      ctx.font = `600 32px ${BODY_FONT}`
      ctx.fillText(wrapLines(ctx, meta(e), W - pad * 2 - 96, 1)[0], pad + 48, y + h - 48)
    }
  }
  box(m.a, 580, true, "A")
  box(m.b, 1300, false, "B")

  ctx.fillStyle = c.ink
  ctx.font = `700 36px ${BODY_FONT}`
  ctx.fillText(TW_HANDLE, pad, 1830)
  ctx.textAlign = "right"
  ctx.fillStyle = c.mutedInk
  ctx.font = `600 30px ${BODY_FONT}`
  ctx.fillText(TW_DOMAIN, W - pad, 1830)
  ctx.textAlign = "left"
  return canvas
}

/** Story-size result template (1080 × 1920) for the weekend pick. */
export async function drawResultStory(winner: EventItem, beat: EventItem[]) {
  await document.fonts?.ready
  const { canvas, ctx, c } = newCanvas(1080, 1920)
  const pad = 72
  const W = 1080
  ctx.fillStyle = c.ink
  ctx.fillRect(0, 0, W, 1920)
  ctx.fillStyle = c.gold
  ctx.fillRect(0, 0, W, 24)
  ctx.font = `700 40px ${BODY_FONT}`
  ctx.fillText("WEEKEND BRACKET · THE WINNER", pad, 180)

  ctx.fillStyle = c.paper
  ctx.font = `800 96px ${DISPLAY_FONT}`
  ctx.fillText("THIS WEEKEND'S PICK", pad, 300)

  ctx.font = `800 156px ${DISPLAY_FONT}`
  const lines = wrapLines(ctx, winner.title.toUpperCase(), W - pad * 2, 4)
  lines.forEach((l, i) => ctx.fillText(l, pad, 500 + i * 150))
  let y = 500 + lines.length * 150 + 10
  ctx.fillStyle = c.gold
  ctx.font = `600 40px ${BODY_FONT}`
  ctx.fillText(wrapLines(ctx, `${weekDay(winner.date)} · ${winner.start}`, W - pad * 2, 1)[0], pad, y)
  ctx.fillStyle = c.paper
  ctx.font = `400 38px ${BODY_FONT}`
  ctx.fillText(wrapLines(ctx, `${winner.venue}, ${winner.city}`, W - pad * 2, 1)[0], pad, y + 60)

  y += 170
  if (beat.length) {
    ctx.fillStyle = c.gold
    ctx.font = `700 30px ${BODY_FONT}`
    ctx.fillText("ON THE WAY IT BEAT", pad, y)
    ctx.fillStyle = c.paper
    ctx.font = `500 34px ${BODY_FONT}`
    beat.slice(0, 3).forEach((e, i) => ctx.fillText(wrapLines(ctx, e.title, W - pad * 2, 1)[0], pad, y + 60 + i * 52))
  }

  ctx.fillStyle = c.gold
  roundRect(ctx, pad, 1560, W - pad * 2, 150, 30)
  ctx.fill()
  ctx.fillStyle = c.goldInk
  ctx.font = `800 62px ${DISPLAY_FONT}`
  ctx.textAlign = "center"
  ctx.fillText(`GOING? TAG ${TW_HANDLE.toUpperCase()}`, W / 2, 1658)
  ctx.fillStyle = c.paper
  ctx.font = `600 30px ${BODY_FONT}`
  ctx.fillText(wrapLines(ctx, shortUrl(eventUrl(winner)), W - pad * 2, 1)[0], W / 2, 1810)
  ctx.textAlign = "left"
  return canvas
}
