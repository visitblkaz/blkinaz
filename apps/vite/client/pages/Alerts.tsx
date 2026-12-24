import { useEffect, useState } from "react"
import { BellRing, Check, Share, Smartphone } from "lucide-react"
import { Shell } from "@/components/Shell"
import { EmailSignup } from "@/components/EmailSignup"
import { cities, eventCategories } from "@/lib/data"
import { useMeta } from "@/lib/useMeta"
import { pushConfigured, subscribePush } from "@/lib/push"

type Prefs = { cities: string[]; categories: string[] }
const KEY = "blkinaz-alert-prefs"
type InstallEvent = Event & { prompt: () => Promise<void> }

export default function Alerts() {
  useMeta("Alerts | BLK in AZ", "Get alerts by city and category and add BLK in AZ to your home screen.")
  const [prefs, setPrefs] = useState<Prefs>(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? "") as Prefs
    } catch {
      return { cities: ["Phoenix"], categories: ["concerts", "community"] }
    }
  })
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">(typeof Notification === "undefined" ? "unsupported" : Notification.permission)
  const [installEvt, setInstallEvt] = useState<InstallEvent | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const h = (e: Event) => {
      e.preventDefault()
      setInstallEvt(e as InstallEvent)
    }
    window.addEventListener("beforeinstallprompt", h)
    return () => window.removeEventListener("beforeinstallprompt", h)
  }, [])

  const toggle = (key: keyof Prefs, value: string) => {
    setSaved(false)
    setPrefs((p) => ({ ...p, [key]: p[key].includes(value) ? p[key].filter((v) => v !== value) : [...p[key], value] }))
  }

  const enable = async () => {
    localStorage.setItem(KEY, JSON.stringify(prefs))
    setSaved(true)
    if (permission === "unsupported") return
    if (pushConfigured) {
      await subscribePush(prefs)
      setPermission(Notification.permission)
      return
    }
    const result = await Notification.requestPermission()
    setPermission(result)
    if (result === "granted" && "serviceWorker" in navigator) {
      const existing = await navigator.serviceWorker.getRegistration()
      if (!existing) await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)
      const reg = await navigator.serviceWorker.ready
      await reg.showNotification("Your BLK in AZ alerts are on", { body: `${prefs.categories.length} categories · ${prefs.cities.length} cities`, icon: `${import.meta.env.BASE_URL}favicon-192.png` })
    }
  }

  return (
    <Shell>
      <main className="mx-auto max-w-[1600px] px-ds-md md:px-ds-xl">
        <header className="py-ds-xl md:py-ds-2xl">
          <h1 className="type-display text-[56px] uppercase md:text-[112px]">Hear it first</h1>
          <p className="type-body mt-ds-md max-w-2xl text-[20px]">Pick your cities and the kinds of events you care about.</p>
        </header>

        <div className="grid gap-ds-lg border-t border-border py-ds-2xl md:py-ds-3xl lg:grid-cols-12 lg:gap-ds-xl">
          <section aria-labelledby="push-title" className="rounded-xl border border-border p-ds-lg md:p-ds-xl lg:col-span-7">
            <h2 id="push-title" className="type-heading flex items-center gap-ds-sm text-[32px] uppercase"><BellRing className="h-7 w-7" /> Push alerts</h2>

            <h3 className="type-label mt-ds-xl uppercase text-muted-foreground">Categories</h3>
            <ul className="mt-ds-sm grid grid-cols-2 gap-ds-sm md:grid-cols-4">
              {eventCategories.map((c, index) => {
                const Icon = c.icon
                const on = prefs.categories.includes(c.id)
                return (
                  <li key={c.id} data-index={index}>
                    <button type="button" aria-pressed={on} onClick={() => toggle("categories", c.id)} className="type-label flex min-h-14 w-full items-center gap-ds-sm rounded-lg border border-border px-ds-md hover:border-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">
                      <Icon className="h-5 w-5" strokeWidth={1.75} /> {c.label}
                    </button>
                  </li>
                )
              })}
            </ul>

            <h3 className="type-label mt-ds-xl uppercase text-muted-foreground">Cities</h3>
            <ul className="mt-ds-sm flex flex-wrap gap-ds-sm">
              {cities.map((c, index) => (
                <li key={c} data-index={index}>
                  <button type="button" aria-pressed={prefs.cities.includes(c)} onClick={() => toggle("cities", c)} className="type-label min-h-12 rounded-full border border-border px-ds-lg hover:border-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">{c}</button>
                </li>
              ))}
            </ul>

            <div className="mt-ds-xl flex flex-wrap items-center gap-ds-md border-t border-border pt-ds-lg">
              <button type="button" onClick={enable} disabled={!prefs.categories.length || !prefs.cities.length} className="ds-button ds-button-primary min-h-12 px-ds-lg">Turn on alerts</button>
              {saved ? <p className="type-label flex items-center gap-ds-xs" role="status"><Check className="h-4 w-4" /> Saved{permission === "granted" ? " · notifications allowed" : permission === "denied" ? " · notifications blocked in browser settings" : ""}</p> : null}
            </div>
            <p className="type-caption mt-ds-md text-muted-foreground">On iPhone, add BLK in AZ to your home screen first.</p>
          </section>

          <div className="flex flex-col gap-ds-lg lg:col-span-5">
            <section id="install" aria-labelledby="install-title" className="scroll-mt-28 rounded-xl bg-muted p-ds-lg md:p-ds-xl">
              <h2 id="install-title" className="type-heading flex items-center gap-ds-sm text-[32px] uppercase"><Smartphone className="h-7 w-7" /> Add it to your home screen</h2>
              {installEvt ? (
                <button type="button" onClick={() => installEvt.prompt()} className="ds-button ds-button-primary mt-ds-lg min-h-12 px-ds-lg">Install BLK in AZ</button>
              ) : null}
              <ol className="mt-ds-lg space-y-ds-md">
                <li className="type-body flex gap-ds-md"><span className="type-mono flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">1</span> iPhone: tap <Share className="inline h-4 w-4" /> Share in Safari.</li>
                <li className="type-body flex gap-ds-md"><span className="type-mono flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">2</span> Choose “Add to Home Screen.”</li>
                <li className="type-body flex gap-ds-md"><span className="type-mono flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">3</span> Android: tap the menu, then “Install app.”</li>
              </ol>
            </section>
            <EmailSignup />
          </div>
        </div>
      </main>
    </Shell>
  )
}
