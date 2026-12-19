import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { Shell } from "@/components/Shell"
import { useMeta } from "@/lib/useMeta"

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-border py-ds-xl">
      <h2 className="type-heading text-[28px] uppercase">{title}</h2>
      <div className="type-body mt-ds-md space-y-ds-md">{children}</div>
    </section>
  )
}

export default function Privacy() {
  useMeta("Privacy policy | BLK in AZ", "How BLK in AZ handles email signups, push alerts and visit counts, and what we never do with your information.")
  return (
    <Shell>
      <main className="mx-auto max-w-[1600px] px-ds-md md:px-ds-xl">
        <header className="py-ds-xl md:py-ds-2xl">
          <h1 className="type-display text-[56px] uppercase md:text-[112px]">Privacy</h1>
          <p className="type-body mt-ds-md max-w-2xl text-[20px]">BLK in AZ collects as little about you as we can. This page says what we do collect, why, and what we never do.</p>
        </header>

        <div className="max-w-3xl pb-ds-2xl">
          <Section title="Email addresses">
            <p>We only get your email address when you hand it to us, in one of two places:</p>
            <p><strong>The weekly email.</strong> If you sign up for the weekly email, your address goes to Brevo, the service that sends it. Brevo holds the list and sends the email. Every email has an unsubscribe link, and using it takes you off the list.</p>
            <p><strong>Save my passport.</strong> The Month Ahead passport has an optional save feature. If you use it, we email you a link that brings your passport back on a new phone or browser. That is the only thing that address is used for.</p>
            <p>Nothing else on the site asks for your email, your name, or a password. There are no accounts to create.</p>
          </Section>

          <Section title="Push alerts">
            <p>Alerts are opt-in. If you turn them on, they run through OneSignal, and your browser holds the permission. You can turn alerts off at any time in your browser settings, and turning them off stops them completely. We cannot turn them on for you.</p>
          </Section>

          <Section title="Visit counts">
            <p>We use Google Analytics and Google Search Console to count visits in aggregate: how many people came, which pages they read, which cities they searched. Those counts tell us what to list more of. They are not tied to your name or your email address.</p>
          </Section>

          <Section title="What we never do">
            <p>We do not sell personal information. We do not rent it, trade it, or hand it to advertisers. We do not publish phone numbers — not yours, and not a business's.</p>
          </Section>

          <Section title="Business listings">
            <p>Listings show public business information only: the business name, its address, and its public website and social links. If your business is listed and something is wrong, or you want the listing removed, use the <Link to="/submit#fix" className="underline underline-offset-4 hover:text-foreground">fix or remove a listing</Link> form and we will correct it or take it down.</p>
          </Section>

          <Section title="Questions">
            <p>For anything about privacy, email us at <a href="mailto:visitblkaz@gmail.com" className="underline underline-offset-4 hover:text-foreground">visitblkaz@gmail.com</a>.</p>
            <p>BLK in AZ is run by Premier Design Haus LLC, 6751 N Sunset Drive, #320, Glendale, AZ 85305.</p>
          </Section>
        </div>
      </main>
    </Shell>
  )
}
