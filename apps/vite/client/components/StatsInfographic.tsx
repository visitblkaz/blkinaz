import { useId, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { ArrowLeft, ArrowRight, BadgeCheck, ChevronDown, ChevronRight, Plus } from "lucide-react"
import { Briefcase, ChartPieSlice as PieChart, CurrencyDollar as CircleDollarSign, House as Home, MapPin, Storefront as Store, TrendUp as TrendingUp, UsersThree as Users, Wallet } from "@phosphor-icons/react"
import type { AppIcon as LucideIcon } from "@/lib/data"
import { census, cityShareRows, fmtN, fmtPct, fmtUSD, stateShare } from "@/lib/census"
import { citySlug, dirCategories, listings } from "@/lib/data"
import { guideCities } from "@/lib/visitGuide"
import { Bar, CountNumber } from "@/components/AnimatedNumber"

type Topic = "population" | "share" | "income" | "home" | "business" | "growth"
type Row = { id: string; icon?: LucideIcon; label: string; value: number; format: (n: number) => string; pct?: number; lead?: boolean; title: string; note: string; source: string }

const S = census.sources
const EASE = [0.16, 1, 0.3, 1] as const
const plusPct = (n: number) => `+${fmtPct(n)}`
const billions = (n: number) => `~$${n.toFixed(1)}B`
const times = (n: number) => `${n.toFixed(1)}×`

const incGap = census.income.all - census.income.black
const homeGap = census.homeownership.all - census.homeownership.black
const maxIncome = Math.max(census.income.black, census.income.all)

const topics: Record<Topic, { title: string; icon: LucideIcon; rowIcon: LucideIcon; scale: string; rows: Row[] }> = {
  population: {
    title: "Where Black Arizonans live",
    icon: Users,
    rowIcon: MapPin,
    scale: `Percent of residents who are Black. The white line is Arizona, ${fmtPct(stateShare)}. Scale 0 to 10%.`,
    rows: cityShareRows.map((r) => ({
      id: r.place,
      label: r.place,
      value: r.share,
      format: fmtPct,
      pct: r.share * 10,
      lead: r.share >= stateShare,
      title: `${r.place}: share of residents who are Black`,
      note: `${(r.share / stateShare).toFixed(1)}× the Arizona share of ${fmtPct(stateShare)}.`,
      source: S.quickfacts,
    })),
  },
  share: {
    title: "1 in 22 and counting",
    icon: PieChart,
    rowIcon: PieChart,
    scale: "Bars run 0 to 10%. The Census counts this two ways, so there are two numbers.",
    rows: [
      { id: "share-acs", label: "Five-year average, 2020–2024", value: census.population.blackAloneShare, format: fmtPct, pct: census.population.blackAloneShare * 10, lead: true, title: "Share of all Arizonans who are Black", note: `That's ${fmtN(census.population.blackAlone)} people. This is the five-year average for 2020–2024.`, source: S.acs },
      { id: "share-qf", label: "Single-year estimate, July 1, 2025", value: stateShare, format: fmtPct, pct: stateShare * 10, title: "Share of all Arizonans who are Black (newer estimate)", note: `This is the single-year estimate for ${census.cityShares.asOf}, the same count used for each city below. The ${fmtPct(census.population.blackAloneShare)} above is the 2020–2024 five-year average, a different Census measure.`, source: S.quickfacts },
    ],
  },
  income: {
    title: "Household income",
    icon: Wallet,
    rowIcon: Wallet,
    scale: `Scale $0–${fmtUSD(maxIncome)}`,
    rows: [
      { id: "inc-black", label: "Black households", value: census.income.black, format: fmtUSD, pct: (census.income.black / maxIncome) * 100, lead: true, title: "Median household income, Black households", note: `${fmtUSD(incGap)} below all Arizona households. That's ${Math.round((census.income.black / census.income.all) * 100)}% of the state median.`, source: S.acs },
      { id: "inc-all", label: "All households", value: census.income.all, format: fmtUSD, pct: 100, title: "Median household income, all Arizona households", note: `Black households: ${fmtUSD(census.income.black)}.`, source: S.acs },
    ],
  },
  home: {
    title: "Who owns their home",
    icon: Home,
    rowIcon: Home,
    scale: "Scale 0–100%",
    rows: [
      { id: "home-black", label: "Black households", value: census.homeownership.black, format: fmtPct, pct: census.homeownership.black, lead: true, title: "Homeownership rate, Black households", note: `${homeGap.toFixed(1)} points below all Arizona households (${fmtPct(census.homeownership.all)}).`, source: S.acs },
      { id: "home-all", label: "All households", value: census.homeownership.all, format: fmtPct, pct: census.homeownership.all, title: "Homeownership rate, all Arizona households", note: `Black households: ${fmtPct(census.homeownership.black)}.`, source: S.acs },
    ],
  },
  business: {
    title: "Black-owned businesses",
    icon: Store,
    rowIcon: Store,
    scale: `Annual Business Survey ${census.business.year}`,
    rows: [
      { id: "biz-firms", label: "Employer firms", value: census.business.firms, format: fmtN, title: `Black-owned employer firms in ${census.business.year}`, note: "Employer firms are businesses with paid employees.", source: S.abs },
      { id: "biz-emp", icon: Briefcase, label: "Employees", value: census.business.employees, format: fmtN, title: `People employed by Black-owned firms in ${census.business.year}`, note: `About ${Math.round(census.business.employees / census.business.firms)} people per firm, across ${fmtN(census.business.firms)} employer firms.`, source: S.abs },
      { id: "biz-rev", icon: CircleDollarSign, label: "Revenue", value: census.business.revenueBillions, format: billions, title: `Revenue of Black-owned employer firms in ${census.business.year} (about)`, note: `Across ${fmtN(census.business.firms)} employer firms.`, source: S.abs },
    ],
  },
  growth: {
    title: "How fast it grew, 2010 to 2020",
    icon: TrendingUp,
    rowIcon: TrendingUp,
    scale: "Scale 0–45%",
    rows: [
      { id: "gr-alone", label: "Black Arizonans", value: census.growth.blackAlone, format: plusPct, pct: (census.growth.blackAlone / 45) * 100, lead: true, title: "Growth in Arizona's Black population, 2010 → 2020", note: `${(census.growth.blackAlone / census.growth.totalState).toFixed(1)}× the growth rate of the state as a whole (+${fmtPct(census.growth.totalState)}).`, source: S.decennial },
      { id: "gr-combo", label: "Including multiracial", value: census.growth.blackAloneOrCombo, format: plusPct, pct: (census.growth.blackAloneOrCombo / 45) * 100, lead: true, title: "Growth in Arizona's Black population, including multiracial, 2010 → 2020", note: `Reached ${fmtN(census.growth.blackAloneOrCombo2020)} people in 2020.`, source: S.decennial },
      { id: "gr-state", label: "All Arizonans", value: census.growth.totalState, format: plusPct, pct: (census.growth.totalState / 45) * 100, title: "Growth, total Arizona population, 2010 → 2020", note: `Arizona's Black population grew +${fmtPct(census.growth.blackAlone)}.`, source: S.decennial },
    ],
  },
}

const slide = {
  enter: (dir: number) => ({ opacity: 0, x: 56 * dir, scale: 0.98 }),
  center: { opacity: 1, x: 0, scale: 1 },
  exit: (dir: number) => ({ opacity: 0, x: -56 * dir, scale: 0.98 }),
}

/* ------------------------------------------------------------------ */
/* City close-up                                                       */
/* ------------------------------------------------------------------ */

function CityLayer({ place }: { place: string }) {
  const share = cityShareRows.find((r) => r.place === place)?.share ?? 0
  const onSite = guideCities().includes(place)
  const li = listings.filter((l) => l.city === place)
  const dirCats = dirCategories.map((c) => ({ c, n: li.filter((l) => l.category === c.id).length })).filter((x) => x.n > 0)
  const maxN = Math.max(1, ...dirCats.map((x) => x.n))

  return (
    <div className="space-y-ds-lg">
      <div>
        <p className="type-label uppercase text-primary-foreground/60">City close-up</p>
        <h4 className="type-display mt-ds-xs text-[56px] uppercase md:text-[80px]">{place}</h4>
      </div>

      <div className="grid gap-ds-md rounded-lg border border-primary-foreground/20 p-ds-md md:grid-cols-[1fr_auto] md:items-end md:p-ds-lg">
        <div className="space-y-ds-md">
          <div>
            <div className="flex items-baseline justify-between gap-ds-md">
              <p className="type-label">{place}</p>
              <CountNumber value={share} format={fmtPct} className="type-display text-[40px]" />
            </div>
            <Bar pct={share * 10} trackClassName="mt-ds-xs block h-8 overflow-hidden rounded-full bg-primary-foreground/10" fillClassName="bg-primary-foreground" />
          </div>
          <div>
            <div className="flex items-baseline justify-between gap-ds-md">
              <p className="type-label text-primary-foreground/70">Arizona</p>
              <CountNumber value={stateShare} format={fmtPct} className="type-display text-[40px] text-primary-foreground/70" />
            </div>
            <Bar pct={stateShare * 10} delay={0.15} trackClassName="mt-ds-xs block h-8 overflow-hidden rounded-full bg-primary-foreground/10" fillClassName="bg-primary-foreground/40" />
          </div>
          <p className="type-mono text-[12px] text-primary-foreground/60">{`Percent of residents who are Black, on a 0 to 10% scale. Source: ${S.quickfacts}`}</p>
        </div>
        <div className="rounded-lg bg-primary-foreground p-ds-md text-primary md:w-[200px]">
          <CountNumber value={share / stateShare} format={times} className="type-display block text-[64px]" />
          <p className="type-label">the state rate</p>
        </div>
      </div>

      {onSite ? (
        <>
          <div className="grid gap-ds-sm">
            <a href={`#guide-${citySlug(place)}`} className="group rounded-lg border border-primary-foreground/20 p-ds-md hover:border-primary-foreground">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-success text-success-foreground"><Store className="h-5 w-5" /></span>
              <CountNumber value={li.length} format={fmtN} className="type-display block text-[56px]" />
              <span className="type-label inline-flex items-center gap-ds-xs group-hover:underline">{`Places listed · open the ${place} guide`} <ArrowRight className="h-4 w-4" /></span>
            </a>
          </div>

          <div className="grid gap-ds-lg">
            <div>
              {dirCats.length ? <h5 className="type-label uppercase text-primary-foreground/60">Directory by category</h5> : null}
              {dirCats.length ? (
                <ul className="mt-ds-sm space-y-ds-xs">
                  {dirCats.map(({ c, n }, index) => (
                    <li key={c.id} data-index={index}>
                      <Link to={`/directory/${c.id}/${citySlug(place)}`} className="group grid grid-cols-[130px_1fr_28px] items-center gap-ds-sm rounded-md p-ds-xs hover:bg-primary-foreground/10">
                        <span className="type-label flex items-center gap-ds-xs truncate group-hover:underline"><c.icon className="h-4 w-4 shrink-0 text-success" />{c.label}</span>
                        <Bar pct={(n / maxN) * 100} delay={index * 0.06} trackClassName="block h-3 overflow-hidden rounded-full bg-primary-foreground/10" fillClassName="bg-success" />
                        <span className="type-mono text-right">{n}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </>
      ) : (
        <div className="rounded-lg border border-dashed border-primary-foreground/30 p-ds-md">
          <Link to="/submit" className="type-label inline-flex min-h-11 items-center gap-ds-xs underline underline-offset-4">{`Add a place in ${place}`} <ArrowRight className="h-4 w-4" /></Link>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */

export function StatsInfographic({ mode = "state" }: { mode?: "state" | "cities" }) {
  const uid = useId()
  const reduce = useReducedMotion()
  const [topic, setTopic] = useState<Topic>(mode === "cities" ? "population" : "share")
  const [open, setOpen] = useState<string | null>(null)
  const [place, setPlace] = useState<string | null>(null)
  const [dir, setDir] = useState(1)
  const drillRef = useRef<HTMLDivElement>(null)
  /** On phones, scroll the details into view. */
  const reveal = () => {
    if (typeof window === "undefined" || window.innerWidth >= 1024) return
    window.setTimeout(() => drillRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }), 60)
  }

  const t = topics[topic]
  const openRow = t.rows.find((r) => r.id === open)
  const depth = place ? 3 : open ? 2 : 1

  const pickTopic = (next: Topic) => {
    setDir(next === topic && !place ? 1 : place ? -1 : 1)
    setTopic(next)
    setOpen(null)
    setPlace(null)
    reveal()
  }
  const toTopic = () => {
    setDir(-1)
    setPlace(null)
  }
  const goCity = (p: string) => {
    setDir(1)
    setPlace(p)
    reveal()
  }

  return (
    <figure className="overflow-hidden rounded-xl bg-primary text-primary-foreground" aria-labelledby={`${uid}-title`}>
      <div className="flex flex-wrap items-center justify-between gap-ds-md border-b border-primary-foreground/15 px-ds-md py-ds-md md:px-ds-xl">
        <h2 id={`${uid}-title`} className="type-label uppercase text-primary-foreground/70">{mode === "cities" ? "Where Black Arizonans live" : "Black Arizona"}</h2>
        <p className="type-label inline-flex items-center gap-ds-xs rounded-full bg-success px-ds-md py-ds-xs text-success-foreground">
          <BadgeCheck className="h-4 w-4" /> Source: U.S. Census Bureau
        </p>
      </div>

      <div className="grid lg:grid-cols-12">
        {/* ---------- Layer 1 · statewide figures ---------- */}
        {mode === "state" ? (
        <div className="border-b border-primary-foreground/15 p-ds-md md:p-ds-xl lg:col-span-5 lg:border-b-0 lg:border-r">
          <p className="type-label uppercase text-primary-foreground/50">The whole state</p>
          <p className="type-caption mt-ds-xs text-primary-foreground/60">Tap a number to see more.</p>
          <div className="mt-ds-sm grid grid-cols-2 gap-ds-sm">
            <a href="#where-they-live" className="group col-span-2 flex flex-col items-start rounded-lg border border-primary-foreground/20 p-ds-md text-left transition-colors hover:border-primary-foreground">
              <span className="mb-ds-sm flex items-center gap-ds-sm">
                <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-primary-foreground/30 transition-colors duration-300 group-aria-pressed:border-accent group-aria-pressed:bg-accent group-aria-pressed:text-accent-foreground"><Users className="h-7 w-7" /></span>
                <span className="h-1 w-0 rounded-full bg-accent transition-all duration-500 group-aria-pressed:w-12" />
              </span>
              <CountNumber value={census.population.blackAlone} format={fmtN} className="type-display text-[56px] md:text-[112px]" duration={1.8} />
              <span className="type-heading text-[24px]">Black Arizonans</span>
              <span className="type-mono mt-ds-xs hidden text-[12px] text-primary-foreground/60 md:block">U.S. Census Bureau, 2020 to 2024</span>
              <span className="type-label mt-ds-sm inline-flex items-center gap-ds-xs group-hover:underline">City by city <ArrowRight className="h-4 w-4" /></span>
            </a>
            <button type="button" aria-pressed={topic === "share"} onClick={() => pickTopic("share")} className="group flex flex-col items-start rounded-lg border border-primary-foreground/20 p-ds-md text-left transition-colors hover:border-primary-foreground aria-pressed:border-primary-foreground aria-pressed:bg-primary-foreground/10">
              <span className="mb-ds-sm flex items-center gap-ds-sm">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-primary-foreground/30 transition-colors duration-300 group-aria-pressed:border-accent group-aria-pressed:bg-accent group-aria-pressed:text-accent-foreground"><PieChart className="h-5 w-5" /></span>
                <span className="h-1 w-0 rounded-full bg-accent transition-all duration-500 group-aria-pressed:w-10" />
              </span>
              <CountNumber value={census.population.blackAloneShare} format={fmtPct} className="type-display text-[36px] md:text-[48px]" />
              <span className="type-label">of AZ, and growing</span>
              <span className="type-caption mt-ds-xs">About 1 in 22 people</span>
              <span className="type-mono mt-ds-xs hidden text-[11px] text-primary-foreground/60 md:block">Census, 2020 to 2024</span>
            </button>
            <button type="button" aria-pressed={topic === "income"} onClick={() => pickTopic("income")} className="group flex flex-col items-start rounded-lg border border-primary-foreground/20 p-ds-md text-left transition-colors hover:border-primary-foreground aria-pressed:border-primary-foreground aria-pressed:bg-primary-foreground/10">
              <span className="mb-ds-sm flex items-center gap-ds-sm">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-primary-foreground/30 transition-colors duration-300 group-aria-pressed:border-accent group-aria-pressed:bg-accent group-aria-pressed:text-accent-foreground"><Wallet className="h-5 w-5" /></span>
                <span className="h-1 w-0 rounded-full bg-accent transition-all duration-500 group-aria-pressed:w-10" />
              </span>
              <CountNumber value={census.income.black} format={fmtUSD} className="type-display text-[36px] md:text-[48px]" />
              <span className="type-label">typical household income, Black households</span>
              <span className="type-mono mt-ds-xs hidden text-[11px] text-primary-foreground/60 md:block">Census, 2020 to 2024</span>
            </button>
            <button type="button" aria-pressed={topic === "home"} onClick={() => pickTopic("home")} className="group flex flex-col items-start rounded-lg border border-primary-foreground/20 p-ds-md text-left transition-colors hover:border-primary-foreground aria-pressed:border-primary-foreground aria-pressed:bg-primary-foreground/10">
              <span className="mb-ds-sm flex items-center gap-ds-sm">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-primary-foreground/30 transition-colors duration-300 group-aria-pressed:border-accent group-aria-pressed:bg-accent group-aria-pressed:text-accent-foreground"><Home className="h-5 w-5" /></span>
                <span className="h-1 w-0 rounded-full bg-accent transition-all duration-500 group-aria-pressed:w-10" />
              </span>
              <CountNumber value={census.homeownership.black} format={fmtPct} className="type-display text-[36px] md:text-[48px]" />
              <span className="type-label">of Black households own their home</span>
              <span className="type-mono mt-ds-xs hidden text-[11px] text-primary-foreground/60 md:block">Census, 2020 to 2024</span>
            </button>
            <button type="button" aria-pressed={topic === "business"} onClick={() => pickTopic("business")} className="group flex flex-col items-start rounded-lg border border-primary-foreground/20 p-ds-md text-left transition-colors hover:border-primary-foreground aria-pressed:border-primary-foreground aria-pressed:bg-primary-foreground/10">
              <span className="mb-ds-sm flex items-center gap-ds-sm">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-primary-foreground/30 transition-colors duration-300 group-aria-pressed:border-accent group-aria-pressed:bg-accent group-aria-pressed:text-accent-foreground"><Store className="h-5 w-5" /></span>
                <span className="h-1 w-0 rounded-full bg-accent transition-all duration-500 group-aria-pressed:w-10" />
              </span>
              <CountNumber value={census.business.firms} format={fmtN} className="type-display text-[36px] md:text-[48px]" />
              <span className="type-label">Black-owned businesses with employees</span>
              <span className="type-mono mt-ds-xs hidden text-[11px] text-primary-foreground/60 md:block">Census, 2023</span>
            </button>
            <button type="button" aria-pressed={topic === "growth"} onClick={() => pickTopic("growth")} className="group col-span-2 flex flex-col items-start rounded-lg border border-primary-foreground/20 p-ds-md text-left transition-colors hover:border-primary-foreground aria-pressed:border-primary-foreground aria-pressed:bg-primary-foreground/10 sm:col-span-1 lg:col-span-2">
              <span className="mb-ds-sm flex items-center gap-ds-sm">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-primary-foreground/30 transition-colors duration-300 group-aria-pressed:border-accent group-aria-pressed:bg-accent group-aria-pressed:text-accent-foreground"><TrendingUp className="h-5 w-5" /></span>
                <span className="h-1 w-0 rounded-full bg-accent transition-all duration-500 group-aria-pressed:w-10" />
              </span>
              <CountNumber value={census.growth.blackAlone} format={plusPct} className="type-display text-[36px] md:text-[48px]" />
              <span className="type-label">more Black Arizonans in 2020 than in 2010</span>
              <span className="type-mono mt-ds-xs hidden text-[11px] text-primary-foreground/60 md:block">Census, 2010 and 2020</span>
            </button>
          </div>
        </div>
        ) : null}

        {/* ---------- Layers 2 & 3 · drill-down ---------- */}
        <div ref={drillRef} data-mode={mode} className="flex scroll-mt-24 flex-col p-ds-md md:p-ds-xl lg:col-span-7 lg:min-h-[560px] lg:data-[mode=cities]:col-span-12 lg:data-[mode=cities]:min-h-0">
          <div className="flex flex-wrap items-center justify-between gap-ds-md">
            <nav aria-label="Infographic depth">
              <ol className="type-label flex flex-wrap items-center gap-ds-xs text-primary-foreground/60">
                <li>
                  <button type="button" onClick={() => (mode === "cities" ? toTopic() : pickTopic("share"))} className="min-h-11 rounded-full px-ds-sm hover:bg-primary-foreground/10 hover:text-primary-foreground">Arizona</button>
                </li>
                <li className="flex items-center gap-ds-xs">
                  <ChevronRight className="h-4 w-4" />
                  <button type="button" onClick={toTopic} aria-current={!place ? "page" : undefined} className="min-h-11 rounded-full px-ds-sm hover:bg-primary-foreground/10 hover:text-primary-foreground aria-[current=page]:text-primary-foreground">{t.title}</button>
                </li>
                {place ? (
                  <li className="flex items-center gap-ds-xs">
                    <ChevronRight className="h-4 w-4" />
                    <span aria-current="page" className="px-ds-sm text-primary-foreground">{place}</span>
                  </li>
                ) : openRow ? (
                  <li className="flex items-center gap-ds-xs">
                    <ChevronRight className="h-4 w-4" />
                    <span className="px-ds-sm text-primary-foreground">{openRow.label}</span>
                  </li>
                ) : null}
              </ol>
            </nav>
            <p className="type-mono flex items-center gap-ds-xs text-[12px] text-primary-foreground/60">
              <span className="sr-only">{`Depth ${depth} of 3`}</span>
              <span aria-hidden="true" className="flex gap-ds-xs">
                <span className="h-2 w-6 rounded-full bg-primary-foreground" />
                <span data-on={depth >= 2} className="h-2 w-6 rounded-full bg-primary-foreground/20 transition-colors duration-500 data-[on=true]:bg-primary-foreground" />
                <span data-on={depth >= 3} className="h-2 w-6 rounded-full bg-primary-foreground/20 transition-colors duration-500 data-[on=true]:bg-accent" />
              </span>
            </p>
          </div>

          <div className="relative mt-ds-md flex-1" aria-live="polite">
            <AnimatePresence mode="wait" custom={dir} initial={false}>
              <motion.div
                key={place ? `city-${place}` : `topic-${topic}`}
                custom={dir}
                variants={slide}
                initial={reduce ? false : "enter"}
                animate="center"
                exit={reduce ? undefined : "exit"}
                transition={{ duration: 0.4, ease: EASE }}
              >
                {place ? (
                  <>
                    <CityLayer place={place} />
                    <button type="button" onClick={toTopic} className="type-label mt-ds-lg inline-flex min-h-11 items-center gap-ds-xs rounded-full border border-primary-foreground/30 px-ds-md hover:bg-primary-foreground hover:text-primary">
                      <ArrowLeft className="h-4 w-4" /> Back to all cities
                    </button>
                  </>
                ) : (
                  <>
                    <div className="flex flex-wrap items-end justify-between gap-ds-sm">
                      <div className="flex items-center gap-ds-md">
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground"><t.icon className="h-7 w-7" /></span>
                        <h3 className="type-display text-[44px] uppercase md:text-[56px]">{t.title}</h3>
                      </div>
                    </div>

                    <div className="mt-ds-md space-y-ds-xs">
                      {t.rows.map((r, index) => {
                        const isOpen = open === r.id
                        const RowIcon = r.icon ?? t.rowIcon
                        return (
                          <motion.div
                            key={r.id}
                            layout={!reduce}
                            data-index={index}
                            data-open={isOpen}
                            initial={reduce ? false : { opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: reduce ? 0 : index * 0.05, duration: 0.4, ease: EASE }}
                            className="rounded-lg border border-transparent data-[open=true]:border-primary-foreground/30 data-[open=true]:bg-primary-foreground/5"
                          >
                            <button
                              type="button"
                              aria-expanded={isOpen}
                              aria-controls={`${uid}-${index}`}
                              onClick={() => setOpen(isOpen ? null : r.id)}
                              className="group grid w-full grid-cols-[minmax(96px,150px)_1fr_auto] items-center gap-ds-sm rounded-lg p-ds-sm text-left hover:bg-primary-foreground/5"
                            >
                              <span className="type-label flex items-center gap-ds-xs">
                                <RowIcon className="h-4 w-4 shrink-0 text-primary-foreground/60 transition-colors group-aria-expanded:text-accent" />
                                {r.label}
                              </span>
                              {r.pct !== undefined ? (
                                <Bar
                                  pct={r.pct}
                                  delay={index * 0.05}
                                  trackClassName="relative block h-4 rounded-full bg-primary-foreground/10 transition-[height] duration-300 group-aria-expanded:h-7"
                                  fillClassName={r.lead ? "bg-primary-foreground group-aria-expanded:bg-accent" : "bg-primary-foreground/45 group-aria-expanded:bg-accent"}
                                >
                                  {topic === "population" ? <span className="pointer-events-none absolute -inset-y-1 w-0.5 bg-primary-foreground" style={{ left: `${stateShare * 10}%` }} /> : null}
                                </Bar>
                              ) : (
                                <span className="type-display text-[40px]">{r.format(r.value)}</span>
                              )}
                              <span className="type-mono flex items-center justify-end gap-ds-xs">
                                {r.pct !== undefined ? r.format(r.value) : null}
                                <Plus className="h-4 w-4 transition-transform duration-300 group-aria-expanded:rotate-45" />
                              </span>
                            </button>

                            <AnimatePresence initial={false}>
                              {isOpen && (
                                <motion.div
                                  key="detail"
                                  id={`${uid}-${index}`}
                                  initial={reduce ? false : { height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={reduce ? undefined : { height: 0, opacity: 0 }}
                                  transition={{ duration: 0.35, ease: EASE }}
                                  className="overflow-hidden"
                                >
                                  <div className="grid gap-ds-md px-ds-sm pb-ds-md sm:grid-cols-[1fr_auto] sm:items-end">
                                    <div>
                                      <div className="flex items-center gap-ds-md">
                                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-accent text-accent"><RowIcon className="h-6 w-6" /></span>
                                        <CountNumber value={r.value} format={r.format} className="type-display block text-[56px] md:text-[72px]" />
                                      </div>
                                      <p className="type-body font-semibold">{r.title}</p>
                                      <p className="type-body mt-ds-xs text-primary-foreground/70">{r.note}</p>
                                      <p className="type-mono mt-ds-sm text-[12px] text-primary-foreground/50">{`Source: ${r.source}`}</p>
                                    </div>
                                    {topic === "population" ? (
                                      <button type="button" onClick={() => goCity(r.id)} className="ds-button min-h-12 bg-accent px-ds-lg text-accent-foreground hover:bg-primary-foreground hover:text-primary">
                                        {`Open ${r.id}`}
                                        <ArrowRight className="h-4 w-4" />
                                      </button>
                                    ) : null}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </motion.div>
                        )
                      })}
                    </div>
                    <p className="type-mono pt-ds-md text-[12px] text-primary-foreground/60">{t.scale}</p>
                    {topic === "share" ? (
                      <a href="#where-they-live" className="type-label mt-ds-sm inline-flex min-h-11 items-center gap-ds-xs underline underline-offset-4">
                        See it city by city <ArrowRight className="h-4 w-4" />
                      </a>
                    ) : null}
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* ---------- Plain-text version ---------- */}
      {mode === "state" ? (
      <details className="group border-t border-primary-foreground/15">
        <summary className="type-label flex min-h-12 cursor-pointer list-none items-center justify-between px-ds-md md:px-ds-xl">
          All figures and sources
          <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
        </summary>
        <div className="overflow-x-auto px-ds-md pb-ds-lg md:px-ds-xl">
          <table className="type-body w-full text-left">
            <caption className="sr-only">Black Arizona Census figures with sources</caption>
            <thead>
              <tr className="border-b border-primary-foreground/20">
                <th scope="col" className="type-label py-ds-sm pr-ds-md">Figure</th>
                <th scope="col" className="type-label py-ds-sm pr-ds-md">Value</th>
                <th scope="col" className="type-label py-ds-sm">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary-foreground/10">
              <tr><td className="py-ds-sm pr-ds-md">Black Arizonans</td><td className="py-ds-sm pr-ds-md">{fmtN(census.population.blackAlone)}</td><td className="type-caption py-ds-sm">{S.acs}</td></tr>
              <tr><td className="py-ds-sm pr-ds-md">Share of the state who are Black (five-year average, 2020–2024)</td><td className="py-ds-sm pr-ds-md">{fmtPct(census.population.blackAloneShare)}</td><td className="type-caption py-ds-sm">{S.acs}</td></tr>
              <tr><td className="py-ds-sm pr-ds-md">Median household income, Black households</td><td className="py-ds-sm pr-ds-md">{fmtUSD(census.income.black)}</td><td className="type-caption py-ds-sm">{S.acs}</td></tr>
              <tr><td className="py-ds-sm pr-ds-md">Median household income, all Arizona households</td><td className="py-ds-sm pr-ds-md">{fmtUSD(census.income.all)}</td><td className="type-caption py-ds-sm">{S.acs}</td></tr>
              <tr><td className="py-ds-sm pr-ds-md">Homeownership rate, Black households</td><td className="py-ds-sm pr-ds-md">{fmtPct(census.homeownership.black)}</td><td className="type-caption py-ds-sm">{S.acs}</td></tr>
              <tr><td className="py-ds-sm pr-ds-md">Homeownership rate, all households</td><td className="py-ds-sm pr-ds-md">{fmtPct(census.homeownership.all)}</td><td className="type-caption py-ds-sm">{S.acs}</td></tr>
              <tr><td className="py-ds-sm pr-ds-md">{`Black-owned employer firms (${census.business.year})`}</td><td className="py-ds-sm pr-ds-md">{fmtN(census.business.firms)}</td><td className="type-caption py-ds-sm">{S.abs}</td></tr>
              <tr><td className="py-ds-sm pr-ds-md">Employees of Black-owned employer firms</td><td className="py-ds-sm pr-ds-md">{fmtN(census.business.employees)}</td><td className="type-caption py-ds-sm">{S.abs}</td></tr>
              <tr><td className="py-ds-sm pr-ds-md">Revenue of Black-owned employer firms</td><td className="py-ds-sm pr-ds-md">{`About $${census.business.revenueBillions} billion`}</td><td className="type-caption py-ds-sm">{S.abs}</td></tr>
              <tr><td className="py-ds-sm pr-ds-md">Growth 2010–2020, Black Arizonans</td><td className="py-ds-sm pr-ds-md">+{fmtPct(census.growth.blackAlone)}</td><td className="type-caption py-ds-sm">{S.decennial}</td></tr>
              <tr><td className="py-ds-sm pr-ds-md">Growth 2010–2020, Black Arizonans including multiracial</td><td className="py-ds-sm pr-ds-md">{`+${fmtPct(census.growth.blackAloneOrCombo)} (${fmtN(census.growth.blackAloneOrCombo2020)} in 2020)`}</td><td className="type-caption py-ds-sm">{S.decennial}</td></tr>
              <tr><td className="py-ds-sm pr-ds-md">Growth 2010–2020, total Arizona population</td><td className="py-ds-sm pr-ds-md">+{fmtPct(census.growth.totalState)}</td><td className="type-caption py-ds-sm">{S.decennial}</td></tr>
              {census.cityShares.rows.map((r, index) => (
                <tr key={r.place} data-index={index}><td className="py-ds-sm pr-ds-md">{r.place === "Arizona" ? `Share of the state who are Black (single-year estimate, ${census.cityShares.asOf})` : `Percent who are Black, ${r.place} (${census.cityShares.asOf})`}</td><td className="py-ds-sm pr-ds-md">{fmtPct(r.share)}</td><td className="type-caption py-ds-sm">{S.quickfacts}</td></tr>
              ))}
            </tbody>
          </table>
          <p className="type-body mt-ds-md text-primary-foreground/80">{`Arizona shows up twice because the Census measures it two ways: ${fmtPct(census.population.blackAloneShare)} is the five-year average for 2020–2024 (American Community Survey), and ${fmtPct(stateShare)} is the single-year estimate for ${census.cityShares.asOf} (QuickFacts). The city figures use the single-year estimate.`}</p>
        </div>
      </details>
      ) : null}

      <figcaption className="type-mono bg-primary-foreground/10 px-ds-md py-ds-sm text-[12px] text-primary-foreground/80 md:px-ds-xl">
        {mode === "cities" ? `Source: ${S.quickfacts}.` : `Sources: ${S.acs}; ${S.abs}; ${S.decennial}; ${S.quickfacts}.`}
      </figcaption>
    </figure>
  )
}
