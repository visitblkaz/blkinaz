import { createContext, useCallback, useContext, useState, type ReactNode } from "react"

type Ctx = { status: "ready"; version: number; refresh: () => Promise<void> }
const DataContext = createContext<Ctx>({ status: "ready", version: 0, refresh: async () => undefined })

/**
 * The site's data is bundled from apps/vite/data/*.json at build time, so it is ready instantly.
 * `refresh()` re-renders public pages after the webmaster area applies an edit (lib/data → hydrate).
 */
export function DataProvider({ children }: { children: ReactNode }) {
  const [version, setVersion] = useState(0)
  const refresh = useCallback(async () => setVersion((v) => v + 1), [])
  return <DataContext.Provider value={{ status: "ready", version, refresh }}>{children}</DataContext.Provider>
}

export const useSiteData = () => useContext(DataContext)
