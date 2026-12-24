import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import { Shell } from "@/components/Shell"
import { ThisWeekPointer } from "@/components/visit/ThisWeekPointer"
import { dirPath, kidsSpots, listings } from "@/lib/data"
import { doorHref } from "@/lib/doors"
import { useMeta } from "@/lib/useMeta"
import { seo } from "@/lib/seoCore"
import { assetPath } from "@/lib/assetPath"

/** The newcomer handbook. The full directory lives on its own page at /directory. */
export default function Visit() {
  const meta = seo.visit()
  useMeta(meta.title, meta.description, undefined, { path: meta.path })
  const count = (cat: string) => listings.filter((l) => l.category === cat).length
  const home = doorHref("hub")

  return (
    <Shell variant="visit">
      <main className="mx-auto max-w-[1600px] px-ds-md pt-ds-xl md:px-ds-xl">
        <header className="grid gap-ds-lg border-b-2 border-foreground pb-ds-xl lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <h1 className="type-display mt-ds-sm text-[48px] uppercase md:text-[104px]">The newcomer handbook</h1>
          </div>
          <p className="type-body text-[18px] md:text-[20px] lg:col-span-4">Your first month in Arizona.</p>
          <Link to="/directory" className="ds-button ds-button-primary min-h-12 md:hidden">Go to the directory</Link>
        </header>

        <img src={assetPath("mercury-stock/visit-phoenix-aerial.jpg")} alt="Downtown Phoenix from above at sunset, under an orange sky" className="mt-ds-xl h-[240px] w-full object-cover md:h-[400px]" />

        <div className="grid gap-ds-xl py-ds-xl lg:grid-cols-12">
          {/* Contents */}
          <nav aria-label="Handbook contents" className="hidden md:block lg:col-span-3">
            <div className="lg:sticky lg:top-28">
              <h2 className="type-label uppercase text-muted-foreground">Contents</h2>
              <ol className="mt-ds-sm space-y-ds-xs">
                <li><a href="#before" className="type-label flex min-h-11 items-center gap-ds-sm hover:underline"><span className="type-mono text-muted-foreground">I</span>Before you move</a></li>
                <li><a href="#week-one" className="type-label flex min-h-11 items-center gap-ds-sm hover:underline"><span className="type-mono text-muted-foreground">II</span>Week one</a></li>
                <li><a href="#month-one" className="type-label flex min-h-11 items-center gap-ds-sm hover:underline"><span className="type-mono text-muted-foreground">III</span>Month one</a></li>
                <li><a href="#plug-in" className="type-label flex min-h-11 items-center gap-ds-sm hover:underline"><span className="type-mono text-muted-foreground">IV</span>Go out</a></li>
                <li><a href="#bucket-list" className="type-label flex min-h-11 items-center gap-ds-sm hover:underline"><span className="type-mono text-muted-foreground">V</span>The bucket list</a></li>
                <li><Link to="/directory" className="type-label flex min-h-11 items-center gap-ds-sm rounded-full bg-primary px-ds-md text-primary-foreground hover:bg-primary/85">The full directory <ArrowRight className="h-4 w-4" /></Link></li>
              </ol>
            </div>
          </nav>

          {/* Chapters */}
          <div className="space-y-ds-2xl lg:col-span-9">
            <section id="before" className="scroll-mt-28 grid gap-ds-md md:grid-cols-[120px_1fr]">
              <p className="type-display text-[48px] leading-none text-muted-foreground md:text-[88px]">I</p>
              <div>
                <h2 className="type-heading">Before you move</h2>
                <p className="type-body mt-ds-sm max-w-2xl text-muted-foreground">Look at the numbers first, then read up on the cities you're thinking about.</p>
                {home.internal ? (
                  <ul className="mt-ds-md flex flex-wrap gap-ds-md">
                    <li><Link to={`${home.to}#numbers`} className="type-label inline-flex min-h-12 items-center gap-ds-xs underline underline-offset-4">The Census numbers <ArrowRight className="h-4 w-4" /></Link></li>
                    <li><Link to={`${home.to}#city-guides`} className="type-label inline-flex min-h-12 items-center gap-ds-xs underline underline-offset-4">City guides <ArrowRight className="h-4 w-4" /></Link></li>
                  </ul>
                ) : (
                  <ul className="mt-ds-md flex flex-wrap gap-ds-md">
                    <li><a href={`${home.to}#numbers`} className="type-label inline-flex min-h-12 items-center gap-ds-xs underline underline-offset-4">The Census numbers <ArrowRight className="h-4 w-4" /></a></li>
                    <li><a href={`${home.to}#city-guides`} className="type-label inline-flex min-h-12 items-center gap-ds-xs underline underline-offset-4">City guides <ArrowRight className="h-4 w-4" /></a></li>
                  </ul>
                )}
              </div>
            </section>

            <section id="week-one" className="scroll-mt-28 grid gap-ds-md md:grid-cols-[120px_1fr]">
              <p className="type-display text-[48px] leading-none text-muted-foreground md:text-[88px]">II</p>
              <div>
                <h2 className="type-heading">Week one</h2>
                <p className="type-body mt-ds-sm max-w-2xl text-muted-foreground">First things first: a church, a barber or stylist, and somewhere good to eat.</p>
                <ul className="mt-ds-md grid gap-ds-sm md:grid-cols-3">
                  <li><Link to={dirPath("churches")} className="flex h-full flex-col justify-between gap-ds-md rounded-lg border-2 border-foreground p-ds-md hover:bg-primary hover:text-primary-foreground"><span className="type-label text-[16px]">Churches</span><span className="type-display text-[48px]">{count("churches")}</span></Link></li>
                  <li><Link to={dirPath("barbers")} className="flex h-full flex-col justify-between gap-ds-md rounded-lg border-2 border-foreground p-ds-md hover:bg-primary hover:text-primary-foreground"><span className="type-label text-[16px]">Barbers & stylists</span><span className="type-display text-[48px]">{count("barbers") + count("hairstylists")}</span></Link></li>
                  <li><Link to={dirPath("restaurants")} className="flex h-full flex-col justify-between gap-ds-md rounded-lg border-2 border-foreground p-ds-md hover:bg-primary hover:text-primary-foreground"><span className="type-label text-[16px]">Restaurants</span><span className="type-display text-[48px]">{count("restaurants")}</span></Link></li>
                </ul>
              </div>
            </section>

            <section id="month-one" className="scroll-mt-28 grid gap-ds-md md:grid-cols-[120px_1fr]">
              <p className="type-display text-[48px] leading-none text-muted-foreground md:text-[88px]">III</p>
              <div>
                <h2 className="type-heading">Month one</h2>
                <p className="type-body mt-ds-sm max-w-2xl text-muted-foreground">Then the practical stuff: a doctor, a school, and someone you trust to work on the house.</p>
                <ul className="mt-ds-md grid gap-ds-sm md:grid-cols-3">
                  <li><Link to={dirPath("health")} className="flex h-full flex-col justify-between gap-ds-md rounded-lg bg-muted p-ds-md hover:bg-primary hover:text-primary-foreground"><span className="type-label text-[16px]">Doctors & health</span><span className="type-display text-[48px]">{count("health")}</span></Link></li>
                  <li><Link to={dirPath("schools")} className="flex h-full flex-col justify-between gap-ds-md rounded-lg bg-muted p-ds-md hover:bg-primary hover:text-primary-foreground"><span className="type-label text-[16px]">Schools & programs</span><span className="type-display text-[48px]">{count("schools")}</span></Link></li>
                  <li><Link to={dirPath("trades")} className="flex h-full flex-col justify-between gap-ds-md rounded-lg bg-muted p-ds-md hover:bg-primary hover:text-primary-foreground"><span className="type-label text-[16px]">Trades & services</span><span className="type-display text-[48px]">{count("trades") + count("services")}</span></Link></li>
                </ul>
              </div>
            </section>

            <section id="plug-in" className="scroll-mt-28 grid gap-ds-md md:grid-cols-[120px_1fr]">
              <p className="type-display text-[48px] leading-none text-accent md:text-[88px]">IV</p>
              <div>
                <h2 className="type-heading">Go out</h2>
                <p className="type-body mt-ds-sm max-w-2xl text-muted-foreground">Places to spend an evening or a Saturday.</p>
                <ul className="mt-ds-md grid gap-ds-sm md:grid-cols-4">
                  <li><Link to={dirPath("nightlife")} className="flex h-full flex-col justify-between gap-ds-md rounded-lg border-2 border-foreground p-ds-md hover:bg-primary hover:text-primary-foreground"><span className="type-label text-[16px]">Nightlife</span><span className="type-display text-[48px]">{count("nightlife")}</span></Link></li>
                  <li><Link to={dirPath("restaurants")} className="flex h-full flex-col justify-between gap-ds-md rounded-lg border-2 border-foreground p-ds-md hover:bg-primary hover:text-primary-foreground"><span className="type-label text-[16px]">Restaurants</span><span className="type-display text-[48px]">{count("restaurants")}</span></Link></li>
                  <li><Link to={dirPath("retail")} className="flex h-full flex-col justify-between gap-ds-md rounded-lg border-2 border-foreground p-ds-md hover:bg-primary hover:text-primary-foreground"><span className="type-label text-[16px]">Shops</span><span className="type-display text-[48px]">{count("retail")}</span></Link></li>
                  <li><Link to="/kids" className="flex h-full flex-col justify-between gap-ds-md rounded-lg border-2 border-foreground p-ds-md hover:bg-primary hover:text-primary-foreground"><span className="type-label text-[16px]">With the kids</span><span className="type-display text-[48px]">{kidsSpots.length}</span></Link></li>
                </ul>
                <div className="mt-ds-lg">
                  <ThisWeekPointer />
                </div>
              </div>
            </section>
            <section id="bucket-list" className="scroll-mt-28 grid gap-ds-md md:grid-cols-[120px_1fr]">
              <p className="type-display text-[48px] leading-none text-accent md:text-[88px]">V</p>
              <div>
                <h2 className="type-heading">The bucket list</h2>
                <p className="type-body mt-ds-sm max-w-2xl text-muted-foreground">25 of our places across the state, one year to check them off.</p>
                <Link to="/visit/bucket-list" className="type-label mt-ds-md inline-flex min-h-12 items-center gap-ds-xs underline underline-offset-4">Start the list <ArrowRight className="h-4 w-4" /></Link>
              </div>
            </section>
          </div>
        </div>

        <section className="border-t-2 border-foreground pt-ds-xl">
          <p className="type-label uppercase text-muted-foreground">The directory</p>
          <h2 className="type-display mt-ds-sm text-[48px] uppercase md:text-[72px]">Every listing</h2>
          <p className="type-body mt-ds-sm max-w-2xl text-muted-foreground">The full directory has its own page — every place we list, open to anyone.</p>
          <Link to="/directory" className="ds-button ds-button-primary mt-ds-md min-h-12 px-ds-lg">Open the directory <ArrowRight className="h-4 w-4" /></Link>
        </section>
      </main>
    </Shell>
  )
}
