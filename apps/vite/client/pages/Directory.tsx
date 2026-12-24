import { Shell } from "@/components/Shell"
import { DirectoryBrowser } from "@/components/DirectoryBrowser"
import { cities, listings } from "@/lib/data"
import { SITE_NAME, breadcrumbJsonLd } from "@/lib/seoCore"
import { useMeta } from "@/lib/useMeta"
import { seo } from "@/lib/seoCore"

/** /directory — the full directory, open to anyone. */
export default function Directory() {
  const meta = seo.directory()
  useMeta(meta.title, meta.description, [breadcrumbJsonLd([[SITE_NAME, "/"], ["Directory", "/directory"]])], { path: meta.path })

  return (
    <Shell>
      <main className="mx-auto max-w-[1600px] px-ds-md pt-ds-xl md:px-ds-xl">
        <header className="grid gap-ds-md border-b-2 border-foreground pb-ds-xl lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="type-label uppercase text-muted-foreground">The directory</p>
            <h1 className="type-display mt-ds-sm text-[48px] uppercase md:text-[104px]">Every listing</h1>
          </div>
          <div className="lg:col-span-4">
            <p className="type-body text-[18px] md:text-[20px]">Every place we list across Arizona, in one place — whether you have lived here all your life, landed last week, or are just passing through.</p>
            <p className="type-mono mt-ds-sm text-[12px] text-muted-foreground">{`${listings.length} places · ${cities.length} cities`}</p>
          </div>
        </header>

        <div className="py-ds-xl">
          <DirectoryBrowser />
        </div>
      </main>
    </Shell>
  )
}
