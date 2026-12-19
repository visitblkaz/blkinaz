import { useEffect } from "react"
import { useLocation } from "react-router-dom"
import { siteConfig } from "@/lib/siteConfig"

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

const id = siteConfig.gaMeasurementId
let started = false

function start() {
  if (started || !id) return
  started = true
  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }
  window.gtag("js", new Date())
  window.gtag("config", id, { send_page_view: false, anonymize_ip: true })
  const s = document.createElement("script")
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`
  document.head.appendChild(s)
}

/** Google Analytics 4 page views for every route change (skips the webmaster area). */
export function Analytics() {
  const { pathname, search } = useLocation()
  useEffect(() => {
    if (!id || pathname.startsWith("/admin")) return
    start()
    const t = window.setTimeout(() => {
      window.gtag?.("event", "page_view", { page_path: pathname + search, page_title: document.title, page_location: window.location.href })
    }, 50)
    return () => window.clearTimeout(t)
  }, [pathname, search])
  return null
}
