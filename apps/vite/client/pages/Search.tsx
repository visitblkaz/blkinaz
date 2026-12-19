import { useMemo } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { Search as SearchIcon } from "lucide-react"
import { Smiley as Smile } from "@phosphor-icons/react"
import type { AppIcon } from "@/lib/data"
import { Shell } from "@/components/Shell"
import { categoryPath, dirCat, dirCategories, eventCat, eventCategories, eventDate, eventPath, events, fmtDay, kidsSpots, listings } from "@/lib/data"
import { useMeta } from "@/lib/useMeta"

type Hit = { key: string; to: string; title: string; meta: string; group: string; haystack: string }
type Group = { id: string; label: string; section: "Events" | "Directory" | "Kids"; icon: AppIcon; to: string }

const buildGroups = (): Group[] => [
  ...eventCategories.map((c) => ({ id: `e-${c.id}`, label: c.label, section: "Events" as const, icon: c.icon, to: categoryPath(c.id) })),
  ...dirCategories.map((c) => ({ id: `d-${c.id}`, label: c.label, section: "Directory" as const, icon: c.icon, to: `/directory/${c.id}` })),
  { id: "kids", label: "Things to do with kids", section: "Kids", icon: Smile, to: "/kids" },
]

const buildIndex = (): Hit[] => [
  ...events.map((e) => ({ key: `e-${e.slug}`, to: eventPath(e), title: e.title, group: `e-${e.category}`, meta: `${fmtDay(eventDate(e))} · ${e.city}`, haystack: `${e.title} ${e.description} ${e.city} ${e.venue} ${eventCat(e.category).label}`.toLowerCase() })),
  ...listings.map((l) => ({ key: `l-${l.slug}`, to: `/listing/${l.slug}`, title: l.name, group: `d-${l.category}`, meta: l.city, haystack: `${l.name} ${l.description} ${l.city} ${dirCat(l.category).label}`.toLowerCase() })),
  ...kidsSpots.map((k) => ({ key: `k-${k.slug}`, to: `/kids`, title: k.name, group: "kids", meta: `${k.kind} · ${k.city}`, haystack: `${k.name} ${k.description} ${k.city} kids family`.toLowerCase() })),
]

export default function Search() {
  const [params, setParams] = useSearchParams()
  const q = params.get("q") ?? ""
  const groups = useMemo(buildGroups, [])
  const index = useMemo(buildIndex, [])
  useMeta("Search | BLK in AZ")

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
    if (!terms.length) return []
    const hits = index.filter((h) => terms.every((t) => h.haystack.includes(t)))
    return groups.map((g) => ({ g, items: hits.filter((h) => h.group === g.id) })).filter((x) => x.items.length > 0)
  }, [q, index, groups])
  const total = results.reduce((n, r) => n + r.items.length, 0)

  return (
    <Shell>
      <main className="mx-auto max-w-5xl px-ds-md pb-ds-2xl md:px-ds-xl md:pb-ds-3xl">
        <header className="py-ds-xl md:py-ds-2xl">
        <h1 className="type-display text-[56px] uppercase md:text-[96px]">Search</h1>
        <label className="mt-ds-lg flex min-h-16 items-center gap-ds-md rounded-full border-2 border-foreground px-ds-lg">
          <SearchIcon className="h-6 w-6" />
          <span className="sr-only">Search events, businesses and places</span>
          <input
            autoFocus
            value={q}
            onChange={(ev) => setParams(ev.target.value ? { q: ev.target.value } : {}, { replace: true })}
            placeholder="Try barber Phoenix, gospel or Tucson"
            className="type-body w-full bg-transparent text-[20px] outline-none"
          />
        </label>
        <p className="type-mono mt-ds-md text-muted-foreground" aria-live="polite">
          {q ? `${total} ${total === 1 ? "match" : "matches"}` : `${index.length} events, businesses and places`}
        </p>
        </header>

        {!q ? (
          <section aria-labelledby="browse-title" className="border-t border-border py-ds-2xl">
            <h2 id="browse-title" className="type-heading text-[32px] uppercase">Browse by category</h2>
            <ul className="mt-ds-lg flex flex-wrap gap-ds-sm">
              {eventCategories.map((c, i) => {
                const Icon = c.icon
                return (
                  <li key={c.id} data-index={i}>
                    <Link to={categoryPath(c.id)} className="type-label flex min-h-12 items-center gap-ds-sm rounded-full border border-border px-ds-lg hover:border-foreground">
                      <Icon className="h-4 w-4" />
                      {c.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        ) : null}

        <div className="space-y-ds-xl border-t border-border pt-ds-xl empty:hidden">
          {results.map(({ g, items }, gi) => {
            const Icon = g.icon
            return (
              <section key={g.id} data-index={gi} aria-labelledby={`grp-${g.id}`}>
                <div className="flex items-center justify-between gap-ds-md border-b-2 border-foreground pb-ds-sm">
                  <h2 id={`grp-${g.id}`} className="type-label flex items-center gap-ds-sm uppercase">
                    <Icon className="h-5 w-5" />
                    <span className="text-muted-foreground">{g.section} /</span>
                    {g.label}
                    <span className="type-mono text-muted-foreground">{items.length}</span>
                  </h2>
                  <Link to={g.to} className="type-caption inline-flex min-h-12 items-center underline underline-offset-4 hover:text-muted-foreground">See all</Link>
                </div>
                <ul className="divide-y divide-border">
                  {items.map((h, i) => (
                    <li key={h.key} data-index={i}>
                      <Link to={h.to} className="flex items-center justify-between gap-ds-md py-ds-md hover:bg-muted md:px-ds-md">
                        <span className="type-body text-[20px] font-bold">{h.title}</span>
                        <span className="type-mono shrink-0 text-muted-foreground">{h.meta}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>

        {q && total === 0 ? (
          <div className="mt-ds-lg text-center">
            <p className="type-body text-muted-foreground">No matches.</p>
            <Link to="/submit" className="ds-button ds-button-primary min-h-12 px-ds-lg mt-ds-md">Add a place</Link>
          </div>
        ) : null}
      </main>
    </Shell>
  )
}
