import { useEffect, useRef, useState, type ReactNode } from "react"
import { animate, motion, useInView, useReducedMotion } from "framer-motion"

const EASE = [0.16, 1, 0.3, 1] as const

/**
 * Tweens a number: counts up from 0 the first time it scrolls into view,
 * then glides from the old value to the new one whenever `target` changes.
 */
export function useTween<T extends HTMLElement = HTMLElement>(target: number, duration = 1.2) {
  const ref = useRef<T>(null)
  const inView = useInView(ref, { once: true, amount: 0.3 })
  const reduce = useReducedMotion()
  const [value, setValue] = useState(reduce ? target : 0)
  const from = useRef(reduce ? target : 0)

  useEffect(() => {
    if (reduce) {
      from.current = target
      setValue(target)
      return
    }
    if (!inView) return
    const controls = animate(from.current, target, {
      duration,
      ease: EASE,
      onUpdate: (v) => {
        from.current = v
        setValue(v)
      },
    })
    return () => controls.stop()
  }, [target, inView, reduce, duration])

  return { ref, value }
}

/**
 * A figure, always shown at its real value. Figures never count up or tween;
 * only the bars next to them animate.
 */
export function CountNumber({ value, format, className }: { value: number; format: (n: number) => string; className?: string; duration?: number }) {
  return <span className={className}>{format(value)}</span>
}

/** Animated horizontal bar: grows from 0 when it enters view and re-animates when `pct` changes. */
export function Bar({ pct, trackClassName, fillClassName, delay = 0, children }: { pct: number; trackClassName: string; fillClassName: string; delay?: number; children?: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.2 })
  const reduce = useReducedMotion()
  const width = `${Math.max(0, Math.min(100, pct))}%`
  return (
    <span ref={ref} className={trackClassName} aria-hidden="true">
      <motion.span
        className={`block h-full rounded-full ${fillClassName}`}
        initial={{ width: reduce ? width : "0%" }}
        animate={{ width: inView || reduce ? width : "0%" }}
        transition={reduce ? { duration: 0 } : { duration: 0.9, delay, ease: EASE }}
      />
      {children}
    </span>
  )
}
