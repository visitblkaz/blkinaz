import { useState } from "react"
import { ShareNetwork } from "@phosphor-icons/react"
import { sharePage } from "@/lib/share"

/** Share button: the phone's own share sheet, or copy the link where there isn't one. */
export function ShareButton({ title, path }: { title: string; path: string }) {
  const [note, setNote] = useState("")
  const share = async () => {
    setNote("")
    const how = await sharePage(title, path)
    if (how === "copied") setNote("Link copied. Paste it anywhere.")
    if (how === "failed") setNote("Couldn't copy the link.")
  }
  return (
    <div className="flex flex-col gap-ds-xs">
      <button type="button" onClick={share} className="ds-button ds-button-secondary min-h-12 w-full hover:bg-primary hover:text-primary-foreground">
        <ShareNetwork className="h-5 w-5" />
        Share
      </button>
      <p aria-live="polite" className="type-caption text-muted-foreground empty:hidden">{note}</p>
    </div>
  )
}
