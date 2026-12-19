import { useState } from "react"
import { Car, ChartLineUp, Clock, Compass, MapPin, Medal, Trophy } from "@phosphor-icons/react"
import { Bar } from "@/components/AnimatedNumber"
import { FadeSwap, IconTabs, SectionHead, TabPanel } from "@/components/visit/ui"

/* Facts exactly as verified for the hub (Dec 2026). */

type Trip = { id: string; to: string; miles: number; milesLabel: string; time: string; route?: string; extra?: string; source: string }
const ROUTE_SRC = "Go-Arizona route table; Phoenix Rental Cars route table (checked 2026)"
const TRIPS: Trip[] = [
  { id: "tucson", to: "Tucson", miles: 115, milesLabel: "about 115 miles", time: "about 1½–2 hours", route: "I-10", source: ROUTE_SRC },
  { id: "blythe", to: "California state line", miles: 150, milesLabel: "about 150 miles", time: "about 2½ hours", extra: "At the Colorado River, Blythe.", source: ROUTE_SRC },
  { id: "nogales", to: "Nogales, Mexico", miles: 180, milesLabel: "about 180 miles", time: "about 3 hours", extra: "From Tucson: about 70 miles, about 1 hour.", source: ROUTE_SRC },
  { id: "rocky", to: "Puerto Peñasco (Rocky Point)", miles: 215, milesLabel: "about 215 miles total", time: "about 4 hours plus border wait", extra: "Crosses at Lukeville, about 155 miles from Phoenix. The closest ocean beach to Phoenix.", source: "Baja Bound (checked 2026)" },
  { id: "palm", to: "Palm Springs", miles: 265, milesLabel: "about 265 miles", time: "about 4 hours", route: "I-10", source: ROUTE_SRC },
  { id: "vegas", to: "Las Vegas", miles: 300, milesLabel: "about 300 miles", time: "about 4½–5 hours", route: "US-93/I-11", source: ROUTE_SRC },
  { id: "sd", to: "San Diego", miles: 355, milesLabel: "about 355 miles", time: "about 5–5½ hours", route: "I-8", source: ROUTE_SRC },
  { id: "la", to: "Los Angeles", miles: 370, milesLabel: "about 370 miles", time: "about 5½–6 hours", route: "I-10", source: ROUTE_SRC },
]
const MAX_MILES = 370

function Distances() {
  const [sel, setSel] = useState("tucson")
  const t = TRIPS.find((x) => x.id === sel) ?? TRIPS[0]
  return (
    <div className="grid gap-ds-lg lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div role="group" aria-label="Choose a destination">
        <ul className="space-y-ds-xs">
          {TRIPS.map((x, i) => (
            <li key={x.id}>
              <button type="button" aria-pressed={x.id === sel} onClick={() => setSel(x.id)} className="group grid min-h-14 w-full grid-cols-[minmax(0,140px)_1fr] items-center gap-ds-sm rounded-lg px-ds-sm text-left hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground md:grid-cols-[200px_1fr]">
                <span className="type-label flex items-center gap-ds-xs"><MapPin className="h-5 w-5 shrink-0" aria-hidden="true" />{x.to}</span>
                <Bar pct={(x.miles / MAX_MILES) * 100} delay={i * 0.04} trackClassName="block h-3 overflow-hidden rounded-full bg-muted group-aria-pressed:bg-primary-foreground/20" fillClassName="bg-success" />
              </button>
            </li>
          ))}
        </ul>
        <p className="type-caption mt-ds-sm text-muted-foreground">Road miles from central Phoenix, approximate. Drive times depend on traffic.</p>
      </div>
      <div aria-live="polite">
        <FadeSwap swapKey={t.id} className="h-full rounded-xl bg-primary p-ds-lg text-primary-foreground md:p-ds-xl">
          <p className="type-label uppercase text-primary-foreground/70">From Phoenix to</p>
          <h4 className="type-display text-[44px] uppercase md:text-[64px]">{t.to}</h4>
          <div className="mt-ds-lg grid gap-ds-md sm:grid-cols-2">
            <p className="rounded-lg bg-primary-foreground/10 p-ds-md"><span className="type-label block text-primary-foreground/70">Distance</span><span className="type-heading block text-[28px]">{t.milesLabel}</span></p>
            <p className="rounded-lg bg-primary-foreground/10 p-ds-md"><span className="type-label flex items-center gap-ds-xs text-primary-foreground/70"><Car className="h-4 w-4" aria-hidden="true" />Drive</span><span className="type-heading block text-[28px]">{t.time}</span></p>
          </div>
          {t.route ? <p className="type-label mt-ds-md">{`Route: ${t.route}`}</p> : null}
          {t.extra ? <p className="type-body mt-ds-sm text-primary-foreground/85">{t.extra}</p> : null}
          <p className="type-mono mt-ds-lg text-[12px] text-primary-foreground/60">{`Source: ${t.source}`}</p>
        </FadeSwap>
      </div>
    </div>
  )
}

function SizeGrowth() {
  return (
    <ul className="grid gap-ds-md md:grid-cols-2">
      <li className="rounded-xl bg-muted p-ds-lg">
        <p className="type-label inline-flex items-center gap-ds-xs rounded-full bg-accent px-ds-md py-ds-xs text-accent-foreground"><Medal className="h-4 w-4" aria-hidden="true" />5th most populous U.S. city</p>
        <p className="type-display mt-ds-sm text-[48px]">1,665,481</p>
        <p className="type-body">People in Phoenix, the most populous state capital in the country.</p>
        <p className="type-mono mt-ds-sm text-[12px] text-muted-foreground">Source: U.S. Census Bureau, July 1, 2025</p>
      </li>
      <li className="rounded-xl bg-muted p-ds-lg">
        <p className="type-label inline-flex items-center gap-ds-xs rounded-full bg-accent px-ds-md py-ds-xs text-accent-foreground"><Medal className="h-4 w-4" aria-hidden="true" />10th largest U.S. metro</p>
        <p className="type-display mt-ds-sm text-[48px]">5,228,938</p>
        <p className="type-body">People in metro Phoenix.</p>
        <p className="type-mono mt-ds-sm text-[12px] text-muted-foreground">Source: U.S. Census Bureau, July 1, 2025</p>
      </li>
      <li className="rounded-xl bg-muted p-ds-lg">
        <p className="type-label inline-flex items-center gap-ds-xs rounded-full bg-accent px-ds-md py-ds-xs text-accent-foreground"><Medal className="h-4 w-4" aria-hidden="true" />14th most populous state</p>
        <p className="type-display mt-ds-sm text-[48px]">7,623,818</p>
        <p className="type-body">People in Arizona. The state grew 6.5% from April 2020 to July 2025.</p>
        <p className="type-mono mt-ds-sm text-[12px] text-muted-foreground">Source: U.S. Census Bureau, QuickFacts V2025</p>
      </li>
      <li className="rounded-xl bg-muted p-ds-lg">
        <p className="type-label inline-flex items-center gap-ds-xs rounded-full bg-accent px-ds-md py-ds-xs text-accent-foreground"><Medal className="h-4 w-4" aria-hidden="true" />4th most populous U.S. county</p>
        <p className="type-display mt-ds-sm text-[48px]">4,689,558</p>
        <p className="type-body">People in Maricopa County, which had the 3rd-largest numeric gain of any county in 2024–25 (+35,411).</p>
        <p className="type-mono mt-ds-sm text-[12px] text-muted-foreground">Source: U.S. Census Bureau</p>
      </li>
    </ul>
  )
}

function Rankings() {
  return (
    <ul className="grid gap-ds-md lg:grid-cols-3">
      <li className="flex flex-col rounded-xl border-2 border-border p-ds-lg">
        <h4 className="type-heading text-[22px]">Best Places to Live</h4>
        <p className="type-label text-muted-foreground">U.S. News, 2026–2027</p>
        <ul className="mt-ds-md divide-y divide-border">
          <li className="flex items-center gap-ds-md py-ds-sm"><span className="type-display w-20 shrink-0 text-[36px]">No. 1</span><span className="type-body">Gilbert, in Arizona</span></li>
          <li className="flex items-center gap-ds-md py-ds-sm"><span className="type-display w-20 shrink-0 text-[36px]">No. 57</span><span className="type-body">Gilbert, in the nation</span></li>
          <li className="flex items-center gap-ds-md py-ds-sm"><span className="type-display w-20 shrink-0 text-[36px]">No. 78</span><span className="type-body">Chandler, in the nation</span></li>
        </ul>
        <p className="type-mono mt-auto pt-ds-md text-[12px] text-muted-foreground">Source: U.S. News Best Places to Live 2026–2027</p>
      </li>
      <li className="flex flex-col rounded-xl border-2 border-border p-ds-lg">
        <h4 className="type-heading text-[22px]">Best Places to Retire</h4>
        <p className="type-label text-muted-foreground">U.S. News, 2027</p>
        <ul className="mt-ds-md divide-y divide-border">
          <li className="flex items-center gap-ds-md py-ds-sm"><span className="type-display w-20 shrink-0 text-[36px]">No. 10</span><span className="type-body">Phoenix, among the best large cities to retire</span></li>
        </ul>
        <p className="type-mono mt-auto pt-ds-md text-[12px] text-muted-foreground">Source: U.S. News Best Places to Retire 2027</p>
      </li>
      <li className="flex flex-col rounded-xl border-2 border-border p-ds-lg">
        <h4 className="type-heading text-[22px]">America's Best Cities</h4>
        <p className="type-label text-muted-foreground">Resonance, 2026</p>
        <ul className="mt-ds-md divide-y divide-border">
          <li className="flex items-center gap-ds-md py-ds-sm"><span className="type-display w-20 shrink-0 text-[36px]">No. 19</span><span className="type-body">Phoenix, in the nation</span></li>
          <li className="flex items-center gap-ds-md py-ds-sm"><span className="type-display w-20 shrink-0 text-[36px]">No. 57</span><span className="type-body">Tucson</span></li>
          <li className="flex items-center gap-ds-md py-ds-sm"><span className="type-display w-20 shrink-0 text-[36px]">No. 97</span><span className="type-body">Flagstaff</span></li>
        </ul>
        <p className="type-mono mt-auto pt-ds-md text-[12px] text-muted-foreground">Source: Resonance, America's Best Cities 2026</p>
      </li>
    </ul>
  )
}

const TABS = [
  { id: "distances", label: "Distances", hint: "Tap a destination", icon: MapPin },
  { id: "size", label: "Size and growth", hint: "Census counts", icon: ChartLineUp },
  { id: "rankings", label: "Rankings", hint: "Named lists", icon: Trophy },
]

export function AtAGlance() {
  const [sel, setSel] = useState("distances")
  return (
    <section id="glance" aria-labelledby="glance-title" className="scroll-mt-28 border-t border-border py-ds-2xl md:py-ds-3xl">
      <SectionHead id="glance-title" icon={Compass} title="Arizona at a glance" />
      <IconTabs idBase="glance" label="Arizona at a glance" value={sel} onChange={setSel} className="mt-ds-xl grid gap-ds-sm sm:grid-cols-3" items={TABS} />
      <TabPanel idBase="glance" active={sel} className="mt-ds-lg rounded-xl border border-border p-ds-lg md:p-ds-xl">
        {sel === "distances" ? <Distances /> : sel === "size" ? <SizeGrowth /> : <Rankings />}
      </TabPanel>

      <div className="mt-ds-lg flex flex-col gap-ds-md rounded-xl bg-muted p-ds-lg md:flex-row md:items-start md:p-ds-xl">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground" aria-hidden="true"><Clock className="h-8 w-8" /></span>
        <div>
          <h3 className="type-heading text-[24px] uppercase">Good to know: the clock</h3>
          <p className="type-body mt-ds-xs">Arizona does not change its clocks. It has been on Mountain Standard Time all year since 1968; the Navajo Nation is the exception.</p>
          <p className="type-body mt-ds-xs">In plain terms: from March to November, Arizona matches California time. In winter, it is one hour ahead of California.</p>
          <p className="type-mono mt-ds-sm text-[12px] text-muted-foreground">Source: Arizona Revised Statutes §1-242</p>
        </div>
      </div>
    </section>
  )
}
