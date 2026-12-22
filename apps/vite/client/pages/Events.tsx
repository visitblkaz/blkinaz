import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { Shell } from "@/components/Shell"
import { FeaturedHero } from "@/components/home/FeaturedHero"
import { ArizonaMap } from "@/components/home/ArizonaMap"
import { EmailSignup } from "@/components/EmailSignup"
import { SeasonSpotlight } from "@/components/seasons/SeasonSpotlight"
import { SaveDatesStrip } from "@/components/SaveDatesStrip"
import { AddToPlan } from "@/components/AddToPlan"
import { EventActions } from "@/components/EventActions"
import { eventItem } from "@/lib/myPlan"
import { categoryPath, cities, cityFromSlug, content, eventDate, eventPath, events, eventsCityPath, fmtDay, groupByCategory, thisWeek, thisWeekend, WEEKEND_PATH } from "@/lib/data"
import { EVENTS_NAME, breadcrumbJsonLd, itemListJsonLd, seo, weekendLabel } from "@/lib/seoCore"
import { useMeta } from "@/lib/useMeta"

/** This Week in Black Arizona (thisweekinblackarizona.com). */
export default function Events() {
  const { city: citySlugParam } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const city = cityFromSlug(citySlugParam ?? params.get("city") ?? "")
  const kidsOnly = params.get("kids") === "1"

  const scoped = events.filter((e) => (!city || e.city === city) && (!kidsOnly || e.kids))
  const groups = groupByCategory(scoped)
  const meta = city ? seo.eventsCity(city, scoped.length) : seo.events()
  useMeta(
    meta.title,
    meta.description,
    [
      itemListJsonLd(city ? `Black events in ${city}, AZ` : "Black events in Arizona", scoped.slice(0, 30).map(eventPath)),
      breadcrumbJsonLd(city ? [[EVENTS_NAME, "/events"], [city, meta.path]] : [[EVENTS_NAME, "/events"]]),
    ],
    { path: meta.path },
  )

  const kidsQuery = kidsOnly ? "?kids=1" : ""
  const catLink = (id: string) => `${categoryPath(id, city)}${kidsQuery}`
  const goCity = (c?: string) => navigate(`${c ? eventsCityPath(c) : "/events"}${kidsQuery}`, { replace: true })
  const setKids = (on: boolean) => navigate(`${city ? eventsCityPath(city) : "/events"}${on ? "?kids=1" : ""}`, { replace: true })
  const weekendList = (thisWeekend.length ? thisWeekend : thisWeek).slice(0, 6)

  return (
    <Shell>
      <main className="mx-auto max-w-[1600px] px-ds-md md:px-ds-xl">
        {/* ---------- Page header ---------- */}
        <header className="flex flex-col gap-ds-sm py-ds-xl md:py-ds-2xl lg:flex-row lg:items-end lg:justify-between lg:gap-ds-xl">
          <h1 className="type-display text-[48px] uppercase md:text-[88px]">{city ? `Events in ${city}` : "This Week in Black Arizona"}</h1>
          <p className="type-body max-w-md text-[19px] text-muted-foreground">{content.eventsIntro}</p>
        </header>

        {!city ? <SaveDatesStrip /> : null}

        {!city ? <SeasonSpotlight /> : null}

        {/* ---------- 1. Pick of the week ---------- */}
        {!city ? (
          <section aria-label="Pick of the week" className="pb-ds-2xl md:pb-ds-3xl">
            <FeaturedHero />
          </section>
        ) : null}

        {/* ---------- 2. This weekend ---------- */}
        {!city && weekendList.length ? (
          <section aria-labelledby="weekend-title" className="border-t border-border py-ds-2xl md:py-ds-3xl">
            <div className="flex flex-col gap-ds-sm md:flex-row md:items-end md:justify-between">
              <div>
                <p className="type-mono text-muted-foreground">{weekendLabel()}</p>
                <h2 id="weekend-title" className="type-heading mt-ds-xs text-[32px] uppercase md:text-[48px]">{thisWeekend.length ? "This weekend" : "Coming up this week"}</h2>
              </div>
              <Link to={WEEKEND_PATH} className="ds-button ds-button-primary min-h-12 self-start px-ds-lg md:self-auto">
                {thisWeekend.length ? `See all ${thisWeekend.length} this weekend` : "This weekend"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <ul className="mt-ds-lg grid gap-ds-sm md:grid-cols-2 md:gap-ds-md xl:grid-cols-3">
              {weekendList.map((e, i) => (
                <li key={e.slug} data-index={i} className="flex h-full flex-col rounded-xl border border-border bg-card transition-colors hover:border-foreground">
                  <Link to={eventPath(e)} className="group flex flex-1 items-center justify-between gap-ds-md p-ds-md md:p-ds-lg">
                    <span className="min-w-0">
                      <span className="type-mono block text-muted-foreground">{`${fmtDay(eventDate(e))} · ${e.start} · ${e.city}`}</span>
                      <span className="type-body mt-ds-xs block text-[19px] font-semibold group-hover:underline">{e.title}</span>
                    </span>
                    <ArrowUpRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                  </Link>
                  <EventActions event={e} className="border-t border-border px-ds-sm py-ds-xs md:px-ds-md" />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {/* ---------- 3. Browse by category ---------- */}
        <section aria-labelledby="cats-title" className="border-t border-border py-ds-2xl md:py-ds-3xl">
          <div className="flex flex-col gap-ds-xs md:flex-row md:items-end md:justify-between">
            <h2 id="cats-title" className="type-heading text-[32px] uppercase md:text-[48px]">{city ? `${city} by category` : content.eventsHeadline}</h2>
            <p className="type-mono text-muted-foreground" aria-live="polite">{`${scoped.length} upcoming${city ? ` in ${city}` : ""}`}</p>
          </div>

          {/* Filters */}
          <div className="mt-ds-lg flex flex-col gap-ds-md rounded-xl bg-muted p-ds-md md:p-ds-lg lg:flex-row lg:items-center lg:justify-between">
            <label className="flex flex-col gap-ds-xs md:hidden">
              <span className="type-label">City</span>
              <select value={city ?? ""} onChange={(ev) => goCity(ev.target.value || undefined)} className="ds-input min-h-14 w-full rounded-full px-ds-md text-[17px]">
                <option value="">Statewide</option>
                {cities.map((c, index) => (
                  <option key={c} data-index={index} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <ul className="hidden flex-wrap gap-ds-sm md:flex" aria-label="Narrow by city">
              <li>
                <button type="button" aria-pressed={!city} onClick={() => goCity()} className="type-label min-h-12 whitespace-nowrap rounded-full border border-border bg-background px-ds-md hover:border-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">
                  Statewide
                </button>
              </li>
              {cities.map((c, index) => (
                <li key={c} data-index={index}>
                  <Link
                    to={`${eventsCityPath(c)}${kidsQuery}`}
                    replace
                    aria-current={city === c ? "page" : undefined}
                    className="type-label flex min-h-12 items-center whitespace-nowrap rounded-full border border-border bg-background px-ds-md hover:border-foreground aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
                  >
                    {c}
                  </Link>
                </li>
              ))}
            </ul>
            <label className="type-label flex min-h-12 shrink-0 cursor-pointer items-center gap-ds-sm">
              <input type="checkbox" checked={kidsOnly} onChange={(ev) => setKids(ev.target.checked)} className="h-6 w-6 accent-primary" />
              Kid-friendly only
            </label>
          </div>

          <ul className="mt-ds-lg grid gap-ds-md md:grid-cols-2 xl:grid-cols-3 xl:gap-ds-lg" aria-label="Event categories">
            {groups.map(({ cat, items }, index) => {
              const Icon = cat.icon
              return (
                <li key={cat.id} data-index={index} className="flex flex-col rounded-xl border border-border bg-card p-ds-lg">
                  <div className="flex items-center justify-between gap-ds-md">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border-2 border-primary" aria-hidden="true">
                      <Icon className="h-7 w-7 text-success" />
                    </span>
                    <span className="type-mono text-muted-foreground">{`${items.length} upcoming`}</span>
                  </div>
                  <h3 className="type-heading mt-ds-md text-[26px]">
                    <Link to={catLink(cat.id)} className="inline-flex items-center gap-ds-xs hover:underline">
                      {cat.label}
                      <ArrowRight className="h-5 w-5" aria-hidden="true" />
                    </Link>
                  </h3>
                  <p className="type-body mt-ds-xs text-muted-foreground">{cat.blurb}</p>
                  {items.length > 0 ? (
                    <ul className="mt-ds-md divide-y divide-border border-t border-border">
                      {items.slice(0, 3).map((e, i) => (
                        <li key={e.slug} data-index={i} className="flex items-center gap-ds-xs">
                          <Link to={eventPath(e)} className="group flex min-h-14 min-w-0 flex-1 items-center justify-between gap-ds-md py-ds-sm">
                            <span className="min-w-0">
                              <span className="type-mono block text-muted-foreground">{`${fmtDay(eventDate(e))} · ${e.city}`}</span>
                              <span className="type-body block truncate font-semibold group-hover:underline">{e.title}</span>
                            </span>
                            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                          </Link>
                          <AddToPlan item={eventItem(e)} iconOnly className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-border hover:border-foreground aria-pressed:border-success" />
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </section>

        {/* ---------- 4. Find events near you (the page's interactive moment) ---------- */}
        {!city ? (
          <section aria-label="Find events near you" className="border-t border-border py-ds-2xl md:py-ds-3xl">
            <ArizonaMap />
          </section>
        ) : null}

        {/* ---------- 5. Stay in the loop ---------- */}
        <section aria-label="The weekly email and adding an event" className="grid gap-ds-md border-t border-border py-ds-2xl md:py-ds-3xl lg:grid-cols-12 lg:gap-ds-lg">
          <div className="lg:col-span-8">
            <EmailSignup variant="panel" />
          </div>
          <div className="flex flex-col justify-between gap-ds-lg rounded-xl border-2 border-foreground p-ds-lg md:p-ds-xl lg:col-span-4">
            <h2 className="type-heading text-[32px] uppercase">Hosting something?</h2>
            <Link to="/submit" className="ds-button ds-button-primary min-h-12 self-start px-ds-lg">Add an event</Link>
          </div>
        </section>
      </main>
    </Shell>
  )
}
