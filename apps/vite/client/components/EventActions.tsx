import { useState } from "react"
import { BellRinging, CalendarPlus, Check, ShareNetwork } from "@phosphor-icons/react"
import { cn } from "@vibe/ui"
import type { EventItem } from "@/lib/data"
import { downloadCalendar } from "@/lib/companion"
import { pushConfigured, remindPush } from "@/lib/push"
import { eventPath } from "@/lib/seoCore"
import { sharePage } from "@/lib/share"
import { eventItem } from "@/lib/myPlan"
import { AddToPlan } from "@/components/AddToPlan"

const REMINDERS = "blkinaz-reminders"
const readReminders = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(REMINDERS) || "[]") as string[]
  } catch {
    return []
  }
}

/**
 * Add to my plan, Add to calendar, Remind me and Share for one event.
 * "full" = stacked buttons for the event page; "compact" = a row under an event card.
 */
export function EventActions({ event: e, variant = "compact", onDark = false, className }: { event: EventItem; variant?: "full" | "compact"; onDark?: boolean; className?: string }) {
  const [reminded, setReminded] = useState(() => readReminders().includes(e.slug))
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState("")
  const [offerCalendar, setOfferCalendar] = useState(false)

  const addToCalendar = (alarm?: number) => {
    downloadCalendar([e], `${e.slug}.ics`, alarm)
    setOfferCalendar(false)
    setNote("Added.")
  }

  const remind = async () => {
    setNote("")
    if (!pushConfigured) {
      setOfferCalendar(true)
      return
    }
    setBusy(true)
    const ok = await remindPush(e.slug, e.date)
    setBusy(false)
    if (ok) {
      try {
        localStorage.setItem(REMINDERS, JSON.stringify(Array.from(new Set([...readReminders(), e.slug]))))
      } catch {
        /* still reminded on the push side */
      }
      setReminded(true)
      setNote("Reminder set.")
    } else {
      setOfferCalendar(true)
    }
  }

  const share = async () => {
    setNote("")
    const how = await sharePage(e.title, eventPath(e))
    if (how === "copied") setNote("Link copied. Paste it anywhere.")
    if (how === "failed") setNote("Couldn't copy the link.")
  }

  const full = variant === "full"
  const btn = full
    ? "ds-button ds-button-secondary min-h-12 w-full hover:bg-primary hover:text-primary-foreground"
    : onDark
      ? "type-label inline-flex min-h-12 items-center gap-ds-xs rounded-full px-ds-sm text-primary-foreground hover:bg-primary-foreground hover:text-primary"
      : "type-label inline-flex min-h-12 items-center gap-ds-xs rounded-full px-ds-sm hover:bg-muted"

  return (
    <div className={cn("flex flex-col gap-ds-sm", className)}>
      <div className={full ? "flex flex-col gap-ds-sm" : "flex flex-wrap items-center gap-x-ds-xs"}>
        <AddToPlan item={eventItem(e)} className={btn} onDark={onDark} showLink={full} />
        <button type="button" onClick={() => addToCalendar()} className={btn}>
          <CalendarPlus className="h-5 w-5" />
          Add to calendar
        </button>
        <button type="button" onClick={remind} disabled={busy} aria-pressed={reminded} className={cn(btn, "disabled:opacity-60")}>
          {reminded ? <Check weight="bold" className={onDark ? "h-5 w-5 text-accent" : "h-5 w-5 text-success"} /> : <BellRinging className="h-5 w-5" />}
          {reminded ? "Reminder set" : "Remind me"}
        </button>
        <button type="button" onClick={share} className={btn}>
          <ShareNetwork className="h-5 w-5" />
          Share
        </button>
      </div>

      {offerCalendar ? (
        <button type="button" onClick={() => addToCalendar(120)} className="ds-button ds-button-primary min-h-12 w-full px-ds-lg sm:w-auto sm:self-start">
          <CalendarPlus className="h-5 w-5" />
          Add to calendar with a reminder
        </button>
      ) : null}

      <p aria-live="polite" className={cn("type-caption empty:hidden", onDark ? "text-primary-foreground/80" : "text-muted-foreground")}>{note}</p>
    </div>
  )
}
