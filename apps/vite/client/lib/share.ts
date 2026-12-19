import { SITE_URL } from "@/lib/seoCore"

/** Opens the phone's own share sheet; where there isn't one, copies the link. */
export async function sharePage(title: string, path: string): Promise<"shared" | "copied" | "cancelled" | "failed"> {
  const url = `${SITE_URL}${path}`
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title, url })
      return "shared"
    } catch (err) {
      if ((err as Error).name === "AbortError") return "cancelled"
    }
  }
  try {
    await navigator.clipboard.writeText(url)
    return "copied"
  } catch {
    try {
      const box = document.createElement("textarea")
      box.value = url
      box.style.position = "fixed"
      box.style.opacity = "0"
      document.body.appendChild(box)
      box.select()
      const ok = document.execCommand("copy")
      box.remove()
      return ok ? "copied" : "failed"
    } catch {
      return "failed"
    }
  }
}
