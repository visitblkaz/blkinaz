import { Link, useParams } from "react-router-dom"
import { ArrowLeft, Camera, ExternalLink, MapPin, Ticket } from "lucide-react"
import { Shell } from "@/components/Shell"
import { EventActions } from "@/components/EventActions"
import { categoryPath, eventCat, eventDate, eventPath, eventsCityPath, events, fmtLong, isoDate } from "@/lib/data"
import { EVENTS_NAME, breadcrumbJsonLd, eventJsonLd, seo } from "@/lib/seoCore"
import { useMeta } from "@/lib/useMeta"
import { checkedOn, hostOf } from "@/components/visit/sources"

export default function EventDetail() {
  const { slug, category } = useParams()
  const e = events.find((x) => x.slug === slug)
  const d = e ? eventDate(e) : new Date()

  const label = e ? eventCat(e.category).label : ""
  const meta = e ? seo.event(e, label) : null
  useMeta(
    meta ? meta.title : "Event not found | BLK in AZ",
    meta?.description,
    e
      ? [
          eventJsonLd(e, label),
          breadcrumbJsonLd([[EVENTS_NAME, "/events"], [label, categoryPath(e.category)], [e.city, categoryPath(e.category, e.city)], [e.title, eventPath(e)]]),
        ]
      : undefined,
    { path: meta?.path, noindex: !e },
  )

  if (!e) {
    return (
      <Shell>
        <main className="mx-auto max-w-3xl px-ds-md py-ds-3xl text-center">
          <h1 className="type-display text-[64px] uppercase">This one's over</h1>
          
          <Link to={category ? `/events/${category}` : "/events"} className="ds-button ds-button-primary min-h-12 px-ds-lg mt-ds-lg">See what's next in this category</Link>
        </main>
      </Shell>
    )
  }

  const cat = eventCat(e.category)
  const Icon = cat.icon
  const related = events.filter((x) => x.category === e.category && x.slug !== e.slug).slice(0, 3)

  return (
    <Shell>
      <main className="mx-auto max-w-[1600px] px-ds-md pt-ds-md md:px-ds-xl md:pt-ds-lg">
        <nav aria-label="Breadcrumb" className="type-label flex flex-wrap items-center gap-ds-sm text-muted-foreground">
          <Link to="/events" className="inline-flex items-center gap-ds-sm hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Categories
          </Link>
          <span>/</span>
          <Link to={categoryPath(cat.id)} className="hover:text-foreground">{cat.label}</Link>
          <span>/</span>
          <Link to={categoryPath(cat.id, e.city)} className="hover:text-foreground">{e.city}</Link>
          <span>/</span>
          <Link to={eventsCityPath(e.city)} className="hover:text-foreground">{`All events in ${e.city}`}</Link>
        </nav>

        <article className="mt-ds-lg grid gap-ds-lg lg:grid-cols-12 lg:gap-ds-xl">
          <header className="rounded-xl bg-primary p-ds-lg text-primary-foreground md:p-ds-xl lg:col-span-8">
            <p className="type-label inline-flex items-center gap-ds-sm rounded-full border border-primary-foreground/30 px-ds-md py-ds-xs">
              <Icon className="h-4 w-4" /> {cat.label}
            </p>
            {e.placeholder ? <p className="type-label ml-ds-sm inline-flex rounded-full bg-accent px-ds-md py-ds-xs text-accent-foreground">Sample — not for launch</p> : null}
            <h1 className="type-display mt-ds-lg text-[52px] uppercase md:text-[88px]">{e.title}</h1>
            <p className="type-body mt-ds-lg max-w-2xl text-[20px] text-primary-foreground/85">{e.description}</p>
          </header>

          <aside aria-label="Event details" className="flex flex-col gap-ds-lg rounded-xl border border-border p-ds-lg md:p-ds-xl lg:col-span-4">
            <div>
              <p className="type-label uppercase text-muted-foreground">When</p>
              <p className="type-heading mt-ds-xs text-[24px]"><time dateTime={isoDate(d)}>{fmtLong(d)}</time></p>
              <p className="type-body">{e.end ? `${e.start} – ${e.end}` : e.start}</p>
            </div>
            <div className="border-t border-border pt-ds-md">
              <p className="type-label uppercase text-muted-foreground">Where</p>
              <p className="type-body mt-ds-xs font-semibold">{e.venue}</p>
              {e.address ? (
                <a href={`https://maps.google.com/?q=${encodeURIComponent(e.address)}`} target="_blank" rel="noreferrer" className="type-body inline-flex items-start gap-ds-xs underline underline-offset-4">
                  <MapPin className="mt-1 h-4 w-4 shrink-0" /> {e.address}
                </a>
              ) : (
                <p className="type-body">{e.city}</p>
              )}
            </div>
            {e.price ? (
              <div className="border-t border-border pt-ds-md">
                <p className="type-label uppercase text-muted-foreground">Cost</p>
                <p className="type-body mt-ds-xs inline-flex items-center gap-ds-xs"><Ticket className="h-4 w-4" /> {e.price}{e.kids ? " · Kid-friendly" : ""}</p>
              </div>
            ) : null}
            <div className="border-t border-border pt-ds-md">
              <p className="type-label uppercase text-muted-foreground">Source</p>
              {e.link && !e.placeholder ? (
                <>
                  <a href={e.link} target="_blank" rel="noreferrer" className="ds-button ds-button-primary mt-ds-sm min-h-12 w-full">{e.linkLabel || "Event page"} <ExternalLink className="h-4 w-4" /></a>
                  <p className="type-mono mt-ds-xs text-[12px] text-muted-foreground">{`${hostOf(e.link)} · checked ${checkedOn(e.lastVerified)}`}</p>
                </>
              ) : (
                <p className="type-body mt-ds-xs">Sample event. No original source, so it won't go live.</p>
              )}
            </div>
            <div className="mt-auto flex flex-col gap-ds-sm pt-ds-md">
              <EventActions event={e} variant="full" />
              <Link to={`/month-ahead/frame?event=${e.slug}`} className="type-label mt-ds-sm flex min-h-12 items-center gap-ds-sm underline underline-offset-4 hover:no-underline">
                <Camera className="h-5 w-5" />
                Went? Put your photo in the Add Yours frame
              </Link>
            </div>
            <Link to={`/submit?fix=${e.slug}#fix`} className="type-caption text-muted-foreground underline underline-offset-4 hover:text-foreground">Something wrong? Fix or remove this listing</Link>
          </aside>
        </article>

        {related.length > 0 ? (
          <section aria-labelledby="more-events" className="mt-ds-2xl border-t border-border pt-ds-2xl md:mt-ds-3xl md:pt-ds-3xl">
            <div className="flex flex-wrap items-end justify-between gap-ds-md">
              <h2 id="more-events" className="type-heading text-[32px] uppercase md:text-[48px]">More {cat.label.toLowerCase()} events</h2>
              <Link to={categoryPath(cat.id)} className="ds-button ds-button-secondary hover:bg-primary hover:text-primary-foreground min-h-12 px-ds-lg">All {cat.label}</Link>
            </div>
            <ul className="mt-ds-lg grid gap-ds-md md:grid-cols-3 md:gap-ds-lg">
              {related.map((x, index) => (
                <li key={x.slug} data-index={index} className="flex flex-col rounded-xl border border-border bg-card hover:border-foreground">
                  <Link to={eventPath(x)} className="block flex-1 p-ds-lg">
                    <span className="type-mono block text-muted-foreground">{fmtLong(eventDate(x))}</span>
                    <span className="type-body mt-ds-xs block text-[20px] font-bold">{x.title}</span>
                    <span className="type-body block text-muted-foreground">{x.venue}, {x.city}</span>
                  </Link>
                  <EventActions event={x} className="border-t border-border px-ds-md py-ds-xs" />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>
    </Shell>
  )
}
