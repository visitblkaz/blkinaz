import { useEffect, useRef, useState } from "react"
import { Check, Drop, House, Sun, SunHorizon, Thermometer, ThermometerHot } from "@phosphor-icons/react"
import { FadeSwap } from "@/components/visit/ui"

/*
 * Verified figures only (NOAA NCEI 1991–2020 normals, Phoenix Sky Harbor; NWS Phoenix for the record).
 * Monthly normal highs are shown only where the pack verified one (July). December shows its verified
 * normal low. Other months show the season, plain words and advice, with no number.
 */
type Season = "cool" | "between" | "hot"
type Month = { short: string; name: string; season: Season; feel: string; figure?: { label: string; value: string } }

const COOL = "The good months. Cool-season normal highs run about 66–78°F."
const HOT = "Inside the 100° stretch."
const MONTHS: Month[] = [
  { short: "Jan", name: "January", season: "cool", feel: COOL },
  { short: "Feb", name: "February", season: "cool", feel: COOL },
  { short: "Mar", name: "March", season: "cool", feel: COOL },
  { short: "Apr", name: "April", season: "between", feel: "Between the cool months and the 100° stretch." },
  { short: "May", name: "May", season: "between", feel: "Warming toward the 100° stretch, which begins around May 31." },
  { short: "Jun", name: "June", season: "hot", feel: HOT },
  { short: "Jul", name: "July", season: "hot", feel: `${HOT} The hottest normal high of the year.`, figure: { label: "Normal high", value: "106.5°F" } },
  { short: "Aug", name: "August", season: "hot", feel: HOT },
  { short: "Sep", name: "September", season: "hot", feel: "Normal highs stay at or above 100°F until about September 18." },
  { short: "Oct", name: "October", season: "between", feel: "Between the 100° stretch and the cool months." },
  { short: "Nov", name: "November", season: "cool", feel: COOL },
  { short: "Dec", name: "December", season: "cool", feel: COOL, figure: { label: "Normal low", value: "45.3°F" } },
]

const SEASON = {
  cool: { word: "Good month", advice: "Outside any time of day. November through March is the best stretch to visit.", bar: "h-[40%] bg-success", Icon: Check, AdviceIcon: Sun },
  between: { word: "In between", advice: "Plan outdoor time for the cooler part of the day.", bar: "h-[65%] bg-primary-foreground/35", Icon: SunHorizon, AdviceIcon: SunHorizon },
  hot: { word: "100° stretch", advice: "Outside in the morning and evening, inside at midday. The heat sets the schedule.", bar: "h-full bg-accent", Icon: Sun, AdviceIcon: House },
} as const

export function WeatherExplorer() {
  const [m, setM] = useState(() => new Date().getMonth())
  const month = MONTHS[m]
  const s = SEASON[month.season]
  const SeasonIcon = s.Icon
  const AdviceIcon = s.AdviceIcon
  const bandRef = useRef<HTMLDivElement>(null)

  // On phones the band scrolls sideways: keep the chosen month in view without moving the page.
  useEffect(() => {
    const box = bandRef.current
    if (!box || box.scrollWidth <= box.clientWidth) return
    const btn = box.querySelectorAll<HTMLButtonElement>("button")[m]
    if (!btn) return
    const left = btn.offsetLeft - box.clientWidth / 2 + btn.offsetWidth / 2
    box.scrollTo({ left: Math.max(0, left) })
  }, [m])

  return (
    <section id="weather" aria-labelledby="weather-title" className="scroll-mt-28 py-ds-2xl md:py-ds-3xl">
      <div className="overflow-hidden rounded-xl bg-primary text-primary-foreground">
        <div className="p-ds-lg md:p-ds-xl">
          <div className="flex flex-col gap-ds-sm lg:flex-row lg:items-end lg:justify-between">
            <div className="flex items-center gap-ds-md">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground" aria-hidden="true">
                <Sun className="h-10 w-10" />
              </span>
              <h2 id="weather-title" className="type-display text-[48px] uppercase md:text-[80px]">The weather, month by month</h2>
            </div>
            <p className="type-body max-w-sm text-primary-foreground/80">Tap a month. Phoenix Sky Harbor normals.</p>
          </div>

          {/* ---------- The year band ---------- */}
          <p className="type-caption mt-ds-xl text-primary-foreground/70 sm:hidden">Swipe sideways to see every month.</p>
          <div ref={bandRef} className="relative -mx-ds-lg mt-ds-sm overflow-x-auto px-ds-lg pb-ds-sm sm:mx-0 sm:mt-ds-xl sm:overflow-visible sm:px-0 sm:pb-0">
           <div className="min-w-[720px] sm:min-w-0">
            <div className="mb-ds-sm" aria-hidden="true" style={{ marginLeft: `${(5 / 12) * 100}%`, width: `${((8 + 18 / 30 - 5) / 12) * 100}%` }}>
              <p className="type-label text-center text-[13px] text-accent md:text-[15px]">100° season · about May 31 – Sep 18</p>
              <div className="mt-ds-xs h-4 border-x-2 border-t-2 border-accent" />
            </div>
            <p className="sr-only">The 100° season runs from about May 31 to September 18.</p>
            <div role="group" aria-label="Choose a month" className="grid h-56 grid-cols-12 items-end gap-ds-xs md:h-64 md:gap-ds-sm">
              {MONTHS.map((x, i) => {
                const BarIcon = SEASON[x.season].Icon
                return (
                  <button
                    key={x.short}
                    type="button"
                    aria-pressed={i === m}
                    aria-label={`${x.name}: ${SEASON[x.season].word}`}
                    onClick={() => setM(i)}
                    className="group flex h-full min-w-12 flex-col justify-end rounded-lg p-ds-xs hover:bg-primary-foreground/10 aria-pressed:bg-primary-foreground/15 aria-pressed:ring-2 aria-pressed:ring-primary-foreground"
                  >
                    {x.figure?.label === "Normal high" ? <span className="type-mono mb-ds-xs hidden text-center text-[12px] text-accent md:block">{x.figure.value}</span> : null}
                    <span className={`flex w-full items-start justify-center rounded-md pt-ds-xs ${SEASON[x.season].bar} ${x.season === "cool" ? "text-success-foreground" : "text-accent-foreground"}`}>
                      <BarIcon className="hidden h-4 w-4 sm:block" aria-hidden="true" />
                    </span>
                    <span className="type-label mt-ds-xs block text-center text-[15px]">{x.short}</span>
                  </button>
                )
              })}
            </div>
           </div>
          </div>
          <div>
            <ul className="type-caption mt-ds-md flex flex-wrap gap-x-ds-lg gap-y-ds-xs text-primary-foreground/80">
              <li className="flex items-center gap-ds-xs"><span className="inline-flex h-4 w-4 items-center justify-center rounded-sm bg-success text-success-foreground" aria-hidden="true"><Check className="h-3 w-3" /></span>Good months (Nov–Mar)</li>
              <li className="flex items-center gap-ds-xs"><span className="inline-block h-4 w-4 rounded-sm bg-primary-foreground/35" aria-hidden="true" />In between</li>
              <li className="flex items-center gap-ds-xs"><span className="inline-flex h-4 w-4 items-center justify-center rounded-sm bg-accent text-accent-foreground" aria-hidden="true"><Sun className="h-3 w-3" /></span>100° stretch</li>
              <li>Bar height shows the season, not exact temperatures.</li>
            </ul>
          </div>

          {/* ---------- The month ---------- */}
          <div aria-live="polite" className="mt-ds-xl">
            <FadeSwap swapKey={month.short} className="rounded-xl bg-background p-ds-lg text-foreground md:p-ds-xl">
              <div className="grid gap-ds-lg lg:grid-cols-[1fr_auto] lg:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-ds-sm">
                    <h3 className="type-display text-[48px] uppercase md:text-[64px]">{month.name}</h3>
                    <p className={`type-label inline-flex items-center gap-ds-xs rounded-full px-ds-md py-ds-xs ${month.season === "cool" ? "bg-success text-success-foreground" : month.season === "hot" ? "bg-accent text-accent-foreground" : "bg-muted text-foreground"}`}>
                      <SeasonIcon className="h-4 w-4" aria-hidden="true" />
                      {s.word}
                    </p>
                  </div>
                  <p className="type-body mt-ds-sm max-w-2xl text-[20px]">{month.feel}</p>
                  <p className="type-body mt-ds-md flex max-w-2xl items-start gap-ds-sm">
                    <AdviceIcon className="mt-1 h-6 w-6 shrink-0" aria-hidden="true" />
                    <span><span className="font-semibold">What to do with it: </span>{s.advice}</span>
                  </p>
                </div>
                {month.figure ? (
                  <div className="rounded-xl border-2 border-foreground p-ds-lg text-center lg:min-w-[220px]">
                    <p className="type-label uppercase text-muted-foreground">{month.figure.label}</p>
                    <p className="type-display text-[64px]">{month.figure.value}</p>
                  </div>
                ) : null}
              </div>
            </FadeSwap>
          </div>
        </div>

        {/* ---------- The year in numbers ---------- */}
        <ul className="grid gap-px bg-primary-foreground/15 sm:grid-cols-2 xl:grid-cols-4">
          <li className="flex items-center gap-ds-md bg-primary p-ds-lg">
            <ThermometerHot className="h-10 w-10 shrink-0 text-accent" aria-hidden="true" />
            <p><span className="type-display block text-[48px]">111.3</span><span className="type-label">days a year at or above 100°F</span></p>
          </li>
          <li className="flex items-center gap-ds-md bg-primary p-ds-lg">
            <Thermometer className="h-10 w-10 shrink-0 text-accent" aria-hidden="true" />
            <p><span className="type-display block text-[48px]">173.4</span><span className="type-label">days a year at or above 90°F</span></p>
          </li>
          <li className="flex items-center gap-ds-md bg-primary p-ds-lg">
            <Drop className="h-10 w-10 shrink-0 text-success" aria-hidden="true" />
            <p><span className="type-display block text-[48px]">7.22 in</span><span className="type-label">of rain in a normal year</span></p>
          </li>
          <li className="flex items-center gap-ds-md bg-primary p-ds-lg">
            <Sun className="h-10 w-10 shrink-0 text-accent" aria-hidden="true" />
            <p><span className="type-display block text-[48px]">122°F</span><span className="type-label">all-time record, June 26, 1990</span></p>
          </li>
        </ul>
        <p className="type-mono bg-primary-foreground/10 px-ds-lg py-ds-sm text-[12px] text-primary-foreground/80 md:px-ds-xl">Source: NOAA NCEI 1991–2020 normals, Phoenix Sky Harbor; record: National Weather Service Phoenix (checked 2026)</p>
      </div>
    </section>
  )
}
