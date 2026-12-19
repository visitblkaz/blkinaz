import { cities, listings } from "@/lib/data"

/**
 * Copy for the Visit Black Arizona hub, from apps/vite/data/visit-guide.json
 * (filled from the researched information pack). An entry only shows when it
 * has its text and a source. Places only: no events in this file.
 */
export type Sourced = { text: string; source: string; listing?: string }
export type CityNote = Sourced & { city: string }
export type Neighborhood = { name: string; area: string; points: Sourced[] }
export type GoodToKnow = { topic: string; points: Sourced[] }
export type Institution = Sourced & { name: string; city: string }
export type FaqItem = { question: string; answer: string; source: string; href?: string; hrefLabel?: string; pointer?: "thisweek" }
type VisitGuide = { cityNotes?: CityNote[]; neighborhoods?: Neighborhood[]; goodToKnow?: GoodToKnow[]; institutions?: Institution[]; faq?: FaqItem[] }

const files = import.meta.glob("../../data/visit-guide.json", { eager: true, import: "default" }) as Record<string, unknown>
const raw = (files["../../data/visit-guide.json"] as VisitGuide | undefined) ?? {}

const has = (...v: (string | undefined)[]) => v.every((s) => typeof s === "string" && s.trim().length > 0)
const sourced = (p: Sourced) => has(p.text, p.source)

export const cityNotes = (raw.cityNotes ?? []).filter((n) => has(n.city) && sourced(n))
export const neighborhoods = (raw.neighborhoods ?? []).map((n) => ({ ...n, points: (n.points ?? []).filter(sourced) })).filter((n) => has(n.name) && n.points.length)
export const goodToKnow = (raw.goodToKnow ?? []).map((g) => ({ ...g, points: (g.points ?? []).filter(sourced) })).filter((g) => has(g.topic) && g.points.length)
export const institutions = (raw.institutions ?? []).filter((i) => has(i.name, i.city) && sourced(i))
export const faq = (raw.faq ?? []).filter((f) => has(f.question, f.answer, f.source))

export const notesFor = (city: string) => cityNotes.filter((n) => n.city === city)
export const institutionsIn = (city: string) => institutions.filter((i) => i.city === city)

/** City guides show only once the city has a listing on the site. The porch uses the same count. */
export const guideCities = () => cities.filter((c) => listings.some((l) => l.city === c))
