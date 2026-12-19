import type { Listing } from "@/lib/data"
import { listings } from "@/lib/data"

export const checkedOn = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })

/** "pilgrimrestphx.org" */
export const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

/** "Source: Official website · links checked Dec 19, 2026", or the sample flag. */
export const listingSource = (l: Pick<Listing, "source" | "lastVerified" | "placeholder">) =>
  l.placeholder ? "Sample listing — not for launch" : `Source: ${l.source} · links checked ${checkedOn(l.lastVerified)}`

/** Source label for counts taken from the directory as a whole. */
export const directorySource = (list: Listing[] = listings) => {
  const latest = list.map((l) => l.lastVerified).filter(Boolean).sort().pop()
  const sample = list.some((l) => l.placeholder) ? " (includes sample listings)" : ""
  return `Source: BLK in AZ directory listings${latest ? `, last checked ${checkedOn(latest)}` : ""}${sample}`
}

/** "Phoenix, Tempe and Tucson" */
export const andList = (items: string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`
