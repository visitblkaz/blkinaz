import { Link, useParams } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import { Shell } from "@/components/Shell"
import { DirectoryBrowser } from "@/components/DirectoryBrowser"
import { ThisWeekPointer } from "@/components/visit/ThisWeekPointer"
import { cityFromSlug, citySlug, dirCategories, dirPath, dirPhrase, listings } from "@/lib/data"
import { SITE_NAME, breadcrumbJsonLd, itemListJsonLd, seo } from "@/lib/seoCore"
import { useMeta } from "@/lib/useMeta"
import { census, cityShare, fmtPct, stateShare } from "@/lib/census"
import { guideCities, institutionsIn, notesFor } from "@/lib/visitGuide"
import { Fact } from "@/components/visit/GuideSlots"

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** City guide (part of Visit Black Arizona: places only, no events). */
export default function CityPage() {
  const { city: slug } = useParams()
  const city = cityFromSlug(slug ?? "")
  const meta = city ? seo.city(city) : null
  const cityListings = listings.filter((l) => l.city === city)
  useMeta(
    meta ? meta.title : "City not found | BLK in AZ",
    meta?.description,
    city && meta ? [itemListJsonLd(`Black ${city}, AZ`, cityListings.map((l) => `/listing/${l.slug}`)), breadcrumbJsonLd([[SITE_NAME, "/"], [city, meta.path]])] : undefined,
    { path: meta?.path, noindex: !city },
  )
  const share = city ? cityShare(city) : undefined
  const cats = dirCategories.map((c) => ({ c, n: cityListings.filter((l) => l.category === c.id).length })).filter((x) => x.n > 0)

  return (
    <Shell variant="visit">
      <main className="mx-auto max-w-[1600px] px-ds-md pt-ds-md md:px-ds-xl md:pt-ds-lg">
        <Link to="/#city-guides" className="type-label inline-flex min-h-12 items-center gap-ds-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> All city guides
        </Link>

        <header className="mt-ds-md rounded-xl bg-primary p-ds-lg text-primary-foreground md:p-ds-xl">
          <p className="type-mono text-primary-foreground/60">City guide</p>
          <h1 className="type-display mt-ds-md text-[64px] uppercase md:text-[128px]">{city ? `Black ${city}` : "Unknown city"}</h1>
          {city ? <p className="type-body mt-ds-sm max-w-xl text-primary-foreground/75">{`Black-owned and Black-led places in ${city}.`}</p> : null}
          {share !== undefined ? (
            <div className="mt-ds-lg">
              <p className="type-label inline-flex rounded-full bg-accent px-ds-md py-ds-xs text-accent-foreground">{`${fmtPct(share)} Black alone · Arizona ${fmtPct(stateShare)}`}</p>
              <p className="type-mono mt-ds-xs text-[12px] text-primary-foreground/60">{`Source: ${census.sources.quickfacts}`}</p>
            </div>
          ) : null}
        </header>

        {city && (notesFor(city).length || institutionsIn(city).length) ? (
          <section aria-labelledby="city-about" className="border-t border-border mt-ds-2xl py-ds-2xl md:py-ds-3xl">
            <h2 id="city-about" className="type-heading text-[32px] uppercase md:text-[48px]">{`About Black ${city}`}</h2>
            {notesFor(city).length ? (
              <ul className="mt-ds-lg grid gap-ds-lg md:grid-cols-2">
                {notesFor(city).map((n, i) => (
                  <Fact key={i} p={n} className="rounded-xl bg-muted p-ds-lg" />
                ))}
              </ul>
            ) : null}
            {institutionsIn(city).length ? (
              <>
                <h3 className="type-heading mt-ds-xl text-[26px] uppercase">History & culture</h3>
                <ul className="mt-ds-md grid gap-ds-lg md:grid-cols-2 xl:grid-cols-3">
                  {institutionsIn(city).map((inst, i) => (
                    <li key={inst.name} data-index={i} className="rounded-xl border border-border p-ds-lg">
                      <h4 className="type-heading text-[22px]">{inst.name}</h4>
                      <p className="type-body mt-ds-sm">{inst.text}</p>
                      <p className="type-mono mt-ds-sm text-[12px] text-muted-foreground">{`Source: ${inst.source}`}</p>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </section>
        ) : null}

        {cats.length ? (
          <section aria-labelledby="city-cats" className="border-t border-border mt-ds-2xl py-ds-2xl md:py-ds-3xl">
            <h2 id="city-cats" className="type-heading text-[32px] uppercase md:text-[48px]">{`Find it in ${city}`}</h2>
            <ul className="mt-ds-lg grid gap-ds-sm sm:grid-cols-2 lg:grid-cols-4 lg:gap-ds-md">
              {cats.map(({ c, n }, index) => {
                const Icon = c.icon
                return (
                  <li key={c.id} data-index={index}>
                    <Link to={dirPath(c.id, city)} className="group flex h-full min-h-14 items-center gap-ds-sm rounded-lg border border-border p-ds-md hover:border-foreground">
                      <Icon className="h-5 w-5 shrink-0" />
                      <span className="type-label flex-1 group-hover:underline">{`${cap(dirPhrase(c))}`}</span>
                      <span className="type-mono text-muted-foreground">{n}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        ) : null}

        <section aria-labelledby="city-dir" className="border-t border-border py-ds-2xl md:py-ds-3xl">
          <h2 id="city-dir" className="type-heading text-[32px] uppercase md:text-[48px]">{`Directory: ${city ?? ""}`}</h2>
          <div className="mt-ds-lg">
            <DirectoryBrowser key={city} city={city} showCityFilter={false} />
          </div>
        </section>

        <section aria-labelledby="other-cities" className="border-t border-border py-ds-2xl md:py-ds-3xl">
          <h2 id="other-cities" className="type-heading text-[32px] uppercase md:text-[48px]">Other cities</h2>
          <ul className="mt-ds-lg flex flex-wrap gap-ds-sm">
            {guideCities().filter((c) => c !== city).map((c) => (
              <li key={c}>
                <Link to={`/city/${citySlug(c)}`} className="type-label flex min-h-12 items-center rounded-full border border-border px-ds-lg hover:border-foreground">{c}</Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="border-t border-border py-ds-2xl">
          <ThisWeekPointer />
        </div>
      </main>
    </Shell>
  )
}
