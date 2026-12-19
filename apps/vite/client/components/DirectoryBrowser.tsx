import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowUpRight, Globe, MapPin, Search } from "lucide-react"
import { cities, dirCat, dirCategories, listings, type DirCategoryId } from "@/lib/data"
import { AddToPlan } from "@/components/AddToPlan"
import { placeItem } from "@/lib/myPlan"

type Props = { category?: DirCategoryId; city?: string; showCategoryFilter?: boolean; showCityFilter?: boolean }

export function DirectoryBrowser({ category: fixedCat, city: fixedCity, showCategoryFilter = true, showCityFilter = true }: Props) {
  const [cat, setCat] = useState<DirCategoryId | "">(fixedCat ?? "")
  const [city, setCity] = useState(fixedCity ?? "")
  const [q, setQ] = useState("")

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return listings.filter(
      (l) =>
        (!cat || l.category === cat) &&
        (!city || l.city === city) &&
        (!needle || `${l.name} ${l.description} ${l.city} ${dirCat(l.category).label}`.toLowerCase().includes(needle)),
    )
  }, [cat, city, q])

  return (
    <div>
      <div className="grid gap-ds-sm md:grid-cols-[1fr_220px]">
        <label className="flex min-h-14 items-center gap-ds-sm rounded-full border border-input px-ds-md focus-within:border-foreground md:min-h-12">
          <Search className="h-4 w-4 text-muted-foreground" />
          <span className="sr-only">Filter listings</span>
          <input value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Filter by name or keyword" className="type-body w-full bg-transparent outline-none" />
        </label>
        {showCityFilter ? (
          <select value={city} onChange={(ev) => setCity(ev.target.value)} aria-label="City" className="ds-input min-h-14 rounded-full px-ds-md text-[17px] md:min-h-12">
            <option value="">All cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        ) : null}
        {showCategoryFilter ? (
          <select value={cat} onChange={(ev) => setCat(ev.target.value)} aria-label="Category" className="ds-input min-h-14 rounded-full px-ds-md text-[17px] md:hidden">
            <option value="">All categories</option>
            {dirCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        ) : null}
      </div>

      {showCategoryFilter ? (
        <ul className="mt-ds-md hidden gap-ds-sm md:flex md:flex-wrap">
          <li>
            <button type="button" aria-pressed={!cat} onClick={() => setCat("")} className="type-label min-h-11 whitespace-nowrap rounded-full border border-border px-ds-md hover:border-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">All</button>
          </li>
          {dirCategories.map((c, index) => {
            const Icon = c.icon
            return (
              <li key={c.id} data-index={index}>
                <button type="button" aria-pressed={cat === c.id} onClick={() => setCat(cat === c.id ? "" : c.id)} className="type-label flex min-h-11 items-center gap-ds-sm whitespace-nowrap rounded-full border border-border px-ds-md hover:border-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">
                  <Icon className="h-4 w-4" strokeWidth={1.75} /> {c.label}
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}

      <p className="type-mono mt-ds-lg text-muted-foreground" aria-live="polite">{results.length} {results.length === 1 ? "listing" : "listings"}</p>

      {results.length === 0 ? (
        <div className="mt-ds-md rounded-xl border border-dashed border-border p-ds-xl text-center">
          <p className="type-heading text-[24px]">No matches.</p>
          <Link to="/submit" className="ds-button ds-button-primary min-h-12 px-ds-lg mt-ds-md">Suggest a business</Link>
        </div>
      ) : (
        <ul className="mt-ds-sm grid gap-ds-sm md:grid-cols-2 md:gap-ds-md xl:grid-cols-3">
          {results.map((l, index) => {
            const Icon = dirCat(l.category).icon
            return (
              <li key={l.slug} data-index={index} className="flex h-full flex-col rounded-xl border border-border bg-card hover:border-foreground">
                <Link to={`/listing/${l.slug}`} className="group flex flex-1 flex-col p-ds-md md:p-ds-lg">
                  <span className="flex items-center justify-between">
                    <span className="type-label flex items-center gap-ds-sm text-muted-foreground"><Icon className="h-4 w-4" strokeWidth={1.75} /> {dirCat(l.category).label}</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                  <span className="type-body mt-ds-sm block text-[20px] font-bold leading-tight group-hover:underline">{l.name}</span>
                  <span className="type-body mt-ds-xs hidden text-muted-foreground md:block">{l.description}</span>
                  <span className="type-caption mt-auto flex items-center gap-ds-xs pt-ds-md">
                    {l.address ? <MapPin className="h-4 w-4 shrink-0" /> : <Globe className="h-4 w-4 shrink-0" />}
                    <span className="truncate">{l.address ?? `${l.city} · by appointment online`}</span>
                  </span>
                </Link>
                <div className="border-t border-border px-ds-sm">
                  <AddToPlan item={placeItem(l, dirCat(l.category).label)} className="type-label inline-flex min-h-12 items-center gap-ds-xs rounded-full px-ds-sm hover:bg-muted" />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
