import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, CalendarPlus, Check, Plus, X } from "lucide-react"
import { Shell } from "@/components/Shell"
import { DigestNav } from "@/components/digest/DigestNav"
import { eventCat, eventPath, todayISO } from "@/lib/data"
import { companionMonth, downloadCalendar, monthEvents, monthTitle, shortDay } from "@/lib/companion"
import { addToPlan, eventItem, removeFromPlan, usePlanItems } from "@/lib/myPlan"
import { seo } from "@/lib/seoCore"
import { useMeta } from "@/lib/useMeta"

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const longDay = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" })

/** The month on a calendar. Visitors mark what they're going to and add it to their phone's calendar. */
export default function DigestPlan() {
  const month = useMemo(companionMonth, [])
  const label = monthTitle(month)
  const meta = seo.plan(label)
  useMeta(meta.title, meta.description, undefined, { path: meta.path })

  const events = useMemo(() => monthEvents(month), [month])
  const items = usePlanItems()
  const plan = items.filter((i) => i.kind === "event").map((i) => i.slug ?? "")
  const [storageError, setStorageError] = useState("")
  const today = todayISO()
  const [day, setDay] = useState(() => (events.some((e) => e.date === today) ? today : events.find((e) => e.date >= today)?.date ?? events[0]?.date ?? `${month}-01`))

  const [y, m] = month.split("-").map(Number)
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const offset = new Date(Date.UTC(y, m - 1, 1)).getUTCDay()
  const days = Array.from({ length: daysInMonth }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`)
  const onDay = events.filter((e) => e.date === day)
  const going = events.filter((e) => plan.includes(e.slug))

  const toggle = (slug: string) => {
    const e = events.find((x) => x.slug === slug)
    if (!e) return
    const ok = plan.includes(slug) ? removeFromPlan(`event:${slug}`) : addToPlan(eventItem(e))
    setStorageError(ok ? "" : "Your phone is out of room. Take something out of your plan and try again.")
  }

  return (
    <Shell>
      <DigestNav />
      <main className="mx-auto max-w-[1400px] px-ds-md pb-ds-xl pt-ds-xl md:px-ds-xl md:pt-ds-2xl">
        <header className="flex flex-col gap-ds-sm border-b-2 border-foreground pb-ds-lg lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="type-mono text-muted-foreground">{`The Month Ahead · ${label}`}</p>
            <h1 className="type-display mt-ds-xs text-[56px] uppercase md:text-[104px]">My plan</h1>
          </div>
          <p className="type-body max-w-md text-muted-foreground">The month on a calendar. Add what you want to your plan. It goes in the same plan as the places you save.</p>
        </header>

        <div className="mt-ds-xl grid gap-ds-lg lg:grid-cols-12 lg:items-start">
          <div className="space-y-ds-lg lg:col-span-8">
            {/* ---------- Calendar ---------- */}
            <section aria-label={`${label} calendar`} className="rounded-xl border-4 border-foreground p-ds-sm md:p-ds-lg">
              <div className="grid grid-cols-7 gap-ds-xs">
                {WEEKDAYS.map((w) => (
                  <p key={w} className="type-label pb-ds-xs text-center uppercase text-muted-foreground">{w}</p>
                ))}
                {Array.from({ length: offset }, (_, i) => (
                  <span key={`blank-${i}`} aria-hidden="true" />
                ))}
                {days.map((d, index) => {
                  const list = events.filter((e) => e.date === d)
                  const mine = list.filter((e) => plan.includes(e.slug)).length
                  return (
                    <button
                      key={d}
                      type="button"
                      data-index={index}
                      disabled={list.length === 0}
                      aria-pressed={d === day}
                      data-past={d < today}
                      data-today={d === today}
                      onClick={() => setDay(d)}
                      aria-label={`${longDay(d)}: ${list.length} event${list.length === 1 ? "" : "s"}${mine ? `, ${mine} in your plan` : ""}`}
                      className="group flex aspect-square flex-col items-start justify-between rounded-lg border border-border p-ds-xs text-left transition-colors hover:border-foreground disabled:border-transparent disabled:bg-muted/50 disabled:text-muted-foreground data-[past=true]:opacity-50 data-[today=true]:border-2 data-[today=true]:border-accent aria-pressed:border-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground md:p-ds-sm"
                    >
                      <span className="type-display text-[20px] leading-none md:text-[32px]">{index + 1}</span>
                      {list.length ? (
                        <span className="flex flex-wrap gap-[3px]">
                          {list.map((e, i) => (
                            <span key={e.slug} data-index={i} data-mine={plan.includes(e.slug)} className="h-2 w-2 rounded-full bg-foreground/40 group-aria-pressed:bg-primary-foreground/60 data-[mine=true]:bg-success md:h-2.5 md:w-2.5 group-aria-pressed:data-[mine=true]:bg-success" />
                          ))}
                        </span>
                      ) : null}
                    </button>
                  )
                })}
              </div>
              <p className="type-caption mt-ds-sm flex flex-wrap items-center gap-ds-md text-muted-foreground">
                <span className="inline-flex items-center gap-ds-xs"><span className="h-2.5 w-2.5 rounded-full bg-foreground/40" /> Event</span>
                <span className="inline-flex items-center gap-ds-xs"><span className="h-2.5 w-2.5 rounded-full bg-success" /> You're going</span>
                <span className="inline-flex items-center gap-ds-xs"><span className="h-3 w-3 rounded border-2 border-accent" /> Today</span>
              </p>
            </section>

            {/* ---------- That day ---------- */}
            <section aria-labelledby="day-title">
              <h2 id="day-title" className="type-heading">{longDay(day)}</h2>
              {onDay.length === 0 ? null : (
                <ul className="mt-ds-md divide-y divide-border rounded-xl border border-border">
                  {onDay.map((e, index) => {
                    const Icon = eventCat(e.category).icon
                    const on = plan.includes(e.slug)
                    return (
                      <li key={e.slug} data-index={index} className="flex flex-col gap-ds-md p-ds-md sm:flex-row sm:items-center">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-foreground"><Icon className="h-5 w-5" /></span>
                        <div className="min-w-0 flex-1">
                          <Link to={eventPath(e)} className="type-body block font-semibold hover:underline">{e.title}</Link>
                          <p className="type-mono text-muted-foreground">{`${e.start} · ${e.venue}, ${e.city} · ${e.price}`}</p>
                        </div>
                        <button type="button" aria-pressed={on} onClick={() => toggle(e.slug)} className="ds-button ds-button-secondary min-h-12 shrink-0 hover:bg-primary hover:text-primary-foreground aria-pressed:border-success aria-pressed:bg-success aria-pressed:text-success-foreground">
                          {on ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                          {on ? "In my plan" : "Add to my plan"}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
          </div>

          {/* ---------- My plan ---------- */}
          <aside className="flex flex-col gap-ds-md lg:sticky lg:top-ds-lg lg:col-span-4">
            <section aria-labelledby="plan-title" className="overflow-hidden rounded-xl border-4 border-foreground">
              <div className="flex items-end justify-between gap-ds-md bg-primary p-ds-md text-primary-foreground">
                <h2 id="plan-title" className="type-heading">{`My ${label}`}</h2>
                <p className="type-display text-[56px] leading-none text-accent">{going.length}</p>
              </div>
              {going.length === 0 ? (
                <p className="type-body p-ds-md text-muted-foreground">Nothing from this month yet.</p>
              ) : (
                <ol className="divide-y divide-border">
                  {going.map((e, index) => (
                    <li key={e.slug} data-index={index} data-past={e.date < today} className="flex items-center gap-ds-sm px-ds-md py-ds-sm data-[past=true]:opacity-50">
                      <button type="button" onClick={() => setDay(e.date)} className="min-w-0 flex-1 text-left">
                        <span className="type-mono block text-[12px] text-muted-foreground">{`${shortDay(e.date)} · ${e.start}`}</span>
                        <span className="type-body block truncate font-semibold hover:underline">{e.title}</span>
                      </button>
                      <button type="button" aria-label={`Take ${e.title} out of your plan`} onClick={() => toggle(e.slug)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-muted">
                        <X className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ol>
              )}
              <div className="border-t border-border p-ds-md">
                <button type="button" disabled={going.length === 0} onClick={() => downloadCalendar(going, `black-arizona-${month}.ics`)} className="ds-button min-h-12 w-full bg-accent text-accent-foreground hover:bg-primary hover:text-primary-foreground disabled:opacity-40">
                  <CalendarPlus className="h-5 w-5" /> Add to my calendar
                </button>
              </div>
            </section>
            {storageError ? <p className="type-label rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground" role="alert">{storageError}</p> : null}
            <Link to="/my-plan" className="group flex min-h-16 items-center justify-between gap-ds-md rounded-xl border-2 border-foreground px-ds-md hover:bg-primary hover:text-primary-foreground">
              <span className="type-label text-[16px]">Open my whole plan</span>
              <ArrowRight className="h-5 w-5" />
            </Link>
          </aside>
        </div>
      </main>
    </Shell>
  )
}
