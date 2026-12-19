import { Link } from "react-router-dom"
import { ChevronDown } from "lucide-react"
import { Question } from "@phosphor-icons/react"
import { listings } from "@/lib/data"
import { faq } from "@/lib/visitGuide"
import { SectionHead } from "@/components/visit/ui"
import { ThisWeekPointer } from "@/components/visit/ThisWeekPointer"
import { directorySource } from "@/components/visit/sources"

const q = "type-heading flex min-h-14 cursor-pointer list-none items-center justify-between gap-ds-md py-ds-md text-[20px] md:text-[24px] [&::-webkit-details-marker]:hidden"

const inCats = (cats: string[]) => listings.filter((l) => cats.includes(l.category))
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

export function VisitFAQ() {
  if (!faq.length) return null
  const barbers = inCats(["barbers"])
  const stylists = inCats(["hairstylists"])
  const churches = inCats(["churches"])
  const counted = [...barbers, ...stylists, ...churches]
  const bestTime = faq.findIndex((f) => f.pointer === "thisweek")
  const splitAt = bestTime >= 0 ? bestTime : faq.length

  const item = (f: (typeof faq)[number], index: number) => (
    <details key={f.question} data-index={index} className="group">
      <summary className={q}>
        <span className="flex items-center gap-ds-md">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-muted group-open:bg-accent group-open:text-accent-foreground" aria-hidden="true"><Question className="h-6 w-6" /></span>
          {f.question}
        </span>
        <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="max-w-3xl space-y-ds-xs pb-ds-lg md:pl-[60px]">
        <p className="type-body">{f.answer}</p>
        {f.href ? <a href={f.href} className="type-label inline-flex min-h-12 items-center underline underline-offset-4">{f.hrefLabel || "More"}</a> : null}
        <p className="type-mono text-[12px] text-muted-foreground">{`Source: ${f.source}`}</p>
        {f.pointer === "thisweek" ? <div className="pt-ds-sm"><ThisWeekPointer /></div> : null}
      </div>
    </details>
  )

  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-28 border-t border-border py-ds-2xl md:py-ds-3xl">
      <SectionHead id="faq-title" icon={Question} title="Questions people ask" />
      <div className="mt-ds-xl divide-y divide-border border-y border-border">
        {faq.slice(0, splitAt).map((f, i) => item(f, i))}
        {counted.length ? (
          <details className="group">
            <summary className={q}>
              <span className="flex items-center gap-ds-md">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-muted group-open:bg-accent group-open:text-accent-foreground" aria-hidden="true"><Question className="h-6 w-6" /></span>
                Where do I find a Black barber, stylist or church?
              </span>
              <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="max-w-3xl space-y-ds-xs pb-ds-lg md:pl-[60px]">
              <p className="type-body">{`The directory lists ${plural(barbers.length, "barber", "barbers")}, ${plural(stylists.length, "stylist", "stylists")} and ${plural(churches.length, "church", "churches")}, sorted by city. The Faith and Hair tabs above show the latest ones.`}</p>
              <Link to="/visit#directory" className="type-label inline-flex min-h-12 items-center underline underline-offset-4">The directory</Link>
              <p className="type-mono text-[12px] text-muted-foreground">{directorySource(counted)}</p>
            </div>
          </details>
        ) : null}
        {faq.slice(splitAt).map((f, i) => item(f, splitAt + i))}
      </div>
    </section>
  )
}
