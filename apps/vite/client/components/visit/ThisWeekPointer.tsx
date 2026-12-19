import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import { doorHref } from "@/lib/doors"

/** The single event pointer allowed on Visit Black Arizona pages. */
export function ThisWeekPointer() {
  const week = doorHref("thisweek")
  return (
    <p className="type-body text-[19px]">
      {"For what's happening this week, go to "}
      {week.internal ? (
        <Link to={week.to} className="inline-flex items-center gap-ds-xs font-semibold underline underline-offset-4 hover:no-underline">This Week in Black Arizona <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
      ) : (
        <a href={week.to} className="inline-flex items-center gap-ds-xs font-semibold underline underline-offset-4 hover:no-underline">This Week in Black Arizona <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
      )}
    </p>
  )
}
