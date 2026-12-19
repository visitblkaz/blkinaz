import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
import { Pencil, Plus, Search, Trash2, X } from "lucide-react"
import { iconFor, todayISO } from "@/lib/data"
import { containsPhone, deleteRecords, errorMessage, fileNameOf, listRecords, saveRecord, str, to12, to24, type CollectionDef, type Field, type Rec } from "@/lib/admin"

type Row = { id: string; data: Rec; updated_at?: string }
type Props = {
  def: CollectionDef
  draft?: Rec | null
  onDraftUsed?: () => void
  onChanged: () => void
  /** Optional warning shown before deleting, e.g. "4 events use this category". */
  usage?: (r: Rec) => string | null
}

const linksToText = (v: unknown) => ((v as { label: string; url: string }[] | undefined) ?? []).map((l) => `${l.label} | ${l.url}`).join("\n")
const textToLinks = (t: string) =>
  t
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [a, b] = line.split("|").map((s) => s.trim())
      return b ? { label: a, url: b } : { label: a.replace(/^https?:\/\/(www\.)?/, "").split("/")[0], url: a }
    })

function FieldInput({ field, value, onChange }: { field: Field; value: unknown; onChange: (v: unknown) => void }) {
  const id = `f-${field.key}`
  if (field.type === "checkbox") {
    return (
      <label htmlFor={id} className="type-body flex min-h-11 cursor-pointer items-center gap-ds-sm">
        <input id={id} type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-primary" />
        {field.label}
      </label>
    )
  }
  const label = (
    <label htmlFor={id} className="ds-field-label">
      {field.label}
      {field.required ? " *" : ""}
    </label>
  )
  const help = field.help ? <p className="type-caption text-muted-foreground">{field.help}</p> : null
  let input
  if (field.type === "textarea") input = <textarea id={id} rows={4} value={str(value)} onChange={(e) => onChange(e.target.value)} className="ds-input" />
  else if (field.type === "links") input = <textarea id={id} rows={3} value={linksToText(value)} onChange={(e) => onChange(textToLinks(e.target.value))} placeholder="Instagram | https://instagram.com/…" className="ds-input" />
  else if (field.type === "select" || field.type === "icon") {
    const Icon = field.type === "icon" ? iconFor(str(value)) : null
    input = (
      <div className="flex items-center gap-ds-sm">
        {Icon ? (
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border-2 border-primary">
            <Icon className="h-5 w-5" />
          </span>
        ) : null}
        <select id={id} value={str(value)} onChange={(e) => onChange(e.target.value)} className="ds-input flex-1">
          {(field.options?.() ?? []).map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>
    )
  } else if (field.type === "time") input = <input id={id} type="time" value={to24(str(value))} onChange={(e) => onChange(e.target.value ? to12(e.target.value) : "")} className="ds-input" />
  else if (field.type === "number") input = <input id={id} type="number" step="any" value={str(value)} onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))} className="ds-input" />
  else if (field.type === "date") {
    input = (
      <div className="flex gap-ds-sm">
        <input id={id} type="date" value={str(value)} onChange={(e) => onChange(e.target.value)} className="ds-input flex-1" />
        {field.key === "lastVerified" ? (
          <button type="button" onClick={() => onChange(todayISO())} className="ds-button ds-button-secondary hover:bg-primary hover:text-primary-foreground shrink-0">Checked today</button>
        ) : null}
      </div>
    )
  } else input = <input id={id} type={field.type === "url" ? "url" : "text"} value={str(value)} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} className="ds-input" />
  return (
    <div className="ds-field">
      {label}
      {input}
      {help}
    </div>
  )
}

export function CollectionEditor({ def, draft, onDraftUsed, onChanged, usage }: Props) {
  const [rows, setRows] = useState<Row[] | null>(null)
  const [loadError, setLoadError] = useState("")
  const [q, setQ] = useState("")
  const [editing, setEditing] = useState<{ prevId: string | null; values: Rec } | null>(null)
  const [formError, setFormError] = useState("")
  const [notice, setNotice] = useState("")
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      setLoadError("")
      setRows(await listRecords(def.id))
    } catch (e) {
      setLoadError(errorMessage(e))
    }
  }, [def.id])

  useEffect(() => {
    setRows(null)
    setEditing(null)
    setNotice("")
    load()
  }, [load])

  useEffect(() => {
    if (!draft) return
    setEditing({ prevId: null, values: { ...def.blank(), ...draft } })
    setFormError("")
    onDraftUsed?.()
  }, [draft, def, onDraftUsed])

  const sorted = useMemo(() => {
    const term = q.trim().toLowerCase()
    return (rows ?? [])
      .filter((r) => !term || JSON.stringify(r.data).toLowerCase().includes(term))
      .sort((a, b) => def.sort(a.data, b.data))
  }, [rows, q, def])
  const staleIds = def.stale ? (rows ?? []).filter((r) => def.stale!(r.data)).map((r) => r.id) : []

  const set = (key: string, v: unknown) => setEditing((e) => (e ? { ...e, values: { ...e.values, [key]: v } } : e))

  const save = async (ev: FormEvent) => {
    ev.preventDefault()
    if (!editing) return
    const values = { ...editing.values }
    const missing = def.fields.filter((f) => f.required && f.type !== "checkbox" && str(values[f.key]).trim() === "")
    if (missing.length) return setFormError(`Still need: ${missing.map((f) => f.label).join(", ")}.`)
    if (containsPhone(values)) return setFormError("That looks like a phone number. BLK in AZ doesn't post phone numbers, so please take it out.")
    const custom = def.validate?.(values)
    if (custom) return setFormError(custom)
    const id = def.idFrom(values)
    if (!id) return setFormError("That name needs at least one letter or number.")
    if (id !== editing.prevId && rows?.some((r) => r.id === id)) return setFormError(`There's already a ${def.singular} called “${id}”. Try a slightly different name.`)
    if (def.idKey) values[def.idKey] = id
    setBusy(true)
    try {
      await saveRecord(def.id, id, values, editing.prevId, def.title(values))
      setNotice(`Saved “${def.title(values)}.” It'll show on the site in about 2 minutes.`)
      setEditing(null)
      setFormError("")
      await load()
      onChanged()
    } catch (e) {
      setFormError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const remove = async (ids: string[], label: string, warning?: string | null) => {
    if (!window.confirm(`Delete ${label}?${warning ? `\n\n${warning}` : ""}\n\nYou can't undo this.`)) return
    setBusy(true)
    try {
      await deleteRecords(def.id, ids, label.replace(/[“”]/g, ""))
      setNotice(`Deleted ${label}. It'll be gone from the site in about 2 minutes.`)
      if (editing?.prevId && ids.includes(editing.prevId)) setEditing(null)
      await load()
      onChanged()
    } catch (e) {
      setNotice(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section aria-labelledby={`h-${def.id}`}>
      <div className="flex flex-wrap items-end justify-between gap-ds-md border-b border-border pb-ds-lg">
        <div>
          <h2 id={`h-${def.id}`} className="type-display text-[56px] uppercase">{def.label}</h2>
          <p className="type-mono text-muted-foreground">{rows ? `${rows.length} total` : "Loading…"}</p>
        </div>
        <div className="flex flex-wrap items-center gap-ds-sm">
          {staleIds.length > 0 ? (
            <button type="button" disabled={busy} onClick={() => remove(staleIds, `${staleIds.length} past ${def.singular}${staleIds.length === 1 ? "" : "s"}`)} className="ds-button ds-button-secondary hover:bg-primary hover:text-primary-foreground min-h-12 px-ds-lg">
              <Trash2 className="h-4 w-4" />
              Delete {staleIds.length} past
            </button>
          ) : null}
          <button type="button" onClick={() => { setEditing({ prevId: null, values: def.blank() }); setFormError("") }} className="ds-button ds-button-primary min-h-12 px-ds-lg">
            <Plus className="h-4 w-4" />
            Add {def.singular}
          </button>
        </div>
      </div>

      {notice ? <p className="type-label mt-ds-md rounded-lg border-l-4 border-success bg-muted px-ds-md py-ds-sm" role="status">{notice}</p> : null}
      {loadError ? <p className="type-label mt-ds-md rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground" role="alert">{loadError}</p> : null}

      <div className="mt-ds-lg grid gap-ds-lg xl:grid-cols-[minmax(0,1fr)_560px]">
        <div>
          <label className="flex min-h-12 items-center gap-ds-sm rounded-full border border-border px-ds-md focus-within:border-foreground">
            <Search className="h-4 w-4" />
            <span className="sr-only">Search {def.label}</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="type-body w-full bg-transparent outline-none" />
          </label>
          <ul className="mt-ds-md divide-y divide-border rounded-xl border border-border">
            {sorted.map((r, index) => {
              const stale = def.stale?.(r.data)
              return (
                <li key={r.id} data-index={index} data-stale={stale} className="flex items-center gap-ds-md px-ds-md py-ds-sm data-[stale=true]:opacity-50">
                  <button type="button" onClick={() => { setEditing({ prevId: r.id, values: { ...def.blank(), ...r.data } }); setFormError("") }} className="min-w-0 flex-1 py-ds-xs text-left">
                    <span className="flex items-center gap-ds-sm">
                      <span className="type-body block truncate font-semibold hover:underline">{def.title(r.data) || r.id}</span>
                      {r.data.featured ? <span className="type-label shrink-0 rounded-full bg-accent px-ds-sm text-accent-foreground">Pick of the week</span> : null}
                    </span>
                    <span className="type-mono block truncate text-muted-foreground">{stale ? `Over · ${def.subtitle(r.data)}` : def.subtitle(r.data)}</span>
                  </button>
                  <button type="button" aria-label={`Edit ${def.title(r.data)}`} onClick={() => { setEditing({ prevId: r.id, values: { ...def.blank(), ...r.data } }); setFormError("") }} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button type="button" aria-label={`Delete ${def.title(r.data)}`} disabled={busy} onClick={() => remove([r.id], `“${def.title(r.data)}”`, usage?.(r.data))} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              )
            })}
            {rows && sorted.length === 0 ? <li className="type-body px-ds-md py-ds-xl text-center text-muted-foreground">{rows.length ? "Nothing matches that." : `Nothing here yet.`}</li> : null}
          </ul>
        </div>

        <div className="xl:sticky xl:top-ds-lg xl:self-start">
          {editing ? (
            <form onSubmit={save} className="rounded-xl border-2 border-foreground p-ds-md md:p-ds-lg">
              <div className="flex items-center justify-between gap-ds-md">
                <h3 className="type-heading">{editing.prevId ? `Edit ${def.singular}` : `Add ${def.singular}`}</h3>
                <button type="button" aria-label="Close" onClick={() => setEditing(null)} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-ds-md grid gap-ds-md sm:grid-cols-2">
                {def.fields.map((f) => (
                  <div key={f.key} className={f.wide || f.type === "textarea" ? "sm:col-span-2" : ""}>
                    <FieldInput field={f} value={editing.values[f.key]} onChange={(v) => set(f.key, v)} />
                  </div>
                ))}
              </div>
              {formError ? <p className="type-label mt-ds-md rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground" role="alert">{formError}</p> : null}
              <div className="mt-ds-lg flex flex-wrap gap-ds-sm border-t border-border pt-ds-md">
                <button type="submit" disabled={busy} className="ds-button ds-button-primary min-h-12 px-ds-lg">{busy ? "Saving…" : "Save"}</button>
                <button type="button" onClick={() => setEditing(null)} className="ds-button ds-button-secondary hover:bg-primary hover:text-primary-foreground min-h-12">Cancel</button>
              </div>
            </form>
          ) : (
            <div className="rounded-xl border border-dashed border-border p-ds-xl">
              <p className="type-heading">Nothing open</p>
              <p className="type-body mt-ds-sm text-muted-foreground">{`Tap one on the left to edit it, or add a new ${def.singular}.`}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
