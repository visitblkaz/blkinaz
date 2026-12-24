/**
 * Page addresses, titles, descriptions and schema.org data.
 * Used by the live app (via useMeta) AND by scripts/prerender.mjs, which builds a static,
 * indexable HTML page for every route. Keep this file dependency-free and use only type
 * annotations (no enums), so Node can run it directly with --experimental-strip-types.
 */

export const SITE_NAME = "Visit Black Arizona"
export const EVENTS_NAME = "This Week in Black Arizona"
export const SITE_URL = "https://visitblkaz.com"
export const DEFAULT_IMAGE = "/mercury-stock/hero-desert-sunset.jpg"

export type SeoEvent = {
  slug: string
  title: string
  category: string
  city: string
  venue: string
  address: string
  date: string
  start: string
  end?: string
  description: string
  link?: string
  price?: string
  organizer?: string
  source?: string
  lastVerified?: string
}
export type SeoListing = { slug: string; name: string; category: string; city: string; address?: string; website?: string; social?: { label: string; url: string }[]; description: string }
export type SeoEventCat = { id: string; label: string; blurb?: string }
export type SeoDirCat = { id: string; label: string; seoPhrase?: string }
export type Meta = { title: string; description: string; path: string }

/* ---------------- Clean URLs ---------------- */

export const citySlug = (c: string) => c.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
export const eventPath = (e: { category: string; slug: string }) => `/events/${e.category}/${e.slug}`
export const categoryPath = (id: string, city?: string) => (city ? `/events/${id}/in/${citySlug(city)}` : `/events/${id}`)
export const eventsCityPath = (city: string) => `/events/in/${citySlug(city)}`
export const WEEKEND_PATH = "/events/this-weekend"
export const dirPath = (id: string, city?: string) => (city ? `/directory/${id}/${citySlug(city)}` : `/directory/${id}`)
export const cityPath = (city: string) => `/city/${citySlug(city)}`
export const listingPath = (l: { slug: string }) => `/listing/${l.slug}`

/* ---------------- Dates (Arizona is UTC-7 all year) ---------------- */

const AZ_OFFSET_MS = 7 * 3_600_000
/** Today's date in Arizona as YYYY-MM-DD, wherever the code runs. */
export const azToday = (now = Date.now()) => new Date(now - AZ_OFFSET_MS).toISOString().slice(0, 10)
const addDays = (iso: string, n: number) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10)
/** Events stay up until 6:00 AM Arizona time the morning after. */
export const isLiveAt = (date: string, now = Date.now()) => !!date && now < Date.parse(`${date}T00:00:00-07:00`) + 30 * 3_600_000
/** Friday–Sunday of this weekend (or the coming one, Monday–Thursday). */
export function weekendRange(now = Date.now()): [string, string] {
  const today = azToday(now)
  const dow = new Date(`${today}T12:00:00Z`).getUTCDay() // 0 Sun … 6 Sat
  const toFri = dow === 0 ? -2 : dow === 6 ? -1 : 5 - dow
  const fri = addDays(today, toFri)
  return [fri, addDays(fri, 2)]
}
export const inWeekend = (date: string, now = Date.now()) => {
  const [a, b] = weekendRange(now)
  return date >= a && date <= b
}
const shortDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })
export const weekendLabel = (now = Date.now()) => {
  const [a, b] = weekendRange(now)
  return `${shortDate(a)}–${shortDate(b).replace(/^[A-Za-z]+ /, a.slice(5, 7) === b.slice(5, 7) ? "" : "$&")}`
}
export const to24 = (t?: string) => {
  const m = String(t || "").match(/(\d+):(\d+)\s*(AM|PM)/i)
  if (!m) return "00:00"
  const h = (Number(m[1]) % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0)
  return `${String(h).padStart(2, "0")}:${m[2]}`
}

/* ---------------- Titles & descriptions ---------------- */

export const clip = (s: string, n = 158) => {
  const t = s.replace(/\s+/g, " ").trim()
  return t.length <= n ? t : `${t.slice(0, n - 1).replace(/\s+\S*$/, "")}…`
}
/** "Black-owned restaurants", "Black churches" … editable per category in the webmaster area. */
export const dirPhrase = (c: SeoDirCat) => c.seoPhrase?.trim() || `Black-owned ${c.label.toLowerCase()}`
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export const seo = {
  home: (): Meta => ({
    title: "Visit Black Arizona | A guide for Black visitors and newcomers",
    description: "Visiting or moving to Arizona? Where to eat, go to church and get a haircut, city by city, plus Census numbers on Black Arizona.",
    path: "/",
  }),
  porch: (): Meta => ({
    title: "BLK in AZ | Events, a travel guide and a directory for Black Arizona",
    description: "Start here for Black Arizona: this week's events, the Visit Black Arizona guide, the directory, The Month Ahead and the weekly email.",
    path: "/porch",
  }),
  plan: (month: string): Meta => ({
    title: `Plan your ${month} in Black Arizona | BLK in AZ`,
    description: clip(`See ${month}'s Black Arizona events on a calendar, add the ones you choose to your plan and your phone's calendar.`),
    path: "/month-ahead/plan",
  }),
  quiz: (month: string): Meta => ({
    title: `What's your Black AZ type? | BLK in AZ`,
    description: clip(`Five quick questions. Get your type, see where you'll fit in ${month}, then post your card and tag @blkinaz.`),
    path: "/month-ahead/quiz",
  }),
  passport: (month: string): Meta => ({
    title: `Your Black Arizona passport for ${month} | BLK in AZ`,
    description: clip(`Stamp the Black Arizona events you went to in ${month} and add a photo from each one. Save it as a picture and share it.`),
    path: "/month-ahead/passport",
  }),
  bingo: (month: string): Meta => ({
    title: `Black Arizona bingo for ${month} | BLK in AZ`,
    description: clip(`A bingo card made from ${month}'s Black Arizona events and things to do. Mark a square, add your photo, get five in a row and share it.`),
    path: "/month-ahead/bingo",
  }),
  play: (month: string): Meta => ({
    title: `Play: Black Arizona games for ${month} | BLK in AZ`,
    description: clip(`Passport, bingo, the Weekend Bracket, Build Your Lineup, Which Weekend Are You? and the Add Yours photo frame, made from ${month}'s events.`),
    path: "/month-ahead/play",
  }),
  bracket: (week?: string): Meta => ({
    title: `Weekend Bracket${week ? `, week of ${week}` : ""} | This Week in Black Arizona`,
    description: clip(`Eight of this week's Black Arizona events go head to head. Vote in our Stories all week. Friday's winner is the weekend pick.`),
    path: "/month-ahead/bracket",
  }),
  lineup: (week?: string): Meta => ({
    title: `Build your weekend lineup${week ? `, week of ${week}` : ""} | This Week in Black Arizona`,
    description: clip(`Pick your headliner, first stop, late night and Sunday reset from this week's events and places. Save the poster and post it.`),
    path: "/month-ahead/lineup",
  }),
  whichWeekend: (week?: string): Meta => ({
    title: `Which weekend are you?${week ? ` Week of ${week}` : ""} | This Week in Black Arizona`,
    description: clip(`Three quick taps and we match you with one of this week's Black Arizona events. Share your card with the link.`),
    path: "/month-ahead/weekend",
  }),
  frame: (): Meta => ({
    title: `Add Yours: put your event photo in a frame | This Week in Black Arizona`,
    description: clip(`Went to something? Drop your photo into the This Week in Black Arizona frame, save it and tag @thisweekinblkaz.`),
    path: "/month-ahead/frame",
  }),
  digest: (month: string): Meta => ({
    title: `The Month Ahead: Black Arizona in ${month} | BLK in AZ`,
    description: clip(`What's on in Black Arizona in ${month}, week by week, plus places we've added to the directory.`),
    path: "/month-ahead",
  }),
  bucketList: (): Meta => ({
    title: "Black Arizona bucket list: 25 places to check off | Visit Black Arizona",
    description: "25 of our places across Arizona — Phoenix, Tucson, Tempe, Flagstaff and beyond. Check each one off as you go and save your card.",
    path: "/visit/bucket-list",
  }),
  visit: (): Meta => ({
    title: "Black Arizona directory & newcomer handbook | Visit Black Arizona",
    description: "A first-month guide for Black newcomers to Arizona, plus our directory of churches, restaurants, barbers, stylists, doctors and schools.",
    path: "/visit",
  }),
  events: (): Meta => ({
    title: "Black events in Arizona this week | This Week in Black Arizona",
    description: "Black events around Arizona, sorted by type: concerts, socials, church, Greek/D9, community, business and family.",
    path: "/events",
  }),
  weekend: (count: number, now = Date.now()): Meta => ({
    title: `Black events in Arizona this weekend (${weekendLabel(now)}) | ${EVENTS_NAME}`,
    description: clip(`${count || "No"} Black ${count === 1 ? "event" : "events"} in Arizona this weekend, ${weekendLabel(now)}: concerts, day parties, church, step shows, community and family events in Phoenix, Tucson and statewide.`),
    path: WEEKEND_PATH,
  }),
  eventsCity: (city: string, count: number): Meta => ({
    title: `Black events in ${city}, AZ | This Week in Black Arizona`,
    description: clip(`${count || "Upcoming"} Black events in ${city}, Arizona by category: concerts, socials, church, Greek/D9, community, business and family events.`),
    path: eventsCityPath(city),
  }),
  eventCategory: (c: SeoEventCat, city?: string, count = 0): Meta => ({
    title: `Black ${c.label} events in ${city ? `${city}, AZ` : "Arizona"} | ${EVENTS_NAME}`,
    description: clip(`${count ? `${count} upcoming` : "Upcoming"} Black ${c.label.toLowerCase()} events in ${city ? `${city}, Arizona` : "Arizona"}. ${c.blurb || ""} Dates, places and links.`),
    path: categoryPath(c.id, city),
  }),
  event: (e: SeoEvent, catLabel: string): Meta => ({
    title: clip(`${e.title}, ${e.city}, AZ · ${shortDate(e.date)}`, 70),
    description: clip(`${shortDate(e.date)} at ${e.start}, ${e.venue}, ${e.city}. ${catLabel}. ${e.description}`),
    path: eventPath(e),
  }),
  directory: (): Meta => ({
    title: `The directory | ${SITE_NAME}`,
    description: clip("Our full Arizona directory of Black-owned businesses, churches and services, with addresses, websites and social links. Open to anyone."),
    path: "/directory",
  }),
  dirCategory: (c: SeoDirCat, city?: string, count = 0): Meta => ({
    title: `${cap(dirPhrase(c))} in ${city ? `${city}, AZ` : "Arizona"} | ${SITE_NAME}`,
    description: clip(`${count ? `${count} ` : ""}${dirPhrase(c)} in ${city ? `${city}, Arizona` : "Arizona"}, with addresses, websites and social links.`),
    path: dirPath(c.id, city),
  }),
  city: (city: string): Meta => ({
    title: `Black ${city}, AZ: Black-owned businesses and churches | ${SITE_NAME}`,
    description: clip(`Black life in ${city}, Arizona: Black-owned restaurants, churches, barbers, stylists, doctors and more, with the city's Census share and history.`),
    path: cityPath(city),
  }),
  listing: (l: SeoListing, c: SeoDirCat): Meta => ({
    title: clip(`${l.name}, ${c.label} in ${l.city}, AZ | ${SITE_NAME}`, 70),
    description: clip(`${l.name}, ${l.city}, Arizona. ${l.description}${l.address ? ` ${l.address}.` : ""}`),
    path: listingPath(l),
  }),
  kids: (): Meta => ({
    title: "Things to do with kids for Black families in Arizona | Visit Black Arizona",
    description: "Family events, programs, museums and parks for Black families around Arizona.",
    path: "/kids",
  }),
}

/* ---------------- schema.org JSON-LD ---------------- */

const abs = (site: string, path: string) => (/^https?:/.test(path) ? path : `${site}${path}`)

export function eventJsonLd(e: SeoEvent, catLabel: string, site = SITE_URL) {
  const url = abs(site, eventPath(e))
  const price = !e.price ? "" : /free/i.test(e.price) ? "0" : e.price.replace(/[^0-9.]/g, "")
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.title,
    description: e.description,
    startDate: `${e.date}T${to24(e.start)}:00-07:00`,
    ...(e.end ? { endDate: `${to24(e.end) < to24(e.start) ? addDays(e.date, 1) : e.date}T${to24(e.end)}:00-07:00` } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { "@type": "Place", name: e.venue, address: { "@type": "PostalAddress", streetAddress: e.address, addressLocality: e.city, addressRegion: "AZ", addressCountry: "US" } },
    image: [abs(site, DEFAULT_IMAGE)],
    url,
    keywords: `Black events, ${catLabel}, ${e.city} Arizona`,
    organizer: { "@type": "Organization", name: e.organizer || e.venue, ...(e.link ? { url: e.link } : {}) },
    ...(price ? { offers: { "@type": "Offer", price, priceCurrency: "USD", availability: "https://schema.org/InStock", url: e.link || url, validFrom: `${e.lastVerified || e.date}T00:00:00-07:00` } } : {}),
  }
}

export function listingJsonLd(l: SeoListing, c: SeoDirCat, site = SITE_URL) {
  const type = /church/i.test(c.id) ? "Church" : /restaurant/i.test(c.id) ? "Restaurant" : /barber/i.test(c.id) ? "BarberShop" : /hair/i.test(c.id) ? "HairSalon" : /health/i.test(c.id) ? "MedicalBusiness" : /school/i.test(c.id) ? "School" : /night/i.test(c.id) ? "BarOrPub" : /retail/i.test(c.id) ? "Store" : "LocalBusiness"
  const sameAs = (l.social ?? []).map((s) => s.url).filter(Boolean)
  return {
    "@context": "https://schema.org",
    "@type": type,
    name: l.name,
    description: l.description,
    url: abs(site, listingPath(l)),
    ...(l.address ? { address: { "@type": "PostalAddress", streetAddress: l.address, addressLocality: l.city, addressRegion: "AZ", addressCountry: "US" } } : { areaServed: `${l.city}, AZ` }),
    ...(l.website || sameAs.length ? { sameAs: [l.website, ...sameAs].filter(Boolean) } : {}),
  }
}

export const itemListJsonLd = (name: string, paths: string[], site = SITE_URL) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name,
  itemListElement: paths.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(site, p) })),
})

export const breadcrumbJsonLd = (crumbs: [string, string][], site = SITE_URL) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(site, path) })),
})

export const websiteJsonLd = (site = SITE_URL) => [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: ["BLK in AZ", EVENTS_NAME],
    url: `${site}/`,
    potentialAction: { "@type": "SearchAction", target: `${site}/search?q={search_term_string}`, "query-input": "required name=search_term_string" },
  },
  { "@context": "https://schema.org", "@type": "Organization", name: "BLK in AZ", url: `${site}/`, sameAs: ["https://thisweekinblkaz.com", "https://blkinaz.com"] },
]
