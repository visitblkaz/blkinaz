import { useEffect, useRef, useState } from "react"
import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion } from "framer-motion"
import { ArrowLeft } from "lucide-react"
import { cities, events, featuredEvent, thisWeek, cityGeo, content, type City } from "@/lib/data"
import { fmtN } from "@/lib/census"
import { CountNumber } from "@/components/AnimatedNumber"
import { MapDrillPanel, type MapLayer } from "@/components/home/MapDrillPanel"

/* ------------------------------------------------------------------ */
/* Map projection                                                      */
/* ------------------------------------------------------------------ */

const P = (lon: number, lat: number): [number, number] => [20 + (lon + 114.82) * 83, 16 + (37 - lat) * 100]

const toPath = (pts: [number, number][], close = false) =>
  pts.map(([lon, lat], i) => `${i ? "L" : "M"}${P(lon, lat).map((n) => n.toFixed(1)).join(" ")}`).join(" ") + (close ? " Z" : "")

const outline: [number, number][] = [
  [-114.05, 37.0], [-109.05, 37.0], [-109.05, 31.33], [-111.07, 31.33], [-114.81, 32.49], [-114.72, 32.72],
  [-114.47, 32.84], [-114.53, 33.03], [-114.7, 33.09], [-114.68, 33.41], [-114.53, 33.68], [-114.5, 33.95],
  [-114.13, 34.27], [-114.43, 34.53], [-114.63, 34.87], [-114.57, 35.18], [-114.68, 35.5], [-114.65, 35.85],
  [-114.74, 36.01], [-114.48, 36.13], [-114.15, 36.03], [-114.05, 36.19],
]
const outlinePath = toPath(outline, true)

const roads: { id: string; pts: [number, number][]; minor?: boolean }[] = [
  { id: "I-10", pts: [[-114.52, 33.61], [-114.23, 33.66], [-112.94, 33.49], [-112.27, 33.46], [-112.07, 33.46], [-111.97, 33.4], [-111.97, 33.3], [-111.75, 32.88], [-110.97, 32.22], [-110.3, 31.97], [-109.83, 32.25], [-109.05, 32.33]] },
  { id: "I-17", pts: [[-112.1, 33.47], [-112.12, 34.0], [-112.17, 34.3], [-111.85, 34.56], [-111.65, 35.19]] },
  { id: "I-40", pts: [[-114.49, 34.72], [-114.05, 35.19], [-112.88, 35.33], [-112.19, 35.25], [-111.65, 35.19], [-110.7, 35.02], [-110.16, 34.9], [-109.05, 35.35]] },
  { id: "I-8", pts: [[-114.62, 32.72], [-112.72, 32.95], [-111.75, 32.88]] },
  { id: "I-19", pts: [[-110.97, 32.22], [-110.94, 31.34]] },
  { id: "US-60", pts: [[-111.97, 33.4], [-111.6, 33.39], [-111.1, 33.33]], minor: true },
  { id: "L-101", pts: [[-112.24, 33.45], [-112.22, 33.64], [-111.89, 33.65], [-111.89, 33.3]], minor: true },
]

const graticule = [
  ...[-114, -113, -112, -111, -110].map((lon) => `M${P(lon, 37)[0]} 0 V600`),
  ...[32, 33, 34, 35, 36].map((lat) => `M0 ${P(-114.82, lat)[1]} H520`),
]

/* City coordinates and metro flags come from the editable data layer (cityGeo). */

const VB_STATE = [0, 0, 520, 600]
const VB_VALLEY = [196, 330, 88, 101.54]
const vbAt = (t: number) => VB_STATE.map((s, i) => s + (VB_VALLEY[i] - s) * t)

const arcTo = (to: City) => {
  const [ax, ay] = P(cityGeo[hub()].lon, cityGeo[hub()].lat)
  const [bx, by] = P(cityGeo[to].lon, cityGeo[to].lat)
  const mx = (ax + bx) / 2
  const my = (ay + by) / 2
  const cx = mx + (by - ay) * 0.28
  const cy = my - (bx - ax) * 0.28
  return `M${ax} ${ay} Q${cx} ${cy} ${bx} ${by}`
}

const countFor = (c: City) => events.filter((e) => e.city === c).length
/** Hub for the statewide arcs: first metro city (Phoenix by default). */
const hub = () => cities.find((c) => cityGeo[c]?.metro) ?? cities[0] ?? ""

const EASE = [0.16, 1, 0.3, 1] as const

/* ------------------------------------------------------------------ */

export function ArizonaMap() {
  const reduce = useReducedMotion()
  const mapped = cities.filter((c) => cityGeo[c])
  const metroCities = mapped.filter((c) => cityGeo[c].metro)
  const outerCities = mapped.filter((c) => !cityGeo[c].metro)
  const metroCount = metroCities.reduce((n, c) => n + countFor(c), 0)
  const activeCities = mapped.filter((c) => countFor(c) > 0).length
  const [city, setCity] = useState<City>(() => (featuredEvent && cityGeo[featuredEvent.city] ? featuredEvent.city : hub()))
  const [layer, setLayer] = useState<MapLayer>("state")
  const [cat, setCat] = useState<string | null>(null)
  const [mode, setMode] = useState<"state" | "valley">("state")
  const [introDone, setIntroDone] = useState(!!reduce)
  const z = useMotionValue(0)
  const panelRef = useRef<HTMLDivElement>(null)
  /** Phones: the drill-down sits under the map, so bring it into view after a choice. */
  const reveal = () => {
    if (typeof window === "undefined" || window.innerWidth >= 1024) return
    window.setTimeout(() => panelRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }), 80)
  }
  const [vb, setVb] = useState(VB_STATE)
  useMotionValueEvent(z, "change", (t) => setVb(vbAt(t)))

  useEffect(() => {
    if (reduce) return
    const id = window.setTimeout(() => setIntroDone(true), 2800)
    return () => window.clearTimeout(id)
  }, [reduce])

  useEffect(() => {
    const controls = animate(z, mode === "valley" ? 1 : 0, { duration: reduce ? 0 : 1.15, ease: [0.65, 0, 0.35, 1] })
    return () => controls.stop()
  }, [mode, reduce, z])

  /** Layer 2: fly to a city. */
  const select = (c: City) => {
    if (!cityGeo[c]) return
    setCity(c)
    setCat(null)
    setLayer("city")
    setMode(cityGeo[c].metro ? "valley" : "state")
    reveal()
  }
  /** Layer 1: back out to the whole state. */
  const statewide = () => {
    setLayer("state")
    setCat(null)
    setMode("state")
  }
  /** Layer 3: a category inside the city (null = back to the city). */
  const pickCat = (id: string | null) => {
    setCat(id)
    setLayer(id ? "category" : "city")
    if (id) reveal()
  }

  const pos = (c: City) => {
    const [x, y] = P(cityGeo[c].lon, cityGeo[c].lat)
    return { left: `${((x - vb[0]) / vb[2]) * 100}%`, top: `${((y - vb[1]) / vb[3]) * 100}%` }
  }

  const g = cityGeo[city]
  const zoomed = mode === "valley"
  const focused = layer !== "state"
  const intro = (d: number) => (reduce ? { duration: 0 } : { delay: d, duration: 1.2, ease: EASE })

  if (!g) return null

  return (
    <section className="grid gap-ds-md lg:grid-cols-12 lg:gap-ds-lg" aria-labelledby="map-title">
      {/* ---------------- Map panel ---------------- */}
      <div className="relative isolate overflow-hidden rounded-xl bg-primary p-ds-md text-primary-foreground md:p-ds-xl lg:col-span-7">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_40%_55%,hsl(0_0%_100%/0.09),transparent_60%)]" />

        <div className="flex flex-col gap-ds-lg xl:flex-row xl:items-stretch">
          {/* Map stage */}
          <div className="relative mx-auto w-full max-w-[540px] xl:mx-0 xl:w-auto xl:max-w-none" style={{ perspective: 1400 }}>
            <motion.div
              initial={reduce ? false : { opacity: 0, scale: 0.45, rotateX: 55, rotateZ: -22, y: 160, filter: "blur(14px)" }}
              animate={{ opacity: 1, scale: 1, rotateX: 0, rotateZ: 0, y: 0, filter: "blur(0px)" }}
              transition={reduce ? { duration: 0 } : { duration: 1.6, ease: EASE }}
              className="relative aspect-[26/30] w-full overflow-hidden rounded-lg border border-primary-foreground/15 xl:h-[640px] xl:w-auto"
            >
              <svg viewBox={vb.join(" ")} className="absolute inset-0 h-full w-full" role="img" aria-label="Map of Arizona with cities that have upcoming Black events">
                <defs>
                  <clipPath id="az-clip">
                    <path d={outlinePath} />
                  </clipPath>
                  <pattern id="az-dots" width="7" height="7" patternUnits="userSpaceOnUse">
                    <circle cx="3.5" cy="3.5" r="1.15" className="fill-primary-foreground" />
                  </pattern>
                  <pattern id="az-dots-fine" width="0.9" height="0.9" patternUnits="userSpaceOnUse">
                    <circle cx="0.45" cy="0.45" r="0.13" className="fill-primary-foreground" />
                  </pattern>
                </defs>

                {/* Graticule */}
                <motion.g initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={intro(0.3)}>
                  {graticule.map((d, index) => (
                    <path key={index} d={d} className="fill-none stroke-primary-foreground/10" strokeWidth={1} strokeDasharray="2 6" vectorEffect="non-scaling-stroke" />
                  ))}
                </motion.g>

                {/* Dot-matrix fill */}
                <motion.g clipPath="url(#az-clip)" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: focused ? 0.7 : 1 }} transition={introDone ? { duration: 0.6 } : intro(1.1)}>
                  <rect x="0" y="0" width="520" height="600" fill="url(#az-dots)" opacity={zoomed ? 0 : 0.34} style={{ transition: "opacity 0.8s" }} />
                  <rect x="0" y="0" width="520" height="600" fill="url(#az-dots-fine)" opacity={zoomed ? 0.22 : 0} style={{ transition: "opacity 0.8s" }} />
                </motion.g>

                {/* Outline draw */}
                <motion.path
                  d={outlinePath}
                  className="fill-none stroke-primary-foreground"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  initial={reduce ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={reduce ? { duration: 0 } : { delay: 0.25, duration: 1.9, ease: [0.65, 0, 0.35, 1] }}
                />

                {/* Highways */}
                {roads.map((r, index) => (
                  <motion.path
                    key={r.id}
                    d={toPath(r.pts)}
                    className={r.minor ? "fill-none stroke-primary-foreground/25" : "fill-none stroke-primary-foreground/45"}
                    strokeWidth={r.minor ? 1 : 1.4}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    initial={reduce ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={reduce ? { duration: 0 } : { delay: 1.3 + index * 0.12, duration: 1.1, ease: EASE }}
                  />
                ))}

                {/* Live arcs from Phoenix */}
                <g opacity={zoomed ? 0 : 1} style={{ transition: "opacity 0.6s" }}>
                  {outerCities.map((c, index) => (
                    <motion.path
                      key={c}
                      d={arcTo(c)}
                      data-on={focused && c === city}
                      className="fill-none stroke-primary-foreground/50 transition-[stroke] duration-500 data-[on=true]:stroke-accent"
                      strokeWidth={focused && c === city ? 3 : 1.5}
                      strokeDasharray="4 6"
                      vectorEffect="non-scaling-stroke"
                      initial={reduce ? false : { pathLength: 0, strokeDashoffset: 0 }}
                      animate={reduce ? { pathLength: 1 } : { pathLength: 1, strokeDashoffset: [0, -40] }}
                      transition={
                        reduce
                          ? { duration: 0 }
                          : { pathLength: { delay: 2 + index * 0.15, duration: 0.9, ease: EASE }, strokeDashoffset: { duration: 1.6, ease: "linear" } }
                      }
                    />
                  ))}
                </g>
              </svg>

              {/* Scan sweep */}
              {!reduce && (
                <motion.div
                  className="pointer-events-none absolute inset-x-0 h-32 bg-gradient-to-b from-transparent via-primary-foreground/25 to-transparent"
                  initial={{ top: "-20%", opacity: 0 }}
                  animate={{ top: ["-20%", "110%"], opacity: [0, 1, 1, 0] }}
                  transition={{ delay: 0.7, duration: 1.8, ease: "easeInOut" }}
                />
              )}

              {/* Selected city marker */}
              <AnimatePresence>
                {focused && (
                  <motion.div
                    key={`lock-${city}`}
                    className="pointer-events-none absolute inset-0"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <motion.div
                      className="absolute inset-x-0 h-px bg-primary-foreground/35"
                      style={{ top: pos(city).top }}
                      initial={reduce ? false : { scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.6, ease: EASE }}
                    />
                    <motion.div
                      className="absolute inset-y-0 w-px bg-primary-foreground/35"
                      style={{ left: pos(city).left }}
                      initial={reduce ? false : { scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ duration: 0.6, ease: EASE }}
                    />
                    {!reduce && (
                      <div className="absolute h-0 w-0" style={pos(city)}>
                        <motion.div
                          className="absolute -left-10 -top-10 h-20 w-20 rounded-full border-2 border-accent"
                          initial={{ scale: 0.2, opacity: 1 }}
                          animate={{ scale: 2.4, opacity: 0 }}
                          transition={{ duration: 1.1, ease: EASE, delay: zoomed ? 0.9 : 0.1 }}
                        />
                        <motion.div
                          className="absolute -left-10 -top-10 h-20 w-20 rounded-full border border-primary-foreground"
                          initial={{ scale: 0.2, opacity: 0.8 }}
                          animate={{ scale: 3.2, opacity: 0 }}
                          transition={{ duration: 1.4, ease: EASE, delay: zoomed ? 1.05 : 0.25 }}
                        />
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Statewide markers */}
              {[...outerCities, ...(metroCities.length ? ["metro" as const] : [])].map((c, index) => {
                const isMetro = c === "metro"
                const p = isMetro ? pos(hub()) : pos(c)
                const n = isMetro ? metroCount : countFor(c)
                const selected = focused && (isMetro ? cityGeo[city].metro : city === c)
                const size = Math.min(26, 10 + n * 2.5)
                return (
                  <div key={c} className="absolute h-0 w-0" style={p}>
                    <motion.div
                      initial={reduce ? false : { scale: 0, opacity: 0 }}
                      animate={{ scale: zoomed ? 0.4 : selected ? 1.25 : 1, opacity: zoomed ? 0 : 1 }}
                      transition={introDone ? { type: "spring", stiffness: 320, damping: 18 } : { delay: 2 + index * 0.12, type: "spring", stiffness: 300, damping: 16 }}
                    >
                      <button
                        type="button"
                        aria-pressed={selected}
                        tabIndex={zoomed ? -1 : 0}
                        aria-hidden={zoomed}
                        onClick={() => select(isMetro ? (cityGeo[city].metro ? city : hub()) : c)}
                        className="group absolute -left-[22px] -top-[22px] flex items-center gap-ds-sm data-[off=true]:pointer-events-none"
                        data-off={zoomed}
                      >
                        <span className="relative flex h-11 w-11 shrink-0 items-center justify-center">
                          {n > 0 && <span className="absolute rounded-full border border-primary-foreground/70 group-aria-pressed:border-accent" style={{ width: size + 10, height: size + 10 }} />}
                          <span className="relative rounded-full border-[3px] border-primary bg-primary-foreground shadow-[0_0_0_1px_hsl(0_0%_100%/0.6)] transition-transform group-hover:scale-125 group-aria-pressed:bg-accent group-aria-pressed:shadow-[0_0_0_3px_hsl(0_0%_100%)]" style={{ width: size, height: size }} />
                        </span>
                        <span className="type-label hidden whitespace-nowrap rounded-full bg-primary/80 px-ds-sm py-ds-xs uppercase text-primary-foreground backdrop-blur-sm group-hover:underline group-aria-pressed:bg-accent group-aria-pressed:text-accent-foreground sm:inline">
                          {isMetro ? `Phoenix Metro · ${n}` : `${c} · ${n}`}
                        </span>
                      </button>
                    </motion.div>
                  </div>
                )
              })}

              {/* Valley markers */}
              {metroCities.map((c, index) => {
                const n = countFor(c)
                const size = Math.min(24, 10 + n * 3)
                const selected = focused && city === c
                return (
                  <div key={c} className="absolute h-0 w-0" style={pos(c)}>
                    <motion.div
                      initial={false}
                      animate={{ scale: zoomed ? (selected ? 1.2 : 1) : 0.2, opacity: zoomed ? 1 : 0 }}
                      transition={{ delay: zoomed ? 0.55 + index * 0.05 : 0, duration: 0.4, ease: EASE }}
                    >
                      <button
                        type="button"
                        aria-pressed={selected}
                        tabIndex={zoomed ? 0 : -1}
                        aria-hidden={!zoomed}
                        data-off={!zoomed}
                        data-side={cityGeo[c].side}
                        onClick={() => select(c)}
                        className="group absolute -top-[22px] flex items-center gap-ds-xs data-[off=true]:pointer-events-none data-[side=left]:-right-[22px] data-[side=left]:flex-row-reverse data-[side=right]:-left-[22px]"
                      >
                        <span className="relative flex h-11 w-11 shrink-0 items-center justify-center">
                          {n > 0 && <span className="absolute rounded-full border border-primary-foreground/70 group-aria-pressed:border-accent" style={{ width: size + 10, height: size + 10 }} />}
                          <span className="relative rounded-full border-[3px] border-primary bg-primary-foreground shadow-[0_0_0_1px_hsl(0_0%_100%/0.6)] transition-transform group-hover:scale-125 group-aria-pressed:bg-accent group-aria-pressed:shadow-[0_0_0_3px_hsl(0_0%_100%)]" style={{ width: size, height: size }} />
                        </span>
                        <span className="type-label hidden whitespace-nowrap rounded-full bg-primary/80 px-ds-sm py-ds-xs uppercase text-primary-foreground backdrop-blur-sm group-hover:underline group-aria-pressed:bg-accent group-aria-pressed:text-accent-foreground sm:inline">
                          {`${c} · ${n}`}
                        </span>
                      </button>
                    </motion.div>
                  </div>
                )
              })}

              {/* HUD */}
              <AnimatePresence>
                {zoomed && (
                  <motion.div
                    key="valley-hud"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35 }}
                    className="absolute left-ds-md top-ds-md flex items-center gap-ds-sm"
                  >
                    <button type="button" onClick={statewide} className="type-label flex min-h-11 items-center gap-ds-xs rounded-full bg-primary-foreground px-ds-md text-primary hover:bg-muted">
                      <ArrowLeft className="h-4 w-4" />
                      Statewide
                    </button>
                    <span className="type-mono rounded-full border border-primary-foreground/30 bg-primary/70 px-ds-md py-ds-xs text-primary-foreground/80">{`Phoenix Metro · ${metroCities.length} cities`}</span>
                  </motion.div>
                )}
              </AnimatePresence>
              <p className="type-mono pointer-events-none absolute bottom-ds-md left-ds-md text-primary-foreground/60">
                {focused ? `${g.lat.toFixed(2)}°N  ${Math.abs(g.lon).toFixed(2)}°W · ${city.toUpperCase()}` : "34.05°N  111.09°W · ARIZONA"}
              </p>
            </motion.div>
          </div>

          {/* Rail */}
          <div className="order-first flex flex-1 flex-col justify-between gap-ds-md md:gap-ds-lg xl:order-none">
            <div>
              <p className="type-label hidden items-center gap-ds-sm uppercase text-primary-foreground/70 md:flex">
                <span className="h-2 w-2 rounded-full bg-success shadow-[0_0_0_2px_hsl(0_0%_100%/0.25)]" />
                Live map
              </p>
              <h2 id="map-title" className="type-display text-[40px] uppercase md:mt-ds-md md:text-[64px]">{content.mapHeadline}</h2>
              <p className="type-body mt-ds-md hidden max-w-sm text-primary-foreground/70 md:block">{content.mapIntro}</p>
            </div>

            <dl className="hidden grid-cols-3 gap-ds-md border-y border-primary-foreground/15 py-ds-lg md:grid xl:grid-cols-1">
              <div>
                <dt className="type-caption uppercase text-primary-foreground/60">{focused ? `Upcoming · ${city}` : "Upcoming statewide"}</dt>
                <dd className="type-display text-[56px]"><CountNumber value={focused ? countFor(city) : events.length} format={fmtN} /></dd>
              </div>
              <div>
                <dt className="type-caption uppercase text-primary-foreground/60">{focused ? `This week · ${city}` : "This week"}</dt>
                <dd className="type-display text-[56px]"><CountNumber value={focused ? thisWeek.filter((e) => e.city === city).length : thisWeek.length} format={fmtN} /></dd>
              </div>
              <div>
                <dt className="type-caption uppercase text-primary-foreground/60">Cities with events</dt>
                <dd className="type-display text-[56px]"><CountNumber value={activeCities} format={fmtN} /></dd>
              </div>
            </dl>

            <div className="flex gap-ds-sm" role="group" aria-label="Map view">
              <button type="button" aria-pressed={!zoomed} onClick={statewide} className="type-label min-h-11 flex-1 rounded-full border-2 border-primary-foreground/40 px-ds-md text-primary-foreground hover:border-primary-foreground aria-pressed:border-primary-foreground aria-pressed:bg-primary-foreground aria-pressed:text-primary">
                Statewide
              </button>
              <button type="button" aria-pressed={zoomed} onClick={() => setMode("valley")} className="type-label min-h-11 flex-1 rounded-full border-2 border-primary-foreground/40 px-ds-md text-primary-foreground hover:border-primary-foreground aria-pressed:border-primary-foreground aria-pressed:bg-primary-foreground aria-pressed:text-primary">
                Valley
              </button>
            </div>
          </div>
        </div>

        {/* City buttons */}
        <ul className="mt-ds-sm grid grid-cols-2 gap-ds-sm sm:grid-cols-3 md:mt-ds-lg md:flex md:flex-wrap" aria-label="Choose a city">
          {cities.filter((c) => countFor(c) > 0).map((c, index) => (
            <li key={c} data-index={index}>
              <button
                type="button"
                aria-pressed={focused && city === c}
                onClick={() => select(c)}
                className="type-label flex min-h-12 items-center justify-between gap-ds-sm rounded-full border border-primary-foreground/25 px-ds-md text-primary-foreground hover:border-primary-foreground aria-pressed:border-primary-foreground aria-pressed:bg-primary-foreground aria-pressed:text-primary md:min-h-11 md:justify-start"
              >
                {c}
                <span className="type-mono opacity-60">{countFor(c)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* ---------------- Drill-down panel: state → city → category ---------------- */}
      <div ref={panelRef} className="flex scroll-mt-24 flex-col lg:col-span-5">
        <MapDrillPanel layer={layer} city={city} cat={cat} onState={statewide} onCity={select} onCat={pickCat} />
      </div>
    </section>
  )
}
