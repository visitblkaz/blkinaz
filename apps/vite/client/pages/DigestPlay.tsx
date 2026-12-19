import { useMemo } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, BookOpen, Camera, Grid3x3, Layers, Target, Trophy } from "lucide-react"
import { Shell } from "@/components/Shell"
import { DigestNav } from "@/components/digest/DigestNav"
import { companionMonth, monthTitle } from "@/lib/companion"
import { seo } from "@/lib/seoCore"
import { useMeta } from "@/lib/useMeta"

const card = "group flex h-full flex-col gap-ds-md rounded-xl border-2 border-foreground p-ds-lg transition-colors hover:bg-primary hover:text-primary-foreground md:p-ds-xl"

/** Every game in one place, grouped by how often it changes. */
export default function DigestPlay() {
  const month = useMemo(companionMonth, [])
  const label = monthTitle(month)
  const meta = seo.play(label)
  useMeta(meta.title, meta.description, undefined, { path: meta.path })

  return (
    <Shell>
      <DigestNav />
      <main className="mx-auto max-w-[1400px] px-ds-md md:px-ds-xl">
        <header className="flex flex-col gap-ds-sm py-ds-xl md:py-ds-2xl lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="type-mono text-muted-foreground">{label}</p>
            <h1 className="type-display mt-ds-xs text-[64px] uppercase md:text-[120px]">Play</h1>
          </div>
          <p className="type-body max-w-md text-[19px]">Play on your phone or with us on social.</p>
        </header>

        {/* ---------- Monthly ---------- */}
        <section aria-labelledby="monthly" className="border-t border-border py-ds-2xl md:py-ds-3xl">
          <h2 id="monthly" className="type-heading text-[32px] uppercase md:text-[48px]">This month</h2>
          <ul className="mt-ds-lg grid gap-ds-md md:grid-cols-2 md:gap-ds-lg">
            <li>
              <Link to="/month-ahead/passport" className="group flex h-full flex-col gap-ds-md rounded-xl bg-primary p-ds-lg text-primary-foreground md:p-ds-xl">
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent text-accent-foreground" aria-hidden="true"><BookOpen className="h-8 w-8" /></span>
                <span className="type-display text-[40px] uppercase md:text-[56px]">Passport</span>
                <span className="type-body text-primary-foreground/85">Stamp the events you went to and add a photo of you there.</span>
                <span className="type-label mt-auto inline-flex items-center gap-ds-xs pt-ds-sm group-hover:underline">Open your passport <ArrowRight className="h-4 w-4" /></span>
              </Link>
            </li>
            <li>
              <Link to="/month-ahead/bingo" className={card}>
                <Grid3x3 className="h-10 w-10" aria-hidden="true" />
                <span className="type-display text-[40px] uppercase md:text-[56px]">Bingo</span>
                <span className="type-body">A card made from this month's events. Five in a row wins.</span>
                <span className="type-label mt-auto inline-flex items-center gap-ds-xs pt-ds-sm group-hover:underline">Play bingo <ArrowRight className="h-4 w-4" /></span>
              </Link>
            </li>
          </ul>
        </section>

        {/* ---------- Weekly ---------- */}
        <section aria-labelledby="weekly" className="border-t border-border py-ds-2xl md:py-ds-3xl">
          <h2 id="weekly" className="type-heading text-[32px] uppercase md:text-[48px]">This week</h2>
          <ul className="mt-ds-lg grid gap-ds-md md:grid-cols-3 md:gap-ds-lg">
            <li>
              <Link to="/month-ahead/bracket" className={card}>
                <Trophy className="h-10 w-10" aria-hidden="true" />
                <span className="type-display text-[40px] uppercase">Weekend Bracket</span>
                <span className="type-body">Eight of this week's events go head to head in our Story polls. Friday's winner is the weekend pick.</span>
                <span className="type-label mt-auto inline-flex items-center gap-ds-xs pt-ds-sm group-hover:underline">Vote <ArrowRight className="h-4 w-4" /></span>
              </Link>
            </li>
            <li>
              <Link to="/month-ahead/lineup" className={card}>
                <Layers className="h-10 w-10" aria-hidden="true" />
                <span className="type-display text-[40px] uppercase">Build Your Lineup</span>
                <span className="type-body">Headliner, first stop, late night, Sunday reset. Make the poster and post it.</span>
                <span className="type-label mt-auto inline-flex items-center gap-ds-xs pt-ds-sm group-hover:underline">Build it <ArrowRight className="h-4 w-4" /></span>
              </Link>
            </li>
            <li>
              <Link to="/month-ahead/weekend" className={card}>
                <Target className="h-10 w-10" aria-hidden="true" />
                <span className="type-display text-[40px] uppercase">Which Weekend Are You?</span>
                <span className="type-body">Three questions. We match you with one of this week's events.</span>
                <span className="type-label mt-auto inline-flex items-center gap-ds-xs pt-ds-sm group-hover:underline">Start <ArrowRight className="h-4 w-4" /></span>
              </Link>
            </li>
          </ul>
        </section>

        {/* ---------- Any event ---------- */}
        <section aria-labelledby="any" className="border-t border-border pt-ds-2xl md:pt-ds-3xl">
          <h2 id="any" className="type-heading text-[32px] uppercase md:text-[48px]">After any event</h2>
          <Link to="/month-ahead/frame" className="group mt-ds-lg flex flex-col gap-ds-md rounded-xl bg-muted p-ds-lg transition-colors hover:bg-primary hover:text-primary-foreground md:flex-row md:items-center md:justify-between md:p-ds-xl">
            <span className="flex items-center gap-ds-md">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground" aria-hidden="true"><Camera className="h-7 w-7" /></span>
              <span>
                <span className="type-display block text-[40px] uppercase">Add Yours</span>
                <span className="type-body block">Put your photo from an event in our frame and tag @thisweekinblkaz.</span>
              </span>
            </span>
            <ArrowRight className="h-6 w-6 shrink-0" aria-hidden="true" />
          </Link>
        </section>
      </main>
    </Shell>
  )
}
