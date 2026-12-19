import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import { activeSeasons, seasonEvents, SEASONS } from "@/lib/seasons"

/** Shown at the top of This Week while a season runs and has events. */
export function SeasonSpotlight() {
  const running = activeSeasons()
  if (!running.length) return null
  return (
    <section aria-label="Seasonal spotlight" className="grid gap-ds-md pb-ds-2xl md:grid-cols-2 md:pb-ds-3xl">
      {running.map((id, index) => {
        const n = seasonEvents(id).length
        return (
          <Link key={id} data-index={index} to={SEASONS[id].path} className="group flex flex-col gap-ds-sm rounded-xl bg-primary p-ds-lg text-primary-foreground md:p-ds-xl">
            <span className="type-label inline-flex items-center gap-ds-xs self-start rounded-full bg-accent px-ds-md py-ds-xs text-accent-foreground">{`${n} ${n === 1 ? "event" : "events"}`}</span>
            <span className="type-display text-[40px] uppercase md:text-[64px]">{SEASONS[id].title}</span>
            <span className="type-label inline-flex items-center gap-ds-xs group-hover:underline">See them all <ArrowRight className="h-4 w-4" /></span>
          </Link>
        )
      })}
    </section>
  )
}
