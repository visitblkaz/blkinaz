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

export default function Terms() {
  useMeta("Terms of use | BLK in AZ", "The plain terms for using BLK in AZ: event listings, tickets, business listings and the printed digest.")
  return (
    <Shell>
      <main className="mx-auto max-w-[1600px] px-ds-md md:px-ds-xl">
        <header className="py-ds-xl md:py-ds-2xl">
          <h1 className="type-display text-[56px] uppercase md:text-[112px]">Terms</h1>
          <p className="type-body mt-ds-md max-w-2xl text-[20px]">The plain terms for using BLK in AZ. By using the site, you accept them.</p>
        </header>

        <div className="max-w-3xl pb-ds-2xl">
          <Section title="What this site is">
            <p>BLK in AZ lists Black events and Black-owned businesses across Arizona, for information. We pull together what organizers and businesses have already published, put it in one place, and link back to the source.</p>
          </Section>

          <Section title="Event details can change">
            <p>Event details come from the organizer's own published sources: their event page, their site, their posts. Times, venues, lineups and prices can change after we list them, and events can be cancelled. Every event page carries a link to the source. Check it before you go.</p>
          </Section>

          <Section title="Tickets and money">
            <p>We do not sell tickets, and we never hold money for an event. When an event needs a ticket, the link on the event page takes you to the organizer or the venue, and you buy from them. Groups arrange group tickets through the organizer's own link the same way.</p>
          </Section>

          <Section title="Business listings">
            <p>Businesses are listed from public information: name, address, public website and social links. Being listed is not an endorsement, and it costs the business nothing. If you run a listed business and something is wrong, or you want the listing removed, use the <Link to="/submit#fix" className="underline underline-offset-4 hover:text-foreground">fix or remove a listing</Link> form and we will correct it or take it down.</p>
          </Section>

          <Section title="Who owns what">
            <p>The site's own writing, design and name belong to BLK in AZ, run by Premier Design Haus LLC. Event and business names, logos, photos and details belong to the organizers and businesses they came from, and are shown here to tell you about them.</p>
          </Section>

          <Section title="The printed digest">
            <p>The printed Digest is a separate product. It is sold through its own listing, and buying it is covered by the terms on that listing. Nothing on this site requires buying it.</p>
          </Section>

          <Section title="Questions">
            <p>For anything about these terms, email us at <a href="mailto:visitblkaz@gmail.com" className="underline underline-offset-4 hover:text-foreground">visitblkaz@gmail.com</a>.</p>
            <p>BLK in AZ is run by Premier Design Haus LLC, 6751 N Sunset Drive, #320, Glendale, AZ 85305.</p>
          </Section>
        </div>
      </main>
    </Shell>
  )
}
