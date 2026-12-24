import { type SyntheticEvent } from "react"
import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import { Shell } from "@/components/Shell"
import { StatsInfographic } from "@/components/StatsInfographic"
import { NumbersReading } from "@/components/visit/NumbersReading"
import { CityGuides } from "@/components/visit/CityGuides"
import { GoodToKnow, Institutions, Neighborhoods } from "@/components/visit/GuideSlots"
import { VisitFAQ } from "@/components/visit/VisitFAQ"
import { WeatherExplorer } from "@/components/visit/WeatherExplorer"
import { QuickStart } from "@/components/visit/QuickStart"
import { SectionHead } from "@/components/visit/ui"
import { AtAGlance } from "@/components/visit/AtAGlance"
import { Staycations } from "@/components/visit/Staycations"
import { ExploreArizona } from "@/components/visit/FeedSections"
import { Bank, Bed, Car, ChartBar, Church, Compass, Lightbulb, MapPin, MapTrifold, Question, Sun } from "@phosphor-icons/react"
import { assetPath } from "@/lib/assetPath"
import { content } from "@/lib/data"
import { goodToKnow, institutions, neighborhoods } from "@/lib/visitGuide"
import { seo, websiteJsonLd } from "@/lib/seoCore"
import { useMeta } from "@/lib/useMeta"

const hideBroken = (ev: SyntheticEvent<HTMLImageElement>) => {
  ev.currentTarget.hidden = true
}

const chip = "type-label flex min-h-12 items-center gap-ds-sm rounded-full border border-primary-foreground/40 px-ds-md hover:bg-primary-foreground hover:text-primary sm:px-ds-lg"

/** Visit Black Arizona (visitblkaz.com): tourism and places only. */
export default function Index() {
  const meta = seo.home()
  useMeta(meta.title, meta.description, websiteJsonLd(), { path: "/" })

  return (
    <Shell variant="visit">
      <main>
        {/* ---------- Welcome ---------- */}
        <section aria-labelledby="visit-title" className="relative isolate flex min-h-[480px] flex-col justify-end overflow-hidden bg-primary text-primary-foreground md:min-h-[600px]">
          <img src={assetPath("mercury-stock/hero-desert-sunset.jpg")} alt="Saguaro cacti at sunset under pink clouds in the Sonoran Desert" className="absolute inset-0 -z-10 h-full w-full object-cover grayscale" onError={hideBroken} />
          <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-primary via-primary/60 to-primary/10" />
          <div className="mx-auto w-full max-w-[1600px] px-ds-md py-ds-xl md:px-ds-xl md:py-ds-2xl">
            <h1 id="visit-title" className="type-display text-[64px] uppercase md:text-[144px]">Visit Black Arizona</h1>
            <p className="type-body mt-ds-md max-w-xl text-[20px] text-primary-foreground/85">{content.hubIntro}</p>
            <nav aria-label="On this page" className="mt-ds-lg">
              <ul className="grid grid-cols-2 gap-ds-sm sm:flex sm:flex-wrap">
                <li><a href="#weather" className={chip}><Sun className="h-5 w-5" aria-hidden="true" />Weather</a></li>
                <li><a href="#glance" className={chip}><Compass className="h-5 w-5" aria-hidden="true" />At a glance</a></li>
                <li><a href="#city-guides" className={chip}><MapTrifold className="h-5 w-5" aria-hidden="true" />City guides</a></li>
                {institutions.length ? <li><a href="#history" className={chip}><Bank className="h-5 w-5" aria-hidden="true" />History & culture</a></li> : null}
                {neighborhoods.length ? <li><a href="#neighborhoods" className={chip}><MapPin className="h-5 w-5" aria-hidden="true" />Neighborhoods</a></li> : null}
                <li><a href="#day-trips" className={chip}><Car className="h-5 w-5" aria-hidden="true" />Explore Arizona</a></li>
                <li><a href="#stays" className={chip}><Bed className="h-5 w-5" aria-hidden="true" />Stays & spas</a></li>
                {goodToKnow.length ? <li><a href="#good-to-know" className={chip}><Lightbulb className="h-5 w-5" aria-hidden="true" />Good to know</a></li> : null}
                <li><a href="#quick-start" className={chip}><Church className="h-5 w-5" aria-hidden="true" />Faith, food, hair</a></li>
                <li><a href="#faq" className={chip}><Question className="h-5 w-5" aria-hidden="true" />Questions</a></li>
              </ul>
            </nav>
          </div>
        </section>

        {/* ---------- Black Arizona, by the numbers ---------- */}
        <section id="numbers" aria-labelledby="numbers-title" className="mx-auto max-w-[1600px] scroll-mt-28 px-ds-md py-ds-xl md:px-ds-xl md:py-ds-2xl">
          <SectionHead id="numbers-title" icon={ChartBar} title="Black Arizona, by the numbers">Tap a topic, then a city.</SectionHead>
          <div className="mt-ds-lg">
            <StatsInfographic />
          </div>
          <NumbersReading />
        </section>

        {/* ---------- Where Black Arizonans live ---------- */}
        <section id="where-they-live" aria-labelledby="where-title" className="mx-auto max-w-[1600px] scroll-mt-28 border-t border-border px-ds-md py-ds-xl md:px-ds-xl md:py-ds-2xl">
          <SectionHead id="where-title" icon={MapPin} title="Where Black Arizonans live">Tap a city to see its share, then open its guide.</SectionHead>
          <div className="mt-ds-lg">
            <StatsInfographic mode="cities" />
          </div>
        </section>



        <div className="mx-auto max-w-[1600px] px-ds-md md:px-ds-xl">
          <WeatherExplorer />
          <AtAGlance />
          <CityGuides />
          <Institutions />
          <Neighborhoods />
          <Staycations />
          <ExploreArizona />
          <GoodToKnow />
          <QuickStart />
          <section aria-labelledby="bucket-title" className="my-ds-xl rounded-xl bg-primary p-ds-lg text-primary-foreground md:p-ds-xl">
            <p className="type-mono text-primary-foreground/70">One year · 25 places</p>
            <h2 id="bucket-title" className="type-display mt-ds-sm text-[48px] uppercase md:text-[72px]">The bucket list</h2>
            <p className="type-body mt-ds-sm max-w-xl text-primary-foreground/85">Our places, Phoenix to Tucson to Flagstaff. Check each one off as you go.</p>
            <Link to="/visit/bucket-list" className="type-label mt-ds-md inline-flex min-h-12 items-center gap-ds-xs rounded-full bg-accent px-ds-lg text-accent-foreground hover:bg-primary-foreground hover:text-primary">Start the list <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </section>
          <VisitFAQ />
        </div>
      </main>
    </Shell>
  )
}
