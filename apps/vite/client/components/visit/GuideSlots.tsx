import { useState } from "react"
import { Link } from "react-router-dom"
import { AirplaneTilt, Bank, BookOpen, Buildings, CaretDown, Church, GraduationCap, HouseLine, Info, Lightbulb, MapPin, MaskHappy, Mountains, Newspaper, SunHorizon, Train, Tree } from "@phosphor-icons/react"
import { dirCat, listingPath, listings, type AppIcon } from "@/lib/data"
import { goodToKnow, institutions, neighborhoods, type Sourced } from "@/lib/visitGuide"
import { IconTabs, SectionHead, TabPanel } from "@/components/visit/ui"
import { AddToPlan } from "@/components/AddToPlan"
import { placeItem, spotItem } from "@/lib/myPlan"

/** One fact with its source line underneath. */
export function Fact({ p, className = "" }: { p: Sourced; className?: string }) {
  const l = p.listing ? listings.find((x) => x.slug === p.listing) : undefined
  return (
    <li className={className}>
      <p className="type-body">{p.text}</p>
      {p.listing ? <Link to={listingPath({ slug: p.listing })} className="type-label inline-flex min-h-12 items-center underline underline-offset-4 hover:no-underline">See the listing</Link> : null}
      {l ? <AddToPlan item={placeItem(l, dirCat(l.category).label)} className="type-label inline-flex min-h-12 items-center gap-ds-xs rounded-full px-ds-sm hover:bg-background aria-pressed:text-success" /> : null}
      <p className="type-mono text-[12px] text-muted-foreground">{`Source: ${p.source}`}</p>
    </li>
  )
}

const pickIcon = (name: string, map: [RegExp, AppIcon][], fallback: AppIcon) => map.find(([re]) => re.test(name))?.[1] ?? fallback

/* ---------------- Neighborhoods ---------------- */

const hoodIcons: [RegExp, AppIcon][] = [[/Jefferson|corridor/i, Buildings], [/Laveen/i, Tree], [/Mountain/i, Mountains], [/Chandler|Gilbert/i, HouseLine], [/West/i, SunHorizon], [/Dunbar/i, BookOpen]]

export function Neighborhoods() {
  const [sel, setSel] = useState(neighborhoods[0]?.name ?? "")
  if (!neighborhoods.length) return null
  const n = neighborhoods.find((x) => x.name === sel) ?? neighborhoods[0]
  const Icon = pickIcon(n.name, hoodIcons, MapPin)
  return (
    <section id="neighborhoods" aria-labelledby="neighborhoods-title" className="scroll-mt-28 border-t border-border py-ds-2xl md:py-ds-3xl">
      <SectionHead id="neighborhoods-title" icon={MapPin} title="Neighborhoods & where to stay">Pick an area to see what it's like.</SectionHead>
      <div className="mt-ds-xl grid gap-ds-lg lg:grid-cols-[380px_1fr] lg:gap-ds-xl">
        <IconTabs
          idBase="hood"
          label="Neighborhoods"
          value={n.name}
          onChange={setSel}
          className="grid content-start gap-ds-sm sm:grid-cols-2 lg:grid-cols-1"
          items={neighborhoods.map((x) => ({ id: x.name, label: x.name, hint: x.area, icon: pickIcon(x.name, hoodIcons, MapPin) }))}
        />
        <TabPanel idBase="hood" active={n.name} className="rounded-xl border border-border p-ds-lg md:p-ds-xl">
          <div className="flex items-center gap-ds-md">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-success text-success-foreground" aria-hidden="true"><Icon className="h-8 w-8" /></span>
            <div>
              <h3 className="type-heading text-[28px] uppercase md:text-[36px]">{n.name}</h3>
              <p className="type-label text-muted-foreground">{n.area}</p>
            </div>
          </div>
          <div className="mt-ds-md">
            <AddToPlan item={spotItem({ id: `hood-${n.name}`, title: n.name, sub: `Neighborhood · ${n.area}` })} className="ds-button ds-button-secondary min-h-12 px-ds-lg hover:bg-primary hover:text-primary-foreground aria-pressed:border-success" />
          </div>
          <ul className="mt-ds-lg grid gap-ds-lg md:grid-cols-2">
            {n.points.map((p, i) => (
              <Fact key={i} p={p} className="rounded-lg bg-muted p-ds-md md:p-ds-lg" />
            ))}
          </ul>
        </TabPanel>
      </div>
    </section>
  )
}

/* ---------------- Good to know (the heat has its own explorer) ---------------- */

const topicIcons: [RegExp, AppIcon][] = [[/fly|air|sky/i, AirplaneTilt], [/around|rail|transit/i, Train], [/college/i, GraduationCap]]

export function GoodToKnow() {
  const topics = goodToKnow.filter((g) => !/heat/i.test(g.topic))
  const [sel, setSel] = useState(topics[0]?.topic ?? "")
  if (!topics.length) return null
  const g = topics.find((x) => x.topic === sel) ?? topics[0]
  const Icon = pickIcon(g.topic, topicIcons, Info)
  return (
    <section id="good-to-know" aria-labelledby="good-to-know-title" className="scroll-mt-28 border-t border-border py-ds-2xl md:py-ds-3xl">
      <SectionHead id="good-to-know-title" icon={Lightbulb} title="Good to know before you come" />
      <IconTabs
        idBase="gtk"
        label="Good to know"
        value={g.topic}
        onChange={setSel}
        className="mt-ds-xl grid gap-ds-sm sm:grid-cols-3"
        items={topics.map((x) => ({ id: x.topic, label: x.topic, icon: pickIcon(x.topic, topicIcons, Info) }))}
      />
      <TabPanel idBase="gtk" active={g.topic} className="mt-ds-lg rounded-xl bg-muted p-ds-lg md:p-ds-xl">
        <div className="flex items-center gap-ds-md">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground" aria-hidden="true"><Icon className="h-8 w-8" /></span>
          <h3 className="type-heading text-[28px] uppercase md:text-[36px]">{g.topic}</h3>
        </div>
        <ul className="mt-ds-lg grid gap-ds-lg md:grid-cols-3">
          {g.points.map((p, i) => (
            <Fact key={i} p={p} className="rounded-lg bg-background p-ds-md md:p-ds-lg" />
          ))}
        </ul>
      </TabPanel>
    </section>
  )
}

/* ---------------- History & culture ---------------- */

const instIcons: [RegExp, AppIcon][] = [[/Church/i, Church], [/Museum|Carver/i, Bank], [/Informant/i, Newspaper], [/Theatre/i, MaskHappy], [/Dunbar/i, BookOpen]]

export function Institutions() {
  const [open, setOpen] = useState<string | null>(null)
  if (!institutions.length) return null
  return (
    <section id="history" aria-labelledby="history-title" className="scroll-mt-28 border-t border-border py-ds-2xl md:py-ds-3xl">
      <SectionHead id="history-title" icon={Bank} title="History & culture">Tap a place to read its story.</SectionHead>
      <ul className="mt-ds-xl grid items-start gap-ds-md md:grid-cols-2 xl:grid-cols-4 xl:gap-ds-lg">
        {institutions.map((inst, index) => {
          const Icon = pickIcon(inst.name, instIcons, Bank)
          const isOpen = open === inst.name
          const id = `inst-${index}`
          return (
            <li key={inst.name} data-index={index} data-open={isOpen} className="rounded-xl border-2 border-border transition-colors data-[open=true]:border-primary">
              <button type="button" aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(isOpen ? null : inst.name)} className="group flex min-h-20 w-full items-center gap-ds-md p-ds-lg text-left">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-muted group-aria-expanded:bg-accent group-aria-expanded:text-accent-foreground" aria-hidden="true"><Icon className="h-7 w-7" /></span>
                <span className="min-w-0 flex-1">
                  <span className="type-label block text-muted-foreground">{inst.city}</span>
                  <span className="type-heading block text-[20px]">{inst.name}</span>
                </span>
                <CaretDown className="h-5 w-5 shrink-0 transition-transform group-aria-expanded:rotate-180" aria-hidden="true" />
              </button>
              <div id={id} hidden={!isOpen} className="border-t border-border px-ds-lg pb-ds-lg pt-ds-md">
                <p className="type-body">{inst.text}</p>
                <div className="mt-ds-sm flex flex-wrap items-center gap-ds-md">
                  <AddToPlan item={{ ...spotItem({ id: `history-${index}`, title: inst.name, sub: `History & culture · ${inst.city}` }), to: inst.listing ? listingPath({ slug: inst.listing }) : undefined }} className="ds-button ds-button-primary min-h-12 px-ds-lg" />
                  {inst.listing ? <Link to={listingPath({ slug: inst.listing })} className="type-label inline-flex min-h-12 items-center underline underline-offset-4 hover:no-underline">See the listing</Link> : null}
                </div>
                <p className="type-mono mt-ds-sm text-[12px] text-muted-foreground">{`Source: ${inst.source}`}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
