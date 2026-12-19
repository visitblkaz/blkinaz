import { Link } from "react-router-dom"
import { Shell } from "@/components/Shell"
import { useMeta } from "@/lib/useMeta"

export default function NotFound() {
  useMeta("Page not found | BLK in AZ", "We couldn't find that page.", undefined, { noindex: true })
  return (
    <Shell>
      <main className="mx-auto flex max-w-[1600px] flex-col items-start gap-ds-md px-ds-md py-ds-2xl md:px-ds-xl">
        <p className="type-mono text-muted-foreground">404</p>
        <h1 className="type-display text-[56px] uppercase md:text-[104px]">We can't find that page</h1>
        <p className="type-body max-w-xl text-[20px] text-muted-foreground">The link might be old, or the event might be over.</p>
        <div className="flex flex-wrap gap-ds-sm">
          <Link to="/events" className="ds-button ds-button-primary min-h-12">See what's on</Link>
          <Link to="/search" className="ds-button ds-button-secondary min-h-12 hover:bg-primary hover:text-primary-foreground">Search</Link>
        </div>
      </main>
    </Shell>
  )
}
