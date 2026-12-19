import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import { activeSeasons, seasonHref, SEASONS } from "@/lib/seasons"

/** One door link per running season, for Visit and the porch. A pointer only: no event content. */
export function SeasonPointer({ className = "border-t border-border py-ds-2xl" }: { className?: string }) {
  const running = activeSeasons()
  if (!running.length) return null
  return (
    <ul className={className}>
      {running.map((id, index) => {
        const h = seasonHref(id)
        const cls = "type-body inline-flex min-h-12 items-center gap-ds-sm text-[19px] font-semibold underline underline-offset-4 hover:no-underline"
        return (
          <li key={id} data-index={index}>
            {h.internal ? (
              <Link to={h.to} className={cls}>{`${SEASONS[id].title}: see the events on This Week`} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            ) : (
              <a href={h.to} className={cls}>{`${SEASONS[id].title}: see the events on This Week`} <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
            )}
          </li>
        )
      })}
    </ul>
  )
}
