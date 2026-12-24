import type { ReactNode } from "react"
import { Link, NavLink, useLocation } from "react-router-dom"
import { CalendarBlank as CalendarDays, Compass, House as Home, PlusCircle, MagnifyingGlass as Search } from "@phosphor-icons/react"
import { categoryPath, cities, content, dataSource, dirCategories, dirPath, dirPhrase, eventCategories, eventsCityPath, WEEKEND_PATH } from "@/lib/data"
import { door, doorHref } from "@/lib/doors"
import { assetPath } from "@/lib/assetPath"
import { EmailSignup } from "@/components/EmailSignup"
import { usePlanItems } from "@/lib/myPlan"

/** "My plan" with how many things are saved on this phone. */
function PlanLink() {
  const n = usePlanItems().filter((i) => i.kind !== "heading").length
  return (
    <NavLink to="/my-plan" aria-label={`My plan, ${n} saved`} className="type-label flex h-12 items-center gap-ds-xs rounded-full border border-border px-ds-sm hover:border-foreground aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground md:h-10 md:px-ds-md">
      <span className="hidden lg:inline">My plan</span>
      <span className="lg:hidden">Plan</span>
      <span data-on={n > 0} className="type-mono flex h-6 min-w-6 items-center justify-center rounded-full bg-muted px-ds-xs text-[12px] text-foreground data-[on=true]:bg-accent data-[on=true]:text-accent-foreground">{n}</span>
    </NavLink>
  )
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

const doorTab = "type-label flex min-h-12 items-center justify-center border-b-2 border-transparent px-ds-sm text-center text-primary-foreground/70 hover:text-primary-foreground aria-[current=page]:border-accent aria-[current=page]:text-primary-foreground md:min-h-11 md:px-ds-md"

function DoorTab({ target, current, label, short }: { target: "hub" | "thisweek" | "porch"; current: boolean; label: string; short: string }) {
  const h = doorHref(target)
  const text = (
    <>
      <span className="md:hidden">{short}</span>
      <span className="hidden md:inline">{label}</span>
    </>
  )
  return h.internal ? (
    <Link to={h.to} aria-current={current ? "page" : undefined} aria-label={label} className={doorTab}>{text}</Link>
  ) : (
    <a href={h.to} aria-current={current ? "page" : undefined} aria-label={label} className={doorTab}>{text}</a>
  )
}

/** The three doors of BLK in AZ. */
function DoorBar() {
  const { pathname } = useLocation()
  const atRoot = pathname === "/"
  const onPorch = pathname === "/porch" || pathname === "/month-ahead" || (door === "porch" && atRoot)
  const onEvents = pathname.startsWith("/events") || pathname === "/this-week" || (door === "thisweek" && atRoot)
  const onVisit = !onPorch && !onEvents
  return (
    <nav aria-label="BLK in AZ sites" className="bg-primary text-primary-foreground">
      <ul className="mx-auto grid max-w-[1600px] grid-cols-3 md:flex md:items-center md:gap-ds-xs md:overflow-x-auto md:px-ds-xl">
        <li className="min-w-0 md:shrink-0">
          <DoorTab target="porch" current={onPorch} label="BLK in AZ" short="BLK in AZ" />
        </li>
        <li className="min-w-0 md:shrink-0">
          <DoorTab target="thisweek" current={onEvents} label="This Week in Black Arizona" short="This Week" />
        </li>
        <li className="min-w-0 md:shrink-0">
          <DoorTab target="hub" current={onVisit} label="Visit Black Arizona" short="Visit AZ" />
        </li>
      </ul>
    </nav>
  )
}

export function PopularSearches() {
  const top = cities.slice(0, 2)
  const cats = dirCategories.slice(0, 3)
  return (
    <div className="border-t border-primary-foreground/15">
      <div className="mx-auto max-w-[1600px] px-ds-md py-ds-lg md:px-ds-xl">
        <h2 className="type-label uppercase text-primary-foreground/60">Popular searches</h2>
        <ul className="mt-ds-sm flex flex-wrap gap-x-ds-lg gap-y-ds-xs">
          <li><Link to={WEEKEND_PATH} className="type-caption text-primary-foreground/80 hover:text-primary-foreground hover:underline">Black events in Arizona this weekend</Link></li>
          {top.map((c, index) => (
            <li key={`ev-${c}`} data-index={index}><Link to={eventsCityPath(c)} className="type-caption text-primary-foreground/80 hover:text-primary-foreground hover:underline">{`Black events in ${c}`}</Link></li>
          ))}
          {top.flatMap((c) => cats.map((k) => ({ c, k }))).map(({ c, k }, index) => (
            <li key={`${k.id}-${c}`} data-index={index}><Link to={dirPath(k.id, c)} className="type-caption text-primary-foreground/80 hover:text-primary-foreground hover:underline">{`${cap(dirPhrase(k))} in ${c}`}</Link></li>
          ))}
          {eventCategories.slice(0, 3).map((k, index) => (
            <li key={`ec-${k.id}`} data-index={index}><Link to={categoryPath(k.id)} className="type-caption text-primary-foreground/80 hover:text-primary-foreground hover:underline">{`Black ${k.label.toLowerCase()} events in Arizona`}</Link></li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function Banners() {
  return (
    <>
      {dataSource === "sample" ? (
        <p className="type-label bg-accent px-ds-md py-ds-sm text-center text-accent-foreground">Preview: anything marked Sample is placeholder data and will not go live.</p>
      ) : null}
      {content.announcement ? (
        <p className="type-label bg-primary px-ds-md py-ds-sm text-center text-primary-foreground">{content.announcement}</p>
      ) : null}
    </>
  )
}

function CategoryBar() {
  return (
    <nav aria-label="Event categories" className="hidden border-t border-border md:block">
      <ul className="mx-auto flex max-w-[1600px] items-center gap-ds-xs overflow-x-auto px-ds-md md:px-ds-xl">
        <li className="type-label shrink-0 pr-ds-sm uppercase text-muted-foreground">Events</li>
        {eventCategories.map((c, index) => {
          const Icon = c.icon
          return (
            <li key={c.id} data-index={index} className="shrink-0">
              <NavLink to={categoryPath(c.id)} className="type-label flex min-h-11 items-center gap-ds-sm rounded-full px-ds-md text-muted-foreground hover:text-foreground aria-[current=page]:text-foreground aria-[current=page]:underline aria-[current=page]:underline-offset-8">
                <Icon className="h-4 w-4" />
                {c.label}
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export function Logo() {
  return (
    <Link to="/" className="flex items-center" aria-label="BLK in AZ home">
      <img src={assetPath("logos/blk-az-color.png")} alt="BLK in AZ" className="h-12 w-auto md:h-16" />
    </Link>
  )
}

function TopNav({ events = true }: { events?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-ds-lg px-ds-md md:h-20 md:px-ds-xl">
        <Logo />
        <nav className="hidden items-center gap-ds-xs md:flex" aria-label="Main">
          <NavLink to="/events" className="type-label rounded-full px-ds-md py-ds-sm text-muted-foreground hover:text-foreground aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground">Events</NavLink>
          <NavLink to="/directory" className="type-label rounded-full px-ds-md py-ds-sm text-muted-foreground hover:text-foreground aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground">Directory</NavLink>
          <NavLink to="/month-ahead" className="type-label rounded-full px-ds-md py-ds-sm text-muted-foreground hover:text-foreground aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground">The Month Ahead</NavLink>
          <NavLink to="/kids" className="type-label rounded-full px-ds-md py-ds-sm text-muted-foreground hover:text-foreground aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground">Kids</NavLink>
          <NavLink to="/alerts" className="type-label rounded-full px-ds-md py-ds-sm text-muted-foreground hover:text-foreground aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground">Alerts</NavLink>
        </nav>
        <div className="flex items-center gap-ds-sm">
          <PlanLink />
          <Link to="/search" aria-label="Search listings and events" className="flex h-12 w-12 items-center justify-center rounded-full border border-border hover:border-foreground md:h-10 md:w-10 lg:w-auto lg:gap-ds-sm lg:px-ds-md">
            <Search className="h-5 w-5 md:h-4 md:w-4" />
            <span className="type-label hidden text-muted-foreground lg:inline">Search</span>
          </Link>
          <Link to="/submit" className="ds-button ds-button-primary hidden md:inline-flex">Add a listing</Link>
        </div>
      </div>
      {events ? <CategoryBar /> : null}
    </header>
  )
}

function MobileTabs() {
  return (
    <nav aria-label="App" className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <div className="grid grid-cols-5">
        <NavLink to="/" end className="flex min-h-16 flex-col items-center justify-center gap-ds-xs text-muted-foreground aria-[current=page]:text-foreground">
          <Home className="h-6 w-6" />
          <span className="type-caption text-[13px]">Home</span>
        </NavLink>
        <NavLink to="/events" className="flex min-h-16 flex-col items-center justify-center gap-ds-xs text-muted-foreground aria-[current=page]:text-foreground">
          <CalendarDays className="h-6 w-6" />
          <span className="type-caption text-[13px]">Events</span>
        </NavLink>
        <NavLink to="/directory" className="flex min-h-16 flex-col items-center justify-center gap-ds-xs text-muted-foreground aria-[current=page]:text-foreground">
          <Compass className="h-6 w-6" />
          <span className="type-caption text-[13px]">Directory</span>
        </NavLink>
        <NavLink to="/search" className="flex min-h-16 flex-col items-center justify-center gap-ds-xs text-muted-foreground aria-[current=page]:text-foreground">
          <Search className="h-6 w-6" />
          <span className="type-caption text-[13px]">Search</span>
        </NavLink>
        <NavLink to="/submit" className="flex min-h-16 flex-col items-center justify-center gap-ds-xs text-muted-foreground aria-[current=page]:text-foreground">
          <PlusCircle className="h-6 w-6" />
          <span className="type-caption text-[13px]">Submit</span>
        </NavLink>
      </div>
    </nav>
  )
}

function Footer() {
  return (
    <footer className="mt-ds-3xl bg-primary pb-28 text-primary-foreground md:pb-0">
      <div className="mx-auto grid max-w-[1600px] gap-ds-xl px-ds-md py-ds-2xl md:grid-cols-2 md:px-ds-xl lg:grid-cols-4">
        <div className="lg:col-span-2">
          <img src={assetPath("logos/blk-az-white.png")} alt="BLK in AZ" className="mb-ds-lg h-28 w-auto" />
          <p className="type-display whitespace-pre-line text-[40px] uppercase md:text-[64px]">{content.footerHeadline}</p>
          <p className="type-body mt-ds-md hidden max-w-xl text-primary-foreground/70 md:block">{content.footerBlurb}</p>
          <div className="mt-ds-lg max-w-xl">
            <EmailSignup variant="footer" />
          </div>
        </div>
        <div>
          <p className="type-label uppercase text-primary-foreground/60">Find things</p>
          <ul className="type-body mt-ds-md space-y-ds-sm">
            <li><Link to="/events" className="block py-ds-sm hover:text-primary-foreground hover:underline md:inline md:py-0">This Week in Black Arizona</Link></li>
            <li><Link to="/porch" className="block py-ds-sm hover:text-primary-foreground hover:underline md:inline md:py-0">BLK in AZ home</Link></li>
            <li><Link to={door === "hub" ? "/" : "/hub"} className="block py-ds-sm hover:text-primary-foreground hover:underline md:inline md:py-0">Visit Black Arizona</Link></li>
            <li><Link to="/directory" className="block py-ds-sm hover:text-primary-foreground hover:underline md:inline md:py-0">The directory</Link></li>
            <li><Link to="/month-ahead" className="block py-ds-sm hover:text-primary-foreground hover:underline md:inline md:py-0">The Month Ahead</Link></li>
            <li><Link to="/kids" className="block py-ds-sm hover:text-primary-foreground hover:underline md:inline md:py-0">Things to do with kids</Link></li>
            <li><Link to="/search" className="block py-ds-sm hover:text-primary-foreground hover:underline md:inline md:py-0">Search</Link></li>
            <li><Link to="/my-plan" className="block py-ds-sm hover:text-primary-foreground hover:underline md:inline md:py-0">My plan</Link></li>
          </ul>
        </div>
        <div>
          <p className="type-label uppercase text-primary-foreground/60">Help out</p>
          <ul className="type-body mt-ds-md space-y-ds-sm">
            <li><Link to="/submit" className="block py-ds-sm hover:text-primary-foreground hover:underline md:inline md:py-0">Add an event or business</Link></li>
            <li><Link to="/alerts" className="block py-ds-sm hover:text-primary-foreground hover:underline md:inline md:py-0">Alerts and the weekly email</Link></li>
            <li><Link to="/submit#fix" className="block py-ds-sm hover:text-primary-foreground hover:underline md:inline md:py-0">Fix or remove a listing</Link></li>
          </ul>
          <p className="type-caption mt-ds-lg text-primary-foreground/60">{`© ${new Date().getFullYear()} BLK in AZ · Phoenix, Arizona`}</p>
          <p className="type-caption mt-ds-sm text-primary-foreground/60">
            <Link to="/privacy" className="hover:text-primary-foreground hover:underline">Privacy policy</Link>
            {" · "}
            <Link to="/terms" className="hover:text-primary-foreground hover:underline">Terms of use</Link>
          </p>
        </div>
      </div>
    </footer>
  )
}

/** variant="porch" hides the site menu; variant="visit" hides the event types strip. */
export function Shell({ children, variant = "full" }: { children: ReactNode; variant?: "full" | "visit" | "porch" }) {
  return (
    <div className="min-h-screen bg-background">
      <a href="#content" className="type-label sr-only focus:not-sr-only focus:fixed focus:left-ds-md focus:top-ds-md focus:z-50 focus:rounded-full focus:bg-primary focus:px-ds-lg focus:py-ds-sm focus:text-primary-foreground">Skip to content</a>
      <Banners />
      <DoorBar />
      {variant === "porch" ? null : <TopNav events={variant === "full"} />}
      <div id="content" tabIndex={-1} className="outline-none">{children}</div>
      <Footer />
      <MobileTabs />
    </div>
  )
}
