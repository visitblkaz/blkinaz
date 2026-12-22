import { useEffect, useState, type FormEvent } from "react"
import { Plus, Trash2 } from "lucide-react"
import { cities } from "@/lib/data"
import type { CensusData } from "@/lib/census"
import { errorMessage, readCensus, saveCensus } from "@/lib/admin"

type Row = CensusData["cityShares"]["rows"][number]

function NumberField({ id, label, value, onChange, help, step = "any" }: { id: string; label: string; value: number; onChange: (n: number) => void; help?: string; step?: string }) {
  return (
    <div className="ds-field">
      <label htmlFor={id} className="ds-field-label">{label}</label>
      <input id={id} type="number" step={step} value={Number.isFinite(value) ? value : ""} onChange={(e) => onChange(e.target.value === "" ? Number.NaN : Number(e.target.value))} className="ds-input" />
      {help ? <p className="type-caption text-muted-foreground">{help}</p> : null}
    </div>
  )
}

/** Edits apps/vite/data/census.json: every figure behind the interactive Census infographic. */
export function CensusEditor() {
  const [d, setD] = useState<CensusData | null>(null)
  const [msg, setMsg] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    readCensus()
      .then(setD)
      .catch((e) => setError(errorMessage(e)))
  }, [])

  if (!d) return error ? <p className="type-label rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground" role="alert">{error}</p> : <p className="type-body text-muted-foreground">Loading…</p>

  const group = <K extends "population" | "income" | "homeownership" | "business" | "growth" | "sources">(k: K, patch: Partial<CensusData[K]>) => setD({ ...d, [k]: { ...d[k], ...patch } })
  const rows = d.cityShares.rows
  const setRows = (next: Row[]) => setD({ ...d, cityShares: { ...d.cityShares, rows: next } })
  const setRow = (i: number, patch: Partial<Row>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)))

  const save = async (ev: FormEvent) => {
    ev.preventDefault()
    setMsg("")
    const nums = [
      d.population.blackAlone, d.population.blackAloneShare, d.income.black, d.income.all, d.homeownership.black, d.homeownership.all,
      d.business.year, d.business.firms, d.business.employees, d.business.revenueBillions,
      d.growth.blackAlone, d.growth.blackAloneOrCombo, d.growth.blackAloneOrCombo2020, d.growth.totalState,
      ...rows.map((r) => r.share),
    ]
    if (nums.some((n) => !Number.isFinite(n))) return setError("Some boxes are empty. Fill in every number before saving.")
    if (rows.some((r) => !r.place.trim())) return setError("Every row in the city list needs a place name.")
    if (!rows.some((r) => r.place === "Arizona")) return setError("Keep the \"Arizona\" row. The site compares every city to it.")
    setError("")
    setBusy(true)
    try {
      await saveCensus({ ...d, cityShares: { ...d.cityShares, rows: rows.map((r) => ({ place: r.place.trim(), share: r.share })) } })
      setMsg("Saved. The Census numbers will update on the site in about 2 minutes.")
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={save}>
      <div className="flex flex-wrap items-end justify-between gap-ds-md border-b border-border pb-ds-lg">
        <div>
          <h2 className="type-display text-[56px] uppercase">Census</h2>
          <p className="type-body mt-ds-xs max-w-2xl text-muted-foreground">Every number in the Census section on Visit Black Arizona and on each city page. Only use figures you've looked up on data.census.gov, and never round them up.</p>
        </div>
        <button type="submit" disabled={busy} className="ds-button ds-button-primary min-h-12 px-ds-lg">{busy ? "Saving…" : "Save"}</button>
      </div>
      {msg ? <p className="type-label mt-ds-md rounded-lg border-l-4 border-success bg-muted px-ds-md py-ds-sm" role="status">{msg}</p> : null}
      {error ? <p className="type-label mt-ds-md rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground" role="alert">{error}</p> : null}

      <label data-ok={d.verified} className="type-body mt-ds-lg flex min-h-11 cursor-pointer items-center gap-ds-sm rounded-xl border-2 border-foreground p-ds-md data-[ok=true]:border-success">
        <input type="checkbox" checked={d.verified} onChange={(e) => setD({ ...d, verified: e.target.checked })} className="h-5 w-5 accent-primary" />
        I checked every number on this page against data.census.gov
      </label>

      <div className="mt-ds-lg grid gap-ds-lg xl:grid-cols-3">
        <fieldset className="grid content-start gap-ds-md rounded-xl border border-border p-ds-lg">
          <legend className="type-heading px-ds-xs">People</legend>
          <NumberField id="c-pop" label="Black Arizonans" value={d.population.blackAlone} onChange={(n) => group("population", { blackAlone: n })} step="1" help="Black Arizonans, the whole state." />
          <NumberField id="c-popshare" label="Share of the state (%)" value={d.population.blackAloneShare} onChange={(n) => group("population", { blackAloneShare: n })} />
        </fieldset>

        <fieldset className="grid content-start gap-ds-md rounded-xl border border-border p-ds-lg">
          <legend className="type-heading px-ds-xs">Money and homes</legend>
          <div className="grid gap-ds-md sm:grid-cols-2">
            <NumberField id="c-inc-b" label="Black household income ($)" value={d.income.black} onChange={(n) => group("income", { black: n })} step="1" help="Median." />
            <NumberField id="c-inc-a" label="All households ($)" value={d.income.all} onChange={(n) => group("income", { all: n })} step="1" help="Median, for comparison." />
            <NumberField id="c-home-b" label="Black homeowners (%)" value={d.homeownership.black} onChange={(n) => group("homeownership", { black: n })} />
            <NumberField id="c-home-a" label="All homeowners (%)" value={d.homeownership.all} onChange={(n) => group("homeownership", { all: n })} />
          </div>
        </fieldset>

        <fieldset className="grid content-start gap-ds-md rounded-xl border border-border p-ds-lg">
          <legend className="type-heading px-ds-xs">Black-owned businesses</legend>
          <div className="grid gap-ds-md sm:grid-cols-2">
            <NumberField id="c-biz-y" label="Year of the count" value={d.business.year} onChange={(n) => group("business", { year: n })} step="1" />
            <NumberField id="c-biz-f" label="Number of businesses" value={d.business.firms} onChange={(n) => group("business", { firms: n })} step="1" help="Ones with paid staff." />
            <NumberField id="c-biz-e" label="People they employ" value={d.business.employees} onChange={(n) => group("business", { employees: n })} step="1" />
            <NumberField id="c-biz-r" label="Yearly sales (billions of $)" value={d.business.revenueBillions} onChange={(n) => group("business", { revenueBillions: n })} help="For example, 2.7 means $2.7 billion." />
          </div>
        </fieldset>

        <fieldset className="grid content-start gap-ds-md rounded-xl border border-border p-ds-lg">
          <legend className="type-heading px-ds-xs">Growth, 2010 to 2020</legend>
          <div className="grid gap-ds-md sm:grid-cols-2">
            <NumberField id="c-g-b" label="Black Arizonans (% growth)" value={d.growth.blackAlone} onChange={(n) => group("growth", { blackAlone: n })} />
            <NumberField id="c-g-c" label="Black Arizonans incl. multiracial (% growth)" value={d.growth.blackAloneOrCombo} onChange={(n) => group("growth", { blackAloneOrCombo: n })} />
            <NumberField id="c-g-n" label="Black Arizonans incl. multiracial, 2020 count" value={d.growth.blackAloneOrCombo2020} onChange={(n) => group("growth", { blackAloneOrCombo2020: n })} step="1" />
            <NumberField id="c-g-s" label="Whole state (% growth)" value={d.growth.totalState} onChange={(n) => group("growth", { totalState: n })} help="For comparison." />
          </div>
        </fieldset>

        <fieldset className="grid content-start gap-ds-md rounded-xl border border-border p-ds-lg xl:col-span-2">
          <legend className="type-heading px-ds-xs">Where the numbers come from</legend>
          <p className="type-caption text-muted-foreground">These show under the infographic. Write the survey name and its year.</p>
          <div className="grid gap-ds-md md:grid-cols-2">
            <div className="ds-field">
              <label htmlFor="c-s-acs" className="ds-field-label">For people, income and homes</label>
              <input id="c-s-acs" value={d.sources.acs} onChange={(e) => group("sources", { acs: e.target.value })} className="ds-input" />
            </div>
            <div className="ds-field">
              <label htmlFor="c-s-abs" className="ds-field-label">For businesses</label>
              <input id="c-s-abs" value={d.sources.abs} onChange={(e) => group("sources", { abs: e.target.value })} className="ds-input" />
            </div>
            <div className="ds-field">
              <label htmlFor="c-s-dec" className="ds-field-label">For growth</label>
              <input id="c-s-dec" value={d.sources.decennial} onChange={(e) => group("sources", { decennial: e.target.value })} className="ds-input" />
            </div>
            <div className="ds-field">
              <label htmlFor="c-s-qf" className="ds-field-label">For the city list</label>
              <input id="c-s-qf" value={d.sources.quickfacts} onChange={(e) => group("sources", { quickfacts: e.target.value })} className="ds-input" />
            </div>
          </div>
        </fieldset>

        <fieldset className="grid content-start gap-ds-md rounded-xl border border-border p-ds-lg xl:col-span-3">
          <legend className="type-heading px-ds-xs">City by city</legend>
          <p className="type-caption text-muted-foreground">The share of each city that's Black. These power the city bars, the map panels and each city page. Spell each city the same way it's spelled on the Cities screen. Keep the "Arizona" row, since every city is compared to it.</p>
          <div className="ds-field max-w-sm">
            <label htmlFor="c-asof" className="ds-field-label">Date of these numbers</label>
            <input id="c-asof" value={d.cityShares.asOf} onChange={(e) => setD({ ...d, cityShares: { ...d.cityShares, asOf: e.target.value } })} placeholder="July 1, 2025" className="ds-input" />
          </div>
          <datalist id="census-places">
            <option value="Arizona" />
            {cities.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <ul className="grid gap-ds-sm md:grid-cols-2 2xl:grid-cols-3">
            {rows.map((r, index) => (
              <li key={index} data-index={index} data-state={r.place === "Arizona" ? "state" : "city"} className="grid grid-cols-[minmax(0,1fr)_120px_44px] items-end gap-ds-sm rounded-lg border border-border p-ds-sm data-[state=state]:border-2 data-[state=state]:border-foreground">
                <div className="ds-field">
                  <label htmlFor={`c-row-${index}-p`} className="ds-field-label">{r.place === "Arizona" ? "Whole state" : "City"}</label>
                  <input id={`c-row-${index}-p`} list="census-places" value={r.place} onChange={(e) => setRow(index, { place: e.target.value })} className="ds-input" />
                </div>
                <NumberField id={`c-row-${index}-s`} label="Share (%)" value={r.share} onChange={(n) => setRow(index, { share: n })} />
                <button type="button" aria-label={`Remove ${r.place || "this row"}`} disabled={r.place === "Arizona"} onClick={() => setRows(rows.filter((_, j) => j !== index))} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted disabled:opacity-30">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setRows([...rows, { place: "", share: Number.NaN }])} className="ds-button ds-button-secondary hover:bg-primary hover:text-primary-foreground min-h-12 px-ds-lg justify-self-start">
            <Plus className="h-4 w-4" /> Add a city
          </button>
          {cities.filter((c) => !rows.some((r) => r.place === c)).length ? (
            <p className="type-caption text-muted-foreground">{`Not in the list yet: ${cities.filter((c) => !rows.some((r) => r.place === c)).join(", ")}. Those city pages just leave the Census bar out.`}</p>
          ) : null}
        </fieldset>
      </div>
    </form>
  )
}
