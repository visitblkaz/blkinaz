import { useRef, useState, type ChangeEvent } from "react"
import { Camera } from "lucide-react"
import { shrinkPhoto } from "@/lib/companion"

/** "Add a photo" button. The photo is shrunk and handed back as a data URL; it never leaves the device. */
export function PhotoButton({ label, onPhoto, onError, className }: { label: string; onPhoto: (dataUrl: string) => void; onError: (msg: string) => void; className: string }) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    setBusy(true)
    try {
      onPhoto(await shrinkPhoto(file))
    } catch (err) {
      onError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <input ref={input} type="file" accept="image/*" onChange={pick} className="sr-only" tabIndex={-1} aria-hidden="true" />
      <button type="button" disabled={busy} onClick={() => input.current?.click()} className={className}>
        <Camera className="h-4 w-4" />
        {busy ? "Adding…" : label}
      </button>
    </>
  )
}
