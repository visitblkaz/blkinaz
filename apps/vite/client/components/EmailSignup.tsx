import { useId, useRef, useState, type FormEvent } from "react"
import { Mail } from "lucide-react"
import { looksLikeSpam, subscribe } from "@/lib/forms"

type Variant = "panel" | "band" | "footer"
type Status = "idle" | "sending" | "done" | "blocked" | "error"

function useSignup() {
  const [email, setEmail] = useState("")
  const [hp, setHp] = useState("")
  const [status, setStatus] = useState<Status>("idle")
  const started = useRef(Date.now())
  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    if (looksLikeSpam({ honeypot: hp, startedAt: started.current })) return setStatus("blocked")
    setStatus("sending")
    try {
      await subscribe(email)
      setStatus("done")
      setEmail("")
    } catch {
      setStatus("error")
    }
  }
  return { email, setEmail, hp, setHp, status, submit }
}

function StatusLine({ status, className }: { status: Status; className: string }) {
  if (status === "done") return <p className={className} role="status">Done. Check your inbox to confirm.</p>
  if (status === "blocked") return <p className={className} role="status">That was fast. Give it a second and try again.</p>
  if (status === "error") return <p className={className} role="status">That didn't work. Try again?</p>
  return null
}

/** Weekly email signup form. Sends to Brevo when a form link is set (see lib/forms.ts).
 */
export function EmailSignup({ variant = "panel" }: { variant?: Variant }) {
  const id = useId()
  const s = useSignup()
  const honeypot = <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={s.hp} onChange={(ev) => s.setHp(ev.target.value)} className="hidden" name="website_url" />

  if (variant === "footer") {
    return (
      <form onSubmit={s.submit} className="rounded-xl border border-primary-foreground/20 p-ds-md md:p-ds-lg" aria-labelledby={`${id}-t`}>
        <h2 id={`${id}-t`} className="type-label flex items-center gap-ds-sm uppercase text-primary-foreground/60">
          <Mail className="h-4 w-4" />
          The weekly email
        </h2>
        <p className="type-body mt-ds-sm text-primary-foreground/80">What's on this week, every Thursday.</p>
        <div className="mt-ds-md flex flex-col gap-ds-sm sm:flex-row">
          <label htmlFor={`${id}-e`} className="sr-only">Email address</label>
          <input id={`${id}-e`} type="email" required autoComplete="email" value={s.email} onChange={(ev) => s.setEmail(ev.target.value)} placeholder="you@example.com" className="ds-input min-h-12 flex-1 rounded-full px-ds-md text-foreground" />
          {honeypot}
          <button type="submit" disabled={s.status === "sending"} className="ds-button min-h-12 bg-success px-ds-lg text-success-foreground hover:bg-primary-foreground hover:text-primary">{s.status === "sending" ? "Subscribing…" : "Subscribe"}</button>
        </div>
        <StatusLine status={s.status} className="type-label mt-ds-sm" />
      </form>
    )
  }

  if (variant === "band") {
    return (
      <section className="relative isolate overflow-hidden rounded-xl bg-primary p-ds-md text-primary-foreground md:p-ds-xl" aria-labelledby={`${id}-t`}>
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_85%_50%,hsl(0_0%_100%/0.08),transparent_55%)]" />
        <div className="grid gap-ds-lg lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="type-label flex items-center gap-ds-sm uppercase text-primary-foreground/60">
              <span className="h-2 w-2 rounded-full bg-success shadow-[0_0_0_2px_hsl(0_0%_100%/0.25)]" />
              Every Thursday
            </p>
            <h2 id={`${id}-t`} className="type-display mt-ds-sm text-[36px] uppercase md:text-[64px]">Get the weekly email</h2>
            <p className="type-body mt-ds-sm hidden max-w-lg text-primary-foreground/75 md:block">The week's Black events, in your inbox every Thursday.</p>
          </div>
          <form onSubmit={s.submit} className="lg:col-span-6">
            <div className="flex flex-col gap-ds-sm sm:flex-row">
              <label htmlFor={`${id}-e`} className="sr-only">Email address</label>
              <input id={`${id}-e`} type="email" required autoComplete="email" value={s.email} onChange={(ev) => s.setEmail(ev.target.value)} placeholder="you@example.com" className="ds-input min-h-14 flex-1 rounded-full px-ds-lg text-[18px] text-foreground" />
              {honeypot}
              <button type="submit" disabled={s.status === "sending"} className="ds-button min-h-14 bg-success px-ds-xl text-success-foreground hover:bg-primary-foreground hover:text-primary">{s.status === "sending" ? "Subscribing…" : "Subscribe"}</button>
            </div>
            <StatusLine status={s.status} className="type-label mt-ds-md" />
          </form>
        </div>
      </section>
    )
  }

  return (
    <form onSubmit={s.submit} className="rounded-xl bg-primary p-ds-md text-primary-foreground md:p-ds-xl" aria-labelledby={`${id}-t`}>
      <h2 id={`${id}-t`} className="type-display text-[44px] uppercase md:text-[56px]">The weekly email</h2>
      <p className="type-body mt-ds-sm text-primary-foreground/75">What's on this week, in your inbox every Thursday.</p>
      <div className="mt-ds-lg flex flex-col gap-ds-sm sm:flex-row">
        <label htmlFor={`${id}-e`} className="sr-only">Email address</label>
        <input id={`${id}-e`} type="email" required autoComplete="email" value={s.email} onChange={(ev) => s.setEmail(ev.target.value)} placeholder="you@example.com" className="ds-input min-h-12 flex-1 rounded-full px-ds-md text-foreground" />
        {honeypot}
        <button type="submit" disabled={s.status === "sending"} className="ds-button min-h-12 bg-success px-ds-lg text-success-foreground hover:bg-primary-foreground hover:text-primary">{s.status === "sending" ? "Subscribing…" : "Subscribe"}</button>
      </div>
      <StatusLine status={s.status} className="type-label mt-ds-md" />
    </form>
  )
}
