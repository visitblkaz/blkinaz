import type { ComponentType } from "react"
import {
  Baby, Bank, Barbell, BookOpen, Briefcase, Camera, Car, Church, Coffee, Confetti, FilmSlate, Flower, ForkKnife, Globe, GraduationCap, Hammer,
  HandHeart, Heart, Leaf, Microphone, MusicNotes, Palette, Scissors, ShoppingBag, Sparkle, Star, Stethoscope, TShirt, Trophy, Users, Wine, Wrench,
} from "@phosphor-icons/react"

/** Any icon component the site uses (Phosphor or Lucide). */
export type AppIcon = ComponentType<{ className?: string; strokeWidth?: number }>
import { citySlug, inWeekend } from "@/lib/seoCore"
export { citySlug, eventPath, categoryPath, eventsCityPath, dirPath, cityPath, listingPath, WEEKEND_PATH, dirPhrase } from "@/lib/seoCore"

/* ================================================================== */
/* Data: apps/vite/data/*.json in the GitHub repo.                     */
/* The site is built from these files; the webmaster area (/admin)     */
/* edits the same files through GitHub.                                */
/*                                                                     */
/*   events.json                 EventItem[]                           */
/*   listings.json               Listing[]                             */
/*   kids.json                   KidsSpot[]                            */
/*   event-categories.json       RawEventCategory[]                    */
/*   directory-categories.json   RawDirCategory[]                      */
/*   cities.json                 CityInfo[]                            */
/*   site.json                   SiteContent (copy + Census figures)   */
/* ================================================================== */

export const DATA_FILES = {
  events: "events.json",
  listings: "listings.json",
  kidsSpots: "kids.json",
  eventCategories: "event-categories.json",
  dirCategories: "directory-categories.json",
  cities: "cities.json",
  content: "site.json",
} as const
export type DataKey = keyof typeof DATA_FILES

/* ---------------- Types ---------------- */

export type EventCategoryId = string
export type DirCategoryId = string
export type City = string

export type EventItem = {
  /** Sample entry: SAMPLE — NOT FOR LAUNCH. Never shown once the site is live. */
  placeholder?: boolean
  slug: string
  title: string
  category: EventCategoryId
  city: City
  venue: string
  address: string
  /** YYYY-MM-DD, Arizona local date */
  date: string
  start: string
  end: string
  description: string
  /** The one source link: the event's original page online (organizer or venue page, Eventbrite, Facebook event or Instagram flyer post). Never an aggregator. No link = no event page. */
  link: string
  /** How the source link is labeled on the event page. */
  linkLabel?: SourceLabel
  source: string
  lastVerified: string
  featured?: boolean
  organizer?: string
  kids?: boolean
  price: string
  /** Seasonal spotlight: "mlk" (MLK Weekend) or "bhm" (Black History Month). */
  season?: "mlk" | "bhm"
  /** Ages the event is meant for, e.g. "3–8". */
  ages?: string
}

export type Listing = {
  /** Sample entry: SAMPLE — NOT FOR LAUNCH. Never shown once the site is live. */
  placeholder?: boolean
  slug: string
  name: string
  category: DirCategoryId
  city: City
  address?: string
  website?: string
  social?: { label: string; url: string }[]
  description: string
  source: string
  /** Date the links were last clicked and worked. */
  lastVerified: string
  /** Result of the last link check. Only "working" listings show on the site. */
  linksStatus?: LinksStatus
  kids?: boolean
}

export type SourceLabel = "Event page" | "Tickets / event page" | "See the original post"
export const SOURCE_LABELS: SourceLabel[] = ["Event page", "Tickets / event page", "See the original post"]
export type LinksStatus = "working" | "down" | "unchecked"

/** Aggregators are never a source. */
export const AGGREGATOR = /phxsoul|allevents\.|eventbrite\.com\/d\/|evvnt|patch\.com\/.*\/calendar/i
const isUrl = (v?: string) => !!v && /^https?:\/\/\S+\.\S+/.test(v)

/** An event can have a page only when it is real and links to its original source. */
export const eventPublishable = (e: Pick<EventItem, "placeholder" | "link">) => !e.placeholder && isUrl(e.link) && !AGGREGATOR.test(e.link)
/** A listing shows only when it is real and its links were checked and worked. */
export const listingPublishable = (l: Pick<Listing, "placeholder" | "linksStatus">) => !l.placeholder && l.linksStatus === "working"

export type KidsSpot = { placeholder?: boolean; slug: string; name: string; city: City; kind: string; address?: string; website: string; description: string; ages: string; lastVerified: string }
export type CensusStat = { value: number; label: string; detail: string; source: string; format: "number" | "percent"; verified?: boolean }
export type EventCategory = { id: string; label: string; icon: AppIcon; iconName: string; blurb: string; order: number }
export type DirCategory = { id: string; label: string; icon: AppIcon; iconName: string; order: number; seoPhrase?: string }
export type CityInfo = { name: string; lat: number; lon: number; metro: boolean; side: "left" | "right"; order: number }
/** The five ways out of the BLK in AZ porch page (blkinaz.com), in the order they show. */
export type PorchRouteId = "thisweek" | "hub" | "directory" | "digest" | "submit"
export type PorchRoute = { id: PorchRouteId; title: string; blurb: string; show: boolean }
export const defaultPorchRoutes: PorchRoute[] = [
  { id: "thisweek", title: "This Week in Black Arizona", blurb: "Concerts, church, step shows and day parties around Arizona, sorted by type.", show: true },
  { id: "hub", title: "Visit Black Arizona", blurb: "Visiting or moving here? Start with where to eat, where to go to church and where to get a cut.", show: true },
  { id: "directory", title: "The Directory", blurb: "Restaurants, churches, barbers, doctors and schools, sorted by city.", show: true },
  { id: "digest", title: "The Month Ahead", blurb: "This month's events, week by week.", show: true },
  { id: "submit", title: "Submit an event", blurb: "Hosting something? Send it in.", show: true },
]
/** Keeps the saved order, fills in anything missing, drops anything unknown. */
export function normalizeRoutes(saved?: Partial<PorchRoute>[]): PorchRoute[] {
  const known = (saved ?? []).filter((r): r is Partial<PorchRoute> & { id: PorchRouteId } => defaultPorchRoutes.some((d) => d.id === r?.id))
  const kept = known.map((r) => ({ ...defaultPorchRoutes.find((d) => d.id === r.id)!, ...r }))
  return [...kept, ...defaultPorchRoutes.filter((d) => !kept.some((k) => k.id === d.id))]
}

export type SiteContent = {
  /** Shows a sample-data notice on the site when true. */
  sampleData?: boolean
  /** Visit Black Arizona: line under the big heading. */
  hubIntro: string
  /** BLK in AZ porch page: line next to "Where are you headed?" */
  porchIntro: string
  porchRoutes: PorchRoute[]
  /** Monthly Digest: the month this issue covers (YYYY-MM). */
  digestMonth: string
  /** Monthly Digest: last day to order this issue (YYYY-MM-DD). */
  digestOrderBy: string
  /** Monthly Digest: hosted checkout link for buying the issue. */
  digestBuyUrl: string
  /** Brevo subscription form link (public). Overrides siteConfig.brevoFormUrl when filled in. */
  brevoFormUrl: string
  announcement: string
  highlightLabel: string
  mapHeadline: string
  mapIntro: string
  eventsHeadline: string
  eventsIntro: string
  footerHeadline: string
  footerBlurb: string
  endorsement: string
  submitEmail: string
  censusCaption: string
  census: CensusStat[]
}
export type RawEventCategory = Omit<EventCategory, "icon">
export type RawDirCategory = Omit<DirCategory, "icon">
export type SiteData = {
  eventCategories: RawEventCategory[]
  dirCategories: RawDirCategory[]
  cities: CityInfo[]
  events: EventItem[]
  listings: Listing[]
  kidsSpots: KidsSpot[]
  content: SiteContent
}

/* ---------------- Icons (category icons are stored by name) ---------------- */

export const iconMap: Record<string, AppIcon> = {
  Music: MusicNotes, PartyPopper: Confetti, Church, Landmark: Bank, HeartHandshake: HandHeart, Briefcase, Baby, UtensilsCrossed: ForkKnife,
  Scissors, Sparkles: Sparkle, Stethoscope, GraduationCap, Wine, Wrench, ShoppingBag, Hammer, Star, Trophy, Palette, BookOpen,
  Dumbbell: Barbell, Car, Heart, Mic: Microphone, Film: FilmSlate, Coffee, Camera, Users, Shirt: TShirt, Flower2: Flower, Globe, Leaf,
}
export const iconFor = (name?: string) => (name && iconMap[name]) || Star

/* ---------------- Dates ---------------- */

export const DAY = 86_400_000
const pad = (n: number) => String(n).padStart(2, "0")
/** Local YYYY-MM-DD (not UTC). */
export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const todayISO = () => isoDate(new Date())
export const eventDate = (e: Pick<EventItem, "date">) => new Date(`${e.date}T00:00:00`)
/** Event expires at 6:00 AM the morning after it happens. */
export const isLive = (e: Pick<EventItem, "date">) => !!e.date && Date.now() < eventDate(e).getTime() + DAY + 6 * 3_600_000
/** "7:30 PM" → minutes after midnight, for sorting. */
export const startMinutes = (t: string) => {
  const m = t.match(/(\d+):(\d+)\s*(AM|PM)/i)
  if (!m) return 0
  return ((Number(m[1]) % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0)) * 60 + Number(m[2])
}
export const fmtDay = (d: Date) => d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })
export const fmtLong = (d: Date) => d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })

/* ---------------- Load the data files (bundled at build time) ---------------- */

const files = import.meta.glob("../../data/*.json", { eager: true, import: "default" }) as Record<string, unknown>
const file = <T,>(name: string, fallback: T): T => (files[`../../data/${name}`] as T | undefined) ?? fallback

export const defaultContent: SiteContent = {
  hubIntro: "Where to eat, where to go to church, where to get your hair done and which city fits you. For visitors and for people moving here.",
  porchIntro: "Events, the travel guide, the directory and the month ahead.",
  porchRoutes: defaultPorchRoutes,
  digestMonth: "",
  digestOrderBy: "",
  digestBuyUrl: "",
  brevoFormUrl: "",
  announcement: "",
  highlightLabel: "This week's highlight",
  mapHeadline: "Black Arizona, city by city",
  mapIntro: "What's on, city by city.",
  eventsHeadline: "Pick a category",
  eventsIntro: "What's on in Black Arizona this week.",
  footerHeadline: "See you\nout there.",
  footerBlurb: "Run by the BLK in AZ team.",
  endorsement: "",
  submitEmail: "listings@visitblackarizona.com",
  censusCaption: "Source: U.S. Census Bureau.",
  census: [
    { value: 0, label: "Arizona residents", detail: "", source: "U.S. Census Bureau", format: "number" },
    { value: 0, label: "Black Arizonans", detail: "", source: "U.S. Census Bureau", format: "number" },
    { value: 0, label: "Share of the state", detail: "", source: "U.S. Census Bureau", format: "percent" },
    { value: 0, label: "Growth since 2010", detail: "", source: "U.S. Census Bureau", format: "percent" },
  ],
}

/** Exactly what is in apps/vite/data at build time. */
export const fileData: SiteData = {
  events: file<EventItem[]>(DATA_FILES.events, []),
  listings: file<Listing[]>(DATA_FILES.listings, []),
  kidsSpots: file<KidsSpot[]>(DATA_FILES.kidsSpots, []),
  eventCategories: file<RawEventCategory[]>(DATA_FILES.eventCategories, []),
  dirCategories: file<RawDirCategory[]>(DATA_FILES.dirCategories, []),
  cities: file<CityInfo[]>(DATA_FILES.cities, []),
  content: file<SiteContent>(DATA_FILES.content, defaultContent),
}

/* ---------------- Live bindings (reassigned by hydrate) ---------------- */

export let eventCategories: EventCategory[] = []
export let dirCategories: DirCategory[] = []
export let cities: City[] = []
export let cityGeo: Record<string, CityInfo> = {}
export let events: EventItem[] = []
export let featuredEvent: EventItem | undefined
export let thisWeek: EventItem[] = []
export let thisWeekend: EventItem[] = []
export let listings: Listing[] = []
export let kidsSpots: KidsSpot[] = []
export let content: SiteContent = defaultContent
export let censusStats: CensusStat[] = defaultContent.census
/** "sample" while site.json has sampleData: true. */
export let dataSource: "sample" | "live" = "live"
export let current: SiteData = fileData

const byOrder = (a: { order?: number }, b: { order?: number }) => (Number(a.order) || 0) - (Number(b.order) || 0)

/** Applies a full data set to the site. Called once with the files, and by /admin after each save. */
export function hydrate(d: SiteData) {
  current = d
  eventCategories = [...d.eventCategories].sort(byOrder).map((c) => ({ ...c, icon: iconFor(c.iconName) }))
  dirCategories = [...d.dirCategories].sort(byOrder).map((c) => ({ ...c, icon: iconFor(c.iconName) }))
  const cs = d.cities
    .filter((c) => c.name && Number.isFinite(Number(c.lat)) && Number.isFinite(Number(c.lon)))
    .sort(byOrder)
    .map((c) => ({ ...c, lat: Number(c.lat), lon: Number(c.lon) }))
  cities = cs.map((c) => c.name)
  cityGeo = Object.fromEntries(cs.map((c) => [c.name, c]))
  // Live site: only real events with a source link, and real listings whose links work.
  // Preview with sampleData on: sample entries show too, marked as samples.
  const preview = !!d.content?.sampleData
  const keepEvent = (e: EventItem) => eventPublishable(e) || (preview && !!e.placeholder)
  const keepListing = (l: Listing) => listingPublishable(l) || (preview && !!l.placeholder)
  events = d.events.filter(isLive).filter(keepEvent).sort((a, b) => a.date.localeCompare(b.date) || startMinutes(a.start) - startMinutes(b.start))
  featuredEvent = events.find((e) => e.featured) ?? events[0]
  const weekEnd = new Date().setHours(0, 0, 0, 0) + 8 * DAY
  thisWeek = events.filter((e) => eventDate(e).getTime() < weekEnd)
  thisWeekend = events.filter((e) => inWeekend(e.date))
  listings = [...d.listings].filter(keepListing).sort((a, b) => a.name.localeCompare(b.name))
  kidsSpots = [...d.kidsSpots].filter((k) => preview || !k.placeholder).sort((a, b) => a.name.localeCompare(b.name))
  const c = { ...defaultContent, ...(d.content ?? {}) }
  c.census = defaultContent.census.map((fallback, i) => ({ ...fallback, ...(d.content?.census?.[i] ?? {}) }))
  c.porchRoutes = normalizeRoutes(d.content?.porchRoutes)
  content = c
  censusStats = c.census
  dataSource = c.sampleData ? "sample" : "live"
}

hydrate(fileData)

/* ---------------- Helpers ---------------- */

export const cityFromSlug = (s: string) => cities.find((c) => citySlug(c) === s)
export const eventCat = (id: EventCategoryId): EventCategory =>
  eventCategories.find((c) => c.id === id) ?? { id, label: id, icon: Star, iconName: "Star", blurb: "", order: 99 }
export const dirCat = (id: DirCategoryId): DirCategory =>
  dirCategories.find((c) => c.id === id) ?? { id, label: id, icon: Star, iconName: "Star", order: 99 }
export const isEventCategory = (s: string): s is EventCategoryId => eventCategories.some((c) => c.id === s)
export const groupByCategory = (list: EventItem[]) => eventCategories.map((cat) => ({ cat, items: list.filter((e) => e.category === cat.id) }))
