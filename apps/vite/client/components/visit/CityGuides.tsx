import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { useReducedMotion } from "framer-motion"
import { ArrowRight } from "lucide-react"
import { MapPin, MapTrifold } from "@phosphor-icons/react"
import { cityPath, citySlug, dirCategories, dirPath, listings } from "@/lib/data"
import { census, cityShare, fmtPct, stateShare } from "@/lib/census"
import { guideCities, notesFor } from "@/lib/visitGuide"
import { Fact } from "@/components/visit/GuideSlots"
import { FadeSwap, SectionHead } from "@/components/visit/ui"
import { Bar } from "@/components/AnimatedNumber"

/** City tiles; tapping one opens its guide below, in place. #guide-<city> opens one from elsewhere on the page. */
export function CityGuides() {
  const reduce = useReducedMotion()
  const detailRef = useRef<HTMLDivElement>(null)
  const guides = guideCities().map((city) => {
    const here = listings.filter((l) => l.city === city)
    const cats = dirCategories.map((c) => ({ c, n: here.filter((l) => l.category === c.id).length })).filter((x) => x.n > 0)
    return { city, total: here.length, cats, share: cityShare(city), notes: notesFor(city) }
  })
  const fromHash = () => {
    if (typeof window === "undefined") return undefined
    const slug = window.location.hash.match(/^#guide-(.+)$/)?.[1]
    return guides.find((g) => citySlug(g.city) === slug)?.city
  }
  const [sel, setSel] = useState<string>(() => fromHash() ?? guides[0]?.city ?? "")
  const show = () => requestAnimationFrame(() => detailRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" }))

  useEffect(() => {
    const onHash = () => {
      const c = fromHash()
      if (!c) return
      setSel(c)
      requestAnimationFrame(() => detailRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }))
    }
    onHash()
    window.addEventListener("hashchange", onHash)
    return () => window.removeEventListener("hashchange", onHash)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!guides.length) return null
  const g = guides.find((x) => x.city === sel) ?? guides[0]

  return (
    <section id="city-guides" aria-labelledby="city-guides-title" className="scroll-mt-28 border-t border-border py-ds-2xl md:py-ds-3xl">
      <SectionHead id="city-guides-title" icon={MapTrifold} title="City guides">Tap a city to open its guide.</SectionHead>

      <ul className="mt-ds-xl grid gap-ds-sm sm:grid-cols-2 lg:grid-cols-4 lg:gap-ds-md">
        {guides.map((x, index) => (
          <li key={x.city} data-index={index}>
            <button
              type="button"
              aria-expanded={x.city === g.city}
              aria-controls="city-guide-detail"
              onClick={() => {
                setSel(x.city)
                show()
              }}
              className="group flex min-h-20 w-full flex-col gap-ds-xs rounded-xl border-2 border-border p-ds-md text-left transition-colors hover:border-foreground aria-expanded:border-primary aria-expanded:bg-primary aria-expanded:text-primary-foreground"
            >
              <span className="flex items-center gap-ds-sm">
                <MapPin className="h-6 w-6 shrink-0" aria-hidden="true" />
                <span className="type-heading flex-1 text-[22px] uppercase">{x.city}</span>
                <span className="type-mono">{x.share !== undefined ? fmtPct(x.share) : ""}</span>
              </span>
              {x.share !== undefined ? <Bar pct={x.share * 10} delay={index * 0.04} trackClassName="block h-2 overflow-hidden rounded-full bg-muted group-aria-expanded:bg-primary-foreground/20" fillClassName="bg-accent" /> : null}
              <span className="type-caption text-muted-foreground group-aria-expanded:text-primary-foreground/75">{`${x.total} ${x.total === 1 ? "place" : "places"} listed`}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="type-mono mt-ds-sm text-[12px] text-muted-foreground">{`Percent of residents who are Black. Bar scale 0–10%. Source: ${census.sources.quickfacts}`}</p>

      <div ref={detailRef} id="city-guide-detail" aria-live="polite" className="mt-ds-lg scroll-mt-28">
        <FadeSwap swapKey={g.city} className="rounded-xl border-2 border-primary p-ds-lg md:p-ds-xl">
          <div className="grid gap-ds-xl lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <div>
              <p className="type-label uppercase text-muted-foreground">City guide</p>
              <h3 className="type-display text-[56px] uppercase md:text-[88px]">{g.city}</h3>
              {g.share !== undefined ? (
                <div className="mt-ds-md">
                  <div className="flex items-baseline justify-between gap-ds-md">
                    <p className="type-label">Residents who are Black</p>
                    <p className="type-display text-[40px]">{fmtPct(g.share)}</p>
                  </div>
                  <Bar pct={g.share * 10} trackClassName="relative mt-ds-xs block h-4 rounded-full bg-muted" fillClassName="bg-accent">
                    <span className="pointer-events-none absolute -inset-y-1 w-0.5 bg-foreground" style={{ left: `${stateShare * 10}%` }} />
                  </Bar>
                  <p className="type-mono mt-ds-xs text-[12px] text-muted-foreground">{`The line marks Arizona overall, ${fmtPct(stateShare)}. Source: ${census.sources.quickfacts}`}</p>
                </div>
              ) : null}
              <Link to={cityPath(g.city)} className="ds-button ds-button-primary mt-ds-lg min-h-12 px-ds-lg">
                {`The full ${g.city} guide`} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div>
              {g.notes.length ? (
                <ul className="grid gap-ds-md md:grid-cols-2">
                  {g.notes.map((n, i) => (
                    <Fact key={i} p={n} className="rounded-lg bg-muted p-ds-md md:p-ds-lg" />
                  ))}
                </ul>
              ) : null}
              {g.cats.length ? (
                <>
                  <h4 className="type-label mt-ds-lg uppercase text-muted-foreground">{`Listed in ${g.city}`}</h4>
                  <ul className="mt-ds-sm flex flex-wrap gap-ds-sm">
                    {g.cats.map(({ c, n }, i) => {
                      const Icon = c.icon
                      return (
                        <li key={c.id} data-index={i}>
                          <Link to={dirPath(c.id, g.city)} className="type-label flex min-h-12 items-center gap-ds-sm rounded-full border-2 border-border px-ds-md hover:border-foreground">
                            <Icon className="h-5 w-5" aria-hidden="true" />
                            {`${c.label} · ${n}`}
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                </>
              ) : null}
            </div>
          </div>
        </FadeSwap>
      </div>
    </section>
  )
}
