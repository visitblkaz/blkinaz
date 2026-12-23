/**
 * Site configuration — public values only. Never put a secret, service-role key or password here.
 *
 * Each value can be filled in directly below, or supplied at build time as a GitHub repository
 * variable (Settings → Secrets and variables → Actions → Variables) — see .github/workflows/deploy.yml.
 * scripts/prerender.mjs reads the same values when it builds the search-engine pages.
 */
const env = import.meta.env

export const siteConfig = {
  /** Canonical public address. */
  siteUrl: "https://visitblkaz.com",
  /**
   * GitHub repository that holds the site AND its data files (apps/vite/data/*.json).
   * The webmaster area reads and writes those files here. Public values only — the webmaster's
   * access token is typed in at /admin and stays in their browser; it never goes in this file.
   */
  githubOwner: (env.VITE_GITHUB_OWNER as string | undefined) || "visitblkaz",
  githubRepo: (env.VITE_GITHUB_REPO as string | undefined) || "blkinaz",
  githubBranch: (env.VITE_GITHUB_BRANCH as string | undefined) || "main",
  /** Folder of the data files inside the repository. */
  githubDataDir: "apps/vite/data",
  /** Supabase project URL, e.g. https://abcd1234.supabase.co */
  supabaseUrl: (env.VITE_SUPABASE_URL as string | undefined) || "",
  /** Supabase publishable / anon key (public — access is controlled by row level security). */
  supabaseAnonKey: (env.VITE_SUPABASE_ANON_KEY as string | undefined) || "",
  /** Google Analytics 4 measurement ID, e.g. G-XXXXXXXXXX */
  gaMeasurementId: (env.VITE_GA_MEASUREMENT_ID as string | undefined) || "",
  /** OneSignal Web Push app ID (public). Enables push alerts by city and category.
   * The GitHub variable VITE_ONESIGNAL_APP_ID overrides; the fallback is the BLK in AZ app's
   * public ID (it ships in every visitor's page source by design). */
  oneSignalAppId:
    (env.VITE_ONESIGNAL_APP_ID as string | undefined) || "1aa92fb1-ad32-4a9a-9e0c-fc323b4bdb3b",
  /** Optional hosted form URL (Formspree/Basin). Only used when Supabase is not connected. */
  formEndpoint: "",
  /**
   * Brevo subscription form URL (public). In Brevo: Contacts → Forms → Create a subscription form →
   * pick your weekly list → Share → “Embed” / HTML code, and copy the form's action URL, e.g.
   * https://a1b2c3.sibforms.com/serve/MUIFA…  Never paste a Brevo API key here.
   */
  brevoFormUrl: (env.VITE_BREVO_FORM_URL as string | undefined) || "",
}
