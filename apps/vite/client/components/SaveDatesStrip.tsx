import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import { todayISO } from "@/lib/data"
import { SEASONS } from "@/lib/seasons"

const DAY = 86_400_000

/** Third Monday of January — MLK Day. */
function mlkDay(year: number) {
  const jan1 = new Date(Date.UTC(year, 0, 1))
  const firstMonday = 1 + ((8 - jan1.getUTCDay()) % 7)
  return new Date(Date.UTC(year, 0, firstMonday + 14))
}

function nextOccurrence(make: (year: number) => Date, today: Date) {
  const thisYear = make(today.getUTCFullYear())
  return thisYear >= today ? thisYear : make(today.getUTCFullYear() + 1)
}

/**
 * Save-the-dates countdown strip for the This Week door (locked Dec 21, 2026):
 * days to MLK Day, Black History Month, and Juneteenth. Dates roll forward on
 * their own every year; MLK and Black History Month link to their season pages.
 */
export function SaveDatesStrip() {
  const today = new Date(`${todayISO()}T00:00:00Z`)
  const dates = [
    { label: "MLK Day", date: nextOccurrence(mlkDay, today), to: SEASONS.mlk.path },
    { label: "Black History Month", date: nextOccurrence((y) => new Date(Date.UTC(y, 1, 1)), today), to: SEASONS.bhm.path },
    { label: "Juneteenth", date: nextOccurrence((y) => new Date(Date.UTC(y, 5, 19)), today), to: null },
  ].sort((a, b) => a.date.getTime() - b.date.getTime())

  return (
    <section aria-label="Save the dates" className="mb-ds-2xl rounded-xl bg-primary p-ds-lg text-primary-foreground md:mb-ds-3xl md:p-ds-xl">
      <p className="type-mono text-primary-foreground/70">Save the dates</p>
      <ul className="mt-ds-md grid gap-ds-lg sm:grid-cols-3">
        {dates.map((d, index) => {
          const days = Math.round((d.date.getTime() - today.getTime()) / DAY)
          const when = d.date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })
          const body = (
            <>
              <span className="type-display text-[56px] leading-none text-accent md:text-[72px]">{days === 0 ? "Today" : days}</span>
              <span className="type-label mt-ds-xs block">{days === 0 ? d.label : `${days === 1 ? "day" : "days"} to ${d.label}`}</span>
              <span className="type-mono mt-ds-xs block text-primary-foreground/70">{when}</span>
            </>
          )
          return (
            <li key={d.label} data-index={index}>
              {d.to ? (
                <Link to={d.to} className="group block">
                  {body}
                  <span className="type-label mt-ds-sm inline-flex items-center gap-ds-xs underline underline-offset-4 group-hover:no-underline">
                    See the events <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              ) : (
                <div>{body}</div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
