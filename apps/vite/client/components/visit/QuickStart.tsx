import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { Baby, Church, ForkKnife, Scissors, Stethoscope } from "@phosphor-icons/react"
import type { AppIcon, Listing } from "@/lib/data"
import { dirPath, listingPath, listings } from "@/lib/data"
import { listingSource } from "@/components/visit/sources"
import { AddToPlan } from "@/components/AddToPlan"
import { placeItem } from "@/lib/myPlan"
import { dirCat } from "@/lib/data"
import { IconTabs, SectionHead, TabPanel } from "@/components/visit/ui"

type Panel = { id: string; title: string; icon: AppIcon; cats: string[]; links: { label: string; to: string }[] }

const panels: Panel[] = [
  { id: "faith", title: "Faith", icon: Church, cats: ["churches"], links: [{ label: "All churches", to: dirPath("churches") }] },
  { id: "food", title: "Food", icon: ForkKnife, cats: ["restaurants"], links: [{ label: "All restaurants", to: dirPath("restaurants") }] },
  { id: "hair", title: "Hair", icon: Scissors, cats: ["barbers", "hairstylists"], links: [{ label: "All barbers", to: dirPath("barbers") }, { label: "All hairstylists", to: dirPath("hairstylists") }] },
  { id: "health", title: "Health", icon: Stethoscope, cats: ["health"], links: [{ label: "All doctors & health", to: dirPath("health") }] },
  { id: "family", title: "Family", icon: Baby, cats: ["schools"], links: [{ label: "All schools", to: dirPath("schools") }, { label: "Things to do with kids", to: "/kids" }] },
]

/** Verified listings first, then most recently checked. */
const top = (cats: string[], n = 3): Listing[] =>
  listings
    .filter((l) => cats.includes(l.category))
    .sort((a, b) => Number(!!a.placeholder) - Number(!!b.placeholder) || b.lastVerified.localeCompare(a.lastVerified))
    .slice(0, n)

const countIn = (cats: string[]) => listings.filter((l) => cats.includes(l.category)).length

export function QuickStart() {
  const filled = panels.map((p) => ({ ...p, items: top(p.cats), n: countIn(p.cats) })).filter((p) => p.items.length > 0)
  const [sel, setSel] = useState(filled[0]?.id ?? "")
  if (!filled.length) return null
  const p = filled.find((x) => x.id === sel) ?? filled[0]
  const Icon = p.icon

  return (
    <section id="quick-start" aria-labelledby="quick-start-title" className="scroll-mt-28 border-t border-border py-ds-2xl md:py-ds-3xl">
      <SectionHead id="quick-start-title" icon={Church} title="Faith, food, hair, health, family">Pick one to see where to start.</SectionHead>
      <IconTabs
        idBase="qs"
        label="Faith, food, hair, health, family"
        value={p.id}
        onChange={setSel}
        className="mt-ds-xl grid gap-ds-sm sm:grid-cols-3 lg:grid-cols-5"
        items={filled.map((x) => ({ id: x.id, label: x.title, icon: x.icon, hint: `${x.n} listed` }))}
      />
      <TabPanel idBase="qs" active={p.id} className="mt-ds-lg rounded-xl border border-border p-ds-lg md:p-ds-xl">
        <div className="flex flex-wrap items-center justify-between gap-ds-md">
          <div className="flex items-center gap-ds-md">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-success text-success-foreground" aria-hidden="true"><Icon className="h-8 w-8" /></span>
            <h3 className="type-heading text-[28px] uppercase md:text-[36px]">{p.title}</h3>
          </div>
          <ul className="flex flex-wrap gap-ds-md">
            {p.links.map((k, i) => (
              <li key={k.to} data-index={i}>
                <Link to={k.to} className="type-label inline-flex min-h-12 items-center gap-ds-xs underline underline-offset-4 hover:no-underline">{k.label} <ArrowRight className="h-4 w-4" /></Link>
              </li>
            ))}
          </ul>
        </div>
        <ul className="mt-ds-lg grid gap-ds-md md:grid-cols-3 md:gap-ds-lg">
          {p.items.map((l, i) => (
            <li key={l.slug} data-index={i} className="flex flex-col rounded-lg bg-muted p-ds-md md:p-ds-lg">
              <Link to={listingPath(l)} className="type-body text-[19px] font-semibold underline-offset-4 hover:underline">{l.name}</Link>
              <p className="type-caption text-muted-foreground">{l.address ?? l.city}</p>
              <p className="type-body mt-ds-xs text-[15px]">{l.description}</p>
              {l.website && !l.placeholder ? (
                <a href={l.website} target="_blank" rel="noreferrer" className="type-caption mt-ds-xs inline-flex min-h-12 items-center gap-ds-xs underline underline-offset-4">Website <ArrowUpRight className="h-3 w-3" /></a>
              ) : null}
              <p className="type-mono mt-auto pt-ds-sm text-[12px] text-muted-foreground">{listingSource(l)}</p>
              <div className="mt-ds-sm border-t border-border pt-ds-xs">
                <AddToPlan item={placeItem(l, dirCat(l.category).label)} className="type-label inline-flex min-h-12 items-center gap-ds-xs rounded-full px-ds-sm hover:bg-background" />
              </div>
            </li>
          ))}
        </ul>
      </TabPanel>
    </section>
  )
}
