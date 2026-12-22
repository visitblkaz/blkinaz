/**
 * Census figures for the infographic, from apps/vite/data/census.json.
 */

export type CensusData = {
  verified: boolean
  sources: { acs: string; abs: string; decennial: string; quickfacts: string }
  population: { blackAlone: number; blackAloneShare: number }
  income: { black: number; all: number }
  homeownership: { black: number; all: number }
  business: { year: number; firms: number; employees: number; revenueBillions: number }
  growth: { blackAlone: number; blackAloneOrCombo: number; blackAloneOrCombo2020: number; totalState: number }
  cityShares: { asOf: string; rows: { place: string; share: number }[] }
}

const files = import.meta.glob("../../data/census.json", { eager: true, import: "default" }) as Record<string, unknown>
export const census = files["../../data/census.json"] as CensusData

export const stateShare = census.cityShares.rows.find((r) => r.place === "Arizona")?.share ?? 0
export const cityShareRows = census.cityShares.rows.filter((r) => r.place !== "Arizona").sort((a, b) => b.share - a.share)
/** Percent of a city's residents who are Black (QuickFacts), or undefined when the city isn't in the dataset. */
export const cityShare = (city: string) => census.cityShares.rows.find((r) => r.place === city)?.share

export const fmtN = (n: number) => Math.round(n).toLocaleString("en-US")
export const fmtUSD = (n: number) => `$${fmtN(n)}`
export const fmtPct = (n: number) => `${n.toFixed(1)}%`
