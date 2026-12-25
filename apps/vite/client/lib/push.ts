import { cities, citySlug, eventCategories } from "@/lib/data"
import { siteConfig } from "@/lib/siteConfig"

/* OneSignal Web Push — anonymous, no accounts. Visitors are tagged city_<slug>=1 and cat_<id>=1,
   so the webmaster can send to "Phoenix + Concerts" etc. from the OneSignal dashboard. */

type OneSignalApi = {
  init: (opts: Record<string, unknown>) => Promise<void>
  Notifications: { requestPermission: () => Promise<void>; permission: boolean }
  Slidedown: { promptPush: () => Promise<void> }
  User: { addTags: (t: Record<string, string>) => Promise<void>; removeTags: (k: string[]) => Promise<void> }
}
declare global {
  interface Window {
    OneSignalDeferred?: Array<(os: OneSignalApi) => void | Promise<void>>
  }
}

export const pushConfigured = Boolean(siteConfig.oneSignalAppId)
let loaded = false

function load() {
  if (loaded || !pushConfigured) return
  loaded = true
  window.OneSignalDeferred = window.OneSignalDeferred || []
  const s = document.createElement("script")
  s.src = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js"
  s.defer = true
  document.head.appendChild(s)
  window.OneSignalDeferred.push(async (OneSignal) => {
    await OneSignal.init({
      appId: siteConfig.oneSignalAppId,
      serviceWorkerPath: `${import.meta.env.BASE_URL}sw.js`.replace(/^\//, ""),
      serviceWorkerParam: { scope: import.meta.env.BASE_URL },
    })
  })
}

/**
 * Reminder for one event: asks permission and tags the visitor remind_<slug>=<date>, so the
 * webmaster can send "starts soon" alerts to that tag from OneSignal. Resolves true when it worked.
 */
export function remindPush(slug: string, date: string): Promise<boolean> {
  if (!pushConfigured) return Promise.resolve(false)
  load()
  return new Promise((resolve) => {
    window.OneSignalDeferred!.push(async (OneSignal) => {
      try {
        await OneSignal.Notifications.requestPermission()
        if (!OneSignal.Notifications.permission) return resolve(false)
        await OneSignal.User.addTags({ [`remind_${slug}`.slice(0, 120)]: date })
        resolve(true)
      } catch {
        resolve(false)
      }
    })
    window.setTimeout(() => resolve(false), 20000)
  })
}

/** Asks permission and saves the visitor's city/category tags. Resolves true when subscribed. */
export function subscribePush(prefs: { cities: string[]; categories: string[] }): Promise<boolean> {
  load()
  return new Promise((resolve) => {
    window.OneSignalDeferred!.push(async (OneSignal) => {
      try {
        // A slide-down prompt is configured for this app, so the native
        // permission prompt only follows the slide-down's Subscribe click.
        // Show the slide-down, then wait for the opt-in to land.
        try {
          await OneSignal.Slidedown.promptPush()
        } catch {
          await OneSignal.Notifications.requestPermission()
        }
        for (let i = 0; i < 45 && !OneSignal.Notifications.permission; i++) {
          await new Promise((r) => window.setTimeout(r, 1000))
        }
        const on: Record<string, string> = {}
        prefs.cities.forEach((c) => (on[`city_${citySlug(c)}`] = "1"))
        prefs.categories.forEach((c) => (on[`cat_${c}`] = "1"))
        const off = [...cities.map((c) => `city_${citySlug(c)}`), ...eventCategories.map((c) => `cat_${c.id}`)].filter((k) => !on[k])
        if (off.length) await OneSignal.User.removeTags(off)
        await OneSignal.User.addTags(on)
        resolve(OneSignal.Notifications.permission)
      } catch {
        resolve(false)
      }
    })
    window.setTimeout(() => resolve(false), 60000)
  })
}
