import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { CalendarBlank as CalendarDays } from "@phosphor-icons/react"
import { Shell } from "@/components/Shell"
import { EmailSignup } from "@/components/EmailSignup"
import { DigestNav } from "@/components/digest/DigestNav"
import { AddToPlan } from "@/components/AddToPlan"
import { eventItem } from "@/lib/myPlan"
import { Bar } from "@/components/AnimatedNumber"
import { content, dirCat, eventCat, eventCategories, eventPath, events, listings, todayISO, type EventItem } from "@/lib/data"
import { fmtN } from "@/lib/census"
import { seo } from "@/lib/seoCore"
import { assetPath } from "@/lib/assetPath"
import { useMeta } from "@/lib/useMeta"

const monthKey = (iso: string) => iso.slice(0, 7)
const monthLabel = (key: string) => new Date(`${key}-15T12:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })
const dayLabel = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" })
/** Monday of the week containing `iso`. */
const weekOf = (iso: string) => {
  const d = new Date(`${iso}T12:00:00Z`)
  const back = (d.getUTCDay() + 6) % 7
  d.setUTCDate(d.getUTCDate() - back)
  return d.toISOString().slice(0, 10)
}

/** Opens on this month when it has events, otherwise the next month that does. */
const startMonth = (months: string[]) => {
  const now = monthKey(todayISO())
  return months.includes(now) ? now : months.find((m) => m > now) ?? months[months.length - 1] ?? now
}

/** The Month Ahead: what's on this month, week by week. */
export default function Digest() {
  // Only months that actually have events in them.
  const months = Array.from(new Set(events.map((e) => monthKey(e.date)))).sort()
  const [month, setMonth] = useState(() => startMonth(months))
  const printMonth = /^\d{4}-\d{2}$/.test(content.digestMonth) ? content.digestMonth : ""
  const orderBy = content.digestOrderBy
  const ordersOpen = !orderBy || todayISO() <= orderBy
  const orderByLabel = orderBy ? new Date(`${orderBy}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }) : ""
  const label = monthLabel(month)
  const meta = seo.digest(label)
  useMeta(meta.title, meta.description, undefined, { path: meta.path })

  const inMonth = events.filter((e) => monthKey(e.date) === month)
  const lead = inMonth.find((e) => e.featured) ?? inMonth[0]
  const weeks = Array.from(new Set(inMonth.map((e) => weekOf(e.date)))).sort()
  const byWeek = (w: string) => inMonth.filter((e) => weekOf(e.date) === w)
  const tally = eventCategories.map((c) => ({ c, n: inMonth.filter((e) => e.category === c.id).length })).filter((t) => t.n > 0)
  const maxTally = Math.max(1, ...tally.map((t) => t.n))
  const fresh = [...listings].sort((a, b) => (b.lastVerified || "").localeCompare(a.lastVerified || "")).slice(0, 6)

  return (
    <Shell>
      <DigestNav />
      <main className="mx-auto max-w-[1400px] px-ds-md pb-ds-xl pt-ds-xl md:px-ds-xl">
        {/* ---------- Header ---------- */}
        <header className="border-b-2 border-foreground pb-ds-lg">
          <p className="type-mono text-muted-foreground">{label}</p>
          <h1 className="type-display mt-ds-sm text-[64px] uppercase md:text-[136px]">The Month Ahead</h1>
          <p className="type-body mt-ds-xs text-[20px]">What's on this month, week by week.</p>
        </header>

        {months.length > 1 ? (
          <nav aria-label="Choose a month" className="border-b border-border py-ds-sm">
            <ul className="flex flex-wrap gap-ds-xs">
              {months.map((m, index) => (
                <li key={m} data-index={index}>
                  <button type="button" aria-pressed={m === month} onClick={() => setMonth(m)} className="type-label min-h-11 rounded-full px-ds-md hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground">
                    {monthLabel(m)}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        {inMonth.length === 0 ? null : (
          <>
            {/* ---------- Front page ---------- */}
            <section aria-label="Top pick and this month in numbers" className="grid gap-ds-xl border-b border-foreground py-ds-2xl md:py-ds-3xl lg:grid-cols-12">
              {lead ? (
                <article className="lg:col-span-8 lg:border-r lg:border-foreground lg:pr-ds-xl">
                  <p className="type-label inline-flex rounded-full bg-accent px-ds-md py-ds-xs text-accent-foreground">Top pick</p>
                  <h2 className="type-display mt-ds-md text-[48px] uppercase md:text-[88px]">{lead.title}</h2>
                  <p className="type-mono mt-ds-sm text-muted-foreground">{`${dayLabel(lead.date)} · ${lead.start} · ${lead.venue}, ${lead.city} · ${eventCat(lead.category).label}`}</p>
                  <p className="type-body mt-ds-md max-w-2xl text-[20px] first-letter:float-left first-letter:mr-ds-sm first-letter:font-display first-letter:text-[72px] first-letter:font-extrabold first-letter:leading-[0.8]">{lead.description}</p>
                  <div className="mt-ds-lg flex flex-wrap items-center gap-ds-md">
                    <AddToPlan item={eventItem(lead)} showLink className="ds-button ds-button-primary min-h-12 px-ds-lg" />
                    <Link to={eventPath(lead)} className="type-label inline-flex min-h-12 items-center gap-ds-xs underline underline-offset-4 hover:no-underline">
                      See the listing <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              ) : null}

              <aside className="lg:col-span-4" aria-labelledby="by-numbers">
                <h2 id="by-numbers" className="type-label border-b border-foreground pb-ds-xs uppercase">This month in numbers</h2>
                <div className="mt-ds-md flex items-center gap-ds-sm">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground"><CalendarDays className="h-7 w-7" /></span>
                  <span className="type-display text-[96px]">{fmtN(inMonth.length)}</span>
                  <p className="type-body">{inMonth.length === 1 ? "event this month" : "events this month"}</p>
                </div>
                <ul className="mt-ds-md space-y-ds-sm">
                  {tally.map(({ c, n }, index) => (
                    <li key={c.id} data-index={index}>
                      <Link to={`/events/${c.id}`} className="group grid grid-cols-[130px_1fr_28px] items-center gap-ds-sm">
                        <span className="type-label flex items-center gap-ds-xs group-hover:underline"><c.icon className="h-4 w-4 shrink-0 text-success" />{c.label}</span>
                        <Bar pct={(n / maxTally) * 100} delay={index * 0.06} trackClassName="block h-2 overflow-hidden rounded-full bg-muted" fillClassName="bg-success" />
                        <span className="type-mono text-right">{n}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </aside>
            </section>

            {/* ---------- Week by week ---------- */}
            <section className="py-ds-2xl md:py-ds-3xl" aria-labelledby="weeks">
              <h2 id="weeks" className="type-heading border-b-2 border-foreground pb-ds-xs text-[32px] uppercase md:text-[48px]">Week by week</h2>
              <div className="mt-ds-lg gap-ds-xl [column-rule:1px_solid_hsl(0_0%_0%/0.15)] md:columns-2 xl:columns-3">
                {weeks.map((w, index) => (
                  <section key={w} data-index={index} className="mb-ds-xl break-inside-avoid">
                    <h3 className="type-label bg-primary px-ds-sm py-ds-xs uppercase text-primary-foreground">{`Week of ${dayLabel(w)}`}</h3>
                    <ol className="mt-ds-sm divide-y divide-border">
                      {byWeek(w).map((e: EventItem, i) => (
                        <li key={e.slug} data-index={i} className="flex items-start gap-ds-xs">
                          <Link to={eventPath(e)} className="group block min-w-0 flex-1 py-ds-sm">
                            <span className="type-mono block text-[12px] text-muted-foreground">{`${dayLabel(e.date)} · ${e.start} · ${e.city}`}</span>
                            <span className="type-body block font-semibold group-hover:underline">{e.title}</span>
                            <span className="type-caption block text-muted-foreground">{`${eventCat(e.category).label} · ${e.venue}`}</span>
                          </Link>
                          <AddToPlan item={eventItem(e)} iconOnly className="mt-ds-sm flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-border hover:border-foreground aria-pressed:border-success" />
                        </li>
                      ))}
                    </ol>
                  </section>
                ))}
              </div>
            </section>
          </>
        )}

        {/* ---------- Play ---------- */}
        <section aria-labelledby="games-title" className="border-t-[6px] border-double border-foreground py-ds-2xl md:py-ds-3xl">
          <div className="flex flex-col gap-ds-md md:flex-row md:items-end md:justify-between">
            <div>
              <h2 id="games-title" className="type-heading text-[32px] uppercase md:text-[48px]">Play this month</h2>
              <p className="type-body mt-ds-xs max-w-2xl text-muted-foreground">Play on your phone or with us on social.</p>
            </div>
            <Link to="/month-ahead/play" className="ds-button ds-button-primary min-h-12 self-start px-ds-lg md:self-auto">
              See every game <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ul className="mt-ds-lg grid gap-ds-md md:grid-cols-2 md:gap-ds-lg">
            <li>
              <Link to="/month-ahead/passport" className="group flex h-full flex-col gap-ds-sm rounded-xl bg-primary p-ds-lg text-primary-foreground md:p-ds-xl">
                <span className="type-mono text-primary-foreground/75">Monthly</span>
                <span className="type-display text-[48px] uppercase md:text-[64px]">Your passport</span>
                <span className="type-body text-primary-foreground/85">Stamp the events you went to this month and add a photo of you at each one.</span>
                <span className="type-label mt-auto inline-flex items-center gap-ds-xs pt-ds-md group-hover:underline">Open your passport <ArrowRight className="h-4 w-4" /></span>
              </Link>
            </li>
            <li>
              <Link to="/month-ahead/bingo" className="group flex h-full flex-col gap-ds-sm rounded-xl border-2 border-foreground p-ds-lg transition-colors hover:bg-primary hover:text-primary-foreground md:p-ds-xl">
                <span className="type-mono text-muted-foreground group-hover:text-primary-foreground/75">Five in a row wins</span>
                <span className="type-display text-[48px] uppercase md:text-[64px]">Bingo</span>
                <span className="type-body">A card made from this month's events.</span>
                <span className="type-label mt-auto inline-flex items-center gap-ds-xs pt-ds-md group-hover:underline">Play this month's card <ArrowRight className="h-4 w-4" /></span>
              </Link>
            </li>
          </ul>
        </section>

        {/* ---------- Directory desk ---------- */}
        <section className="border-t-[6px] border-double border-foreground py-ds-2xl md:py-ds-3xl" aria-labelledby="desk">
          <div className="flex flex-wrap items-end justify-between gap-ds-md">
            <h2 id="desk" className="type-heading text-[32px] uppercase md:text-[48px]">New in the directory</h2>
            <Link to="/directory" className="type-label inline-flex min-h-11 items-center gap-ds-xs underline underline-offset-4">See the whole directory <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <ul className="mt-ds-lg grid gap-px border border-foreground bg-foreground sm:grid-cols-2 lg:grid-cols-3">
            {fresh.map((l, index) => (
              <li key={l.slug} data-index={index} className="bg-background">
                <Link to={`/listing/${l.slug}`} className="group flex h-full flex-col gap-ds-xs p-ds-lg hover:bg-muted">
                  <span className="type-mono text-[12px] text-muted-foreground">{`${dirCat(l.category).label} · ${l.city}`}</span>
                  <span className="type-body flex items-start justify-between gap-ds-sm font-semibold group-hover:underline">
                    {l.name}
                    <ArrowUpRight className="mt-ds-xs h-4 w-4 shrink-0" />
                  </span>
                  <span className="type-caption text-muted-foreground">{l.placeholder ? "Sample — not for launch" : `Links checked ${l.lastVerified}`}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {content.digestBuyUrl && printMonth && ordersOpen ? (
          <section aria-labelledby="print-title" className="flex flex-col gap-ds-md border-t border-border py-ds-2xl md:flex-row md:items-center md:justify-between md:py-ds-3xl">
            <div>
              <h2 id="print-title"><img src={assetPath("logos/blk-az-buzz.png")} alt="BLK AZ Buzz" className="h-16 w-auto md:h-20" /></h2>
              <p className="type-body mt-ds-xs text-muted-foreground">{`Our print edition for ${monthLabel(printMonth)}, sold separately.${orderByLabel ? ` Order by ${orderByLabel}.` : ""}`}</p>
            </div>
            <a href={content.digestBuyUrl} target="_blank" rel="noopener noreferrer" className="ds-button ds-button-primary min-h-12 self-start px-ds-lg md:self-auto">
              Get the Buzz <ArrowUpRight className="h-4 w-4" />
            </a>
          </section>
        ) : null}

        <section aria-label="The weekly email and adding an event" className="grid gap-ds-lg border-t-[6px] border-double border-foreground pt-ds-2xl md:pt-ds-3xl lg:grid-cols-12">
          <div className="lg:col-span-7">
            <EmailSignup variant="panel" />
          </div>
          <div className="flex flex-col justify-center rounded-xl border-2 border-foreground p-ds-md md:p-ds-xl lg:col-span-5">
            <h2 className="type-heading text-[32px] uppercase">Did we miss something?</h2>
            <Link to="/submit" className="ds-button ds-button-primary mt-ds-lg min-h-12 self-start px-ds-lg">Add an event</Link>
          </div>
        </section>
      </main>
    </Shell>
  )
}
