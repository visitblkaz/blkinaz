import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react"
import { Link } from "react-router-dom"
import type { Session } from "@supabase/supabase-js"
import { BarChart3, CalendarDays, DoorOpen, Download, ExternalLink, FileText, Github, Inbox as InboxIcon, LayoutDashboard, ListTree, LogOut, Mail, MapPin, Settings, Smile, Store, Tags } from "lucide-react"
import { Logo } from "@/components/Shell"
import { CollectionEditor } from "@/components/admin/CollectionEditor"
import { ContentEditor } from "@/components/admin/ContentEditor"
import { DoorsEditor } from "@/components/admin/DoorsEditor"
import { CensusEditor } from "@/components/admin/CensusEditor"
import { SettingsEditor } from "@/components/admin/SettingsEditor"
import { Inbox, Subscribers } from "@/components/admin/Inbox"
import { PassportCounts } from "@/components/admin/PassportCounts"
import { collections, downloadBackup, errorMessage, str, type CollectionId, type Rec } from "@/lib/admin"
import { DATA_FILES, cities, content, dataSource, dirCategories, eventCategories, events, kidsSpots, listings } from "@/lib/data"
import { census } from "@/lib/census"
import { brevoConnected, brevoFormUrl } from "@/lib/forms"
import { clearToken, getToken, githubConfigured, repoLabel, setToken, verifyToken } from "@/lib/github"
import { pushConfigured } from "@/lib/push"
import { siteConfig } from "@/lib/siteConfig"
import { useSiteData } from "@/lib/store"
import { isSupabaseConfigured, supabase } from "@/lib/supabase"
import { useMeta } from "@/lib/useMeta"

function useNoIndex() {
  useEffect(() => {
    const m = document.createElement("meta")
    m.name = "robots"
    m.content = "noindex, nofollow"
    document.head.appendChild(m)
    return () => m.remove()
  }, [])
}

function AdminFrame({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-muted">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-20 max-w-[1600px] items-center justify-between gap-ds-md px-ds-md md:px-ds-xl">
          <div className="flex items-center gap-ds-md">
            <Logo />
            <span className="type-label rounded-full bg-primary px-ds-md py-ds-xs text-primary-foreground">Site admin</span>
          </div>
          <Link to="/" className="type-label inline-flex items-center gap-ds-xs underline-offset-4 hover:underline">
            View the site <ExternalLink className="h-4 w-4" />
          </Link>
        </div>
      </header>
      {children}
    </main>
  )
}

/* ------------------------------------------------------------------ */

function SetupGuide() {
  return (
    <AdminFrame>
      <div className="mx-auto max-w-3xl px-ds-md py-ds-2xl">
        <h1 className="type-display text-[64px] uppercase">One setup step left</h1>
        <p className="type-body mt-ds-md text-[20px]">Everything on the site (events, listings, categories, cities and page text) is saved in your GitHub project, in the <code className="type-mono">apps/vite/data/</code> folder. This page edits those files for you. It just needs to know which project to use.</p>
        <ol className="mt-ds-xl space-y-ds-lg">
          <li className="rounded-xl bg-background p-ds-lg">
            <h2 className="type-heading text-[24px]">1. Put the project on GitHub</h2>
            <p className="type-body mt-ds-xs text-muted-foreground">Upload the whole project, data folder included, to your GitHub account.</p>
          </li>
          <li className="rounded-xl bg-background p-ds-lg">
            <h2 className="type-heading text-[24px]">2. Tell the site which project it is</h2>
            <p className="type-body mt-ds-xs text-muted-foreground">Once the site is published from GitHub, this fills itself in. To set it by hand, add your GitHub username and project name as <code className="type-mono">githubOwner</code> and <code className="type-mono">githubRepo</code> in <code className="type-mono">apps/vite/client/lib/siteConfig.ts</code>.</p>
          </li>
          <li className="rounded-xl bg-background p-ds-lg">
            <h2 className="type-heading text-[24px]">3. Turn on automatic publishing</h2>
            <p className="type-body mt-ds-xs text-muted-foreground">Move <code className="type-mono">apps/vite/deploy/github-pages-workflow.yml</code> to <code className="type-mono">.github/workflows/deploy.yml</code>. After that, the site updates itself every time you save.</p>
          </li>
        </ol>
      </div>
    </AdminFrame>
  )
}

/* ------------------------------------------------------------------ */

function TokenLogin({ onDone }: { onDone: (login: string) => void }) {
  const [token, setTok] = useState("")
  const [remember, setRemember] = useState(false)
  const [msg, setMsg] = useState("")
  const [busy, setBusy] = useState(false)

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    setBusy(true)
    setMsg("")
    setToken(token.trim(), remember)
    try {
      onDone(await verifyToken())
    } catch (e) {
      clearToken()
      setMsg(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AdminFrame>
      <div className="mx-auto grid max-w-[1200px] gap-ds-xl px-ds-md py-ds-2xl lg:grid-cols-2 lg:items-start">
        <div>
          <h1 className="type-display text-[64px] uppercase md:text-[96px]">Sign in</h1>
          <p className="type-body mt-ds-md max-w-md text-muted-foreground">This page is just for the person who runs BLK in AZ. Visitors never sign in. You'll use a key from GitHub, since that's where your changes get saved.</p>
          <ol className="mt-ds-lg space-y-ds-sm">
            <li className="type-body">1. On GitHub, go to Settings, then Developer settings, then Fine-grained tokens, and make a new token.</li>
            <li className="type-body">{`2. Give it access to ${repoLabel} only, and set Contents to "Read and write."`}</li>
            <li className="type-body">3. Copy it and paste it here. Treat it like a password.</li>
          </ol>
        </div>
        <form onSubmit={submit} className="grid gap-ds-md rounded-xl bg-background p-ds-lg md:p-ds-xl">
          <div className="ds-field">
            <label htmlFor="gh-token" className="ds-field-label">Your GitHub key</label>
            <input id="gh-token" type="password" autoComplete="current-password" required value={token} onChange={(e) => setTok(e.target.value)} placeholder="github_pat_…" className="ds-input min-h-12 font-mono" />
          </div>
          <label className="type-body flex min-h-11 cursor-pointer items-center gap-ds-sm">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-5 w-5 accent-primary" />
            Keep me signed in on this computer (only if nobody else uses it)
          </label>
          {msg ? <p className="type-label rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground" role="alert">{msg}</p> : null}
          <button type="submit" disabled={busy} className="ds-button ds-button-primary min-h-12"><Github className="h-4 w-4" /> {busy ? "Checking…" : "Sign in"}</button>
          <p className="type-caption text-muted-foreground">Your key stays in this browser and never goes into the site. Signing out deletes it.</p>
        </form>
      </div>
    </AdminFrame>
  )
}

/* Optional inbox only (Supabase). It never holds site content; it has its own webmaster sign-in. */
function SupabaseArea({ children, what = "inbox" }: { children: ReactNode; what?: "inbox" | "email" }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [msg, setMsg] = useState("")

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    if (!session || !supabase) return setIsAdmin(null)
    supabase.rpc("is_admin").then(({ data, error }) => setIsAdmin(!error && data === true))
  }, [session])

  if (!isSupabaseConfigured || !supabase) {
    return (
      <div className="rounded-xl border border-dashed border-border p-ds-xl">
        <h2 className="type-heading">{what === "email" ? "No backup copy of signups" : "The inbox isn't set up (it's optional)"}</h2>
        <p className="type-body mt-ds-sm text-muted-foreground">{what === "email" ? "That's fine. Your signups are all in Brevo. If you ever want a second copy here, set up the optional inbox. It keeps one automatically." : "That's fine. Things people send through the site (new events, businesses, fix requests) come to your email instead. If you'd rather see them here, set up the optional inbox. It only collects what people send in. Your events, listings and page text stay in your GitHub files."}</p>
        <p className="type-caption mt-ds-sm text-muted-foreground">To set it up, have whoever helps with the site run apps/vite/supabase/schema.sql in a free Supabase project.</p>
      </div>
    )
  }
  if (session === undefined) return <p className="type-body">Checking…</p>
  if (!session) {
    return (
      <form
        onSubmit={async (ev) => {
          ev.preventDefault()
          const { error } = await supabase!.auth.signInWithPassword({ email, password })
          setMsg(error ? "That email or password is wrong." : "")
        }}
        className="grid max-w-md gap-ds-md"
      >
        <h2 className="type-heading">Sign in to the inbox</h2>
        <div className="ds-field">
          <label htmlFor="sb-email" className="ds-field-label">Email</label>
          <input id="sb-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="ds-input min-h-12" />
        </div>
        <div className="ds-field">
          <label htmlFor="sb-pass" className="ds-field-label">Password</label>
          <input id="sb-pass" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="ds-input min-h-12" />
        </div>
        {msg ? <p className="type-label rounded-md border-2 border-foreground bg-muted px-ds-sm py-ds-xs text-foreground" role="alert">{msg}</p> : null}
        <button type="submit" className="ds-button ds-button-primary min-h-12 justify-self-start">Sign in</button>
      </form>
    )
  }
  if (isAdmin === null) return <p className="type-body">One sec…</p>
  if (!isAdmin) return <p className="type-body">{`${session.user.email} doesn't have access to the inbox yet. Add it using the last line of schema.sql.`}</p>
  return <>{children}</>
}

/* ------------------------------------------------------------------ */

type Section = "overview" | CollectionId | "doors" | "census" | "content" | "inbox" | "subscribers" | "settings"

/** Directory types the Visit Black Arizona home page and handbook link to by name. */
const LINKED_DIR_TYPES = ["churches", "restaurants", "barbers", "health", "schools", "trades"]

function Overview({ go }: { go: (s: Section) => void }) {
  const checks: { label: string; ok: boolean; detail: string }[] = [
    { label: "Connected to GitHub", ok: githubConfigured, detail: `Changes save to ${repoLabel}.` },
    { label: "Real listings in place", ok: dataSource === "live", detail: dataSource === "live" ? "The sample notice is off." : "The site still has sample listings. Swap in real ones, then untick \"sample listings\" under Settings." },
    { label: "Census numbers checked", ok: census.verified, detail: census.verified ? "Marked as checked against data.census.gov." : "Check them on the Census screen, then tick the box." },
    { label: "Weekly email (Brevo)", ok: brevoConnected(), detail: brevoConnected() ? "Signups go straight to your Brevo list." : "Paste your Brevo signup form link under Settings." },
    { label: "Printed digest order link", ok: !!content.digestBuyUrl, detail: content.digestBuyUrl ? "The digest shows an order button." : "Optional. Add it under The three doors & Digest." },
    { label: "Inbox (optional)", ok: isSupabaseConfigured, detail: "Lets you see submissions and fix requests here instead of in your email." },
    { label: "Visitor numbers (Google Analytics)", ok: !!siteConfig.gaMeasurementId, detail: "See Settings for how to turn it on." },
    { label: "Phone alerts", ok: pushConfigured, detail: "See Settings for how to turn it on." },
  ]
  const tiles: { s: Section; label: string; n: number; file: string }[] = [
    { s: "event", label: "Events", n: events.length, file: DATA_FILES.events },
    { s: "listing", label: "Directory", n: listings.length, file: DATA_FILES.listings },
    { s: "kids", label: "Kids' places", n: kidsSpots.length, file: DATA_FILES.kidsSpots },
    { s: "event_category", label: "Event types", n: eventCategories.length, file: DATA_FILES.eventCategories },
    { s: "dir_category", label: "Directory types", n: dirCategories.length, file: DATA_FILES.dirCategories },
    { s: "city", label: "Cities", n: cities.length, file: DATA_FILES.cities },
  ]

  return (
    <section>
      <h2 className="type-display text-[56px] uppercase">Home</h2>
      <ul className="mt-ds-lg grid gap-ds-md sm:grid-cols-3 xl:grid-cols-6">
        {tiles.map((t, index) => (
          <li key={t.s} data-index={index}>
            <button type="button" onClick={() => go(t.s)} className="group flex w-full flex-col items-start rounded-xl bg-muted p-ds-lg text-left hover:bg-primary hover:text-primary-foreground">
              <span className="type-display text-[56px]">{t.n}</span>
              <span className="type-label">{t.label}</span>
              <span className="type-caption text-muted-foreground group-hover:text-primary-foreground/70">Tap to edit</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-ds-lg grid gap-ds-lg xl:grid-cols-2">
        <div className="rounded-xl bg-muted p-ds-lg">
          <h3 className="type-heading">Before you launch</h3>
          <ul className="mt-ds-md divide-y divide-border">
            {checks.map((c, index) => (
              <li key={c.label} data-index={index} className="flex gap-ds-md py-ds-md">
                <span data-ok={c.ok} className="type-label flex h-7 shrink-0 items-center rounded-full border-2 border-foreground px-ds-sm data-[ok=true]:border-success data-[ok=true]:bg-success data-[ok=true]:text-success-foreground">{c.ok ? "Done" : "To do"}</span>
                <span>
                  <span className="type-body block font-semibold">{c.label}</span>
                  <span className="type-caption block text-muted-foreground">{c.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl bg-muted p-ds-lg">
          <h3 className="type-heading">What happens when you save</h3>
          <ol className="mt-ds-sm space-y-ds-sm">
            <li className="type-body">1. Your change is saved to GitHub, with a note of who changed what and when.</li>
            <li className="type-body">2. The site rebuilds itself and goes live in about 2 minutes.</li>
            <li className="type-body">3. Every morning at 6:15 AM Arizona time it rebuilds again, so yesterday's events drop off.</li>
          </ol>
          <p className="type-body mt-ds-md text-muted-foreground">You can also edit the files on GitHub yourself. The site updates the same way.</p>
          <button type="button" onClick={downloadBackup} className="ds-button ds-button-secondary hover:bg-primary hover:text-primary-foreground min-h-12 px-ds-lg mt-ds-md"><Download className="h-4 w-4" /> Download a backup</button>
        </div>
      </div>
    </section>
  )
}

function Dashboard({ login, onSignOut }: { login: string; onSignOut: () => void }) {
  const [section, setSection] = useState<Section>("overview")
  const [draft, setDraft] = useState<Rec | null>(null)
  const { refresh } = useSiteData()
  const changed = useCallback(() => {
    refresh().catch(() => undefined)
  }, [refresh])
  const clearDraft = useCallback(() => setDraft(null), [])
  const go = (s: Section) => {
    setDraft(null)
    setSection(s)
  }

  const usageForEventCat = (r: Rec) => {
    const n = events.filter((e) => e.category === str(r.id)).length
    return n ? `${n} upcoming event(s) are in this category. They won't show on the site until you move them to another one.` : null
  }
  const usageForDirCat = (r: Rec) => {
    const n = listings.filter((l) => l.category === str(r.id)).length
    const linked = LINKED_DIR_TYPES.includes(str(r.id)) ? "The Visit Black Arizona home page and the newcomer handbook link straight to this one, so those links would stop working." : ""
    const inUse = n ? `${n} listing(s) are in this type. They won't show on the site until you move them.` : ""
    return [inUse, linked].filter(Boolean).join("\n\n") || null
  }
  const usageForCity = (r: Rec) => {
    const n = events.filter((e) => e.city === str(r.name)).length + listings.filter((l) => l.city === str(r.name)).length
    return n ? `${n} event(s) and listing(s) are in this city.` : null
  }

  const nav: { s: Section; label: string; icon: typeof CalendarDays }[] = [
    { s: "overview", label: "Home", icon: LayoutDashboard },
    { s: "event", label: "Events", icon: CalendarDays },
    { s: "listing", label: "Directory", icon: Store },
    { s: "kids", label: "Kids", icon: Smile },
    { s: "event_category", label: "Event types", icon: Tags },
    { s: "dir_category", label: "Directory types", icon: ListTree },
    { s: "city", label: "Cities", icon: MapPin },
    { s: "doors", label: "The three doors & print digest", icon: DoorOpen },
    { s: "census", label: "Census", icon: BarChart3 },
    { s: "content", label: "Page text", icon: FileText },
    { s: "subscribers", label: "Email list", icon: Mail },
    { s: "inbox", label: "Inbox (optional)", icon: InboxIcon },
    { s: "settings", label: "Settings", icon: Settings },
  ]

  return (
    <AdminFrame>
      <div className="mx-auto grid max-w-[1600px] gap-ds-lg px-ds-md py-ds-lg md:px-ds-xl lg:grid-cols-[260px_1fr]">
        <aside className="lg:sticky lg:top-ds-lg lg:self-start">
          <nav aria-label="Sections" className="rounded-xl bg-background p-ds-sm">
            <ul className="flex gap-ds-xs overflow-x-auto lg:flex-col">
              {nav.map((n, index) => {
                const Icon = n.icon
                return (
                  <li key={n.s} data-index={index} className="shrink-0">
                    <button type="button" aria-current={section === n.s ? "page" : undefined} onClick={() => go(n.s)} className="group type-label flex min-h-11 w-full items-center gap-ds-sm whitespace-nowrap rounded-lg px-ds-md text-left hover:bg-muted aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground">
                      <Icon className="h-4 w-4" />
                      {n.label}
                      <span aria-hidden="true" className="ml-auto hidden h-2 w-2 rounded-full bg-accent group-aria-[current=page]:block" />
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>
          <div className="mt-ds-md rounded-xl bg-background p-ds-md">
            <p className="type-caption flex items-center gap-ds-xs text-muted-foreground"><Github className="h-4 w-4" /> {login}</p>
            <p className="type-mono truncate text-[12px] text-muted-foreground">{repoLabel}</p>
            <button type="button" onClick={onSignOut} className="type-label mt-ds-xs inline-flex min-h-11 items-center gap-ds-sm hover:underline"><LogOut className="h-4 w-4" /> Sign out</button>
          </div>
        </aside>

        <div className="min-w-0 rounded-xl bg-background p-ds-md md:p-ds-xl">
          {section === "overview" ? <Overview go={go} /> : null}
          {section === "inbox" ? <SupabaseArea><Inbox onDraft={(c, v) => { setSection(c); setDraft(v) }} /></SupabaseArea> : null}
          {section === "subscribers" ? (
            <section>
              <div className="border-b border-border pb-ds-lg">
                <h2 className="type-display text-[56px] uppercase">Email list</h2>
                <p className="type-body mt-ds-xs max-w-2xl text-muted-foreground">People who signed up for the weekly email. The main list lives in Brevo.</p>
              </div>
              <div className="mt-ds-lg grid gap-ds-lg xl:grid-cols-2">
                <div data-ok={brevoConnected()} className="rounded-xl border-2 border-foreground p-ds-lg data-[ok=true]:border-success">
                  <h3 className="type-heading">Brevo signup form</h3>
                  <p className="type-body mt-ds-xs">{brevoConnected() ? "Connected. Every signup goes straight to your Brevo list." : "Not connected yet. Until it is, signups come to your email instead."}</p>
                  <p className="type-mono mt-ds-sm break-all text-muted-foreground">{brevoFormUrl() || "No form link yet"}</p>
                  <button type="button" onClick={() => go("settings")} className="ds-button ds-button-secondary hover:bg-primary hover:text-primary-foreground min-h-12 px-ds-lg mt-ds-md">Change it in Settings</button>
                </div>
                <div className="rounded-xl border border-border p-ds-lg">
                  <h3 className="type-heading">See everyone who signed up</h3>
                  <p className="type-body mt-ds-xs text-muted-foreground">Brevo has the full list, plus who opened each email. Sign in to Brevo and go to Contacts.</p>
                  <a href="https://app.brevo.com/contact/list" target="_blank" rel="noopener noreferrer" className="ds-button ds-button-primary min-h-12 px-ds-lg mt-ds-md">Open Brevo contacts <ExternalLink className="h-4 w-4" /></a>
                </div>
              </div>
              <div className="mt-ds-xl">
                <SupabaseArea what="email"><Subscribers /><PassportCounts /></SupabaseArea>
              </div>
            </section>
          ) : null}
          {section === "doors" ? <DoorsEditor onChanged={changed} /> : null}
          {section === "census" ? <CensusEditor /> : null}
          {section === "settings" ? <SettingsEditor onChanged={changed} /> : null}
          {section === "content" ? <ContentEditor onChanged={changed} /> : null}
          {section === "event" || section === "listing" || section === "kids" || section === "event_category" || section === "dir_category" || section === "city" ? (
            <CollectionEditor
              def={collections[section]}
              draft={draft}
              onDraftUsed={clearDraft}
              onChanged={changed}
              usage={section === "event_category" ? usageForEventCat : section === "dir_category" ? usageForDirCat : section === "city" ? usageForCity : undefined}
            />
          ) : null}
        </div>
      </div>
    </AdminFrame>
  )
}

/* ------------------------------------------------------------------ */

function AdminGate() {
  const [login, setLogin] = useState<string | null | undefined>(getToken() ? undefined : null)

  useEffect(() => {
    if (login !== undefined) return
    verifyToken()
      .then(setLogin)
      .catch(() => {
        clearToken()
        setLogin(null)
      })
  }, [login])

  if (login === undefined) return <AdminFrame><p className="type-body p-ds-xl">Signing you in…</p></AdminFrame>
  if (!login) return <TokenLogin onDone={setLogin} />
  return (
    <Dashboard
      login={login}
      onSignOut={() => {
        clearToken()
        setLogin(null)
      }}
    />
  )
}

export default function Admin() {
  useMeta("Site admin | BLK in AZ", undefined, undefined, { noindex: true })
  useNoIndex()
  if (!githubConfigured) return <SetupGuide />
  return <AdminGate />
}
