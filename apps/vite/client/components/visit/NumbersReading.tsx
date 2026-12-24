import { census, cityShareRows, fmtN, fmtPct, fmtUSD, stateShare } from "@/lib/census"
import { andList } from "@/components/visit/sources"

const S = census.sources
const top3 = cityShareRows.slice(0, 3)

/** Plain reading of the Census figures. Every line carries its source. */
export function NumbersReading() {
  return (
    <div className="mt-ds-xl rounded-xl bg-muted p-ds-lg md:p-ds-xl">
      <h3 className="type-heading text-[26px] uppercase">Relocating to Arizona: what the Census shows</h3>
      <ul className="mt-ds-md grid gap-ds-lg md:grid-cols-2">
        <li>
          <p className="type-body">{`Arizona is home to ${fmtN(census.population.blackAlone)} Black residents, or ${fmtPct(census.population.blackAloneShare)} of the population. That is about 1 in 22 people.`}</p>
          <p className="type-mono text-[12px] text-muted-foreground">{`Source: ${S.acs}`}</p>
        </li>
        <li>
          <p className="type-body">{`Among the cities we track, the highest Black shares are in ${andList(top3.map((r) => `${r.place} (${fmtPct(r.share)})`))}. Arizona overall is ${fmtPct(stateShare)} on the same measure, a newer one-year estimate than the five-year figure above.`}</p>
          <p className="type-mono text-[12px] text-muted-foreground">{`Source: ${S.quickfacts}`}</p>
        </li>
        <li>
          <p className="type-body">{`Between 2010 and 2020 the Black population grew ${fmtPct(census.growth.blackAlone)}, compared with ${fmtPct(census.growth.totalState)} for Arizona overall. That is ${(census.growth.blackAlone / census.growth.totalState).toFixed(1)} times the state rate.`}</p>
          <p className="type-mono text-[12px] text-muted-foreground">{`Source: ${S.decennial}`}</p>
        </li>
        <li>
          <p className="type-body">{`Median household income is ${fmtUSD(census.income.black)} for Black households and ${fmtUSD(census.income.all)} for all households, a difference of ${fmtUSD(census.income.all - census.income.black)}. Median means half of households earn more and half earn less.`}</p>
          <p className="type-mono text-[12px] text-muted-foreground">{`Source: ${S.acs}`}</p>
        </li>
        <li>
          <p className="type-body">{`${fmtPct(census.homeownership.black)} of Black households own their home, compared with ${fmtPct(census.homeownership.all)} of all households in the state.`}</p>
          <p className="type-mono text-[12px] text-muted-foreground">{`Source: ${S.acs}`}</p>
        </li>
        <li>
          <p className="type-body">{`${fmtN(census.business.firms)} Black-owned businesses with paid employees employ ${fmtN(census.business.employees)} people.`}</p>
          <p className="type-mono text-[12px] text-muted-foreground">{`Source: ${S.abs}`}</p>
        </li>
      </ul>
    </div>
  )
}
