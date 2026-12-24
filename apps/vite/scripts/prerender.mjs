/**
 * Post-build SEO step for GitHub Pages. Run after `vite build` with:
 *   node --experimental-strip-types apps/vite/scripts/prerender.mjs
 *
 * Writes a real, indexable HTML file for every route — hub, events front door, this weekend,
 * every event, event category (+ city), directory category (+ city), city and listing — each with
 * its own <title>, meta description, canonical URL, Open Graph tags, schema.org JSON-LD
 * (Event, LocalBusiness, ItemList, BreadcrumbList, WebSite) and readable text content.
 * Titles, URLs and schema come from client/lib/seoCore.ts, the same code the live app uses.
 * Data comes from apps/vite/data/*.json — the files the webmaster area edits on GitHub.
 * Also writes sitemap.xml, robots.txt and 404.html. Past events are skipped.
 */
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import {
  SITE_URL,
  WEEKEND_PATH,
  breadcrumbJsonLd,
  categoryPath,
  cityPath,
  dirPath,
  dirPhrase,
  eventJsonLd,
  eventPath,
  eventsCityPath,
  inWeekend,
  isLiveAt,
  itemListJsonLd,
  listingJsonLd,
  listingPath,
  seo,
  websiteJsonLd,
} from "../client/lib/seoCore.ts"
import { BUCKET_LIST } from "../client/lib/bucketList.ts"

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const dist = path.join(root, "dist")
const cfgSrc = await readFile(path.join(root, "client/lib/siteConfig.ts"), "utf8")
const fromCfg = (key) => (cfgSrc.match(new RegExp(`${key}:[^"\\n]*"([^"]*)"`)) || [])[1] || ""
void fromCfg
const SITE = (process.env.SITE_URL || SITE_URL).replace(/\/$/, "")

const shell = await readFile(path.join(dist, "index.html"), "utf8")
await copyFile(path.join(dist, "index.html"), path.join(dist, "404.html"))

/* The data home: apps/vite/data/*.json in this repository (same files the app bundles). */
const dataDir = path.join(root, "data")
const readJson = async (name, fallback) => {
  try {
    return JSON.parse(await readFile(path.join(dataDir, name), "utf8"))
  } catch {
    console.warn(`prerender: ${name} missing or invalid — skipped.`)
    return fallback
  }
}
const files = {
  event: await readJson("events.json", []),
  listing: await readJson("listings.json", []),
  kids: await readJson("kids.json", []),
  event_category: await readJson("event-categories.json", []),
  dir_category: await readJson("directory-categories.json", []),
  city: await readJson("cities.json", []),
  content: [await readJson("site.json", {})],
}

const pick = (c) => [...(files[c] || [])]
const byOrder = (a, b) => (Number(a.order) || 0) - (Number(b.order) || 0)
const eventCats = pick("event_category").sort(byOrder)
const dirCats = pick("dir_category").sort(byOrder)
const cities = pick("city").sort(byOrder).map((c) => c.name)
const content = pick("content")[0] || {}
// Same rule as the app: live site shows only real events with a source link and real listings whose links work.
const preview = !!content.sampleData
const AGGREGATOR = /phxsoul|allevents\.|eventbrite\.com\/d\/|evvnt|patch\.com\/.*\/calendar/i
const eventOk = (e) => (!e.placeholder && /^https?:\/\/\S+\.\S+/.test(e.link || "") && !AGGREGATOR.test(e.link)) || (preview && e.placeholder)
const listingOk = (l) => (!l.placeholder && l.linksStatus === "working") || (preview && l.placeholder)
const events = pick("event").filter((e) => isLiveAt(e.date)).filter(eventOk).sort((a, b) => a.date.localeCompare(b.date))
const listings = pick("listing").filter(listingOk).sort((a, b) => a.name.localeCompare(b.name))
const catLabel = (id) => eventCats.find((c) => c.id === id)?.label || id
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])
const a = (href, text) => `<a href="${esc(href)}">${esc(text)}</a>`
const ul = (items) => (items.length ? `<ul>${items.join("")}</ul>` : "")
const eventLi = (e) => `<li>${a(eventPath(e), e.title)}, <time datetime="${esc(e.date)}">${esc(e.date)}</time> ${esc(e.start)}, ${esc(e.venue)}, ${esc(e.city)}</li>`
const listingLi = (l) => `<li>${a(listingPath(l), l.name)}, ${esc(l.city)}${l.address ? `, ${esc(l.address)}` : ""}</li>`

const sitemap = []
/** Writes one static page. `index: false` keeps thin pages out of the sitemap and adds noindex. */
async function page(meta, { jsonLd = [], body = "", priority = "0.6", index = true } = {}) {
  const url = `${SITE}${meta.path}`
  const head = [
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<meta name="robots" content="${index ? "index, follow, max-image-preview:large" : "noindex, follow"}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Visit Black Arizona" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${SITE}/mercury-stock/hero-desert-sunset.jpg" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    ...[].concat(jsonLd).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>`),
  ].join("\n    ")
  let html = shell.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(meta.title)}</title>`)
  html = html.replace("</head>", `    ${head}\n  </head>`)
  html = html.replace('<div id="root"></div>', `<div id="root"><main>${body}</main></div>`)
  const file = meta.path === "/" ? path.join(dist, "index.html") : path.join(dist, meta.path, "index.html")
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, html)
  if (index) sitemap.push({ url, priority })
}

/* ---- Hub & fixed pages ---- */
await page(seo.home(), {
  jsonLd: websiteJsonLd(SITE),
  priority: "1.0",
  body: `<h1>Visit Black Arizona</h1><p>${esc(content.hubIntro || content.footerBlurb || "The statewide hub for Black Arizona.")}</p>
    <h2>Directory</h2>${ul(dirCats.map((c) => `<li>${a(dirPath(c.id), `${cap(dirPhrase(c))} in Arizona`)}</li>`))}
    <h2>Cities</h2>${ul(cities.map((c) => `<li>${a(cityPath(c), `Black ${c}`)}</li>`))}
    <h2>This Week in Black Arizona</h2>${ul(eventCats.map((c) => `<li>${a(categoryPath(c.id), `Black ${c.label.toLowerCase()} events`)}</li>`))}`,
})
/* Porch routes: order, wording and on/off come from site.json (edited in /admin). */
const routeHref = { thisweek: "/events", hub: "/", directory: "/directory", digest: "/month-ahead", submit: "/submit" }
const routeFallback = [
  { id: "thisweek", title: "This Week in Black Arizona", show: true },
  { id: "hub", title: "Visit Black Arizona", show: true },
  { id: "directory", title: "The Directory", show: true },
  { id: "digest", title: "The Month Ahead", show: true },
  { id: "submit", title: "Submit an event", show: true },
]
const porchRoutes = (Array.isArray(content.porchRoutes) && content.porchRoutes.length ? content.porchRoutes : routeFallback).filter((r) => r.show !== false && routeHref[r.id])
await page(seo.porch(), {
  priority: "0.9",
  body: `<h1>Where are you headed?</h1><p>${esc(content.porchIntro || "")}</p>${ul(porchRoutes.map((r) => `<li>${a(routeHref[r.id], r.blurb ? `${r.title}: ${r.blurb}` : r.title)}</li>`))}`,
})
const nowMonth = new Date().toISOString().slice(0, 7)
const eventMonths = [...new Set(events.map((e) => e.date.slice(0, 7)))].sort()
const issue = eventMonths.includes(nowMonth) ? nowMonth : eventMonths.find((m) => m > nowMonth) || ""
const issueLabel = new Date(`${issue || nowMonth}-15T12:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })
const issueEvents = issue ? events.filter((e) => e.date.startsWith(issue)) : events
await page(seo.digest(issueLabel), {
  priority: "0.7",
  body: `<h1>The Month Ahead, ${esc(issueLabel)}</h1>${ul(issueEvents.map(eventLi))}${content.digestBuyUrl ? `<p>${a(content.digestBuyUrl, "Buy the printed digest")}${content.digestOrderBy ? ` by ${esc(content.digestOrderBy)}` : ""}</p>` : ""}`,
})
await page(seo.passport(issueLabel), { priority: "0.5", body: `<h1>Your Black Arizona passport for ${esc(issueLabel)}</h1><p>Stamp the events you went to and add a photo from each one.</p>${ul(issueEvents.map(eventLi))}` })
await page(seo.bingo(issueLabel), { priority: "0.5", body: `<h1>Black Arizona bingo for ${esc(issueLabel)}</h1><p>A bingo card made from this month's events and things to do. Five in a row wins.</p>` })
await page(seo.plan(issueLabel), { priority: "0.5", body: `<h1>Plan your ${esc(issueLabel)} in Black Arizona</h1>${ul(issueEvents.map(eventLi))}` })

await page(seo.play(issueLabel), { priority: "0.5", body: `<h1>Play</h1><p>Play on your phone or with us on social.</p>${ul([a("/month-ahead/passport", "Passport"), a("/month-ahead/bingo", "Bingo"), a("/month-ahead/bracket", "Weekend Bracket"), a("/month-ahead/lineup", "Build Your Lineup"), a("/month-ahead/weekend", "Which Weekend Are You?"), a("/month-ahead/frame", "Add Yours")])}` })
await page(seo.whichWeekend(), { priority: "0.4", body: `<h1>Which weekend are you?</h1><p>Three taps and we match you with one of this week's events.</p>` })
await page(seo.bracket(), { priority: "0.4", body: `<h1>Weekend Bracket</h1><p>Eight of this week's events go head to head in our Story polls. Friday's winner is the weekend pick.</p>` })
await page(seo.lineup(), { priority: "0.4", body: `<h1>Build your lineup</h1><p>Pick a headliner, first stop, late night and Sunday reset from this week's events and places. Save the poster and post it.</p>` })
await page(seo.frame(), { priority: "0.4", body: `<h1>Add Yours</h1><p>Put your event photo in our frame and tag @thisweekinblkaz.</p>` })
await page(seo.quiz(issueLabel), { priority: "0.4", body: `<h1>What's your Black AZ type?</h1><p>Five quick questions. Get your type, then post your card and tag @blkinaz.</p>` })
await page(seo.bucketList(), { priority: "0.7", body: `<h1>The bucket list</h1><p>25 of our places, from Phoenix to Tucson to Flagstaff. Check each one off as you go.</p>${ul(BUCKET_LIST.map((b) => `<li>${a(listingPath(b), b.do)}, ${esc(b.city)}</li>`))}` })
await page(seo.visit(), { priority: "0.9", body: `<h1>The newcomer handbook</h1>${ul(dirCats.map((c) => `<li>${a(dirPath(c.id), cap(dirPhrase(c)))}</li>`))}` })
await page(seo.directory(), { priority: "0.9", body: `<h1>The directory</h1><p>Every place we list across Arizona, open to anyone.</p>${ul(dirCats.map((c) => `<li>${a(dirPath(c.id), cap(dirPhrase(c)))}</li>`))}` })
await page(seo.kids(), { body: `<h1>Things to do with kids</h1>${ul(listings.filter((l) => l.kids).map((l) => `<li>${a(`/listing/${l.slug}`, l.name)}</li>`))}` })
for (const [p, t, d] of [
  ["/submit", "Submit an event or business | BLK in AZ", "Add your Arizona event or in-person Black-owned business to BLK in AZ."],
  ["/alerts", "Event alerts by city and type | BLK in AZ", "Get alerts about Black events in your Arizona city and add BLK in AZ to your home screen."],
  ["/privacy", "Privacy policy | BLK in AZ", "How BLK in AZ handles email signups, push alerts and visit counts, and what we never do with your information."],
  ["/terms", "Terms of use | BLK in AZ", "The plain terms for using BLK in AZ: event listings, tickets, business listings and the printed digest."],
]) {
  await page({ title: t, description: d, path: p }, { priority: "0.3", body: `<h1>${esc(t)}</h1><p>${esc(d)}</p>` })
}

/* ---- Events front door, weekend, cities ---- */
await page(seo.events(), {
  priority: "0.9",
  jsonLd: [itemListJsonLd("Black events in Arizona", events.slice(0, 30).map(eventPath), SITE)],
  body: `<h1>This Week in Black Arizona</h1>${eventCats
    .map((c) => `<section><h2>${a(categoryPath(c.id), c.label)}</h2><p>${esc(c.blurb)}</p>${ul(events.filter((e) => e.category === c.id).slice(0, 5).map(eventLi))}</section>`)
    .join("")}`,
})
const weekend = events.filter((e) => inWeekend(e.date))
await page(seo.weekend(weekend.length), {
  priority: "0.9",
  jsonLd: [itemListJsonLd("Black events in Arizona this weekend", weekend.map(eventPath), SITE)],
  body: `<h1>Black events in Arizona this weekend</h1>${ul(weekend.map(eventLi))}`,
})
/* ---- Season pages (matching mirrors client/lib/seasons.ts) ---- */
const monthOf = (iso) => Number(iso.slice(5, 7))
const seasonText = (e) => `${e.title} ${e.description}`
const SEASON_DEFS = [
  { id: "mlk", title: "MLK Weekend in Black Arizona", short: "MLK Weekend", path: "/events/mlk-weekend",
    match: (e) => e.season === "mlk" || (monthOf(e.date) === 1 && /\bMLK\b|Martin Luther King/i.test(seasonText(e))) },
  { id: "bhm", title: "Black History Month in Black Arizona", short: "Black History Month", path: "/events/black-history-month",
    match: (e) => e.season === "bhm" || (monthOf(e.date) === 2 && /Black History/i.test(seasonText(e))) },
  { id: "allstar", title: "All-Star Weekend in Black Arizona", short: "All-Star Weekend", path: "/events/all-star-weekend",
    match: (e) => e.season === "allstar" || /all-star/i.test(seasonText(e)) },
]
for (const s of SEASON_DEFS) {
  const list = events.filter(s.match)
  if (!list.length) continue
  await page(
    { title: `${s.title} | This Week in Black Arizona`, description: `${s.short} events across Arizona, by category and city. Dates, places and links.`, path: s.path },
    {
      priority: "0.8",
      jsonLd: [itemListJsonLd(s.title, list.map(eventPath), SITE), breadcrumbJsonLd([["This Week in Black Arizona", "/events"], [s.short, s.path]], SITE)],
      body: `<h1>${esc(s.title)}</h1>${ul(list.map(eventLi))}`,
    },
  )
}
for (const city of cities) {
  const list = events.filter((e) => e.city === city)
  await page(seo.eventsCity(city, list.length), {
    priority: "0.7",
    index: list.length > 0,
    jsonLd: [itemListJsonLd(`Black events in ${city}, AZ`, list.map(eventPath), SITE)],
    body: `<h1>Black events in ${esc(city)}</h1>${ul(list.map(eventLi))}`,
  })
}

/* ---- Event categories (+ city) and events ---- */
for (const c of eventCats) {
  const list = events.filter((e) => e.category === c.id)
  await page(seo.eventCategory(c, undefined, list.length), {
    priority: "0.8",
    jsonLd: [itemListJsonLd(`Black ${c.label} events in Arizona`, list.map(eventPath), SITE), breadcrumbJsonLd([["This Week in Black Arizona", "/events"], [c.label, categoryPath(c.id)]], SITE)],
    body: `<h1>Black ${esc(c.label)} events in Arizona</h1><p>${esc(c.blurb)}</p>${ul(list.map(eventLi))}`,
  })
  for (const city of cities) {
    const inCity = list.filter((e) => e.city === city)
    if (!inCity.length) continue
    await page(seo.eventCategory(c, city, inCity.length), {
      priority: "0.7",
      jsonLd: [itemListJsonLd(`Black ${c.label} events in ${city}, AZ`, inCity.map(eventPath), SITE), breadcrumbJsonLd([["This Week in Black Arizona", "/events"], [c.label, categoryPath(c.id)], [city, categoryPath(c.id, city)]], SITE)],
      body: `<h1>Black ${esc(c.label)} events in ${esc(city)}, AZ</h1>${ul(inCity.map(eventLi))}`,
    })
  }
}
for (const e of events) {
  const label = catLabel(e.category)
  await page(seo.event(e, label), {
    priority: "0.8",
    jsonLd: [eventJsonLd(e, label, SITE), breadcrumbJsonLd([["This Week in Black Arizona", "/events"], [label, categoryPath(e.category)], [e.city, categoryPath(e.category, e.city)], [e.title, eventPath(e)]], SITE)],
    body: `<article><p>${a(categoryPath(e.category), label)} · ${a(eventsCityPath(e.city), e.city)}</p><h1>${esc(e.title)}</h1>
      <p><time datetime="${esc(e.date)}">${esc(e.date)}</time> · ${esc(e.start)}${e.end ? ` – ${esc(e.end)}` : ""}</p>
      <p>${esc(e.venue)}<br />${esc(e.address)}</p><p>${esc(e.description)}</p><p>Admission: ${esc(e.price || "See event page")}</p>
      ${e.link && !e.placeholder ? `<p>${a(e.link, e.linkLabel || "Event page")}</p>` : "<p>Sample event. Not for launch.</p>"}<p>Source: ${esc(e.source)} · Checked ${esc(e.lastVerified)}</p></article>`,
  })
}

/* ---- Directory categories (+ city), cities, listings ---- */
for (const c of dirCats) {
  const list = listings.filter((l) => l.category === c.id)
  await page(seo.dirCategory(c, undefined, list.length), {
    priority: "0.8",
    jsonLd: [itemListJsonLd(`${cap(dirPhrase(c))} in Arizona`, list.map(listingPath), SITE), breadcrumbJsonLd([["Visit Black Arizona", "/"], [c.label, dirPath(c.id)]], SITE)],
    body: `<h1>${esc(cap(dirPhrase(c)))} in Arizona</h1>${ul(list.map(listingLi))}<h2>By city</h2>${ul(cities.filter((city) => list.some((l) => l.city === city)).map((city) => `<li>${a(dirPath(c.id, city), `${cap(dirPhrase(c))} in ${city}`)}</li>`))}`,
  })
  for (const city of cities) {
    const inCity = list.filter((l) => l.city === city)
    if (!inCity.length) continue
    await page(seo.dirCategory(c, city, inCity.length), {
      priority: "0.8",
      jsonLd: [itemListJsonLd(`${cap(dirPhrase(c))} in ${city}, AZ`, inCity.map(listingPath), SITE), breadcrumbJsonLd([["Visit Black Arizona", "/"], [c.label, dirPath(c.id)], [city, dirPath(c.id, city)]], SITE)],
      body: `<h1>${esc(cap(dirPhrase(c)))} in ${esc(city)}, AZ</h1>${ul(inCity.map(listingLi))}`,
    })
  }
}
for (const city of cities) {
  const here = listings.filter((l) => l.city === city)
  await page(seo.city(city), {
    priority: "0.7",
    jsonLd: [itemListJsonLd(`Black ${city}, AZ`, here.map(listingPath), SITE)],
    body: `<h1>Black ${esc(city)}</h1><h2>${a(eventsCityPath(city), `Black events in ${city}`)}</h2>${ul(events.filter((e) => e.city === city).slice(0, 10).map(eventLi))}
      <h2>Directory</h2>${ul(dirCats.filter((c) => here.some((l) => l.category === c.id)).map((c) => `<li>${a(dirPath(c.id, city), `${cap(dirPhrase(c))} in ${city}`)}</li>`))}`,
  })
}
for (const l of listings) {
  const c = dirCats.find((x) => x.id === l.category) || { id: l.category, label: l.category }
  const links = [l.website, ...(l.social || []).map((s) => s.url)].filter(Boolean)
  await page(seo.listing(l, c), {
    priority: "0.6",
    jsonLd: [listingJsonLd(l, c, SITE), breadcrumbJsonLd([["Visit Black Arizona", "/"], [c.label, dirPath(c.id)], [l.city, dirPath(c.id, l.city)], [l.name, listingPath(l)]], SITE)],
    body: `<article><p>${a(dirPath(c.id, l.city), `${cap(dirPhrase(c))} in ${l.city}`)}</p><h1>${esc(l.name)}</h1><p>${esc(l.description)}</p>
      ${l.address ? `<address>${esc(l.address)}</address>` : ""}${links.length ? ul(links.map((u) => `<li>${a(u, u)}</li>`)) : ""}
      <p>${l.placeholder ? "Sample listing. Not for launch." : `Source: ${esc(l.source)} · Links checked ${esc(l.lastVerified)}`}</p></article>`,
  })
}

/* ---- Sitemap & robots ---- */
const today = new Date().toISOString().slice(0, 10)
await writeFile(
  path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap
    .map((r) => `  <url><loc>${esc(r.url)}</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>${r.priority}</priority></url>`)
    .join("\n")}\n</urlset>\n`,
)
await writeFile(path.join(dist, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /search\n\nSitemap: ${SITE}/sitemap.xml\n`)
console.log(`prerender: ${sitemap.length} indexable pages, sitemap.xml, robots.txt and 404.html written (weekend path ${WEEKEND_PATH}).`)
