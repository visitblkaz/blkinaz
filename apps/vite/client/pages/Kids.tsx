import { Link } from "react-router-dom"
import { ArrowRight, ArrowUpRight, ExternalLink, MapPin } from "lucide-react"
import { Shell } from "@/components/Shell"
import { dirCat, eventDate, eventPath, events, fmtDay, kidsSpots, listings, type EventItem } from "@/lib/data"
import { checkedOn } from "@/components/visit/sources"
import { useMeta } from "@/lib/useMeta"
import { seo } from "@/lib/seoCore"

/** Ages from the event's own field, or as written in its description ("ages 3–8"). */
const agesOf = (e: EventItem) => e.ages || e.description.match(/ages?\s+(\d+\s?[–-]\s?\d+|\d+\+?)/i)?.[1] || ""

/** Things to do with kids: places first, then events made for children and families. */
export default function Kids() {
  useMeta(seo.kids().title, seo.kids().description, undefined, { path: "/kids" })
  const kidFriendly = listings.filter((l) => l.kids)
  const familyEvents = events.filter((e) => e.category === "family")

  return (
    <Shell variant="visit">
      <main className="mx-auto max-w-[1600px] px-ds-md md:px-ds-xl">
        <header className="py-ds-xl md:py-ds-2xl">
          <h1 className="type-display text-[64px] uppercase md:text-[128px]">Things to do with kids</h1>
          <p className="type-body mt-ds-sm max-w-2xl text-[20px]">Parks, museums and clubs for kids around Arizona.</p>
        </header>

        {kidsSpots.length ? (
          <section aria-labelledby="kids-places" className="border-t border-border py-ds-2xl md:py-ds-3xl">
            <h2 id="kids-places" className="type-heading text-[32px] uppercase md:text-[48px]">Places to go</h2>
            <ul className="mt-ds-lg grid gap-ds-lg md:grid-cols-2 xl:grid-cols-3">
              {kidsSpots.map((k, index) => (
                <li key={k.slug} data-index={index} className="flex flex-col rounded-xl border border-border p-ds-lg md:p-ds-xl">
                  <div className="flex flex-wrap items-center justify-between gap-ds-sm">
                    <p className="type-label text-muted-foreground">{`${k.kind} · ${k.city}`}</p>
                    <p className="type-mono rounded-full bg-muted px-ds-sm">{`Ages ${k.ages}`}</p>
                  </div>
                  <h3 className="type-heading mt-ds-sm text-[24px]">{k.name}</h3>
                  <p className="type-body mt-ds-xs text-muted-foreground">{k.description}</p>
                  {k.address ? <p className="type-caption mt-ds-md flex items-start gap-ds-xs"><MapPin className="h-4 w-4 shrink-0" /> {k.address}</p> : null}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-ds-sm pt-ds-md">
                    {k.placeholder ? (
                      <p className="type-mono text-[12px] text-muted-foreground">Sample — not for launch</p>
                    ) : (
                      <>
                        <a href={k.website} target="_blank" rel="noreferrer" className="type-label inline-flex min-h-12 items-center gap-ds-xs underline underline-offset-4">Website <ExternalLink className="h-4 w-4" /></a>
                        <p className="type-mono text-[12px] text-muted-foreground">{`Links checked ${checkedOn(k.lastVerified)}`}</p>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {kidFriendly.length ? (
          <section aria-labelledby="kids-biz" className="border-t border-border py-ds-2xl md:py-ds-3xl">
            <h2 id="kids-biz" className="type-heading text-[32px] uppercase md:text-[48px]">Kid-friendly places in the directory</h2>
            <ul className="mt-ds-lg grid gap-ds-md sm:grid-cols-2 lg:grid-cols-3">
              {kidFriendly.map((l, index) => (
                <li key={l.slug} data-index={index}>
                  <Link to={`/listing/${l.slug}`} className="group flex h-full min-h-16 items-center justify-between gap-ds-md rounded-xl bg-muted p-ds-md hover:bg-primary hover:text-primary-foreground md:p-ds-lg">
                    <span className="min-w-0">
                      <span className="type-mono block text-[12px] text-muted-foreground group-hover:text-primary-foreground/70">{`${dirCat(l.category).label} · ${l.city}`}</span>
                      <span className="type-body block font-semibold">{l.name}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {familyEvents.length ? (
          <section aria-labelledby="kids-events" className="border-t border-border py-ds-2xl md:py-ds-3xl">
            <div className="flex flex-col gap-ds-sm md:flex-row md:items-end md:justify-between">
              <h2 id="kids-events" className="type-heading text-[32px] uppercase md:text-[48px]">Family events</h2>
              <Link to="/events/family" className="type-label inline-flex min-h-12 items-center gap-ds-xs underline underline-offset-4">All family events <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <ul className="mt-ds-lg grid gap-ds-md md:grid-cols-2 xl:grid-cols-3">
              {familyEvents.map((e, index) => {
                const ages = agesOf(e)
                return (
                  <li key={e.slug} data-index={index}>
                    <Link to={eventPath(e)} className="group flex h-full flex-col gap-ds-xs rounded-xl border border-border p-ds-lg hover:border-foreground">
                      <span className="type-mono text-muted-foreground">{`${fmtDay(eventDate(e))} · ${e.start} · ${e.city}`}</span>
                      <span className="type-body text-[19px] font-semibold group-hover:underline">{e.title}</span>
                      <span className="type-caption text-muted-foreground">{`${e.venue} · ${e.price}`}</span>
                      {ages ? <span className="type-mono mt-ds-xs self-start rounded-full bg-muted px-ds-sm">{`Ages ${ages}`}</span> : null}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        ) : null}
      </main>
    </Shell>
  )
}
