import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom"
import { ArrowLeft, ArrowUpRight, MapPin } from "lucide-react"
import { Shell } from "@/components/Shell"
import { EventActions } from "@/components/EventActions"
import { categoryPath, cities, cityFromSlug, eventCat, eventCategories, eventDate, eventPath, events, fmtDay, isEventCategory } from "@/lib/data"
import { EVENTS_NAME, breadcrumbJsonLd, itemListJsonLd, seo } from "@/lib/seoCore"
import { useMeta } from "@/lib/useMeta"

/** /events/:category and /events/:category/in/:city */
export default function EventCategory() {
  const { category = "", city: cityParam } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const valid = isEventCategory(category)
  const cat = valid ? eventCat(category) : undefined
  const city = cityFromSlug(cityParam ?? params.get("city") ?? "")
  const kidsOnly = params.get("kids") === "1"

  const inCat = cat ? events.filter((e) => e.category === cat.id && (!kidsOnly || e.kids)) : []
  const list = inCat.filter((e) => !city || e.city === city)
  const meta = cat ? seo.eventCategory(cat, city, list.length) : { title: "Events | BLK in AZ", description: "", path: "/events" }
  useMeta(
    meta.title,
    meta.description,
    cat
      ? [
          itemListJsonLd(`Black ${cat.label} events in ${city ?? "Arizona"}`, list.map(eventPath)),
          breadcrumbJsonLd([[EVENTS_NAME, "/events"], [cat.label, categoryPath(cat.id)], ...(city ? [[city, meta.path] as [string, string]] : [])]),
        ]
      : undefined,
    { path: meta.path, noindex: !!city && list.length === 0 },
  )

  if (!cat) {
    // Legacy /events/:slug links resolve into their category.
    const legacy = events.find((e) => e.slug === category)
    return <Navigate to={legacy ? eventPath(legacy) : "/events"} replace />
  }

  const kidsQuery = kidsOnly ? "?kids=1" : ""
  const goCity = (c?: string) => navigate(`${categoryPath(cat.id, c)}${kidsQuery}`, { replace: true })
  const setKids = (on: boolean) => navigate(`${categoryPath(cat.id, city)}${on ? "?kids=1" : ""}`, { replace: true })
  const Icon = cat.icon
  const where = city ? `${city}, AZ` : "Arizona"

  return (
    <Shell>
      <main className="mx-auto max-w-[1600px] px-ds-md pt-ds-md md:px-ds-xl md:pt-ds-lg">
        <nav aria-label="Breadcrumb" className="type-label flex flex-wrap items-center gap-ds-sm text-muted-foreground">
          <Link to="/events" className="inline-flex items-center gap-ds-sm hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> All categories
          </Link>
          <span>/</span>
          {city ? <Link to={categoryPath(cat.id)} className="hover:text-foreground">{cat.label}</Link> : <span className="text-foreground">{cat.label}</span>}
          {city ? <span>/</span> : null}
          {city ? <span className="text-foreground">{city}</span> : null}
        </nav>

        <header className="mt-ds-lg grid gap-ds-md lg:grid-cols-12 lg:gap-ds-lg">
          <div className="flex flex-col justify-between gap-ds-xl rounded-xl bg-primary p-ds-md text-primary-foreground md:p-ds-xl lg:col-span-8">
            <span className="flex h-16 w-16 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <Icon className="h-8 w-8" strokeWidth={1.5} />
            </span>
            <div>
              <p className="type-mono text-primary-foreground/60">{`${EVENTS_NAME} · ${city ?? "Statewide"}`}</p>
              <h1 className="type-display mt-ds-sm text-[56px] uppercase md:text-[104px]">{`Black ${cat.label} events in ${where}`}</h1>
              <p className="type-body mt-ds-sm max-w-xl text-[20px] text-primary-foreground/80">{cat.blurb}</p>
            </div>
          </div>
          <div className="flex flex-col rounded-xl border border-border p-ds-md md:p-ds-lg lg:col-span-4">
            <h2 className="type-label uppercase text-muted-foreground">{`${cat.label} by city`}</h2>
            <ul className="mt-ds-sm divide-y divide-border">
              {cities
                .map((c) => ({ c, n: inCat.filter((e) => e.city === c).length }))
                .filter((x) => x.n > 0)
                .map(({ c, n }, index) => (
                  <li key={c} data-index={index}>
                    <Link to={`${categoryPath(cat.id, c)}${kidsQuery}`} replace aria-current={city === c ? "page" : undefined} className="type-body flex min-h-11 w-full items-center justify-between gap-ds-md hover:underline aria-[current=page]:font-bold">
                      {`${cat.label} in ${c}`}
                      <span className="type-mono">{n}</span>
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        </header>

        <ul className="-mx-ds-md mt-ds-xl flex gap-ds-sm overflow-x-auto px-ds-md pb-ds-xs md:mx-0 md:flex-wrap md:px-0" aria-label="Switch category">
          {eventCategories.map((c, index) => {
            const CIcon = c.icon
            return (
              <li key={c.id} data-index={index}>
                <Link to={categoryPath(c.id, city)} aria-current={c.id === cat.id ? "page" : undefined} className="type-label flex min-h-11 items-center gap-ds-sm whitespace-nowrap rounded-full border border-border px-ds-md hover:border-foreground aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground">
                  <CIcon className="h-4 w-4" />
                  {c.label}
                </Link>
              </li>
            )
          })}
        </ul>

        <div className="mt-ds-lg flex justify-end">
          <label className="type-label flex min-h-12 shrink-0 cursor-pointer items-center gap-ds-sm">
            <input type="checkbox" checked={kidsOnly} onChange={(ev) => setKids(ev.target.checked)} className="h-6 w-6 accent-primary" />
            Kid-friendly only
          </label>
        </div>

        <section aria-labelledby="list-title" aria-live="polite" className="mt-ds-lg border-t border-border pt-ds-2xl md:pt-ds-3xl">
          <h2 id="list-title" className="type-heading text-[32px] uppercase md:text-[48px]">{`${list.length} ${list.length === 1 ? "event" : "events"} ${city ? `in ${city}` : "statewide"}`}</h2>
          {list.length > 0 ? (
            <ul className="mt-ds-lg grid gap-ds-md md:grid-cols-2 xl:grid-cols-3 xl:gap-ds-lg">
              {list.map((e, index) => (
                <li key={e.slug} data-index={index} className="flex flex-col rounded-xl border border-border bg-card hover:border-foreground">
                  <Link to={eventPath(e)} className="group flex flex-1 flex-col p-ds-md md:p-ds-lg">
                    <span className="flex items-start justify-between gap-ds-md">
                      <time dateTime={e.date} className="type-mono text-muted-foreground">{`${fmtDay(eventDate(e))} · ${e.start}`}</time>
                      {e.featured ? <span className="type-label rounded-full bg-accent px-ds-sm py-ds-xs text-accent-foreground">Highlight</span> : null}
                    </span>
                    <span className="type-body mt-ds-sm block text-[20px] font-bold group-hover:underline">{e.title}</span>
                    <span className="type-body mt-ds-xs block text-muted-foreground">{e.description}</span>
                    <span className="mt-auto flex items-center justify-between gap-ds-md pt-ds-md">
                      <span className="type-caption flex items-center gap-ds-xs"><MapPin className="h-4 w-4 shrink-0" />{`${e.venue}, ${e.city}`}</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0" />
                    </span>
                  </Link>
                  <EventActions event={e} className="border-t border-border px-ds-sm py-ds-xs md:px-ds-md" />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-ds-md">
              <div className="flex flex-wrap gap-ds-sm">
                {city ? <button type="button" onClick={() => goCity()} className="ds-button ds-button-secondary hover:bg-primary hover:text-primary-foreground min-h-12 px-ds-lg">All of Arizona</button> : null}
                <Link to="/submit" className="ds-button ds-button-primary min-h-12 px-ds-lg">Add one</Link>
              </div>
            </div>
          )}
        </section>
      </main>
    </Shell>
  )
}
