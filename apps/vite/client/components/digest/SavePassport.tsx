import { useEffect, useRef, useState, type FormEvent } from "react"
import type { Session } from "@supabase/supabase-js"
import { Check, EnvelopeSimple } from "@phosphor-icons/react"
import { subscribe } from "@/lib/forms"
import { passportAuth, passportSaveOn, sendPassportLink, stripPhotos, type SavedPassport } from "@/lib/passportSave"

type Props = {
  month: string
  name: string
  stamps: Record<string, { at: string; photo?: string }>
  total: number
  /** Adds stamps saved online to the ones on this phone. */
  onMerge: (saved: SavedPassport) => void
}

const bingoKey = (month: string) => `blkinaz-bingo-${month}`
const readBingo = (month: string): Record<string, unknown> | null => {
  try {
    return JSON.parse(localStorage.getItem(bingoKey(month)) || "null")
  } catch {
    return null
  }
}

/** Optional: email link sign-in that keeps the passport (not the photos) across phones. Passport page only. */
export function SavePassport({ month, name, stamps, total, onMerge }: Props) {
  const [session, setSession] = useState<Session | null>(null)
  const [email, setEmail] = useState("")
  const [weekly, setWeekly] = useState(false)
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle")
  const [saved, setSaved] = useState<"" | "saving" | "saved">("")
  const [problem, setProblem] = useState("")
  const [ready, setReady] = useState(false)
  const pulledFor = useRef<string | null>(null)

  useEffect(() => {
    if (!passportAuth) return
    passportAuth.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = passportAuth.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  // After signing in: bring in anything saved from another phone, once.
  useEffect(() => {
    if (!passportAuth || !session || pulledFor.current === session.user.id) return
    pulledFor.current = session.user.id
    setReady(false)
    passportAuth
      .from("passports")
      .select("name, stamps, bingo")
      .eq("user_id", session.user.id)
      .eq("month", month)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) {
          setProblem("We couldn't reach your saved passport. Try again later.")
          return
        }
        if (data) {
          const row = data as SavedPassport
          onMerge(row)
          const local = readBingo(month)
          const localMarks = (local?.marks ?? {}) as Record<string, unknown>
          if (row.bingo && Object.keys(localMarks).length === 0) {
            try {
              localStorage.setItem(bingoKey(month), JSON.stringify(row.bingo))
            } catch {
              /* phone is full; the passport still merged */
            }
          }
        }
        setReady(true)
      })
  }, [session, month, onMerge])

  // Keep the saved copy up to date. Photos are stripped first.
  useEffect(() => {
    if (!passportAuth || !session || !ready) return
    setSaved("saving")
    const t = window.setTimeout(async () => {
      const stamped = Object.keys(stamps).length
      const { error } = await passportAuth!.from("passports").upsert({
        user_id: session.user.id,
        month,
        name: name.slice(0, 40),
        stamps: stripPhotos(stamps),
        bingo: stripPhotos(readBingo(month)),
        stamped,
        total,
        updated_at: new Date().toISOString(),
      })
      if (error) {
        setSaved("")
        setProblem("Your latest stamps didn't save. Try again later.")
      } else {
        setSaved("saved")
        setProblem("")
      }
    }, 900)
    return () => window.clearTimeout(t)
  }, [session, ready, stamps, name, month, total])

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    setProblem("")
    setState("sending")
    try {
      await sendPassportLink(email.trim().toLowerCase())
      if (weekly) {
        try {
          await subscribe(email)
        } catch {
          /* the passport link still went out */
        }
      }
      setState("sent")
    } catch {
      setState("idle")
      setProblem("That link didn't send. Check the email address and try again.")
    }
  }

  const stop = async () => {
    await passportAuth?.auth.signOut()
    pulledFor.current = null
    setSaved("")
    setReady(false)
  }

  if (!passportSaveOn) return null

  return (
    <section aria-labelledby="pp-save" className="rounded-xl border-2 border-foreground p-ds-lg md:p-ds-xl">
      <h2 id="pp-save" className="type-heading text-[32px] uppercase">Save my passport</h2>

      {session ? (
        <div className="mt-ds-sm flex flex-col gap-ds-sm">
          <p className="type-label flex min-h-12 items-center gap-ds-sm rounded-full bg-success px-ds-md text-success-foreground">
            <Check weight="bold" className="h-5 w-5 shrink-0" />
            <span className="truncate">{`Saved to ${session.user.email ?? "your email"}`}</span>
          </p>
          <p className="type-body text-muted-foreground">Your stamps follow you to a new phone. Your photos stay on your phone, always.</p>
          <p aria-live="polite" className="type-caption text-muted-foreground">{saved === "saving" ? "Saving…" : saved === "saved" ? "Up to date." : ""}</p>
          <button type="button" onClick={stop} className="type-label inline-flex min-h-11 items-center self-start underline underline-offset-4 hover:no-underline">Stop saving on this phone</button>
        </div>
      ) : state === "sent" ? (
        <div className="mt-ds-sm flex flex-col gap-ds-sm">
          <p className="type-label flex items-center gap-ds-sm rounded-lg border-l-4 border-success bg-muted px-ds-md py-ds-sm">
            <EnvelopeSimple className="h-5 w-5 shrink-0" />
            Check your email for the link.
          </p>
          <button type="button" onClick={() => setState("idle")} className="type-label inline-flex min-h-11 items-center self-start underline underline-offset-4 hover:no-underline">Use a different email</button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-ds-xs flex flex-col gap-ds-sm">
          <p className="type-body text-muted-foreground">Put your email in and we'll send you a link. No password. Your stamps follow you to a new phone.</p>
          <div className="ds-field">
            <label htmlFor="pp-email" className="ds-field-label">Your email</label>
            <input id="pp-email" type="email" required autoComplete="email" inputMode="email" maxLength={254} value={email} onChange={(ev) => setEmail(ev.target.value)} className="ds-input min-h-12" />
          </div>
          <label htmlFor="pp-weekly" className="type-body flex min-h-12 cursor-pointer items-start gap-ds-sm">
            <input id="pp-weekly" type="checkbox" checked={weekly} onChange={(ev) => setWeekly(ev.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-primary" />
            Also send me This Week in Black Arizona by email
          </label>
          <div className="flex flex-col gap-ds-xs sm:flex-row sm:items-center sm:gap-ds-md">
            <button type="submit" disabled={state === "sending"} className="ds-button ds-button-primary min-h-12 px-ds-lg disabled:opacity-60">
              {state === "sending" ? "Sending…" : "Send me the link"}
            </button>
            <p className="type-label">Your photos stay on your phone, always.</p>
          </div>
        </form>
      )}

      {problem ? <p role="alert" className="type-label mt-ds-sm rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground">{problem}</p> : null}
    </section>
  )
}
