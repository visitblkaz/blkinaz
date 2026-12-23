import { useState } from "react"
import { Link, Navigate } from "react-router-dom"
import { ArrowLeft, ArrowUpRight } from "lucide-react"
import { Shell } from "@/components/Shell"
import { eventDate, eventPath, fmtDay, groupByCategory } from "@/lib/data"
import { seasonEvents, SEASONS, type SeasonId } from "@/lib/seasons"
import { assetPath } from "@/lib/assetPath"
import { EVENTS_NAME, breadcrumbJsonLd, itemListJsonLd } from "@/lib/seoCore"
import { useMeta } from "@/lib/useMeta"

/** Seasonal spotlight on the This Week door: every MLK Weekend or Black History Month event statewide. */
export default function SeasonPage({ id }: { id: SeasonId }) {
  const season = SEASONS[id]
  const all = seasonEvents(id)
  const [city, setCity] = useState<string | null>(null)
  useMeta(
    `${season.title} | ${EVENTS_NAME}`,
    `${season.short} events across Arizona, by category and city. Dates, places and links.`,
    [itemListJsonLd(season.title, all.map(eventPath)), breadcrumbJsonLd([[EVENTS_NAME, "/events"], [season.short, season.path]])],
    { path: season.path },
  )
  // No events yet: the section stays hidden.
  if (!all.length) return <Navigate to="/events" replace />

  const cityList = Array.from(new Set(all.map((e) => e.city))).sort()
  const shown = city ? all.filter((e) => e.city === city) : all
  const groups = groupByCategory(shown).filter((g) => g.items.length > 0)
  const count = (n: number) => `${n} ${n === 1 ? "event" : "events"}`

  return (
    <Shell>
      <main className="mx-auto max-w-[1600px] px-ds-md md:px-ds-xl">
        <Link to="/events" className="type-label mt-ds-md inline-flex min-h-12 items-center gap-ds-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> This Week in Black Arizona
        </Link>
        <header className="py-ds-xl md:py-ds-2xl">
          <h1 className="type-display text-[48px] uppercase md:text-[104px]">{season.title}</h1>
          <p className="type-body mt-ds-sm text-[19px]">
            <span className="mr-ds-sm inline-block h-2 w-2 rounded-full bg-accent align-middle" aria-hidden="true" />
            {`${count(all.length)} statewide in ${cityList.length} ${cityList.length === 1 ? "city" : "cities"}`}
          </p>
        </header>

        {season.heroImage ? (
          <img src={assetPath(season.heroImage)} alt={season.heroAlt ?? ""} className="h-[240px] w-full object-cover md:h-[400px]" />
        ) : null}

        {cityList.length > 1 ? (
          <section aria-labelledby="season-cities" className="border-t border-border py-ds-xl">
            <h2 id="season-cities" className="type-heading text-[26px] uppercase">By city</h2>
            <ul className="mt-ds-md flex flex-wrap gap-ds-sm">
              <li>
                <button type="button" aria-pressed={!city} onClick={() => setCity(null)} className="type-label min-h-12 rounded-full border border-border px-ds-lg hover:border-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">
                  {`Statewide · ${all.length}`}
                </button>
              </li>
              {cityList.map((c, index) => (
                <li key={c} data-index={index}>
                  <button type="button" aria-pressed={city === c} onClick={() => setCity(c)} className="type-label min-h-12 rounded-full border border-border px-ds-lg hover:border-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">
                    {`${c} · ${all.filter((e) => e.city === c).length}`}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section aria-labelledby="season-cats" className="border-t border-border py-ds-2xl md:py-ds-3xl">
          <h2 id="season-cats" className="type-heading text-[32px] uppercase md:text-[48px]">{city ? `By category in ${city}` : "By category"}</h2>
          <div className="mt-ds-lg grid gap-ds-lg md:grid-cols-2 xl:grid-cols-3" aria-live="polite">
            {groups.map(({ cat, items }, index) => {
              const Icon = cat.icon
              return (
                <section key={cat.id} data-index={index} aria-labelledby={`season-${cat.id}`} className="rounded-xl border border-border p-ds-lg md:p-ds-xl">
                  <div className="flex items-center justify-between gap-ds-md">
                    <h3 id={`season-${cat.id}`} className="type-heading flex items-center gap-ds-sm text-[26px]"><Icon className="h-6 w-6 text-success" />{cat.label}</h3>
                    <span className="type-mono text-muted-foreground">{count(items.length)}</span>
                  </div>
                  <ul className="mt-ds-md divide-y divide-border border-t border-border">
                    {items.map((e, i) => (
                      <li key={e.slug} data-index={i}>
                        <Link to={eventPath(e)} className="group flex min-h-14 items-center justify-between gap-ds-md py-ds-md">
                          <span className="min-w-0">
                            <span className="type-mono block text-muted-foreground">{`${fmtDay(eventDate(e))} · ${e.start} · ${e.city}`}</span>
                            <span className="type-body block font-semibold group-hover:underline">{e.title}</span>
                            <span className="type-caption block text-muted-foreground">{`${e.venue} · ${e.price}`}</span>
                          </span>
                          <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
        </section>
      </main>
    </Shell>
  )
}
