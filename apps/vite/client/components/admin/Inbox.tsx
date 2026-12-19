import { useCallback, useEffect, useState } from "react"
import { CalendarPlus, Check, Download, Store, Trash2 } from "lucide-react"
import { cities, dirCategories, eventCategories, todayISO } from "@/lib/data"
import { supabase } from "@/lib/supabase"
import { errorMessage, slugify, to12, type CollectionId, type Rec } from "@/lib/admin"

type Submission = { id: number; kind: string; payload: Record<string, string>; status: "new" | "done"; created_at: string }

/** Turns a public submission into a pre-filled draft for the matching editor. */
function toDraft(s: Submission): { collection: CollectionId; values: Rec } {
  const p = s.payload
  const city = cities.find((c) => c.toLowerCase() === (p.city ?? "").toLowerCase()) ?? cities[0]
  const source = `Submitted ${s.created_at.slice(0, 10)}${p.contact_email ? ` by ${p.contact_email}` : ""}`
  if (/event/i.test(s.kind)) {
    const cat = eventCategories.find((c) => c.label === p.category)?.id ?? eventCategories[0]?.id
    return {
      collection: "event",
      values: { title: p.name ?? "", slug: slugify(p.name ?? ""), category: cat, city, date: p.date ?? todayISO(), start: p.time ? to12(p.time) : "", venue: "", address: p.address ?? "", description: p.description ?? "", link: p.website || p.social || "", source, lastVerified: todayISO() },
    }
  }
  const cat = dirCategories.find((c) => c.label === p.category)?.id ?? dirCategories[0]?.id
  return {
    collection: "listing",
    values: { name: p.name ?? "", slug: slugify(p.name ?? ""), category: cat, city, address: p.address ?? "", website: p.website ?? "", social: p.social ? [{ label: "Social", url: p.social }] : [], description: p.description ?? "", source, lastVerified: todayISO() },
  }
}

export function Inbox({ onDraft }: { onDraft: (collection: CollectionId, values: Rec) => void }) {
  const [items, setItems] = useState<Submission[] | null>(null)
  const [showDone, setShowDone] = useState(false)
  const [msg, setMsg] = useState("")

  const load = useCallback(async () => {
    if (!supabase) return
    const { data, error } = await supabase.from("submissions").select("*").order("created_at", { ascending: false }).limit(500)
    if (error) setMsg(errorMessage(error))
    else setItems(data as Submission[])
  }, [])
  useEffect(() => {
    load()
  }, [load])

  const mark = async (id: number, status: "new" | "done") => {
    const { error } = await supabase!.from("submissions").update({ status }).eq("id", id)
    if (error) setMsg(errorMessage(error))
    load()
  }
  const remove = async (id: number) => {
    if (!window.confirm("Delete this for good?")) return
    const { error } = await supabase!.from("submissions").delete().eq("id", id)
    if (error) setMsg(errorMessage(error))
    load()
  }

  const visible = (items ?? []).filter((s) => showDone || s.status === "new")
  const newCount = (items ?? []).filter((s) => s.status === "new").length

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-ds-md border-b border-border pb-ds-lg">
        <div>
          <h2 className="type-display text-[56px] uppercase">Inbox</h2>
          <p className="type-caption text-muted-foreground">Optional. This only holds what people send in. Nothing here is on the site until you turn it into an event or listing.</p>
          <p className="type-mono text-muted-foreground">{items ? `${newCount} new. New events, businesses and fix requests people sent in.` : "Loading…"}</p>
        </div>
        <label className="type-label flex min-h-11 cursor-pointer items-center gap-ds-sm">
          <input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} className="h-5 w-5 accent-primary" />
          Show ones I've dealt with
        </label>
      </div>
      {msg ? <p className="type-label mt-ds-md rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground" role="alert">{msg}</p> : null}
      <ul className="mt-ds-lg grid gap-ds-md xl:grid-cols-2">
        {visible.map((s, index) => {
          const isFix = /claim|correct|remov/i.test(s.kind)
          return (
            <li key={s.id} data-index={index} data-status={s.status} className="rounded-xl border border-border p-ds-md data-[status=done]:opacity-60 md:p-ds-lg">
              <div className="flex items-start justify-between gap-ds-md">
                <div>
                  <p className="type-label uppercase text-muted-foreground">{s.kind}</p>
                  <h3 className="type-heading text-[24px]">{s.payload.name || s.payload.listing || s.payload.email || "No name given"}</h3>
                </div>
                <time dateTime={s.created_at} className="type-mono shrink-0 text-muted-foreground">{new Date(s.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</time>
              </div>
              <dl className="mt-ds-md grid grid-cols-[140px_1fr] gap-x-ds-md gap-y-ds-xs">
                {Object.entries(s.payload)
                  .filter(([k, v]) => v && k !== "name")
                  .map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="type-caption text-muted-foreground">{k.replace(/_/g, " ")}</dt>
                      <dd className="type-body break-words">{v}</dd>
                    </div>
                  ))}
              </dl>
              <div className="mt-ds-md flex flex-wrap gap-ds-sm border-t border-border pt-ds-md">
                {!isFix ? (
                  <button type="button" onClick={() => { const d = toDraft(s); onDraft(d.collection, d.values) }} className="ds-button ds-button-primary min-h-12 px-ds-lg">
                    {/event/i.test(s.kind) ? <CalendarPlus className="h-4 w-4" /> : <Store className="h-4 w-4" />}
                    {/event/i.test(s.kind) ? "Turn into an event" : "Turn into a listing"}
                  </button>
                ) : null}
                {s.status === "new" ? (
                  <button type="button" onClick={() => mark(s.id, "done")} className="ds-button ds-button-secondary hover:bg-primary hover:text-primary-foreground min-h-12 px-ds-lg"><Check className="h-4 w-4" /> Done</button>
                ) : (
                  <button type="button" onClick={() => mark(s.id, "new")} className="ds-button ds-button-secondary hover:bg-primary hover:text-primary-foreground min-h-12 px-ds-lg">Not done yet</button>
                )}
                <button type="button" aria-label="Delete" onClick={() => remove(s.id)} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted"><Trash2 className="h-4 w-4" /></button>
              </div>
            </li>
          )
        })}
      </ul>
      {items && visible.length === 0 ? <p className="type-body mt-ds-lg text-muted-foreground">All caught up. When someone sends something through the site, it shows up here.</p> : null}
    </section>
  )
}

export function Subscribers() {
  const [rows, setRows] = useState<{ email: string; created_at: string }[] | null>(null)
  const [msg, setMsg] = useState("")
  const load = useCallback(async () => {
    if (!supabase) return
    const { data, error } = await supabase.from("subscribers").select("*").order("created_at", { ascending: false })
    if (error) setMsg(errorMessage(error))
    else setRows(data as { email: string; created_at: string }[])
  }, [])
  useEffect(() => {
    load()
  }, [load])

  const csv = () => {
    const body = ["email,signed_up", ...(rows ?? []).map((r) => `${r.email},${r.created_at.slice(0, 10)}`)].join("\n")
    const url = URL.createObjectURL(new Blob([body], { type: "text/csv" }))
    const a = document.createElement("a")
    a.href = url
    a.download = `blkinaz-subscribers-${todayISO()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }
  const remove = async (email: string) => {
    if (!window.confirm(`Take ${email} off the list?`)) return
    const { error } = await supabase!.from("subscribers").delete().eq("email", email)
    if (error) setMsg(errorMessage(error))
    load()
  }

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-ds-md border-b border-border pb-ds-lg">
        <div>
          <h3 className="type-heading">Backup copy of signups</h3>
          <p className="type-mono text-muted-foreground">{rows ? `${rows.length} people signed up` : "Loading…"}</p>
        </div>
        <button type="button" onClick={csv} disabled={!rows?.length} className="ds-button ds-button-primary min-h-12 px-ds-lg"><Download className="h-4 w-4" /> Download the list</button>
      </div>
      <p className="type-body mt-ds-md text-muted-foreground">This copy comes from the optional inbox. Brevo has the main list. You can download this one as a spreadsheet and bring it into any email tool.</p>
      {msg ? <p className="type-label mt-ds-md rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground" role="alert">{msg}</p> : null}
      <ul className="mt-ds-md divide-y divide-border rounded-xl border border-border">
        {(rows ?? []).map((r, index) => (
          <li key={r.email} data-index={index} className="flex items-center justify-between gap-ds-md px-ds-md py-ds-sm">
            <span className="type-body">{r.email}</span>
            <span className="flex items-center gap-ds-md">
              <span className="type-mono text-muted-foreground">{r.created_at.slice(0, 10)}</span>
              <button type="button" aria-label={`Take ${r.email} off the list`} onClick={() => remove(r.email)} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted"><Trash2 className="h-4 w-4" /></button>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
