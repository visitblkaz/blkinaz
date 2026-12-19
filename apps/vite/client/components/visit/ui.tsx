import { useRef, type KeyboardEvent, type ReactNode } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import type { AppIcon } from "@/lib/data"

/** Section heading: icon badge paired with its word. */
export function SectionHead({ id, icon: Icon, title, children }: { id: string; icon: AppIcon; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-ds-sm md:flex-row md:items-end md:justify-between md:gap-ds-xl">
      <div className="flex items-center gap-ds-md">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground md:h-16 md:w-16" aria-hidden="true">
          <Icon className="h-8 w-8 md:h-9 md:w-9" />
        </span>
        <h2 id={id} className="type-heading text-[32px] uppercase md:text-[48px]">{title}</h2>
      </div>
      {children ? <p className="type-body max-w-md text-muted-foreground">{children}</p> : null}
    </div>
  )
}

export type TabItem = { id: string; label: string; icon: AppIcon; hint?: string }

/** Row of icon + word tabs. Arrow keys, Home and End move between them. */
export function IconTabs({ items, value, onChange, label, idBase, className = "grid gap-ds-sm sm:grid-cols-2" }: { items: TabItem[]; value: string; onChange: (id: string) => void; label: string; idBase: string; className?: string }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = items.length - 1
    const next = e.key === "ArrowRight" || e.key === "ArrowDown" ? (i === last ? 0 : i + 1) : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (i === 0 ? last : i - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : -1
    if (next < 0) return
    e.preventDefault()
    onChange(items[next].id)
    refs.current[next]?.focus()
  }
  return (
    <div role="tablist" aria-label={label} className={className}>
      {items.map((t, i) => {
        const Icon = t.icon
        const selected = t.id === value
        return (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="tab"
            id={`${idBase}-tab-${t.id}`}
            aria-selected={selected}
            aria-controls={`${idBase}-panel`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(t.id)}
            onKeyDown={(e) => onKey(e, i)}
            className="group flex min-h-16 w-full items-center gap-ds-sm rounded-xl border-2 border-border bg-background px-ds-md py-ds-sm text-left transition-colors hover:border-foreground aria-selected:border-primary aria-selected:bg-primary aria-selected:text-primary-foreground"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-muted text-foreground transition-colors group-aria-selected:bg-accent group-aria-selected:text-accent-foreground" aria-hidden="true">
              <Icon className="h-6 w-6" />
            </span>
            <span className="min-w-0">
              <span className="type-label block text-[16px]">{t.label}</span>
              {t.hint ? <span className="type-caption block text-muted-foreground group-aria-selected:text-primary-foreground/75">{t.hint}</span> : null}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/** Swaps content in place with a short fade (none when reduced motion is on). */
export function FadeSwap({ swapKey, children, className = "" }: { swapKey: string; children: ReactNode; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <div className={className}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={swapKey} initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] as const }}>
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/** The detail layer for the selected tab. Fades in place; no motion when reduced motion is on. */
export function TabPanel({ idBase, active, children, className = "" }: { idBase: string; active: string; children: ReactNode; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <div role="tabpanel" id={`${idBase}-panel`} aria-labelledby={`${idBase}-tab-${active}`} tabIndex={0} className={className}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={active} initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] as const }}>
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
