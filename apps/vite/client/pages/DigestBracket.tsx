import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, ArrowUpRight, Check, ImageDown, RotateCcw, Trophy } from "lucide-react"
import { Shell } from "@/components/Shell"
import { DigestNav } from "@/components/digest/DigestNav"
import { bracketSize, buildBracket, drawPollStory, drawResultStory, roundNames, seedEvents, type Match } from "@/components/digest/bracket"
import { eventCat, eventPath, type EventItem } from "@/lib/data"
import { sharePicture, useDeviceState } from "@/lib/companion"
import { TW_HANDLE, weekDay, weekEvents } from "@/lib/games"
import { seo } from "@/lib/seoCore"
import { useMeta } from "@/lib/useMeta"

/** Weekend Bracket: eight of the week's events, one matchup a day in our Story polls, Friday's final is the weekend pick. */
export default function DigestBracket() {
  const week = useMemo(() => weekEvents(8), [])
  const weekLabel = weekDay(week.start)
  const meta = seo.bracket(weekLabel)
  useMeta(meta.title, meta.description, undefined, { path: meta.path })

  const seeds = useMemo(() => seedEvents(week.events, week.inWeek), [week])
  const size = bracketSize(seeds.length)
  const names = roundNames(size)
  const [winners, update, storageError] = useDeviceState<Record<string, string>>(`blkinaz-bracket-${week.start}`, () => ({}))
  const rounds = buildBracket(seeds, week.start, winners)
  const final = rounds[rounds.length - 1]?.[0]
  const champ = final?.winner
  const [busy, setBusy] = useState("")
  const [note, setNote] = useState("")
  const [error, setError] = useState("")

  const pickWinner = (m: Match, e: EventItem) => update((w) => ({ ...w, [m.id]: w[m.id] === e.slug ? "" : e.slug }))
  const beaten = champ ? rounds.flat().filter((m) => m.winner?.slug === champ.slug).map((m) => (m.a?.slug === champ.slug ? m.b : m.a)).filter((e): e is EventItem => !!e) : []

  const save = async (id: string, make: () => Promise<HTMLCanvasElement>, file: string, title: string) => {
    setBusy(id)
    setError("")
    setNote("")
    try {
      const how = await sharePicture(await make(), file, title)
      setNote(how === "saved" ? "Saved to your downloads. Post it to your Story." : "")
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy("")
    }
  }

  return (
    <Shell>
      <DigestNav />
      <main className="mx-auto max-w-[1400px] px-ds-md pb-ds-xl pt-ds-xl md:px-ds-xl md:pt-ds-2xl">
        <header className="grid gap-ds-md border-b-2 border-foreground pb-ds-lg lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="type-mono text-muted-foreground">{`This Week in Black Arizona · Week of ${weekLabel}`}</p>
            <h1 className="type-display mt-ds-xs text-[56px] uppercase md:text-[104px]">Weekend Bracket</h1>
          </div>
          <div className="lg:col-span-5">
            <p className="type-body text-muted-foreground">{`Vote every day in our Stories on ${TW_HANDLE}. Friday's winner is the weekend pick.`}</p>
          </div>
        </header>

        {size === 0 ? null : (
          <>
                <div className={size === 8 ? "mt-ds-xl grid gap-ds-lg lg:grid-cols-3 lg:gap-ds-xl" : size === 4 ? "mt-ds-xl grid gap-ds-lg lg:grid-cols-2 lg:gap-ds-xl" : "mt-ds-xl grid gap-ds-lg"}>
                  {rounds.map((round, r) => (
                    <section key={names[r]} data-index={r} aria-labelledby={`round-${r}`} className="flex flex-col gap-ds-md">
                      <h2 id={`round-${r}`} className="type-label flex items-center gap-ds-sm uppercase">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">{r + 1}</span>
                        {names[r]}
                      </h2>
                      <ul className="flex flex-1 flex-col justify-around gap-ds-md">
                        {round.map((m, index) => (
                          <li key={m.id} data-index={index} className="rounded-xl border-2 border-foreground bg-background">
                            <p className="type-mono flex items-center justify-between border-b border-border px-ds-md py-ds-xs text-muted-foreground">
                              <span>{weekDay(m.day)}</span>
                              {m.winner ? <Check className="h-4 w-4 text-success" /> : null}
                            </p>
                            <div className="flex flex-col p-ds-xs">
                              {[m.a, m.b].map((e, side) =>
                                e ? (
                                  <div key={e.slug} data-index={side} className="flex items-stretch gap-ds-xs">
                                    <button
                                      type="button"
                                      aria-pressed={m.winner?.slug === e.slug}
                                      data-lost={!!m.winner && m.winner.slug !== e.slug}
                                      onClick={() => pickWinner(m, e)}
                                      className="group flex min-h-16 flex-1 items-center gap-ds-sm rounded-lg px-ds-sm text-left hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground data-[lost=true]:opacity-50"
                                    >
                                      <span className="type-display flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-current text-[20px]">{side === 0 ? "A" : "B"}</span>
                                      <span className="min-w-0">
                                        <span className="type-label block truncate text-[16px]">{e.title}</span>
                                        <span className="type-caption block text-muted-foreground group-aria-pressed:text-primary-foreground/70">{`${weekDay(e.date)} · ${e.city}`}</span>
                                      </span>
                                    </button>
                                    <Link to={eventPath(e)} aria-label={`See ${e.title}`} className="flex w-12 shrink-0 items-center justify-center rounded-lg hover:bg-muted">
                                      <ArrowUpRight className="h-4 w-4" />
                                    </Link>
                                  </div>
                                ) : (
                                  <p key={side} className="type-caption flex min-h-16 items-center px-ds-sm text-muted-foreground">Winner of the last round</p>
                                ),
                              )}
                            </div>
                            {m.a && m.b ? (
                              <button
                                type="button"
                                disabled={!!busy}
                                onClick={() => save(m.id, () => drawPollStory(m, names[r]), `weekend-bracket-${m.day}-${m.id}.png`, "Weekend Bracket")}
                                className="type-label flex min-h-12 w-full items-center justify-center gap-ds-sm border-t border-border hover:bg-muted disabled:opacity-60"
                              >
                                <ImageDown className="h-4 w-4" />
                                {busy === m.id ? "Making it…" : "Save the Story poll"}
                              </button>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>

            {error || storageError ? <p className="type-label mt-ds-md rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground" role="alert">{error || storageError}</p> : null}
            {note ? <p className="type-label mt-ds-md rounded-lg border-l-4 border-success bg-muted px-ds-md py-ds-sm" role="status">{note}</p> : null}

            {/* ---------- Weekend pick ---------- */}
            <section aria-labelledby="pick-title" className="mt-ds-xl grid gap-ds-lg rounded-xl bg-primary p-ds-lg text-primary-foreground md:p-ds-xl lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <p className="type-label flex items-center gap-ds-sm uppercase text-accent">
                  <Trophy className="h-5 w-5" />
                  {final ? `Friday ${weekDay(final.day)} · The weekend pick` : "The weekend pick"}
                </p>
                {champ ? (
                  <>
                    <h2 id="pick-title" className="type-display mt-ds-sm text-[48px] uppercase md:text-[96px]">{champ.title}</h2>
                    <p className="type-mono mt-ds-sm text-primary-foreground/70">{`${weekDay(champ.date)} · ${champ.start} · ${champ.venue}, ${champ.city} · ${eventCat(champ.category).label}`}</p>
                  </>
                ) : (
                  <>
                    <h2 id="pick-title" className="type-display mt-ds-sm text-[48px] uppercase md:text-[96px]">Still deciding</h2>
                  </>
                )}
              </div>
              <div className="flex flex-col gap-ds-sm lg:col-span-4">
                {champ ? (
                  <>
                    <button
                      type="button"
                      disabled={!!busy}
                      onClick={() => save("result", () => drawResultStory(champ, beaten), `weekend-pick-${week.start}.png`, "This weekend's pick")}
                      className="ds-button min-h-14 bg-accent px-ds-lg text-accent-foreground hover:bg-primary-foreground hover:text-primary disabled:opacity-60"
                    >
                      <ImageDown className="h-5 w-5" />
                      {busy === "result" ? "Making it…" : "Save the result for your Story"}
                    </button>
                    <Link to={eventPath(champ)} className="type-label inline-flex min-h-12 items-center gap-ds-xs underline underline-offset-4 hover:no-underline">
                      See the event <ArrowRight className="h-4 w-4" />
                    </Link>
                  </>
                ) : null}
                <button type="button" onClick={() => update(() => ({}))} className="type-label inline-flex min-h-12 items-center gap-ds-xs self-start hover:underline">
                  <RotateCcw className="h-4 w-4" />
                  Clear my picks
                </button>
              </div>
            </section>
          </>
        )}
      </main>
    </Shell>
  )
}
