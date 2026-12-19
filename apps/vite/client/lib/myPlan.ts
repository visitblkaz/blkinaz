import { useSyncExternalStore } from "react"
import { current, type EventItem, type Listing } from "@/lib/data"
import { eventPath, listingPath } from "@/lib/seoCore"

/* ================================================================== */
/* My plan: places and events the visitor chose, in the order they     */
/* set. Saved on this device only. No account, nothing is sent to us.  */
/* ================================================================== */

export type PlanKind = "event" | "place" | "spot" | "heading"
export type PlanItem = {
  id: string
  kind: PlanKind
  title: string
  /** Short line under the title: date and time, or category and city. */
  sub?: string
  /** Page on this site. */
  to?: string
  /** Outside website, for places that aren't in the directory. */
  href?: string
  /** Events only (YYYY-MM-DD). */
  date?: string
  slug?: string
}

const KEY = "blkinaz-my-plan"
const CHANGED = "blkinaz-my-plan-changed"
let cache: PlanItem[] | null = null

/** Picks up events saved by the older month-by-month plan, once. */
function migrate(): PlanItem[] {
  const out: PlanItem[] = []
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (!k || !/^blkinaz-plan-\d{4}-\d{2}$/.test(k)) continue
      const slugs = JSON.parse(localStorage.getItem(k) || "[]") as string[]
      for (const s of slugs) {
        const e = current.events.find((x) => x.slug === s)
        if (e && !out.some((o) => o.id === `event:${s}`)) out.push(eventItem(e))
      }
    }
  } catch {
    /* nothing to bring over */
  }
  return out
}

function read(): PlanItem[] {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(KEY)
    cache = raw ? (JSON.parse(raw) as PlanItem[]) : migrate()
  } catch {
    cache = []
  }
  return cache
}

/** Saves the plan. Returns false if the phone is out of room. */
function write(next: PlanItem[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    return false
  }
  cache = next
  window.dispatchEvent(new Event(CHANGED))
  return true
}

function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null
      cb()
    }
  }
  window.addEventListener(CHANGED, cb)
  window.addEventListener("storage", onStorage)
  return () => {
    window.removeEventListener(CHANGED, cb)
    window.removeEventListener("storage", onStorage)
  }
}

const EMPTY: PlanItem[] = []
export const usePlanItems = () => useSyncExternalStore(subscribe, read, () => EMPTY)
export const inPlan = (items: PlanItem[], id: string) => items.some((i) => i.id === id)

export const addToPlan = (item: PlanItem) => (inPlan(read(), item.id) ? true : write([...read(), item]))
export const removeFromPlan = (id: string) => write(read().filter((i) => i.id !== id))
export const clearPlan = () => write([])
export function movePlanItem(id: string, by: -1 | 1) {
  const list = [...read()]
  const i = list.findIndex((x) => x.id === id)
  const j = i + by
  if (i < 0 || j < 0 || j >= list.length) return true
  ;[list[i], list[j]] = [list[j], list[i]]
  return write(list)
}
export function addHeading(title: string) {
  const t = title.trim().slice(0, 60)
  if (!t) return true
  return write([...read(), { id: `heading:${Date.now().toString(36)}`, kind: "heading", title: t }])
}

/* ---------------- Turning site things into plan items ---------------- */

const day = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" })

export const eventItem = (e: EventItem): PlanItem => ({
  id: `event:${e.slug}`,
  kind: "event",
  title: e.title,
  sub: `${day(e.date)} · ${e.start} · ${e.venue}, ${e.city}`,
  to: eventPath(e),
  date: e.date,
  slug: e.slug,
})

export const placeItem = (l: Listing, catLabel: string): PlanItem => ({
  id: `place:${l.slug}`,
  kind: "place",
  title: l.name,
  sub: `${catLabel} · ${l.address ?? l.city}`,
  to: listingPath(l),
  slug: l.slug,
})

/** A place from the visitor guide that isn't in the directory (a resort, a park, a day trip). */
export const spotItem = (s: { id: string; title: string; sub?: string; href?: string }): PlanItem => ({
  id: `spot:${s.id}`,
  kind: "spot",
  title: s.title,
  sub: s.sub,
  href: s.href,
})
