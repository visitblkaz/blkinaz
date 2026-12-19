import { useRef, useState, type FormEvent } from "react"
import { useSearchParams } from "react-router-dom"
import { CheckCircle2 } from "lucide-react"
import { Shell } from "@/components/Shell"
import { EmailSignup } from "@/components/EmailSignup"
import { cities, dirCategories, eventCategories, events, listings } from "@/lib/data"
import { looksLikeSpam, sendForm } from "@/lib/forms"
import { useMeta } from "@/lib/useMeta"

function collect(form: HTMLFormElement) {
  const out: Record<string, string> = {}
  new FormData(form).forEach((v, k) => {
    if (k !== "website_url") out[k] = String(v)
  })
  return out
}

export default function Submit() {
  const [params] = useSearchParams()
  const fixSlug = params.get("fix") ?? ""
  const [kind, setKind] = useState<"event" | "business">("event")
  const [sent, setSent] = useState<string | null>(null)
  const [fixSent, setFixSent] = useState(false)
  const [warn, setWarn] = useState("")
  const started = useRef(Date.now())
  useMeta("Add an event or business | BLK in AZ", "Send us your Arizona event or Black-owned business.")

  const onSubmit = async (ev: FormEvent<HTMLFormElement>, subject: string, done: () => void) => {
    ev.preventDefault()
    const data = new FormData(ev.currentTarget)
    if (looksLikeSpam({ honeypot: String(data.get("website_url") ?? ""), startedAt: started.current })) {
      setWarn("That was quick. Give it one more look, then send it again.")
      return
    }
    setWarn("")
    try {
      await sendForm(subject, collect(ev.currentTarget))
      done()
    } catch {
      setWarn("That didn't go through. Try again in a minute.")
    }
  }

  return (
    <Shell>
      <main className="mx-auto max-w-[1600px] px-ds-md md:px-ds-xl">
        <header className="py-ds-xl md:py-ds-2xl">
          <h1 className="type-display text-[56px] uppercase md:text-[112px]">Add your event or business</h1>
          <p className="type-body mt-ds-md max-w-2xl text-[20px]">Hosting something or running a business? Tell us about it.</p>
        </header>

        <div className="grid gap-ds-lg border-t border-border py-ds-2xl md:py-ds-3xl lg:grid-cols-12 lg:gap-ds-xl">
          <section aria-labelledby="send-title" className="rounded-xl border border-border p-ds-lg md:p-ds-xl lg:col-span-7">
            <h2 id="send-title" className="type-heading text-[32px] uppercase">Send it in</h2>
            <div className="mt-ds-md">
            <div className="ds-tabs">
              <div className="ds-tab-list" role="tablist" aria-label="Submission type">
                <button type="button" role="tab" aria-selected={kind === "event"} onClick={() => setKind("event")} className="ds-tab min-h-12 text-[16px]">An event</button>
                <button type="button" role="tab" aria-selected={kind === "business"} onClick={() => setKind("business")} className="ds-tab min-h-12 text-[16px]">A business or organization</button>
              </div>
            </div>
            </div>

            {sent ? (
              <div className="mt-ds-xl flex flex-col items-start gap-ds-md" role="status">
                <CheckCircle2 className="h-10 w-10" />
                <p className="type-heading">Thanks, we've got it.</p>
                <button type="button" onClick={() => setSent(null)} className="ds-button ds-button-secondary hover:bg-primary hover:text-primary-foreground min-h-12 px-ds-lg">Send another</button>
              </div>
            ) : (
              <form key={kind} onSubmit={(ev) => onSubmit(ev, kind === "event" ? "New event submission" : "New business submission", () => setSent(kind === "event" ? "your event" : "your listing"))} className="mt-ds-lg grid gap-ds-md md:grid-cols-2">
                <div className="ds-field md:col-span-2">
                  <label htmlFor="name" className="ds-field-label">{kind === "event" ? "Event name" : "Organization name"} *</label>
                  <input id="name" name="name" required className="ds-input" />
                </div>
                <div className="ds-field">
                  <label htmlFor="category" className="ds-field-label">Category *</label>
                  <select id="category" name="category" required className="ds-input">
                    {(kind === "event" ? eventCategories : dirCategories).map((c) => (
                      <option key={c.id} value={c.label}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div className="ds-field">
                  <label htmlFor="city-s" className="ds-field-label">City *</label>
                  <select id="city-s" name="city" required className="ds-input">
                    {cities.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                    <option value="Other">Other Arizona city</option>
                  </select>
                </div>
                {kind === "event" ? (
                  <>
                    <div className="ds-field">
                      <label htmlFor="date" className="ds-field-label">Date *</label>
                      <input id="date" name="date" type="date" required className="ds-input" />
                    </div>
                    <div className="ds-field">
                      <label htmlFor="time" className="ds-field-label">Start time *</label>
                      <input id="time" name="time" type="time" required className="ds-input" />
                    </div>
                  </>
                ) : null}
                <div className="ds-field md:col-span-2">
                  <label htmlFor="address" className="ds-field-label">Address {kind === "event" ? "*" : "(if you have one)"}</label>
                  <input id="address" name="address" required={kind === "event"} className="ds-input" />
                </div>
                <div className="ds-field">
                  <label htmlFor="website" className="ds-field-label">Website or booking link</label>
                  <input id="website" name="website" type="url" placeholder="https://" className="ds-input" />
                </div>
                <div className="ds-field">
                  <label htmlFor="social" className="ds-field-label">Social link</label>
                  <input id="social" name="social" type="url" placeholder="https://instagram.com/…" className="ds-input" />
                </div>
                <div className="ds-field md:col-span-2">
                  <label htmlFor="desc" className="ds-field-label">Short description *</label>
                  <textarea id="desc" name="description" required rows={4} className="ds-input" />
                </div>
                <div className="ds-field md:col-span-2">
                  <label htmlFor="contact" className="ds-field-label">Your email * <span className="font-normal text-muted-foreground">(not published)</span></label>
                  <input id="contact" name="contact_email" type="email" required className="ds-input" />
                </div>
                <input type="text" name="website_url" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                {warn ? <p className="type-label rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground md:col-span-2" role="alert">{warn}</p> : null}
                <button type="submit" className="ds-button ds-button-primary min-h-12 md:col-span-2 md:justify-self-start md:px-ds-xl">Send it in</button>
              </form>
            )}
          </section>

          <div className="flex flex-col gap-ds-lg lg:col-span-5">
            <EmailSignup />

            <section id="fix" aria-labelledby="fix-title" className="scroll-mt-28 rounded-xl border-2 border-foreground p-ds-lg md:p-ds-xl">
              <h2 id="fix-title" className="type-heading text-[32px] uppercase">Fix or remove a listing</h2>
              {fixSent ? (
                <p className="type-label mt-ds-lg flex items-center gap-ds-sm" role="status"><CheckCircle2 className="h-5 w-5" /> Thanks. We'll email you back.</p>
              ) : (
                <form onSubmit={(ev) => onSubmit(ev, "Listing claim/correction/removal", () => setFixSent(true))} className="mt-ds-lg flex flex-col gap-ds-md">
                  <div className="ds-field">
                    <label htmlFor="fix-listing" className="ds-field-label">Listing *</label>
                    <select id="fix-listing" name="listing" defaultValue={fixSlug} required className="ds-input">
                      <option value="" disabled>Pick one</option>
                      <optgroup label="Directory">
                        {listings.map((l) => (
                          <option key={l.slug} value={l.slug}>{`${l.name}, ${l.city}`}</option>
                        ))}
                      </optgroup>
                      <optgroup label="Events">
                        {events.map((e) => (
                          <option key={e.slug} value={e.slug}>{e.title}</option>
                        ))}
                      </optgroup>
                    </select>
                  </div>
                  <fieldset className="ds-radio-group">
                    <legend className="ds-field-label mb-ds-xs">What do you need?</legend>
                    <label className="ds-radio"><input type="radio" name="action" value="claim" defaultChecked /> It's mine, I want to claim it</label>
                    <label className="ds-radio"><input type="radio" name="action" value="correct" /> Something's wrong</label>
                    <label className="ds-radio"><input type="radio" name="action" value="remove" /> Take it down</label>
                  </fieldset>
                  <div className="ds-field">
                    <label htmlFor="fix-notes" className="ds-field-label">What should we know?</label>
                    <textarea id="fix-notes" name="details" rows={3} className="ds-input" />
                  </div>
                  <div className="ds-field">
                    <label htmlFor="fix-email" className="ds-field-label">Your email *</label>
                    <input id="fix-email" name="contact_email" type="email" required className="ds-input" />
                  </div>
                  <input type="text" name="website_url" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                  <button type="submit" className="ds-button ds-button-primary min-h-12 self-start px-ds-lg">Send</button>
                </form>
              )}
            </section>
          </div>
        </div>
      </main>
    </Shell>
  )
}
