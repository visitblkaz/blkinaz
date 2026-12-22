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

/** Public line only: when the links were checked. The vetting notes in
 *  l.source stay in the data for the webmaster; they never render. */
export const listingSource = (l: Pick<Listing, "lastVerified" | "placeholder">) =>
  l.placeholder ? "Sample listing — not for launch" : `Links checked ${checkedOn(l.lastVerified)}`

/** Source label for counts taken from the directory as a whole. */
export const directorySource = (list: Listing[] = listings) => {
  const latest = list.map((l) => l.lastVerified).filter(Boolean).sort().pop()
  return `Source: BLK in AZ directory listings${latest ? `, last checked ${checkedOn(latest)}` : ""}`
}

/** "Phoenix, Tempe and Tucson" */
export const andList = (items: string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`
