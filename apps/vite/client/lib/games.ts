import { current, startMinutes, type EventItem, type Listing } from "@/lib/data"
import { companionMonth, monthEvents, themeColors } from "@/lib/companion"
import { SITE_URL, azToday, eventPath, listingPath } from "@/lib/seoCore"

/* Shared pieces for the Play games: Weekend Bracket, Build Your Lineup, Which Weekend Are You? and the Add Yours frame. */
/* Every pick comes from the data files. Nothing is made up. */

/** Instagram handle for This Week in Black Arizona. */
export const TW_HANDLE = "@thisweekinblkaz"
export const TW_DOMAIN = "thisweekinblackarizona.com"

const addDays = (iso: string, n: number) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10)
/** Monday of the week that holds `iso`. */
export const mondayOf = (iso: string) => {
  const dow = new Date(`${iso}T12:00:00Z`).getUTCDay()
  return addDays(iso, -((dow + 6) % 7))
}
export const weekDay = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" })
export const dayName = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" })
export const isSunday = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay() === 0
export { addDays }

export type WeekSet = {
  month: string
  /** Monday of this week (YYYY-MM-DD). */
  start: string
  /** Sunday of this week. */
  end: string
  /** This week's events first, then the month's next events if the week is short. */
  events: EventItem[]
  /** How many of `events` are actually in this week. */
  inWeek: number
}

/**
 * The week's events from the data files (Monday to Sunday, Arizona time).
 * If the week has fewer than `min`, it adds the month's next real events, then earlier ones.
 * January 2027 stays empty until it has events: companionMonth() falls back to the sample month.
 */
export function weekEvents(min = 8): WeekSet {
  const month = companionMonth()
  const today = azToday()
  const pool = monthEvents(month)
  let start = mondayOf(today)
  if (!pool.some((e) => e.date >= start && e.date <= addDays(start, 6)) && pool.length) {
    const next = pool.find((e) => e.date >= today) ?? pool[0]
    start = mondayOf(next.date)
  }
  const end = addDays(start, 6)
  const week = pool.filter((e) => e.date >= start && e.date <= end)
  const later = pool.filter((e) => e.date > end)
  const earlier = pool.filter((e) => e.date < start).reverse()
  const events = week.length >= min ? week : [...week, ...later, ...earlier].slice(0, Math.max(min, week.length))
  return { month, start, end, events, inWeek: week.length }
}

export const eventUrl = (e: EventItem) => `${SITE_URL}${eventPath(e)}`
export const listingUrl = (l: Listing) => `${SITE_URL}${listingPath(l)}`
export const shortUrl = (url: string) => url.replace(/^https?:\/\//, "")
export const listingsIn = (cats: string[]): Listing[] => current.listings.filter((l) => cats.includes(l.category))
export const isLate = (e: EventItem) => startMinutes(e.start) >= 19 * 60

/* ---------------- Drawing ---------------- */

export function newCanvas(w: number, h: number) {
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")!
  return { canvas, ctx, c: themeColors() }
}

/** Draws `text` with letters spaced out (canvas has no letter-spacing everywhere yet). */
export function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, gap: number) {
  let cx = x
  for (const ch of text) {
    ctx.fillText(ch, cx, y)
    cx += ctx.measureText(ch).width + gap
  }
}
