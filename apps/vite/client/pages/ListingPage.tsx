import { Link, useParams } from "react-router-dom"
import { ArrowLeft, ExternalLink, MapPin } from "lucide-react"
import { Shell } from "@/components/Shell"
import { ShareButton } from "@/components/ShareButton"
import { AddToPlan } from "@/components/AddToPlan"
import { placeItem } from "@/lib/myPlan"
import { cityPath, dirCat, dirPath, dirPhrase, listings } from "@/lib/data"
import { SITE_NAME, breadcrumbJsonLd, listingJsonLd, seo } from "@/lib/seoCore"
import { useMeta } from "@/lib/useMeta"
import { listingSource } from "@/components/visit/sources"

export default function ListingPage() {
  const { slug } = useParams()
  const l = listings.find((x) => x.slug === slug)
  const lc = l ? dirCat(l.category) : null
  const meta = l && lc ? seo.listing(l, lc) : null
  useMeta(
    meta ? meta.title : "Listing not found | BLK in AZ",
    meta?.description,
    l && lc && meta
      ? [listingJsonLd(l, lc), breadcrumbJsonLd([[SITE_NAME, "/"], [lc.label, dirPath(lc.id)], [l.city, dirPath(lc.id, l.city)], [l.name, meta.path]])]
      : undefined,
    { path: meta?.path, noindex: !l },
  )

  if (!l) {
    return (
      <Shell>
        <main className="mx-auto max-w-3xl px-ds-md py-ds-3xl text-center">
          <h1 className="type-display text-[64px] uppercase">We can't find that listing</h1>
          <Link to="/visit#directory" className="ds-button ds-button-primary min-h-12 px-ds-lg mt-ds-lg">Go to the directory</Link>
        </main>
      </Shell>
    )
  }

  const cat = dirCat(l.category)
  const Icon = cat.icon
  const nearby = [...listings.filter((x) => x.category === l.category && x.slug !== l.slug)].sort((a, b) => Number(b.city === l.city) - Number(a.city === l.city)).slice(0, 3)

  return (
    <Shell>
      <main className="mx-auto max-w-[1600px] px-ds-md pt-ds-md md:px-ds-xl md:pt-ds-lg">
        <Link to={dirPath(l.category, l.city)} className="type-label inline-flex items-center gap-ds-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> {`${dirPhrase(cat)} in ${l.city}`}
        </Link>
        <article className="mt-ds-lg grid gap-ds-lg lg:grid-cols-12 lg:gap-ds-xl">
          <header className="rounded-xl bg-primary p-ds-lg text-primary-foreground md:p-ds-xl lg:col-span-8">
            <div className="flex flex-wrap gap-ds-sm">
              <Link to={`/directory/${l.category}`} className="type-label inline-flex items-center gap-ds-sm rounded-full border border-primary-foreground/30 px-ds-md py-ds-xs hover:bg-primary-foreground hover:text-primary"><Icon className="h-4 w-4" /> {cat.label}</Link>
              <Link to={cityPath(l.city)} className="type-label inline-flex items-center rounded-full border border-primary-foreground/30 px-ds-md py-ds-xs hover:bg-primary-foreground hover:text-primary">{l.city}</Link>
            </div>
            <h1 className="type-display mt-ds-xl text-[52px] uppercase md:text-[96px]">{l.name}</h1>
            {l.placeholder ? <p className="type-label mt-ds-md inline-flex rounded-full bg-accent px-ds-md py-ds-xs text-accent-foreground">Sample — not for launch</p> : null}
            <p className="type-body mt-ds-md max-w-2xl text-[20px] text-primary-foreground/85">{l.description}</p>
          </header>
          <aside aria-label="Listing details" className="flex flex-col gap-ds-lg rounded-xl border border-border p-ds-lg md:p-ds-xl lg:col-span-4">
            <div>
              <p className="type-label uppercase text-muted-foreground">Address</p>
              {l.address ? (
                <a href={`https://maps.google.com/?q=${encodeURIComponent(l.address)}`} target="_blank" rel="noreferrer" className="type-body mt-ds-xs inline-flex items-start gap-ds-xs underline underline-offset-4"><MapPin className="mt-1 h-4 w-4 shrink-0" /> {l.address}</a>
              ) : l.website && !l.placeholder ? (
                <p className="type-body mt-ds-xs">By appointment. Book on their website.</p>
              ) : (
                <p className="type-body mt-ds-xs">{l.city}</p>
              )}
            </div>
            {!l.placeholder && (l.website || l.social?.length) ? (
            <div className="border-t border-border pt-ds-md">
              <p className="type-label uppercase text-muted-foreground">Online</p>
              <ul className="mt-ds-sm flex flex-col gap-ds-sm">
                {l.website ? (
                  <li><a href={l.website} target="_blank" rel="noreferrer" className="ds-button ds-button-primary min-h-12 w-full">Website <ExternalLink className="h-4 w-4" /></a></li>
                ) : null}
                {l.social?.map((s) => (
                  <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="ds-button ds-button-secondary hover:bg-primary hover:text-primary-foreground min-h-12 w-full">{s.label} <ExternalLink className="h-4 w-4" /></a></li>
                ))}
              </ul>
            </div>
            ) : null}
            <div className="flex flex-col gap-ds-sm">
              <AddToPlan item={placeItem(l, cat.label)} showLink className="ds-button ds-button-primary min-h-12 w-full" />
            </div>
            <ShareButton title={l.name} path={`/listing/${l.slug}`} />
            <p className="type-mono border-t border-border pt-ds-md text-[12px] text-muted-foreground">{listingSource(l)}</p>
            <div className="rounded-lg bg-muted p-ds-md">
              <p className="type-label">Is this yours?</p>
              <Link to={`/submit?fix=${l.slug}#fix`} className="ds-button ds-button-secondary hover:bg-primary hover:text-primary-foreground min-h-12 px-ds-lg mt-ds-sm">Fix or remove</Link>
            </div>
          </aside>
        </article>
        {nearby.length ? (
          <section aria-labelledby="more-listings" className="mt-ds-2xl border-t border-border pt-ds-2xl md:mt-ds-3xl md:pt-ds-3xl">
            <h2 id="more-listings" className="type-heading text-[32px] uppercase md:text-[48px]">More {cat.label.toLowerCase()}</h2>
            <ul className="mt-ds-lg grid gap-ds-md md:grid-cols-3 md:gap-ds-lg">
              {nearby.map((x, index) => (
                <li key={x.slug} data-index={index}>
                  <div className="flex h-full flex-col rounded-xl border border-border hover:border-foreground">
                    <Link to={`/listing/${x.slug}`} className="block flex-1 p-ds-lg">
                      <span className="type-body block text-[20px] font-bold">{x.name}</span>
                      <span className="type-mono block text-muted-foreground">{x.city}</span>
                    </Link>
                    <div className="border-t border-border px-ds-sm">
                      <AddToPlan item={placeItem(x, cat.label)} className="type-label inline-flex min-h-12 items-center gap-ds-xs rounded-full px-ds-sm hover:bg-muted" />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>
    </Shell>
  )
}
