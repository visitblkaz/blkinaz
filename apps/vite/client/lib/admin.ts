import { AGGREGATOR, DATA_FILES, SOURCE_LABELS, cities, citySlug, current, dirCategories, eventCat, eventCategories, hydrate, iconMap, isLive, todayISO, type DataKey, type SiteContent, type SiteData } from "@/lib/data"
import type { CensusData } from "@/lib/census"
import { readDataFile, updateDataFile } from "@/lib/github"

export type Rec = Record<string, unknown>
export type FieldType = "text" | "textarea" | "date" | "time" | "number" | "url" | "checkbox" | "select" | "links" | "icon"
export type Field = {
  key: string
  label: string
  type: FieldType
  required?: boolean
  options?: () => { value: string; label: string }[]
  help?: string
  wide?: boolean
  placeholder?: string
}
export type CollectionId = "event" | "listing" | "kids" | "event_category" | "dir_category" | "city"
export type CollectionDef = {
  id: CollectionId
  label: string
  singular: string
  idFrom: (r: Rec) => string
  /** Field that stores the record id, kept in sync on save. */
  idKey: string
  title: (r: Rec) => string
  subtitle: (r: Rec) => string
  fields: Field[]
  blank: () => Rec
  validate?: (r: Rec) => string | null
  sort: (a: Rec, b: Rec) => number
  stale?: (r: Rec) => boolean
}

export const str = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v))
export const slugify = (v: string) =>
  v
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)

/** "19:30" ⇄ "7:30 PM" — the site displays 12-hour times. */
export const to12 = (t: string) => {
  const m = t.match(/^(\d{1,2}):(\d{2})/)
  if (!m) return t
  const h = Number(m[1])
  return `${h % 12 || 12}:${m[2]} ${h >= 12 ? "PM" : "AM"}`
}
export const to24 = (t: string) => {
  const m = t.match(/(\d+):(\d+)\s*(AM|PM)/i)
  if (!m) return /^\d{1,2}:\d{2}$/.test(t) ? t.padStart(5, "0") : ""
  const h = (Number(m[1]) % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0)
  return `${String(h).padStart(2, "0")}:${m[2]}`
}

const PHONE = /(?:\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]?\d{3}[\s.-]\d{4}\b/
export const containsPhone = (r: Rec) =>
  Object.values(r).some((v) => (typeof v === "string" ? PHONE.test(v) : Array.isArray(v) ? PHONE.test(JSON.stringify(v)) : false))
const badUrl = (v: unknown) => !!str(v) && !/^https?:\/\/\S+\.\S+/.test(str(v))

const eventCatOptions = () => eventCategories.map((c) => ({ value: c.id, label: c.label }))
const dirCatOptions = () => dirCategories.map((c) => ({ value: c.id, label: c.label }))
const cityOptions = () => cities.map((c) => ({ value: c, label: c }))
const iconOptions = () => Object.keys(iconMap).map((k) => ({ value: k, label: k }))

const sourceFields: Field[] = [
  { key: "source", label: "Where you found it", type: "text", required: true, placeholder: "The organizer sent it, venue calendar…", help: "For your records. Not shown to visitors." },
  { key: "lastVerified", label: "Last checked", type: "date", required: true },
]

const sampleField: Field = { key: "placeholder", label: "SAMPLE — NOT FOR LAUNCH (placeholder, never shown on the live site)", type: "checkbox", wide: true }

export const collections: Record<CollectionId, CollectionDef> = {
  event: {
    id: "event",
    label: "Events",
    singular: "event",
    idKey: "slug",
    idFrom: (r) => str(r.slug) || slugify(str(r.title)),
    title: (r) => str(r.title),
    subtitle: (r) => `${r.placeholder ? "SAMPLE · " : str(r.link) ? "" : "NO SOURCE · "}${str(r.date)} · ${str(r.start)} · ${str(r.city)} · ${eventCat(str(r.category)).label}`,
    fields: [
      { key: "title", label: "Event name", type: "text", required: true, wide: true },
      { key: "category", label: "Category", type: "select", required: true, options: eventCatOptions },
      { key: "city", label: "City", type: "select", required: true, options: cityOptions },
      { key: "date", label: "Date", type: "date", required: true, help: "It comes off the site at 6 AM the next morning." },
      { key: "start", label: "Start time", type: "time", required: true },
      { key: "end", label: "End time", type: "time" },
      { key: "price", label: "Cost", type: "text", placeholder: "Free, $25…" },
      { key: "venue", label: "Venue", type: "text", required: true },
      { key: "organizer", label: "Who's hosting", type: "text", help: "Google shows this as the host." },
      { key: "address", label: "Address", type: "text", required: true, wide: true },
      { key: "description", label: "What it is (write it out, don't just post a flyer)", type: "textarea", required: true, wide: true },
      { key: "link", label: "Source link (required to go live)", type: "url", wide: true, placeholder: "https://", help: "The original: the organizer or venue's event page, the Eventbrite listing, the Facebook event or the Instagram flyer post. Never an aggregator or PhxSoul. Click it first: if it's down, don't post the event." },
      { key: "linkLabel", label: "How the source link is labeled", type: "select", options: () => SOURCE_LABELS.map((s) => ({ value: s, label: s })) },
      { key: "featured", label: "Feature it as the pick of the week on the home page", type: "checkbox", wide: true },
      { key: "kids", label: "Good for kids (also shows on the Kids page)", type: "checkbox", wide: true },
      ...sourceFields,
      sampleField,
      { key: "slug", label: "Page address", type: "text", help: "Leave blank and we'll make one from the name.", wide: true },
    ],
    blank: () => ({ slug: "", title: "", category: eventCategories[0]?.id ?? "", city: cities[0] ?? "", date: todayISO(), start: "7:00 PM", end: "", venue: "", address: "", description: "", link: "", linkLabel: "Event page", price: "Free", featured: false, kids: false, source: "", lastVerified: todayISO() }),
    validate: (r) => {
      if (badUrl(r.link)) return "The source link needs to start with https://"
      if (str(r.link) && AGGREGATOR.test(str(r.link))) return "That's an aggregator. Link to the original event page, Eventbrite listing, Facebook event or Instagram post."
      if (!r.placeholder && !str(r.link)) return "Add the source link before saving it as live. No original source, no event page."
      return null
    },
    sort: (a, b) => str(a.date).localeCompare(str(b.date)),
    stale: (r) => !isLive({ date: str(r.date) }),
  },
  listing: {
    id: "listing",
    label: "Directory listings",
    singular: "listing",
    idKey: "slug",
    idFrom: (r) => str(r.slug) || slugify(str(r.name)),
    title: (r) => str(r.name),
    subtitle: (r) => `${r.placeholder ? "SAMPLE · " : ""}${dirCategories.find((c) => c.id === r.category)?.label ?? str(r.category)} · ${str(r.city)} · links ${str(r.linksStatus) || "unchecked"} ${str(r.lastVerified)}`,
    fields: [
      { key: "name", label: "Business or group name", type: "text", required: true, wide: true },
      { key: "category", label: "Category", type: "select", required: true, options: dirCatOptions },
      { key: "city", label: "City", type: "select", required: true, options: cityOptions },
      { key: "address", label: "Address (if they have one)", type: "text", wide: true },
      { key: "website", label: "Website or place to book", type: "url", wide: true, placeholder: "https://" },
      { key: "social", label: "Social links", type: "links", wide: true, help: "One per line, like: Instagram | https://…" },
      { key: "description", label: "Description", type: "textarea", required: true, wide: true },
      { key: "kids", label: "Good for kids", type: "checkbox", wide: true },
      { key: "source", label: "Where you found it", type: "text", required: true, placeholder: "Official website, owner sent it…" },
      { key: "linksStatus", label: "Links checked", type: "select", required: true, options: () => [{ value: "working", label: "Working: I clicked every link and they work" }, { value: "down", label: "Down or dead: hold the listing" }, { value: "unchecked", label: "Not checked yet: hold the listing" }], help: "Only listings marked Working show on the site." },
      { key: "lastVerified", label: "Date the links were checked", type: "date", required: true },
      sampleField,
      { key: "slug", label: "Page address", type: "text", help: "Leave blank and we'll make one from the name.", wide: true },
    ],
    blank: () => ({ slug: "", name: "", category: dirCategories[0]?.id ?? "", city: cities[0] ?? "", address: "", website: "", social: [], description: "", kids: false, source: "", linksStatus: "unchecked", lastVerified: todayISO() }),
    validate: (r) => {
      const social = (r.social as { url: string }[] | undefined) ?? []
      if (!str(r.address) && !str(r.website) && social.length === 0) return "Add at least one way to find them: an address, a website or a social link."
      if (badUrl(r.website) || social.some((s) => badUrl(s.url))) return "Links need to start with https://"
      return null
    },
    sort: (a, b) => str(a.name).localeCompare(str(b.name)),
  },
  kids: {
    id: "kids",
    label: "Kids",
    singular: "kids spot",
    idKey: "slug",
    idFrom: (r) => str(r.slug) || slugify(str(r.name)),
    title: (r) => str(r.name),
    subtitle: (r) => `${str(r.kind)} · ${str(r.city)} · ages ${str(r.ages)}`,
    fields: [
      { key: "name", label: "Name", type: "text", required: true, wide: true },
      { key: "kind", label: "What kind of place", type: "text", required: true, placeholder: "Museum, weekly class…" },
      { key: "city", label: "City", type: "select", required: true, options: cityOptions },
      { key: "ages", label: "Ages", type: "text", placeholder: "All ages, 6–12…" },
      { key: "website", label: "Website", type: "url", required: true, placeholder: "https://" },
      { key: "address", label: "Address", type: "text", wide: true },
      { key: "description", label: "Description", type: "textarea", required: true, wide: true },
      { key: "lastVerified", label: "Date the website was checked", type: "date", required: true },
      sampleField,
      { key: "slug", label: "Page address", type: "text", help: "Leave blank and we'll make one from the name." },
    ],
    blank: () => ({ slug: "", name: "", kind: "", city: cities[0] ?? "", ages: "All ages", website: "", address: "", description: "", lastVerified: todayISO() }),
    validate: (r) => (badUrl(r.website) ? "The website needs to start with https://" : null),
    sort: (a, b) => str(a.name).localeCompare(str(b.name)),
  },
  event_category: {
    id: "event_category",
    label: "Event types",
    singular: "event type",
    idKey: "id",
    idFrom: (r) => str(r.id) || slugify(str(r.label)),
    title: (r) => str(r.label),
    subtitle: (r) => `/events/${str(r.id)} · order ${str(r.order)}`,
    fields: [
      { key: "label", label: "Name", type: "text", required: true },
      { key: "iconName", label: "Icon", type: "icon", required: true, options: iconOptions },
      { key: "blurb", label: "Short description", type: "textarea", wide: true },
      { key: "order", label: "Position in the list", type: "number" },
      { key: "id", label: "Page address", type: "text", help: "Leave blank and we'll make one from the name. If you change it later, old links stop working." },
    ],
    blank: () => ({ id: "", label: "", iconName: "Star", blurb: "", order: eventCategories.length }),
    sort: (a, b) => Number(a.order) - Number(b.order),
  },
  dir_category: {
    id: "dir_category",
    label: "Directory types",
    singular: "directory type",
    idKey: "id",
    idFrom: (r) => str(r.id) || slugify(str(r.label)),
    title: (r) => str(r.label),
    subtitle: (r) => `/directory/${str(r.id)} · order ${str(r.order)}`,
    fields: [
      { key: "label", label: "Name", type: "text", required: true },
      { key: "iconName", label: "Icon", type: "icon", required: true, options: iconOptions },
      { key: "seoPhrase", label: "What people type into Google", type: "text", wide: true, placeholder: "Black-owned restaurants", help: "Used in page titles, like “Black-owned restaurants in Phoenix, AZ.” Leave blank to use “Black-owned” plus the name." },
      { key: "order", label: "Position in the list", type: "number" },
      { key: "id", label: "Page address", type: "text", help: "Leave blank and we'll make one from the name." },
    ],
    blank: () => ({ id: "", label: "", iconName: "Star", seoPhrase: "", order: dirCategories.length }),
    sort: (a, b) => Number(a.order) - Number(b.order),
  },
  city: {
    id: "city",
    label: "Cities",
    singular: "city",
    idKey: "",
    idFrom: (r) => citySlug(str(r.name)),
    title: (r) => str(r.name),
    subtitle: (r) => `${str(r.lat)}°N ${str(r.lon)}° · ${r.metro ? "Phoenix metro (zoomed map)" : "statewide map"}`,
    fields: [
      { key: "name", label: "City name", type: "text", required: true },
      { key: "order", label: "Position in the list", type: "number" },
      { key: "lat", label: "Latitude", type: "number", required: true, help: "Like 33.45. Copy it from Google Maps. Arizona runs from 31.3 to 37." },
      { key: "lon", label: "Longitude", type: "number", required: true, help: "Like -112.07. It starts with a minus sign." },
      { key: "metro", label: "In the Phoenix area (shows on the close-up Valley map)", type: "checkbox", wide: true },
      { key: "side", label: "Which side the name sits on the Valley map", type: "select", options: () => [{ value: "right", label: "Right" }, { value: "left", label: "Left" }] },
    ],
    blank: () => ({ name: "", lat: 33.45, lon: -112.07, metro: false, side: "right", order: cities.length }),
    validate: (r) => {
      const lat = Number(r.lat)
      const lon = Number(r.lon)
      return lat < 31.3 || lat > 37 || lon > -109 || lon < -114.9 ? "That spot isn't in Arizona. Check the numbers." : null
    },
    sort: (a, b) => Number(a.order) - Number(b.order),
  },
}

/* ------------------------------------------------------------------ */
/* Storage: each collection is one JSON file in apps/vite/data, edited  */
/* through GitHub. Every save is a commit; the deploy workflow rebuilds.*/
/* ------------------------------------------------------------------ */

export const collectionFile: Record<CollectionId | "content", DataKey> = {
  event: "events",
  listing: "listings",
  kids: "kidsSpots",
  event_category: "eventCategories",
  dir_category: "dirCategories",
  city: "cities",
  content: "content",
}
export const fileNameOf = (c: CollectionId | "content") => DATA_FILES[collectionFile[c]]

const idOf = (collection: CollectionId, r: Rec) => (collection === "city" ? citySlug(str(r.name)) : collection === "event_category" || collection === "dir_category" ? str(r.id) : str(r.slug))

/** Shows the change on this browser's copy of the site right away (the public site updates after the rebuild). */
function applyLocally(key: DataKey, data: unknown) {
  hydrate({ ...current, [key]: data } as SiteData)
}

export async function listRecords(collection: CollectionId): Promise<{ id: string; data: Rec }[]> {
  const { data } = await readDataFile<Rec[]>(fileNameOf(collection))
  applyLocally(collectionFile[collection], data)
  return data.map((r) => ({ id: idOf(collection, r), data: r }))
}

export async function saveRecord(collection: CollectionId, id: string, data: Rec, previousId?: string | null, label?: string) {
  const next = await updateDataFile<Rec[]>(
    fileNameOf(collection),
    (rows) => {
      const out = rows.filter((r) => idOf(collection, r) !== id && (!previousId || idOf(collection, r) !== previousId))
      const at = rows.findIndex((r) => idOf(collection, r) === (previousId || id))
      if (at >= 0) out.splice(Math.min(at, out.length), 0, data)
      else out.push(data)
      return out
    },
    `${previousId ? "Update" : "Add"} ${collections[collection].singular}: ${label || id} (webmaster)`,
  )
  applyLocally(collectionFile[collection], next)
}

export async function deleteRecords(collection: CollectionId, ids: string[], label?: string) {
  if (!ids.length) return
  const next = await updateDataFile<Rec[]>(fileNameOf(collection), (rows) => rows.filter((r) => !ids.includes(idOf(collection, r))), `Remove ${label || `${ids.length} ${collections[collection].singular}(s)`} (webmaster)`)
  applyLocally(collectionFile[collection], next)
}

export async function readContent() {
  return (await readDataFile<SiteData["content"]>(DATA_FILES.content)).data
}
export async function saveContent(content: SiteData["content"]) {
  await saveContentPatch(content, "Update page text (webmaster)")
}
/** Saves only the given site.json fields, leaving everything else in the file as it is. */
export async function saveContentPatch(patch: Partial<SiteContent>, message = "Update site settings (webmaster)") {
  const next = await updateDataFile<SiteContent>(DATA_FILES.content, (saved) => ({ ...saved, ...patch }), message)
  applyLocally("content", next)
  return next
}

/** Full Census data set behind the infographic (apps/vite/data/census.json). */
export const CENSUS_FILE = "census.json"
export async function readCensus() {
  return (await readDataFile<CensusData>(CENSUS_FILE)).data
}
export async function saveCensus(data: CensusData) {
  await updateDataFile<CensusData>(CENSUS_FILE, () => data, "Update Census figures (webmaster)")
}

/** Downloads every data file in one JSON bundle (offline backup). */
export function downloadBackup() {
  const url = URL.createObjectURL(new Blob([JSON.stringify(current, null, 2)], { type: "application/json" }))
  const a = document.createElement("a")
  a.href = url
  a.download = `blkinaz-data-${todayISO()}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export const errorMessage = (e: unknown) =>
  e && typeof e === "object" && "message" in e ? String((e as { message: unknown }).message) : "That didn't work. Try again."
