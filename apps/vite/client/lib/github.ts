import { siteConfig } from "@/lib/siteConfig"

/**
 * Minimal GitHub Contents API client for the webmaster area. Every save is a commit to
 * `${githubDataDir}/<file>.json` on the configured branch; the deploy workflow then rebuilds the site.
 * The token is the webmaster's own fine-grained token (this repository only, Contents: read & write).
 * It's kept in this browser only (sessionStorage, or localStorage if "remember" is ticked).
 */

const TOKEN_KEY = "blkinaz-gh-token"
export const githubConfigured = Boolean(siteConfig.githubOwner && siteConfig.githubRepo)
export const repoLabel = `${siteConfig.githubOwner}/${siteConfig.githubRepo}`
const API = `https://api.github.com/repos/${siteConfig.githubOwner}/${siteConfig.githubRepo}`

export function getToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || ""
  } catch {
    return ""
  }
}
export function setToken(token: string, remember: boolean) {
  try {
    sessionStorage.setItem(TOKEN_KEY, token)
    if (remember) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* ignore */
  }
}
export function clearToken() {
  try {
    sessionStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* ignore */
  }
}

async function gh(path: string, init: RequestInit = {}, accept = "application/vnd.github+json") {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { Accept: accept, Authorization: `Bearer ${getToken()}`, "X-GitHub-Api-Version": "2022-11-28", ...(init.headers ?? {}) },
    cache: "no-store",
  })
  if (!res.ok) {
    const body = await res.text()
    const err = new Error(res.status === 401 ? "That key didn't work. Sign in again." : res.status === 404 ? "Couldn't find the site's files. Check that your key is set up for this site." : res.status === 409 ? "Someone else saved at the same time. Try again." : `GitHub said no (${res.status}). Try again in a minute. Details: ${body.slice(0, 200)}`)
    ;(err as Error & { status?: number }).status = res.status
    throw err
  }
  return res
}

/** Confirms the token can push to the repository. Returns the account name. */
export async function verifyToken(): Promise<string> {
  const repo = (await (await gh("")).json()) as { permissions?: { push?: boolean } }
  if (!repo.permissions?.push) throw new Error("That key can look but can't save. Make a new key and set Contents to Read and write.")
  const user = await fetch("https://api.github.com/user", { headers: { Authorization: `Bearer ${getToken()}` } })
  return user.ok ? ((await user.json()) as { login: string }).login : "webmaster"
}

const toB64 = (text: string) => {
  const bytes = new TextEncoder().encode(text)
  let bin = ""
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(bin)
}
const fromB64 = (b64: string) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, "")), (c) => c.charCodeAt(0)))
const filePath = (name: string) => `/contents/${siteConfig.githubDataDir}/${name}`

/** Reads a data file from the branch. */
export async function readDataFile<T>(name: string): Promise<{ data: T; sha: string }> {
  const meta = (await (await gh(`${filePath(name)}?ref=${encodeURIComponent(siteConfig.githubBranch)}`)).json()) as { sha: string; content?: string; size: number }
  const text = meta.content ? fromB64(meta.content) : await (await gh(`${filePath(name)}?ref=${encodeURIComponent(siteConfig.githubBranch)}`, {}, "application/vnd.github.raw")).text()
  return { data: JSON.parse(text) as T, sha: meta.sha }
}

/** One record per line: readable in GitHub and gives clean diffs. */
export const formatData = (data: unknown) =>
  Array.isArray(data) ? `[\n${data.map((o) => `  ${JSON.stringify(o)}`).join(",\n")}\n]\n` : `${JSON.stringify(data, null, 2)}\n`

/** Writes a data file as one commit. */
export async function writeDataFile(name: string, data: unknown, sha: string, message: string) {
  await gh(filePath(name), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, content: toB64(formatData(data)), sha, branch: siteConfig.githubBranch }),
  })
}

/** Read → change → write, retrying once if the file changed in between. */
export async function updateDataFile<T>(name: string, change: (data: T) => T, message: string): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const { data, sha } = await readDataFile<T>(name)
    const next = change(data)
    try {
      await writeDataFile(name, next, sha, message)
      return next
    } catch (e) {
      if ((e as { status?: number }).status === 409 && attempt === 0) continue
      throw e
    }
  }
}
