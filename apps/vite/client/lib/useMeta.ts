import { useEffect } from "react"
import { canonicalPath } from "@/lib/doors"
import { DEFAULT_IMAGE, SITE_URL, clip } from "@/lib/seoCore"

type Opts = { noindex?: boolean; path?: string }

function setMeta(attr: "name" | "property", key: string, value: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!tag) {
    tag = document.createElement("meta")
    tag.setAttribute(attr, key)
    document.head.appendChild(tag)
  }
  tag.content = value
}

/**
 * Sets the page title, meta description, canonical URL, Open Graph tags, robots and JSON-LD.
 * Canonical URLs always point at visitblackarizona.com so all three domains count as one site.
 */
export function useMeta(title: string, description?: string, jsonLd?: object | object[], opts: Opts = {}) {
  const ld = jsonLd ? JSON.stringify(Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : ""
  const { noindex = false, path } = opts
  useEffect(() => {
    document.title = title
    const url = `${SITE_URL}${path ?? canonicalPath(window.location.pathname)}`
    if (description) {
      setMeta("name", "description", clip(description, 160))
      setMeta("property", "og:description", clip(description, 200))
    }
    setMeta("property", "og:title", title)
    setMeta("property", "og:url", url)
    setMeta("property", "og:type", "website")
    setMeta("property", "og:image", `${SITE_URL}${DEFAULT_IMAGE}`)
    setMeta("name", "twitter:card", "summary_large_image")
    setMeta("name", "robots", noindex ? "noindex, follow" : "index, follow, max-image-preview:large")
    let canon = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canon) {
      canon = document.createElement("link")
      canon.rel = "canonical"
      document.head.appendChild(canon)
    }
    canon.href = url

    // Replace any JSON-LD from the static (prerendered) page with this page's data.
    document.head.querySelectorAll('script[type="application/ld+json"]').forEach((s) => s.remove())
    const scripts: HTMLScriptElement[] = []
    if (ld) {
      for (const item of JSON.parse(ld) as object[]) {
        const script = document.createElement("script")
        script.type = "application/ld+json"
        script.text = JSON.stringify(item)
        document.head.appendChild(script)
        scripts.push(script)
      }
    }
    const target = window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null
    if (target) requestAnimationFrame(() => target.scrollIntoView({ block: "start" }))
    else window.scrollTo(0, 0)
    return () => scripts.forEach((s) => s.remove())
  }, [title, description, ld, noindex, path])
}
