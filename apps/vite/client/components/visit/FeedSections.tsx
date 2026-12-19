import { useState } from "react"
import { ArrowSquareOut, CaretDown } from "@phosphor-icons/react"
import { SectionHead } from "@/components/visit/ui"
import { AddToPlan } from "@/components/AddToPlan"
import { spotItem } from "@/lib/myPlan"
import { arizonaFood, bigCalendar, darkSkies, dayTrips, familyAttractions, outdoors, scenicDrives, sports, wineCountry, type FeedLink, type FeedSectionData } from "@/lib/visitFeed2"
import { desertSafety, newResidents, rockyPoint, tribalLands } from "@/lib/visitFeed2Practical"

const linkLabel = (l: FeedLink) => {
  if (l.label) return l.label
  try {
    return new URL(l.href).hostname.replace(/^www\./i, "").toLowerCase()
  } catch {
    return l.href
  }
}

/** One feed section: heading, optional intro, and tap-to-open cards (one idea per card). */
function FeedSection({ data }: { data: FeedSectionData }) {
  const [open, setOpen] = useState<string | null>(null)
  return (
    <section id={data.id} aria-labelledby={`${data.id}-title`} className="scroll-mt-28 border-t border-border py-ds-2xl md:py-ds-3xl">
      <SectionHead id={`${data.id}-title`} icon={data.icon} title={data.title} />
      {data.intro ? (
        <div className="mt-ds-lg max-w-3xl">
          <p className="type-body">{data.intro}</p>
          {data.introSource ? (
            <p className="type-mono mt-ds-xs text-[12px] text-muted-foreground">
              {`Source: ${data.introSource}`}
              {data.introLink ? (
                <>
                  {" · "}
                  <a href={data.introLink.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground">{linkLabel(data.introLink)}</a>
                </>
              ) : null}
            </p>
          ) : null}
        </div>
      ) : null}

      {data.groups.map((g, gi) => (
        <div key={g.title ?? gi} className="mt-ds-xl">
          {g.title ? <h3 className="type-label mb-ds-md uppercase text-muted-foreground">{g.title}</h3> : null}
          <ul className="grid items-start gap-ds-md md:grid-cols-2 xl:grid-cols-3">
            {g.items.map((item, index) => {
              const Icon = item.icon
              const isOpen = open === item.id
              const panelId = `feed-${data.id}-${item.id}`
              return (
                <li key={item.id} data-index={index} className="rounded-xl border-2 border-border bg-background has-[[aria-expanded=true]]:border-primary">
                  <button type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={() => setOpen(isOpen ? null : item.id)} className="group flex min-h-20 w-full items-start gap-ds-md rounded-xl p-ds-lg text-left hover:bg-muted">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground" aria-hidden="true">
                      <Icon className="h-6 w-6" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="type-heading block text-[22px]">{item.title}</span>
                      {item.place ? <span className="type-label block text-muted-foreground">{item.place}</span> : null}
                      {item.badge ? <span className="type-caption mt-ds-xs inline-block rounded-full bg-accent px-ds-sm py-[2px] font-semibold text-accent-foreground">{item.badge}</span> : null}
                    </span>
                    <CaretDown className="mt-ds-xs h-6 w-6 shrink-0 transition-transform group-aria-expanded:rotate-180" aria-hidden="true" />
                  </button>
                  <div id={panelId} hidden={!isOpen} className="border-t border-border px-ds-lg pb-ds-lg pt-ds-md">
                    {item.body.map((para, pi) => (
                      <p key={pi} className="type-body mt-ds-sm first:mt-0">{para}</p>
                    ))}
                    {item.steps ? (
                      <ol className="type-body mt-ds-sm list-decimal space-y-ds-xs pl-ds-lg">
                        {item.steps.map((s, si) => <li key={si}>{s}</li>)}
                      </ol>
                    ) : null}
                    {item.points ? (
                      <ul className="type-body mt-ds-sm list-disc space-y-ds-xs pl-ds-lg">
                        {item.points.map((s, si) => <li key={si}>{s}</li>)}
                      </ul>
                    ) : null}
                    <div className="mt-ds-md flex flex-wrap gap-ds-sm">
                      <AddToPlan item={spotItem({ id: `${data.id}-${item.id}`, title: item.title, sub: item.place ? `${data.title} · ${item.place}` : data.title, href: item.links[0]?.href })} className="ds-button ds-button-primary min-h-12 px-ds-lg" />
                      {item.links.map((l, li) => (
                        <a key={li} href={l.href} target="_blank" rel="noopener noreferrer" className="type-label inline-flex min-h-12 items-center gap-ds-sm rounded-full border-2 border-primary px-ds-md hover:bg-primary hover:text-primary-foreground">
                          {linkLabel(l)}
                          <ArrowSquareOut className="h-5 w-5" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                    <p className="type-mono mt-ds-sm break-words text-[12px] text-muted-foreground">{`Source: ${item.source}`}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </section>
  )
}

const SECTIONS: FeedSectionData[] = [dayTrips, outdoors, sports, bigCalendar, desertSafety, newResidents, rockyPoint, tribalLands, familyAttractions, wineCountry, darkSkies, scenicDrives, arizonaFood]

/** The verified general-visitor guide: 13 sections, each card one idea with its source. */
export function ExploreArizona() {
  return (
    <>
      <nav aria-label="Explore Arizona" className="border-t border-border py-ds-xl">
        <p className="type-label uppercase text-muted-foreground">Explore Arizona</p>
        <ul className="mt-ds-md grid grid-cols-1 gap-ds-sm sm:grid-cols-2 lg:flex lg:flex-wrap">
          {SECTIONS.map((s, index) => {
            const Icon = s.icon
            return (
              <li key={s.id} data-index={index}>
                <a href={`#${s.id}`} className="type-label flex min-h-12 items-center gap-ds-sm rounded-full border-2 border-border px-ds-md hover:border-primary hover:bg-primary hover:text-primary-foreground">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {s.title}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
      {SECTIONS.map((s) => (
        <FeedSection key={s.id} data={s} />
      ))}
    </>
  )
}
