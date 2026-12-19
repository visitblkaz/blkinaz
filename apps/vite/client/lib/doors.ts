/**
 * Three doors, one site, three different jobs.
 *  - visitblackarizona.com      → Visit Black Arizona: the TOURISM site (visitors & newcomers)   path "/"
 *  - thisweekinblackarizona.com → This Week in Black Arizona: the EVENTS front door              path "/events"
 *  - blkinaz.com (+ family)     → BLK in AZ: the FRONT PORCH that points people where they're going  path "/porch"
 * In production the Cloudflare Worker in deploy/cloudflare-worker.js proxies the two extra domains;
 * the app reads the host to decide what "/" shows. Add ?door=porch|thisweek|hub to preview a door anywhere.
 */
export type Door = "hub" | "thisweek" | "porch"

export const DOMAINS = {
  hub: "visitblackarizona.com",
  thisweek: "thisweekinblackarizona.com",
  porch: "blkinaz.com",
} as const

/** In-app path of each door's homepage when you're not on that door's own domain. */
export const DOOR_PATH: Record<Door, string> = { hub: "/", thisweek: "/events", porch: "/porch" }

const KEY = "blkinaz-door"
const isDoor = (v: string | null): v is Door => v === "hub" || v === "thisweek" || v === "porch"

function hostDoor(): Door | null {
  if (typeof window === "undefined") return null
  const host = window.location.hostname.replace(/^www\./, "")
  if (host.includes("thisweekinblackarizona")) return "thisweek"
  if (host.includes("visitblackarizona")) return "hub"
  if (host.startsWith("blkinaz.")) return "porch"
  return null
}

/** True when the site is served from one of the real door domains (not a preview or staging URL). */
export const onDoorDomain = hostDoor() !== null

export function detectDoor(): Door {
  const fromHost = hostDoor()
  if (fromHost) return fromHost
  if (typeof window === "undefined") return "hub"
  // Preview / staging: ?door=porch|thisweek|hub, remembered for this browser tab.
  const q = new URLSearchParams(window.location.search).get("door")
  if (isDoor(q)) {
    try {
      sessionStorage.setItem(KEY, q)
    } catch {
      /* ignore */
    }
    return q
  }
  try {
    const saved = sessionStorage.getItem(KEY)
    return isDoor(saved) ? saved : "hub"
  } catch {
    return "hub"
  }
}

export const door: Door = detectDoor()

/**
 * Where a link to another door should go. On the real domains it crosses to that domain;
 * in previews it stays inside the app.
 */
export function doorHref(target: Door): { internal: boolean; to: string } {
  if (target === door) return { internal: true, to: "/" }
  if (onDoorDomain) return { internal: false, to: `https://${DOMAINS[target]}/` }
  return { internal: true, to: target === "hub" && door !== "hub" ? "/hub" : DOOR_PATH[target] }
}

/** Canonical path for search engines: each door's "/" maps to its own page on the main domain. */
export const canonicalPath = (pathname: string) => {
  const root = pathname === "/" || pathname === ""
  if (root && door === "thisweek") return "/events"
  if (root && door === "porch") return "/porch"
  return pathname
}
