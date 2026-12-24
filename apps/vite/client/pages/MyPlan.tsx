import { useState, type FormEvent } from "react"
import { Link } from "react-router-dom"
import { ArrowDown, ArrowUp, ArrowUpRight, CalendarPlus, Lock, Plus, X } from "lucide-react"
import { CalendarBlank, MapPin, Storefront, TextT } from "@phosphor-icons/react"
import { Shell } from "@/components/Shell"
import { current, todayISO } from "@/lib/data"
import { downloadCalendar } from "@/lib/companion"
import { addHeading, clearPlan, movePlanItem, removeFromPlan, usePlanItems } from "@/lib/myPlan"
import { useMeta } from "@/lib/useMeta"

const FULL = "Your phone is out of room. Take something out of your plan and try again."

/** The visitor's own plan: places and events they saved, in the order they choose. Kept on this device. */
export default function MyPlan() {
  useMeta("My plan | BLK in AZ", "The places and events you saved. It stays on your phone.", undefined, { path: "/my-plan", noindex: true })
  const items = usePlanItems()
  const [heading, setHeading] = useState("")
  const [error, setError] = useState("")
  const [note, setNote] = useState("")
  const today = todayISO()

  const saved = items.filter((i) => i.kind !== "heading")
  const events = saved.filter((i) => i.kind === "event")
  const places = saved.length - events.length
  const calendarEvents = events.map((i) => current.events.find((e) => e.slug === i.slug)).filter((e): e is NonNullable<typeof e> => !!e)

  const run = (ok: boolean) => setError(ok ? "" : FULL)
  const submitHeading = (ev: FormEvent) => {
    ev.preventDefault()
    run(addHeading(heading))
    setHeading("")
  }
  const clearAll = () => {
    if (!window.confirm("Clear your whole plan? This can't be undone.")) return
    run(clearPlan())
  }
  const toCalendar = () => {
    downloadCalendar(calendarEvents, "my-plan.ics")
    setNote("Done. Open the file to put the events in your calendar.")
  }

  return (
    <Shell>
      <main className="mx-auto max-w-[1400px] px-ds-md pb-ds-2xl pt-ds-xl md:px-ds-xl md:pt-ds-2xl">
        <header className="grid gap-ds-md border-b-2 border-foreground pb-ds-lg lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="type-mono text-muted-foreground">Saved on this phone</p>
            <h1 className="type-display mt-ds-xs text-[64px] uppercase md:text-[136px]">My plan</h1>
          </div>
          <div className="lg:col-span-5">
            <p className="type-body text-[20px]">Your own list of places and events. You pick what goes in and what order it's in.</p>
            <p className="type-caption mt-ds-sm flex items-start gap-ds-xs text-muted-foreground">
              <Lock className="mt-0.5 h-4 w-4 shrink-0" />
              <span>No account and no email. It stays on this phone. Clearing your browser data clears it.</span>
            </p>
          </div>
        </header>

        <div className="mt-ds-xl grid gap-ds-xl lg:grid-cols-12 lg:items-start">
          {/* ---------- The list ---------- */}
          <section aria-labelledby="list-title" className="lg:col-span-8">
            <h2 id="list-title" className="sr-only">Your list</h2>
            {items.length === 0 ? (
              <div className="rounded-xl border-2 border-dashed border-foreground p-ds-lg md:p-ds-xl">
                <p className="type-heading">Nothing in your plan yet.</p>
                <p className="type-body mt-ds-sm text-muted-foreground">Tap "Add to my plan" on any event or place and it shows up here.</p>
                <ul className="mt-ds-lg flex flex-col gap-ds-sm sm:flex-row sm:flex-wrap">
                  <li><Link to="/events" className="ds-button ds-button-primary min-h-12 px-ds-lg">This week's events</Link></li>
                  <li><Link to="/directory" className="ds-button ds-button-secondary min-h-12 px-ds-lg hover:bg-primary hover:text-primary-foreground">The directory</Link></li>
                  <li><Link to="/hub" className="ds-button ds-button-secondary min-h-12 px-ds-lg hover:bg-primary hover:text-primary-foreground">Visit Black Arizona</Link></li>
                </ul>
              </div>
            ) : (
              <ol className="flex flex-col gap-ds-sm">
                {items.map((it, index) => {
                  const first = index === 0
                  const last = index === items.length - 1
                  const moves = (
                    <div className="flex shrink-0 items-center gap-ds-xs">
                      <button type="button" disabled={first} onClick={() => run(movePlanItem(it.id, -1))} aria-label={`Move ${it.title} up`} className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-border hover:border-foreground disabled:opacity-30">
                        <ArrowUp className="h-5 w-5" />
                      </button>
                      <button type="button" disabled={last} onClick={() => run(movePlanItem(it.id, 1))} aria-label={`Move ${it.title} down`} className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-border hover:border-foreground disabled:opacity-30">
                        <ArrowDown className="h-5 w-5" />
                      </button>
                      <button type="button" onClick={() => run(removeFromPlan(it.id))} aria-label={`Take ${it.title} out of your plan`} className="flex h-12 w-12 items-center justify-center rounded-full hover:bg-muted">
                        <X className="h-5 w-5" />
                      </button>
                    </div>
                  )
                  if (it.kind === "heading") {
                    return (
                      <li key={it.id} data-index={index} className="flex items-center gap-ds-md border-b-4 border-foreground pb-ds-xs pt-ds-md">
                        <h3 className="type-display flex-1 text-[36px] uppercase md:text-[48px]">{it.title}</h3>
                        {moves}
                      </li>
                    )
                  }
                  const Icon = it.kind === "event" ? CalendarBlank : it.kind === "place" ? Storefront : MapPin
                  const past = it.kind === "event" && !!it.date && it.date < today
                  return (
                    <li key={it.id} data-index={index} data-past={past} className="flex flex-col gap-ds-md rounded-xl border-2 border-foreground p-ds-md data-[past=true]:opacity-60 sm:flex-row sm:items-center md:p-ds-lg">
                      <span data-kind={it.kind} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground data-[kind=event]:bg-accent data-[kind=event]:text-accent-foreground" aria-hidden="true">
                        <Icon className="h-6 w-6" />
                      </span>
                      <div className="min-w-0 flex-1">
                        {it.to ? (
                          <Link to={it.to} className="type-body block text-[20px] font-bold hover:underline">{it.title}</Link>
                        ) : it.href ? (
                          <a href={it.href} target="_blank" rel="noopener noreferrer" className="type-body inline-flex items-center gap-ds-xs text-[20px] font-bold hover:underline">{it.title} <ArrowUpRight className="h-4 w-4" /></a>
                        ) : (
                          <p className="type-body text-[20px] font-bold">{it.title}</p>
                        )}
                        {it.sub ? <p className="type-mono text-muted-foreground">{it.sub}</p> : null}
                        {past ? <p className="type-caption text-muted-foreground">This one's over.</p> : null}
                      </div>
                      {moves}
                    </li>
                  )
                })}
              </ol>
            )}
          </section>

          {/* ---------- Tools ---------- */}
          <aside className="flex flex-col gap-ds-md lg:sticky lg:top-ds-xl lg:col-span-4">
            <section aria-labelledby="count-title" className="overflow-hidden rounded-xl border-4 border-foreground">
              <div className="flex items-end justify-between gap-ds-md bg-primary p-ds-md text-primary-foreground md:p-ds-lg">
                <h2 id="count-title" className="type-heading">Saved</h2>
                <p className="type-display text-[64px] leading-none text-accent">{saved.length}</p>
              </div>
              <p className="type-body px-ds-md pt-ds-md md:px-ds-lg">{`${events.length} ${events.length === 1 ? "event" : "events"} · ${places} ${places === 1 ? "place" : "places"}`}</p>
              <div className="p-ds-md md:p-ds-lg">
                <button type="button" disabled={calendarEvents.length === 0} onClick={toCalendar} className="ds-button min-h-12 w-full bg-accent text-accent-foreground hover:bg-primary hover:text-primary-foreground disabled:opacity-40">
                  <CalendarPlus className="h-5 w-5" /> Put my events in my calendar
                </button>
                {note ? <p className="type-caption mt-ds-sm text-muted-foreground" role="status">{note}</p> : null}
              </div>
            </section>

            <section aria-labelledby="group-title" className="rounded-xl bg-muted p-ds-md md:p-ds-lg">
              <h2 id="group-title" className="type-heading text-[24px]">Split it up</h2>
              <p className="type-caption mt-ds-xs text-muted-foreground">Add your own headings, like "Saturday" or "Day 2", then move things under them.</p>
              <form onSubmit={submitHeading} className="mt-ds-md flex flex-col gap-ds-sm">
                <div className="ds-field">
                  <label htmlFor="plan-heading" className="ds-field-label">Heading</label>
                  <input id="plan-heading" value={heading} maxLength={60} onChange={(ev) => setHeading(ev.target.value)} className="ds-input min-h-12" />
                </div>
                <button type="submit" disabled={!heading.trim()} className="ds-button ds-button-secondary min-h-12 hover:bg-primary hover:text-primary-foreground disabled:opacity-40">
                  <TextT className="h-5 w-5" /> Add the heading
                </button>
              </form>
            </section>

            {error ? <p className="type-label rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground" role="alert">{error}</p> : null}

            <nav aria-label="Find more to add" className="rounded-xl border-2 border-foreground p-ds-md md:p-ds-lg">
              <h2 className="type-label uppercase text-muted-foreground">Find more to add</h2>
              <ul className="mt-ds-sm flex flex-col">
                <li><Link to="/events" className="type-label flex min-h-12 items-center gap-ds-sm hover:underline"><Plus className="h-4 w-4" /> This week's events</Link></li>
                <li><Link to="/month-ahead/plan" className="type-label flex min-h-12 items-center gap-ds-sm hover:underline"><Plus className="h-4 w-4" /> The month on a calendar</Link></li>
                <li><Link to="/directory" className="type-label flex min-h-12 items-center gap-ds-sm hover:underline"><Plus className="h-4 w-4" /> The directory</Link></li>
                <li><Link to="/hub" className="type-label flex min-h-12 items-center gap-ds-sm hover:underline"><Plus className="h-4 w-4" /> Visit Black Arizona</Link></li>
              </ul>
            </nav>

            {items.length ? (
              <button type="button" onClick={clearAll} className="type-label inline-flex min-h-12 items-center gap-ds-xs self-start underline underline-offset-4 hover:no-underline">
                Clear my plan
              </button>
            ) : null}
          </aside>
        </div>
      </main>
    </Shell>
  )
}
