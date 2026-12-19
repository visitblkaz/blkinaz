import { useState } from "react"
import { Link } from "react-router-dom"
import { Check, Plus } from "lucide-react"
import { cn } from "@vibe/ui"
import { addToPlan, inPlan, removeFromPlan, usePlanItems, type PlanItem } from "@/lib/myPlan"

const FULL = "Your phone is out of room. Take something out of your plan and try again."

/**
 * "Add to my plan" for one place or event. Tapping again takes it out.
 * Pass the button look in `className`; the saved state shows as aria-pressed.
 */
export function AddToPlan({ item, className, showLink = false, onDark = false, iconOnly = false }: { item: PlanItem; className?: string; showLink?: boolean; onDark?: boolean; iconOnly?: boolean }) {
  const items = usePlanItems()
  const on = inPlan(items, item.id)
  const [error, setError] = useState("")

  const toggle = () => {
    const ok = on ? removeFromPlan(item.id) : addToPlan(item)
    setError(ok ? "" : FULL)
  }

  return (
    <>
      <button
        type="button"
        aria-pressed={on}
        onClick={toggle}
        aria-label={on ? `${item.title} is in your plan. Tap to take it out.` : `Add ${item.title} to my plan`}
        className={cn("group", className)}
      >
        {on ? <Check className={onDark ? "h-5 w-5 text-accent" : "h-5 w-5 text-success"} /> : <Plus className="h-5 w-5" />}
        <span className={iconOnly ? "sr-only" : undefined}>{on ? "In my plan" : "Add to my plan"}</span>
      </button>
      {showLink && on ? (
        <Link to="/my-plan" className={cn("type-label inline-flex min-h-12 items-center underline underline-offset-4 hover:no-underline", onDark ? "text-primary-foreground" : "")}>
          See my plan
        </Link>
      ) : null}
      {error ? <p role="alert" className="type-caption rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground">{error}</p> : null}
    </>
  )
}
