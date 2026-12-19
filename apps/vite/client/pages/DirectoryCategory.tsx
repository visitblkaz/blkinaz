import { Link, useParams } from "react-router-dom"
import { ArrowLeft, MapPin } from "lucide-react"
import { Shell } from "@/components/Shell"
import { DirectoryBrowser } from "@/components/DirectoryBrowser"
import { cities, cityFromSlug, cityPath, dirCategories, dirPath, dirPhrase, listingPath, listings } from "@/lib/data"
import { SITE_NAME, breadcrumbJsonLd, itemListJsonLd, seo } from "@/lib/seoCore"
import { useMeta } from "@/lib/useMeta"

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** /directory/:category and /directory/:category/:city */
export default function DirectoryCategory() {
  const { category, city: citySlugParam } = useParams()
  const cat = dirCategories.find((c) => c.id === category)
  const city = cityFromSlug(citySlugParam ?? "")
  const inCat = cat ? listings.filter((l) => l.category === cat.id) : []
  const list = inCat.filter((l) => !city || l.city === city)
  const meta = cat ? seo.dirCategory(cat, city, list.length) : null
  const phrase = cat ? cap(dirPhrase(cat)) : "Directory"
  const where = city ? `${city}, AZ` : "Arizona"

  useMeta(
    meta ? meta.title : "Directory | BLK in AZ",
    meta?.description,
    cat && meta
      ? [
          itemListJsonLd(`${phrase} in ${where}`, list.map(listingPath)),
          breadcrumbJsonLd([[SITE_NAME, "/"], ["Directory", "/visit"], [cat.label, dirPath(cat.id)], ...(city ? [[city, meta.path] as [string, string]] : [])]),
        ]
      : undefined,
    { path: meta?.path, noindex: !cat || (!!city && list.length === 0) },
  )
  const Icon = cat?.icon
  const citiesWith = cat ? cities.map((c) => ({ c, n: inCat.filter((l) => l.city === c).length })).filter((x) => x.n > 0) : []

  return (
    <Shell>
      <main className="mx-auto max-w-[1600px] px-ds-md pt-ds-md md:px-ds-xl md:pt-ds-lg">
        <nav aria-label="Breadcrumb" className="type-label flex flex-wrap items-center gap-ds-sm text-muted-foreground">
          <Link to="/visit#directory" className="inline-flex items-center gap-ds-sm hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Full directory
          </Link>
          {cat && city ? <span>/</span> : null}
          {cat && city ? <Link to={dirPath(cat.id)} className="hover:text-foreground">{cat.label}</Link> : null}
        </nav>

        <header className="mt-ds-lg grid gap-ds-md lg:grid-cols-12 lg:gap-ds-lg">
          <div className="flex flex-col justify-between gap-ds-xl rounded-xl bg-primary p-ds-md text-primary-foreground md:p-ds-xl lg:col-span-8">
            {Icon ? <Icon className="h-12 w-12" strokeWidth={1.25} /> : null}
            <div>
              <p className="type-mono text-primary-foreground/60">{`${SITE_NAME} · ${city ?? "Statewide"} directory`}</p>
              <h1 className="type-display mt-ds-sm text-[52px] uppercase md:text-[96px]">{`${phrase} in ${where}`}</h1>
              <p className="type-body mt-ds-sm max-w-2xl text-[20px] text-primary-foreground/80">
                {`${list.length} ${list.length === 1 ? "place" : "places"} listed.`}
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-border p-ds-md md:p-ds-lg lg:col-span-4">
            <h2 className="type-label uppercase text-muted-foreground">{cat ? `${cat.label} by city` : "By city"}</h2>
            <ul className="mt-ds-sm divide-y divide-border">
              {citiesWith.map(({ c, n }, index) => (
                <li key={c} data-index={index}>
                  <Link to={dirPath(cat!.id, c)} aria-current={city === c ? "page" : undefined} className="type-body flex min-h-11 items-center justify-between gap-ds-md hover:underline aria-[current=page]:font-bold">
                    {`${phrase} in ${c}`}
                    <span className="type-mono">{n}</span>
                  </Link>
                </li>
              ))}
            </ul>
            {cat && city ? (
              <Link to={dirPath(cat.id)} className="ds-button ds-button-secondary hover:bg-primary hover:text-primary-foreground min-h-12 px-ds-lg mt-ds-md">{`All ${cat.label.toLowerCase()}`}</Link>
            ) : null}
          </div>
        </header>

        <div className="mt-ds-xl">
          <DirectoryBrowser key={`${category}-${city ?? ""}`} category={cat?.id} city={city} showCategoryFilter={false} showCityFilter={!city} />
        </div>

        <section className="mt-ds-2xl grid gap-ds-lg border-t border-border pt-ds-2xl md:mt-ds-3xl md:pt-ds-3xl lg:grid-cols-2" aria-label="Related searches">
          <div>
            <h2 className="type-heading text-[32px] uppercase">{city ? `More in ${city}` : "Other categories"}</h2>
            <ul className="mt-ds-md flex flex-wrap gap-ds-sm">
              {dirCategories
                .filter((c) => c.id !== category)
                .map((c, index) => (
                  <li key={c.id} data-index={index}>
                    <Link to={dirPath(c.id, city)} className="type-caption block rounded-full border border-border px-ds-md py-ds-sm hover:border-foreground">{`${cap(dirPhrase(c))} in ${city ?? "Arizona"}`}</Link>
                  </li>
                ))}
            </ul>
          </div>
          {city ? (
            <div>
              <h2 className="type-heading text-[32px] uppercase">City guide</h2>
              <Link to={cityPath(city)} className="type-label mt-ds-md inline-flex min-h-11 items-center gap-ds-sm rounded-full border border-border px-ds-md hover:border-foreground">
                <MapPin className="h-4 w-4" />
                {`Everything in ${city}`}
              </Link>
            </div>
          ) : null}
        </section>
      </main>
    </Shell>
  )
}
