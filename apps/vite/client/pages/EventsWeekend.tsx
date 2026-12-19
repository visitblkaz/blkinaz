import { Link } from "react-router-dom"
import { ArrowLeft, ArrowUpRight, MapPin } from "lucide-react"
import { Shell } from "@/components/Shell"
import { EventActions } from "@/components/EventActions"
import { categoryPath, cities, eventDate, eventPath, eventsCityPath, fmtDay, groupByCategory, thisWeekend } from "@/lib/data"
import { EVENTS_NAME, WEEKEND_PATH, breadcrumbJsonLd, itemListJsonLd, seo, weekendLabel } from "@/lib/seoCore"
import { useMeta } from "@/lib/useMeta"

/** /events/this-weekend */
export default function EventsWeekend() {
  const meta = seo.weekend(thisWeekend.length)
  useMeta(meta.title, meta.description, [
    itemListJsonLd("Black events in Arizona this weekend", thisWeekend.map(eventPath)),
    breadcrumbJsonLd([[EVENTS_NAME, "/events"], ["This weekend", WEEKEND_PATH]]),
  ])
  const groups = groupByCategory(thisWeekend).filter((g) => g.items.length > 0)
  const activeCities = cities.filter((c) => thisWeekend.some((e) => e.city === c))

  return (
    <Shell>
      <main className="mx-auto max-w-[1600px] px-ds-md pt-ds-md md:px-ds-xl md:pt-ds-lg">
        <nav aria-label="Breadcrumb" className="type-label flex items-center gap-ds-sm text-muted-foreground">
          <Link to="/events" className="inline-flex items-center gap-ds-sm hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> {EVENTS_NAME}
          </Link>
          <span>/</span>
          <span className="text-foreground">This weekend</span>
        </nav>

        <header className="mt-ds-lg grid gap-ds-md rounded-xl bg-primary p-ds-lg text-primary-foreground md:p-ds-xl lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="type-mono text-primary-foreground/60">{weekendLabel()} · Friday to Sunday</p>
            <h1 className="type-display mt-ds-sm text-[56px] uppercase md:text-[112px]">Black events in Arizona this weekend</h1>
          </div>
          <div className="lg:col-span-4">
            <p className="type-display text-[120px]">{thisWeekend.length}</p>
            <p className="type-body text-primary-foreground/70">{`events in ${activeCities.length} ${activeCities.length === 1 ? "city" : "cities"}, organized by category`}</p>
          </div>
        </header>

        {activeCities.length ? (
          <ul className="mt-ds-lg flex flex-wrap gap-ds-sm" aria-label="Weekend events by city">
            {activeCities.map((c, index) => (
              <li key={c} data-index={index}>
                <Link to={eventsCityPath(c)} className="type-label flex min-h-11 items-center gap-ds-sm rounded-full border border-border px-ds-md hover:border-foreground">
                  <MapPin className="h-4 w-4" />
                  {`Black events in ${c}`}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}

        {groups.length ? (
          <div className="mt-ds-2xl space-y-ds-2xl md:space-y-ds-3xl">
            {groups.map(({ cat, items }, index) => {
              const Icon = cat.icon
              return (
                <section key={cat.id} data-index={index} aria-labelledby={`wk-${cat.id}`}>
                  <div className="flex items-end justify-between gap-ds-md border-b-2 border-foreground pb-ds-sm">
                    <h2 id={`wk-${cat.id}`} className="type-heading flex items-center gap-ds-sm text-[32px] uppercase">
                      <Icon className="h-7 w-7" />
                      {`${cat.label} this weekend`}
                    </h2>
                    <Link to={categoryPath(cat.id)} className="type-caption underline underline-offset-4">{`All ${cat.label}`}</Link>
                  </div>
                  <ul className="mt-ds-lg grid gap-ds-md md:grid-cols-2 xl:grid-cols-3 xl:gap-ds-lg">
                    {items.map((e, i) => (
                      <li key={e.slug} data-index={i} className="flex flex-col rounded-xl border border-border bg-card hover:border-foreground">
                        <Link to={eventPath(e)} className="group flex flex-1 flex-col p-ds-md md:p-ds-lg">
                          <time dateTime={e.date} className="type-mono text-muted-foreground">{`${fmtDay(eventDate(e))} · ${e.start}`}</time>
                          <h3 className="type-body mt-ds-sm text-[20px] font-bold group-hover:underline">{e.title}</h3>
                          <p className="type-body mt-ds-xs text-muted-foreground">{e.description}</p>
                          <p className="type-caption mt-auto flex items-center justify-between gap-ds-md pt-ds-md">
                            <span>{`${e.venue}, ${e.city} · ${e.price}`}</span>
                            <ArrowUpRight className="h-4 w-4 shrink-0" />
                          </p>
                        </Link>
                        <EventActions event={e} className="border-t border-border px-ds-sm py-ds-xs md:px-ds-md" />
                      </li>
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
        ) : (
          <div className="mt-ds-xl">
            <div className="flex flex-wrap gap-ds-sm">
              <Link to="/events" className="ds-button ds-button-primary min-h-12 px-ds-lg">See what's coming up</Link>
              <Link to="/submit" className="ds-button ds-button-secondary hover:bg-primary hover:text-primary-foreground min-h-12 px-ds-lg">Add an event</Link>
            </div>
          </div>
        )}
      </main>
    </Shell>
  )
}
