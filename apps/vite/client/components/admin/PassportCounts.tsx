import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"

type Row = { month: string; stamped: number; total: number }

/** How many visitors saved a passport by email, and how many finished it, by month. Counts only. */
export function PassportCounts() {
  const [rows, setRows] = useState<Row[] | null>(null)
  const [problem, setProblem] = useState("")

  useEffect(() => {
    if (!supabase) return
    supabase
      .from("passports")
      .select("month, stamped, total")
      .then(({ data, error }) => {
        if (error) setProblem("Couldn't load passport counts. If you haven't yet, run the passports part of schema.sql.")
        else setRows((data ?? []) as Row[])
      })
  }, [])

  const months = Array.from(new Set((rows ?? []).map((r) => r.month))).sort().reverse()

  return (
    <section className="mt-ds-xl rounded-xl border border-border p-ds-lg">
      <h3 className="type-heading">Saved passports</h3>
      <p className="type-body mt-ds-xs text-muted-foreground">People who chose to save their passport by email. Only counts are shown here.</p>
      {problem ? <p role="alert" className="type-label mt-ds-md rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground">{problem}</p> : null}
      {rows && months.length === 0 ? <p className="type-body mt-ds-md">None saved yet.</p> : null}
      {months.length ? (
        <ul className="mt-ds-md divide-y divide-border">
          {months.map((m, index) => {
            const list = (rows ?? []).filter((r) => r.month === m)
            const done = list.filter((r) => r.total > 0 && r.stamped >= r.total).length
            return (
              <li key={m} data-index={index} className="flex flex-wrap items-baseline justify-between gap-ds-md py-ds-sm">
                <span className="type-label">{m}</span>
                <span className="type-body">{`${list.length} saved · ${done} completed`}</span>
              </li>
            )
          })}
        </ul>
      ) : null}
    </section>
  )
}
