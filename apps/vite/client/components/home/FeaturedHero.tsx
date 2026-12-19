import { Link } from "react-router-dom"
import { MapPin } from "lucide-react"
import { CalendarBlank as CalendarDays } from "@phosphor-icons/react"
import { EventActions } from "@/components/EventActions"
import { content, eventCat, eventDate, eventPath, featuredEvent, fmtLong } from "@/lib/data"

/** The pick of the week: one event, one main action. */
export function FeaturedHero() {
  const e = featuredEvent

  if (!e) {
    return (
      <div className="flex flex-col items-start gap-ds-md rounded-xl border-2 border-foreground p-ds-lg md:p-ds-xl">
        <h2 className="type-heading text-[32px] uppercase md:text-[48px]">Hosting something?</h2>
        <Link to="/submit" className="ds-button ds-button-primary min-h-12 px-ds-lg">Add an event</Link>
      </div>
    )
  }

  const cat = eventCat(e.category)

  return (
    <article aria-labelledby="featured-title" className="grid overflow-hidden rounded-xl bg-primary text-primary-foreground lg:grid-cols-12">
      <div className="flex flex-col p-ds-lg md:p-ds-xl lg:col-span-8">
        <p className="type-label self-start rounded-full bg-accent px-ds-md py-ds-sm text-accent-foreground">{content.highlightLabel}</p>
        <h2 id="featured-title" className="type-display mt-ds-xl max-w-4xl text-[48px] uppercase md:text-[88px]">{e.title}</h2>
        <div className="mt-ds-lg flex flex-wrap gap-x-ds-lg gap-y-ds-sm">
          <p className="type-label flex items-center gap-ds-sm text-[17px]">
            <CalendarDays className="h-5 w-5" aria-hidden="true" />
            <time dateTime={e.date}>{`${fmtLong(eventDate(e))} · ${e.start}`}</time>
          </p>
          <p className="type-label flex items-center gap-ds-sm text-[17px]">
            <MapPin className="h-5 w-5" aria-hidden="true" />
            <span>{`${e.venue}, ${e.city}`}</span>
          </p>
        </div>
        <div className="mt-ds-xl flex flex-col gap-ds-sm sm:flex-row sm:flex-wrap sm:items-center">
          <Link to={eventPath(e)} className="ds-button min-h-14 bg-accent px-ds-xl text-accent-foreground hover:bg-primary-foreground hover:text-primary">Event details</Link>
          <EventActions event={e} onDark />
        </div>
      </div>
      <div className="hidden items-center justify-center border-l border-primary-foreground/15 p-ds-xl lg:col-span-4 lg:flex" aria-hidden="true">
        <cat.icon className="h-48 w-48 text-primary-foreground/25" />
      </div>
    </article>
  )
}
