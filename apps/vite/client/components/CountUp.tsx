import { useEffect, useRef, useState } from "react"

/** Counts up from 0 once the number scrolls into view. Respects reduced motion. */
export function useCountUp<T extends HTMLElement = HTMLElement>(target: number, duration = 1600) {
  const ref = useRef<T>(null)
  const [value, setValue] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(target)
      return
    }
    let raf = 0
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        const start = performance.now()
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration)
          const eased = 1 - Math.pow(1 - t, 4)
          setValue(target * eased)
          if (t < 1) raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
      },
      { threshold: 0.3 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [target, duration])

  return { ref, value }
}

export function formatStat(value: number, target: number, format: "number" | "percent") {
  if (format === "percent") {
    const decimals = Number.isInteger(target) ? 0 : 1
    return `${value.toFixed(decimals)}%`
  }
  return Math.round(value).toLocaleString("en-US")
}
