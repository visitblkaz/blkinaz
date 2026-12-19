import { census, cityShareRows, fmtN, fmtPct, fmtUSD, stateShare } from "@/lib/census"
import { andList } from "@/components/visit/sources"

const S = census.sources
const top3 = cityShareRows.slice(0, 3)

/** Plain reading of the Census figures. Every line carries its source. */
export function NumbersReading() {
  return (
    <div className="mt-ds-xl rounded-xl bg-muted p-ds-lg md:p-ds-xl">
      <h3 className="type-heading text-[26px] uppercase">What this means if you're moving here</h3>
      <ul className="mt-ds-md grid gap-ds-lg md:grid-cols-2">
        <li>
          <p className="type-body">{`${fmtN(census.population.blackAlone)} Arizonans are Black alone, ${fmtPct(census.population.blackAloneShare)} of the state.`}</p>
          <p className="type-mono text-[12px] text-muted-foreground">{`Source: ${S.acs}`}</p>
        </li>
        <li>
          <p className="type-body">{`The cities we track with the highest Black shares are ${andList(top3.map((r) => `${r.place} (${fmtPct(r.share)})`))}. Arizona as a whole is ${fmtPct(stateShare)} on this same measure, a newer single-year estimate than the five-year figure above.`}</p>
          <p className="type-mono text-[12px] text-muted-foreground">{`Source: ${S.quickfacts}`}</p>
        </li>
        <li>
          <p className="type-body">{`The Black population grew ${fmtPct(census.growth.blackAlone)} from 2010 to 2020. Arizona as a whole grew ${fmtPct(census.growth.totalState)}.`}</p>
          <p className="type-mono text-[12px] text-muted-foreground">{`Source: ${S.decennial}`}</p>
        </li>
        <li>
          <p className="type-body">{`Median household income is ${fmtUSD(census.income.black)} for Black households and ${fmtUSD(census.income.all)} for all households.`}</p>
          <p className="type-mono text-[12px] text-muted-foreground">{`Source: ${S.acs}`}</p>
        </li>
        <li>
          <p className="type-body">{`${fmtPct(census.homeownership.black)} of Black households own their home, against ${fmtPct(census.homeownership.all)} of all households.`}</p>
          <p className="type-mono text-[12px] text-muted-foreground">{`Source: ${S.acs}`}</p>
        </li>
        <li>
          <p className="type-body">{`${fmtN(census.business.firms)} Black-owned employer firms employ ${fmtN(census.business.employees)} people.`}</p>
          <p className="type-mono text-[12px] text-muted-foreground">{`Source: ${S.abs}`}</p>
        </li>
      </ul>
    </div>
  )
}
