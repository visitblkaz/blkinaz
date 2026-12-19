/**
 * BLK in AZ — Cloudflare Worker that gives each domain its own front door.
 *
 *   visitblackarizona.com       → main hub (served by GitHub Pages, untouched)
 *   thisweekinblackarizona.com  → This Week in Black Arizona events front door
 *   blkinaz.com (+ .org/.net…)  → BLK in AZ front porch (its own homepage, /porch)
 *
 * GitHub Pages serves only one custom domain (visitblackarizona.com, see public/CNAME), so this
 * Worker sits in front of the other two.
 *
 * Setup (Cloudflare dashboard):
 *  1. Workers & Pages → Create → Worker → paste this file → Deploy.
 *  2. Add routes:  thisweekinblackarizona.com/*  www.thisweekinblackarizona.com/*  blkinaz.com/*  www.blkinaz.com/*
 *     (one per short domain you own). Each domain needs a proxied (orange-cloud) DNS record,
 *     e.g. an AAAA record to 100:: — the Worker answers before it's used.
 *
 * THIS_WEEK_MODE:
 *  "proxy"    (default) The address bar keeps thisweekinblackarizona.com. "/" shows the weekly events
 *             dashboard and every other page works too. Each page's canonical link points to
 *             visitblackarizona.com, so Google counts it as one site, not duplicate content.
 *  "redirect" Sends visitors to visitblackarizona.com/events with a 301 redirect instead.
 */
const MAIN = "visitblackarizona.com"
const THIS_WEEK_MODE = "proxy"

export default {
  async fetch(request) {
    const url = new URL(request.url)
    const host = url.hostname.replace(/^www\./, "")

    // BLK in AZ front porch: blkinaz.com and family keep their address; "/" is the prerendered /porch page.
    if (host.startsWith("blkinaz.")) {
      if (url.hostname.startsWith("www.") || host !== "blkinaz.com") {
        return Response.redirect(`https://blkinaz.com${url.pathname}${url.search}`, 301)
      }
      const upstreamPath = url.pathname === "/" ? "/porch/" : url.pathname
      const res = await fetch(`https://${MAIN}${upstreamPath}${url.search}`, { method: request.method, headers: request.headers, redirect: "manual" })
      const loc = res.headers.get("location")
      if (loc && loc.includes(MAIN)) {
        const fixed = new Response(res.body, res)
        fixed.headers.set("location", loc.replace(`https://${MAIN}`, "https://blkinaz.com"))
        return fixed
      }
      return res
    }

    if (host === "thisweekinblackarizona.com") {
      if (url.hostname.startsWith("www.")) {
        return Response.redirect(`https://thisweekinblackarizona.com${url.pathname}${url.search}`, 301)
      }
      if (THIS_WEEK_MODE === "redirect") {
        const target = url.pathname === "/" ? "/events" : url.pathname
        return Response.redirect(`https://${MAIN}${target}${url.search}`, 301)
      }
      // Proxy: the front door "/" is the prerendered /events page; the app sees this host and
      // keeps showing the events dashboard at "/".
      const upstreamPath = url.pathname === "/" ? "/events/" : url.pathname
      const upstream = new URL(`https://${MAIN}${upstreamPath}${url.search}`)
      const res = await fetch(upstream.toString(), { method: request.method, headers: request.headers, redirect: "manual" })
      // Keep visitors on this domain if the origin redirects (e.g. a trailing slash).
      const loc = res.headers.get("location")
      if (loc && loc.includes(MAIN)) {
        const fixed = new Response(res.body, res)
        fixed.headers.set("location", loc.replace(`https://${MAIN}`, "https://thisweekinblackarizona.com"))
        return fixed
      }
      return res
    }

    return fetch(request)
  },
}
