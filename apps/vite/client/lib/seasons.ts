import { events, todayISO, type EventItem } from "@/lib/data"
import { doorHref } from "@/lib/doors"

/**
 * Seasonal spotlights on This Week in Black Arizona.
 * An event belongs to a season when its `season` field says so in events.json,
 * or when its title or description names the occasion and it falls in that month.
 */
export type SeasonId = "mlk" | "bhm" | "allstar"
export type Season = { id: SeasonId; title: string; short: string; path: string; month: number; heroImage?: string; heroAlt?: string; match: (e: EventItem) => boolean }

const monthOf = (iso: string) => Number(iso.slice(5, 7))
const text = (e: EventItem) => `${e.title} ${e.description}`

export const SEASONS: Record<SeasonId, Season> = {
  mlk: {
    id: "mlk",
    title: "MLK Weekend in Black Arizona",
    short: "MLK Weekend",
    path: "/events/mlk-weekend",
    month: 1,
    match: (e) => e.season === "mlk" || (monthOf(e.date) === 1 && /\bMLK\b|Martin Luther King/i.test(text(e))),
  },
  bhm: {
    id: "bhm",
    title: "Black History Month in Black Arizona",
    short: "Black History Month",
    path: "/events/black-history-month",
    month: 2,
    match: (e) => e.season === "bhm" || (monthOf(e.date) === 2 && /Black History/i.test(text(e))),
  },
  allstar: {
    id: "allstar",
    title: "All-Star Weekend in Black Arizona",
    short: "All-Star Weekend",
    path: "/events/all-star-weekend",
    month: 2,
    heroImage: "mercury-stock/allstar-phoenix-skyline.jpg",
    heroAlt: "The Phoenix skyline in golden light, mountains behind",
    match: (e) => e.season === "allstar" || /all-star/i.test(text(e)),
  },
}

export const SEASON_IDS: SeasonId[] = ["mlk", "bhm", "allstar"]

/** Upcoming events in a season (past events have already dropped off the site). */
export const seasonEvents = (id: SeasonId) => events.filter(SEASONS[id].match)

/** True during the season's month. */
export const inSeason = (id: SeasonId) => monthOf(todayISO()) === SEASONS[id].month

/** Seasons that are running now and have events listed. */
export const activeSeasons = () => SEASON_IDS.filter((id) => inSeason(id) && seasonEvents(id).length > 0)

/** Link to a season page on the This Week door (crosses domains in production). */
export const seasonHref = (id: SeasonId) => {
  const h = doorHref("thisweek")
  return h.internal ? { internal: true, to: SEASONS[id].path } : { internal: false, to: `${h.to.replace(/\/$/, "")}${SEASONS[id].path}` }
}
