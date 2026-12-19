import { useEffect, useId, useRef, useState } from "react"
import { EventActions } from "@/components/EventActions"
import { Link } from "react-router-dom"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarPlus, ChevronRight, MapPin, Plus } from "lucide-react"
import { categoryPath, cities, citySlug, eventCategories, eventDate, eventPath, events, fmtDay, thisWeek, type City } from "@/lib/data"
import { fmtN } from "@/lib/census"
import { Bar, CountNumber } from "@/components/AnimatedNumber"

export type MapLayer = "state" | "city" | "category"

const EASE = [0.16, 1, 0.3, 1] as const
const slide = {
  enter: (dir: number) => ({ opacity: 0, x: 48 * dir, filter: "blur(4px)" }),
  center: { opacity: 1, x: 0, filter: "blur(0px)" },
  exit: (dir: number) => ({ opacity: 0, x: -48 * dir, filter: "blur(4px)" }),
}
const rise = {
  hidden: { opacity: 0, y: 12 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.4, ease: EASE } }),
}

type Props = {
  layer: MapLayer
  city: City
  cat: string | null
  onState: () => void
  onCity: (c: City) => void
  onCat: (id: string | null) => void
}

export function MapDrillPanel({ layer, city, cat, onState, onCity, onCat }: Props) {
  const reduce = useReducedMotion()
  const depth = layer === "state" ? 1 : layer === "city" ? 2 : 3
  const prev = useRef(depth)
  const dir = depth >= prev.current ? 1 : -1
  useEffect(() => {
    prev.current = depth
  }, [depth])

  const catObj = eventCategories.find((c) => c.id === cat)

  return (
    <div className="flex flex-1 flex-col rounded-xl border border-border bg-card p-ds-md md:p-ds-xl">
      {/* Breadcrumb + depth meter */}
      <div className="flex flex-wrap items-center justify-between gap-ds-sm border-b border-border pb-ds-sm">
        <nav aria-label="Map depth">
          <ol className="type-label flex flex-wrap items-center gap-ds-xs text-muted-foreground">
            <li>
              <button type="button" onClick={onState} aria-current={layer === "state" ? "page" : undefined} className="min-h-11 rounded-full px-ds-sm hover:bg-muted hover:text-foreground aria-[current=page]:text-foreground">Arizona</button>
            </li>
            {layer !== "state" ? (
              <li className="flex items-center gap-ds-xs">
                <ChevronRight className="h-4 w-4" />
                <button type="button" onClick={() => onCat(null)} aria-current={layer === "city" ? "page" : undefined} className="min-h-11 rounded-full px-ds-sm hover:bg-muted hover:text-foreground aria-[current=page]:text-foreground">{city}</button>
              </li>
            ) : null}
            {layer === "category" && catObj ? (
              <li className="flex items-center gap-ds-xs">
                <ChevronRight className="h-4 w-4" />
                <span aria-current="page" className="px-ds-sm text-foreground">{catObj.label}</span>
              </li>
            ) : null}
          </ol>
        </nav>
        <p className="flex items-center">
          <span className="sr-only">{`Depth ${depth} of 3`}</span>
          <span aria-hidden="true" className="flex gap-ds-xs">
            <span className="h-2 w-6 rounded-full bg-primary" />
            <span data-on={depth >= 2} className="h-2 w-6 rounded-full bg-muted transition-colors duration-500 data-[on=true]:bg-primary" />
            <span data-on={depth >= 3} className="h-2 w-6 rounded-full bg-muted transition-colors duration-500 data-[on=true]:bg-accent" />
          </span>
        </p>
      </div>

      <div className="relative flex flex-1 flex-col" aria-live="polite">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={`${layer}-${layer === "state" ? "" : city}-${layer === "category" ? cat : ""}`}
            custom={dir}
            variants={slide}
            initial={reduce ? false : "enter"}
            animate="center"
            exit={reduce ? undefined : "exit"}
            transition={{ duration: 0.38, ease: EASE }}
            className="flex flex-1 flex-col"
          >
            {layer === "state" ? (
              <StateLayer onCity={onCity} onCat={onCat} />
            ) : layer === "city" ? (
              <CityLayer city={city} onCat={onCat} />
            ) : (
              <CategoryLayer city={city} cat={cat} onBack={() => onCat(null)} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Statewide                                                             */
/* ------------------------------------------------------------------ */

function StateLayer({ onCity, onCat }: { onCity: (c: City) => void; onCat: (id: string | null) => void }) {
  const uid = useId()
  const [open, setOpen] = useState<string | null>(null)
  const catRows = eventCategories.map((c) => ({ c, items: events.filter((e) => e.category === c.id) }))
  const maxCat = Math.max(1, ...catRows.map((r) => r.items.length))
  const cityRows = cities.map((c) => ({ c, n: events.filter((e) => e.city === c).length })).filter((r) => r.n > 0).sort((a, b) => b.n - a.n).slice(0, 6)
  const maxCity = Math.max(1, ...cityRows.map((r) => r.n))

  return (
    <>
      <div className="pt-ds-lg">
        <p className="type-label uppercase text-muted-foreground">Statewide</p>
        <h3 className="type-display mt-ds-xs text-[64px] uppercase md:text-[80px]">Arizona</h3>
        <div className="mt-ds-sm grid grid-cols-2 gap-ds-sm">
          <div className="rounded-lg bg-muted p-ds-sm">
            <CountNumber value={events.length} format={fmtN} className="type-display block text-[44px]" />
            <p className="type-caption text-muted-foreground">upcoming</p>
          </div>
          <div className="rounded-lg bg-muted p-ds-sm">
            <CountNumber value={thisWeek.length} format={fmtN} className="type-display block text-[44px]" />
            <p className="type-caption text-muted-foreground">this week</p>
          </div>
        </div>
      </div>

      <h4 className="type-label mt-ds-lg uppercase text-muted-foreground">Coming up, by type</h4>
      <ul className="mt-ds-xs space-y-ds-xs">
        {catRows.map(({ c, items }, index) => {
          const Icon = c.icon
          const isOpen = open === c.id
          const where = cities.map((city) => ({ city, n: items.filter((e) => e.city === city).length })).filter((w) => w.n > 0).sort((a, b) => b.n - a.n)
          return (
            <motion.li key={c.id} layout data-index={index} custom={index} variants={rise} initial="hidden" animate="show" data-open={isOpen} className="rounded-lg border border-transparent data-[open=true]:border-border data-[open=true]:bg-muted/50">
              <button type="button" aria-expanded={isOpen} aria-controls={`${uid}-${index}`} onClick={() => setOpen(isOpen ? null : c.id)} className="group grid w-full grid-cols-[28px_1fr_80px_auto] items-center gap-ds-sm min-h-12 rounded-lg p-ds-xs text-left hover:bg-muted md:grid-cols-[28px_110px_1fr_auto]">
                <Icon className="h-5 w-5 text-accent" />
                <span className="type-label truncate">{c.label}</span>
                <Bar pct={(items.length / maxCat) * 100} delay={index * 0.05} trackClassName="block h-3 overflow-hidden rounded-full bg-muted transition-[height] duration-300 group-aria-expanded:h-5" fillClassName="bg-primary group-aria-expanded:bg-accent" />
                <span className="type-mono flex items-center gap-ds-xs">
                  {items.length}
                  <Plus className="h-4 w-4 transition-transform duration-300 group-aria-expanded:rotate-45" />
                </span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div key="where" id={`${uid}-${index}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.32, ease: EASE }} className="overflow-hidden">
                    {where.length ? (
                      <ul className="flex flex-wrap gap-ds-xs px-ds-sm pb-ds-sm pl-[44px]">
                        {where.map((w, i) => (
                          <li key={w.city} data-index={i}>
                            <button
                              type="button"
                              onClick={() => {
                                onCity(w.city)
                                onCat(c.id)
                              }}
                              className="type-label inline-flex min-h-11 items-center gap-ds-xs rounded-full border border-border bg-background px-ds-md hover:border-foreground hover:bg-primary hover:text-primary-foreground"
                            >
                              {`${w.city} · ${w.n}`}
                              <ArrowRight className="h-4 w-4" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.li>
          )
        })}
      </ul>

      <h4 className="type-label mt-ds-lg hidden uppercase text-muted-foreground md:block">Busiest cities</h4>
      <ul className="mt-ds-xs hidden space-y-ds-xs md:block">
        {cityRows.map((r, index) => (
          <li key={r.c} data-index={index}>
            <button type="button" onClick={() => onCity(r.c)} className="group grid w-full grid-cols-[110px_1fr_auto] items-center gap-ds-sm min-h-12 rounded-lg p-ds-xs text-left hover:bg-muted">
              <span className="type-label group-hover:underline">{r.c}</span>
              <Bar pct={(r.n / maxCity) * 100} delay={0.2 + index * 0.05} trackClassName="block h-3 overflow-hidden rounded-full bg-muted" fillClassName="bg-primary" />
              <span className="type-mono flex items-center gap-ds-xs">
                {r.n}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* City                                                                 */
/* ------------------------------------------------------------------ */

function CityLayer({ city, onCat }: { city: City; onCat: (id: string | null) => void }) {
  const cityEvents = events.filter((e) => e.city === city)
  const cityWeek = thisWeek.filter((e) => e.city === city).length
  const catRows = eventCategories.map((c) => ({ c, items: cityEvents.filter((e) => e.category === c.id) })).filter((r) => r.items.length > 0)
  const maxCat = Math.max(1, ...catRows.map((r) => r.items.length))

  return (
    <>
      <div className="pt-ds-lg">
        <p className="type-label flex items-center gap-ds-sm uppercase text-muted-foreground">
          <MapPin className="h-4 w-4 text-accent" />
          City
        </p>
        <h3 className="type-display mt-ds-xs text-[64px] uppercase md:text-[80px]">{city}</h3>
        <div className="mt-ds-sm grid grid-cols-2 gap-ds-sm">
          <div className="rounded-lg bg-muted p-ds-sm">
            <CountNumber value={cityEvents.length} format={fmtN} className="type-display block text-[44px]" />
            <p className="type-caption text-muted-foreground">upcoming</p>
          </div>
          <div className="rounded-lg bg-muted p-ds-sm">
            <CountNumber value={cityWeek} format={fmtN} className="type-display block text-[44px]" />
            <p className="type-caption text-muted-foreground">this week</p>
          </div>
        </div>

      </div>

      {catRows.length > 0 ? (
        <>
          <h4 className="type-label mt-ds-lg uppercase text-muted-foreground">{`What's on in ${city}`}</h4>
          <ul className="mt-ds-xs flex-1 space-y-ds-xs">
            {catRows.map(({ c, items }, index) => {
              const Icon = c.icon
              return (
                <motion.li key={c.id} data-index={index} custom={index} variants={rise} initial="hidden" animate="show">
                  <button type="button" onClick={() => onCat(c.id)} className="group grid w-full grid-cols-[44px_1fr_auto] items-center gap-ds-sm min-h-12 rounded-lg p-ds-xs text-left hover:bg-muted">
                    <span className="flex h-11 w-11 items-center justify-center rounded-md border-2 border-primary group-hover:border-accent group-hover:bg-accent group-hover:text-accent-foreground">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="type-label block uppercase">{c.label}</span>
                      <Bar pct={(items.length / maxCat) * 100} delay={index * 0.05} trackClassName="mt-ds-xs block h-2 overflow-hidden rounded-full bg-muted" fillClassName="bg-primary group-hover:bg-accent" />
                      <span className="type-caption mt-ds-xs block truncate text-muted-foreground">{`Next up: ${fmtDay(eventDate(items[0]))}, ${items[0].title}`}</span>
                    </span>
                    <span className="type-mono flex items-center gap-ds-xs">
                      {items.length}
                      <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </button>
                </motion.li>
              )
            })}
          </ul>
        </>
      ) : null}

      <div className="mt-ds-lg flex flex-wrap gap-ds-sm border-t border-border pt-ds-lg">
        <Link to={`/events/in/${citySlug(city)}`} className="ds-button ds-button-primary min-h-12 px-ds-lg">{`${city} by category`}</Link>
        <Link to="/submit" className="ds-button ds-button-secondary hover:bg-primary hover:text-primary-foreground min-h-12 px-ds-lg">
          <CalendarPlus className="h-4 w-4" />
          Submit
        </Link>
      </div>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Event type in a city                                               */
/* ------------------------------------------------------------------ */

function CategoryLayer({ city, cat, onBack }: { city: City; cat: string | null; onBack: () => void }) {
  const c = eventCategories.find((x) => x.id === cat)
  if (!c) return null
  const Icon = c.icon
  const items = events.filter((e) => e.city === city && e.category === c.id)
  const statewide = events.filter((e) => e.category === c.id).length

  return (
    <>
      <div className="flex items-start gap-ds-md pt-ds-lg">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <Icon className="h-8 w-8" strokeWidth={1.5} />
        </span>
        <div className="min-w-0">
          <p className="type-label uppercase text-muted-foreground">{`In ${city}`}</p>
          <h3 className="type-display text-[48px] uppercase md:text-[64px]">{c.label}</h3>
        </div>
      </div>

      <div className="mt-ds-md rounded-lg bg-muted p-ds-md">
        <div className="flex items-end justify-between gap-ds-md">
          <p className="type-label">{`Out of ${statewide} ${c.label} events statewide`}</p>
          <p className="type-mono">
            <CountNumber value={items.length} format={fmtN} className="type-display text-[44px]" />
            {` here`}
          </p>
        </div>
        <Bar pct={statewide ? (items.length / statewide) * 100 : 0} delay={0.1} trackClassName="mt-ds-xs block h-3 overflow-hidden rounded-full bg-background" fillClassName="bg-accent" />
      </div>

      {items.length ? (
        <ol className="mt-ds-md flex-1 space-y-ds-sm">
          {items.map((e, index) => (
            <motion.li key={e.slug} data-index={index} custom={index + 2} variants={rise} initial="hidden" animate="show" className="rounded-lg border border-border hover:border-foreground">
              <Link to={eventPath(e)} className="group flex items-start gap-ds-md p-ds-md">
                <time dateTime={eventDate(e).toISOString()} className="type-mono w-[72px] shrink-0 text-muted-foreground">{fmtDay(eventDate(e))}</time>
                <span className="min-w-0 flex-1">
                  <span className="type-body block font-semibold group-hover:underline">{e.title}</span>
                  <span className="type-caption block text-muted-foreground">{`${e.start} · ${e.venue}`}</span>
                </span>
                {e.featured ? <span className="type-label shrink-0 rounded-full bg-accent px-ds-sm py-ds-xs text-accent-foreground">Highlight</span> : null}
                <ArrowUpRight className="mt-ds-xs h-4 w-4 shrink-0" />
              </Link>
              <EventActions event={e} className="border-t border-border px-ds-sm py-ds-xs" />
            </motion.li>
          ))}
        </ol>
      ) : null}

      <div className="mt-ds-lg flex flex-wrap gap-ds-sm border-t border-border pt-ds-lg">
        <button type="button" onClick={onBack} className="ds-button ds-button-secondary hover:bg-primary hover:text-primary-foreground min-h-12 px-ds-lg">
          <ArrowLeft className="h-4 w-4" />
          {`Back to ${city}`}
        </button>
        <Link to={categoryPath(c.id, city)} className="ds-button ds-button-primary min-h-12 px-ds-lg">{`See all ${c.label}`}</Link>
      </div>
    </>
  )
}
