import { useCallback, useEffect, useState } from "react"
import { content, current, startMinutes, todayISO, type EventItem } from "@/lib/data"
import { SITE_URL, eventPath, to24 } from "@/lib/seoCore"

/* ================================================================== */
/* Digest companion: the passport and bingo card.                      */
/* Everything is stored on the visitor's own device (localStorage).    */
/* No accounts, nothing is uploaded anywhere.                          */
/* ================================================================== */

const monthOf = (iso: string) => iso.slice(0, 7)

/** This calendar month if it has events, otherwise the digest's month, otherwise the latest month with events. */
export function companionMonth(): string {
  const all = current.events.filter((e) => e.date)
  const now = monthOf(todayISO())
  if (all.some((e) => monthOf(e.date) === now)) return now
  if (/^\d{4}-\d{2}$/.test(content.digestMonth) && all.some((e) => monthOf(e.date) === content.digestMonth)) return content.digestMonth
  const months = Array.from(new Set(all.map((e) => monthOf(e.date)))).sort()
  return months.filter((m) => m <= now).pop() ?? months[0] ?? now
}

/** Every event in the month from the data files, including ones that already happened. */
export const monthEvents = (month: string): EventItem[] =>
  current.events.filter((e) => monthOf(e.date) === month).sort((a, b) => a.date.localeCompare(b.date) || startMinutes(a.start) - startMinutes(b.start))

export const monthTitle = (month: string) => new Date(`${month}-15T12:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })
export const shortDay = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })

/* ---------------- Saved on this device ---------------- */

const FULL = "Your phone is out of room for photos here. Take one or two photos off and try again."

/** State saved to localStorage. The setter refuses the change (and says why) if the device is out of room. */
export function useDeviceState<T>(key: string, initial: () => T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? (JSON.parse(raw) as T) : initial()
    } catch {
      return initial()
    }
  })
  const [error, setError] = useState("")

  const update = useCallback(
    (fn: (prev: T) => T) => {
      setValue((prev) => {
        const next = fn(prev)
        try {
          localStorage.setItem(key, JSON.stringify(next))
          setError("")
          return next
        } catch {
          setError(FULL)
          return prev
        }
      })
    },
    [key],
  )

  // Save the starting value once so it survives a reload (e.g. the shuffled bingo order).
  useEffect(() => {
    try {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* ignore */
    }
  }, [key, value])

  return [value, update, error, setError] as const
}

/* ---------------- My plan (events the visitor is going to) ---------------- */


const icsDate = (date: string, time: string) => `${date.replace(/-/g, "")}T${to24(time).replace(":", "")}00`
const icsText = (s: string) => s.replace(/\\/g, "\\\\").replace(/[,;]/g, (m) => `\\${m}`).replace(/\n/g, "\\n")

/** Downloads a calendar file with the given events (works with Apple, Google and Outlook calendars). */
export function downloadCalendar(list: EventItem[], fileName: string, alarmMinutes?: number) {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//BLK in AZ//EN", "CALSCALE:GREGORIAN"]
  for (const e of list) {
    const page = `${SITE_URL}${eventPath(e)}`
    const start = icsDate(e.date, e.start)
    let end = e.end ? icsDate(e.date, e.end) : ""
    if (!end || end <= start) {
      const d = new Date(`${e.date}T${to24(e.start)}:00`)
      d.setHours(d.getHours() + 2)
      end = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}00`
    }
    let dtStart = `DTSTART;TZID=America/Phoenix:${start}`
    let dtEnd = `DTEND;TZID=America/Phoenix:${end}`
    if (!e.start) {
      const next = new Date(`${e.date}T00:00:00`)
      next.setDate(next.getDate() + 1)
      const stamp = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`
      dtStart = `DTSTART;VALUE=DATE:${e.date.replace(/-/g, "")}`
      dtEnd = `DTEND;VALUE=DATE:${stamp(next)}`
    }
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.slug}@blkinaz.com`,
      dtStart,
      dtEnd,
      `SUMMARY:${icsText(e.title)}`,
      `LOCATION:${icsText(`${e.venue}, ${e.address}`)}`,
      `DESCRIPTION:${icsText(`${e.description}\n\nDetails: ${page}${e.link ? `\nSource: ${e.link}` : ""}`)}`,
      `URL:${page}`,
      ...(alarmMinutes ? ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsText(e.title)}`, `TRIGGER:-PT${alarmMinutes}M`, "END:VALARM"] : []),
      "END:VEVENT",
    )
  }
  lines.push("END:VCALENDAR")
  const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar" }))
  const a = document.createElement("a")
  a.href = url
  a.download = fileName
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

/* ---------------- Photos ---------------- */

/** Shrinks a photo so it fits on the device: longest side `max` px, JPEG. */
export function shrinkPhoto(file: File, max = 560): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height))
      const canvas = document.createElement("canvas")
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL("image/jpeg", 0.72))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error("That file didn't open as a photo. Try a different one."))
    }
    img.src = url
  })
}

export const loadImage = (src: string) =>
  new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })

/* ---------------- Drawing the share picture ---------------- */

/** Theme colors from the design system, read at draw time so the picture matches the site. */
export function themeColors() {
  const css = getComputedStyle(document.documentElement)
  const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback
  return {
    ink: v("--foreground", "black"),
    paper: v("--background", "white"),
    muted: v("--muted", "whitesmoke"),
    mutedInk: v("--muted-foreground", "gray"),
    gold: v("--accent", "goldenrod"),
    goldInk: v("--accent-foreground", "black"),
    green: v("--success", "seagreen"),
    greenInk: v("--success-foreground", "white"),
    line: v("--border", "lightgray"),
  }
}

export const DISPLAY_FONT = "acumin-pro-condensed, sans-serif"
export const BODY_FONT = "acumin-pro, sans-serif"

/** Draws `img` to fill the box, cropping the overflow (like object-fit: cover). */
export function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const s = Math.max(w / img.width, h / img.height)
  const sw = w / s
  const sh = h / s
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h)
}

/** Wraps text into at most `maxLines` lines, adding … when it runs over. Returns the lines. */
export function wrapLines(ctx: CanvasRenderingContext2D, text: string, width: number, maxLines: number) {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let line = ""
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width <= width || !line) line = test
    else {
      lines.push(line)
      line = w
    }
  }
  if (line) lines.push(line)
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines)
    let last = kept[maxLines - 1]
    while (ctx.measureText(`${last}…`).width > width && last.length) last = last.slice(0, -1)
    kept[maxLines - 1] = `${last.trimEnd()}…`
    return kept
  }
  return lines
}

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/** Opens the phone's share sheet with the picture, or downloads it where sharing isn't available. */
export async function sharePicture(canvas: HTMLCanvasElement, fileName: string, title: string): Promise<"shared" | "saved"> {
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"))
  if (!blob) throw new Error("Couldn't make the picture. Try again.")
  const file = new File([blob], fileName, { type: "image/png" })
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean }
  if (nav.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title })
      return "shared"
    } catch (e) {
      if ((e as Error).name === "AbortError") return "shared"
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = fileName
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
  return "saved"
}
