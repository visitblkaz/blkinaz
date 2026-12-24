import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import { Bell as BellRing, CalendarBlank as CalendarDays, MagnifyingGlass as Search, Newspaper, ShieldCheck, Smiley as Smile, Storefront as Store } from "@phosphor-icons/react"
import { Shell } from "@/components/Shell"
import { EmailSignup } from "@/components/EmailSignup"
import { CountNumber } from "@/components/AnimatedNumber"
import { content, events, listings, thisWeek, todayISO, type PorchRouteId } from "@/lib/data"
import { SeasonPointer } from "@/components/seasons/SeasonPointer"
import { guideCities } from "@/lib/visitGuide"
import { fmtN } from "@/lib/census"
import { doorHref, type Door } from "@/lib/doors"
import { seo, websiteJsonLd } from "@/lib/seoCore"
import { useMeta } from "@/lib/useMeta"

/** Link that crosses to another door's domain in production and stays in-app in previews. */
function DoorLink({ door, className, children }: { door: Door; className: string; children: ReactNode }) {
  const h = doorHref(door)
  return h.internal ? <Link to={h.to} className={className}>{children}</Link> : <a href={h.to} className={className}>{children}</a>
}

const monthName = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })
const monthCount = events.filter((e) => e.date.slice(0, 7) === todayISO().slice(0, 7)).length
const rowClass =
  "group grid grid-cols-[1fr_56px] items-center gap-ds-md py-ds-md transition-colors hover:bg-primary hover:text-primary-foreground md:grid-cols-[96px_1fr_280px_72px] md:px-ds-md md:py-ds-xl"

/** Where each porch route goes. The order, wording and on/off switch come from site.json (set in /admin). */
function RouteLink({ id, children }: { id: PorchRouteId; children: ReactNode }) {
  if (id === "thisweek") return <DoorLink door="thisweek" className={rowClass}>{children}</DoorLink>
  if (id === "hub") return <DoorLink door="hub" className={rowClass}>{children}</DoorLink>
  const to = id === "directory" ? "/directory" : id === "digest" ? "/month-ahead" : "/submit"
  return <Link to={to} className={rowClass}>{children}</Link>
}

function RouteSide({ id }: { id: PorchRouteId }) {
  if (id === "thisweek")
    return (
      <span className="type-label hidden items-center gap-ds-sm md:flex">
        <CalendarDays className="h-7 w-7 shrink-0 text-accent" strokeWidth={1.75} />
        <CountNumber value={thisWeek.length} format={fmtN} className="type-display text-[56px]" />
        <span>{thisWeek.length === 1 ? "event this week" : "events this week"}</span>
      </span>
    )
  if (id === "directory")
    return (
      <span className="type-label hidden items-center gap-ds-sm md:flex">
        <Store className="h-7 w-7 shrink-0 text-success" strokeWidth={1.75} />
        <CountNumber value={listings.length} format={fmtN} className="type-display text-[56px]" />
        <span>{listings.length === 1 ? "listing" : "listings"}</span>
      </span>
    )
  if (id === "digest")
    return (
      <span className="type-label hidden items-center gap-ds-sm md:flex">
        <Newspaper className="h-7 w-7 shrink-0 text-accent" strokeWidth={1.75} />
        <CountNumber value={monthCount} format={fmtN} className="type-display text-[56px]" />
        <span>{`${monthCount === 1 ? "event" : "events"} in ${monthName}`}</span>
      </span>
    )
  if (id === "hub") return <span className="hidden md:block" />
  return <span className="type-label hidden md:block">Events or businesses</span>
}

/** BLK in AZ porch page (blkinaz.com). */
export default function Porch() {
  const meta = seo.porch()
  useMeta(meta.title, meta.description, websiteJsonLd(), { path: meta.path })
  const routes = content.porchRoutes.filter((r) => r.show)

  return (
    <Shell variant="porch">
      <main className="relative">
        {/* ---------- Greeting ---------- */}
        <header className="relative isolate overflow-hidden border-b-4 border-foreground">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[repeating-linear-gradient(90deg,hsl(0_0%_0%/0.035)_0,hsl(0_0%_0%/0.035)_1px,transparent_1px,transparent_120px)]" />
          <div className="mx-auto max-w-[1600px] px-ds-md py-ds-xl md:px-ds-xl lg:grid lg:grid-cols-12 lg:items-end lg:gap-ds-xl lg:py-ds-3xl md:py-ds-2xl">
            <div className="lg:col-span-8">
              <Link to="/porch" className="inline-flex items-center gap-ds-sm" aria-label="BLK in AZ">
                <span className="type-display flex h-14 items-center rounded-md bg-primary px-ds-md text-[40px] leading-none text-primary-foreground">BLK</span>
                <span className="type-display text-[40px] uppercase leading-none">in AZ</span>
              </Link>
              <h1 className="type-display mt-ds-lg text-[64px] uppercase md:mt-ds-xl md:text-[128px] xl:text-[168px]">Where are you headed?</h1>
            </div>
            <div className="hidden md:mt-ds-lg md:block lg:col-span-4 lg:mt-0">
              <p className="type-body text-[20px]">{content.porchIntro}</p>
            </div>
          </div>
        </header>

        {/* ---------- The signpost ---------- */}
        <nav aria-label="Where do you want to go?" className="mx-auto max-w-[1600px] px-ds-md md:px-ds-xl">
          <ol className="divide-y-2 divide-foreground border-b-2 border-foreground">
            {routes.map((r, index) => (
              <li key={r.id} data-index={index}>
                <RouteLink id={r.id}>
                  <span className="type-mono hidden text-muted-foreground group-hover:text-primary-foreground/60 md:block">{String(index + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="type-display block text-[40px] uppercase md:text-[80px]">{r.title}</span>
                    <span className="type-body hidden text-muted-foreground group-hover:text-primary-foreground/70 md:block">{r.blurb}</span>
                    {r.id === "hub" ? <span className="type-label mt-ds-xs block text-[17px]">{`Take the tour: neighborhoods, where to stay, and ${guideCities().length} city guides`}</span> : null}
                  </span>
                  <RouteSide id={r.id} />
                  <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-current transition-transform group-hover:translate-x-2 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-foreground md:h-16 md:w-16">
                    <ArrowRight className="h-7 w-7" />
                  </span>
                </RouteLink>
              </li>
            ))}
          </ol>
          <SeasonPointer className="py-ds-lg" />
        </nav>

        {/* ---------- Play ---------- */}
        <section aria-label="Play this month" className="mx-auto max-w-[1600px] px-ds-md py-ds-2xl md:px-ds-xl md:py-ds-3xl">
          <Link to="/month-ahead/play" className="group grid items-center gap-ds-md rounded-xl bg-primary p-ds-lg text-primary-foreground md:grid-cols-[1fr_auto] md:gap-ds-xl md:p-ds-xl">
            <span>
              <span className="type-mono block text-accent">This month</span>
              <span className="type-heading mt-ds-xs block text-[32px] uppercase md:text-[48px]">Play this month</span>
              <span className="type-body mt-ds-xs block max-w-2xl text-primary-foreground/80">Passport, bingo, the Weekend Bracket, Build Your Lineup, Which Weekend Are You? and Add Yours.</span>
            </span>
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-accent-foreground transition-transform group-hover:translate-x-2">
              <ArrowRight className="h-7 w-7" />
            </span>
          </Link>
        </section>

        {/* ---------- Email ---------- */}
        <section aria-label="The weekly email" className="mx-auto max-w-[1600px] border-t border-border px-ds-md py-ds-2xl md:px-ds-xl md:py-ds-3xl">
          <EmailSignup variant="band" />
        </section>

        {/* ---------- Side doors ---------- */}
        <section aria-labelledby="more-title" className="mx-auto max-w-[1600px] border-t border-border px-ds-md pt-ds-2xl md:px-ds-xl md:pt-ds-3xl">
          <h2 id="more-title" className="type-heading text-[32px] uppercase md:text-[48px]">More</h2>
          <ul className="mt-ds-lg grid gap-ds-sm sm:grid-cols-2 lg:grid-cols-4">
            <li>
              <Link to="/kids" className="flex min-h-16 items-center gap-ds-md rounded-full border-2 border-foreground px-ds-lg hover:bg-primary hover:text-primary-foreground">
                <Smile className="h-5 w-5" />
                <span className="type-label text-[16px]">Things to do with kids</span>
              </Link>
            </li>
            <li>
              <Link to="/alerts" className="flex min-h-16 items-center gap-ds-md rounded-full border-2 border-foreground px-ds-lg hover:bg-primary hover:text-primary-foreground">
                <BellRing className="h-5 w-5" />
                <span className="type-label text-[16px]">Get alerts for your city</span>
              </Link>
            </li>
            <li>
              <Link to="/search" className="flex min-h-16 items-center gap-ds-md rounded-full border-2 border-foreground px-ds-lg hover:bg-primary hover:text-primary-foreground">
                <Search className="h-5 w-5" />
                <span className="type-label text-[16px]">Search</span>
              </Link>
            </li>
            <li>
              <Link to="/submit#fix" className="flex min-h-16 items-center gap-ds-md rounded-full border-2 border-foreground px-ds-lg hover:bg-primary hover:text-primary-foreground">
                <ShieldCheck className="h-5 w-5" />
                <span className="type-label text-[16px]">Fix or remove a listing</span>
              </Link>
            </li>
          </ul>
        </section>
      </main>
    </Shell>
  )
}
