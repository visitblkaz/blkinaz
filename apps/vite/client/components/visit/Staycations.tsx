import { useState } from "react"
import { ArrowSquareOut, Bank, Bed, Buildings, CaretDown, City, Drop, Flower, Leaf, Mountains, Sparkle, SunHorizon } from "@phosphor-icons/react"
import type { AppIcon } from "@/lib/data"
import { IconTabs, SectionHead, TabPanel } from "@/components/visit/ui"
import { AddToPlan } from "@/components/AddToPlan"
import { spotItem } from "@/lib/myPlan"

/* General visitor picks, each checked on its own official website. Black-owned stays are included and marked (owner's decision, Dec 23, 2026). */

type Kind = "resort" | "historic" | "wellness" | "springs" | "canyon" | "dayspa" | "hotel"
type Stay = { id: string; name: string; city: string; about: string; spa?: string; href: string; site: string; kind: Kind; blackOwned?: boolean; checked?: string }

const KIND_ICON: Record<Kind, AppIcon> = { resort: Buildings, historic: Bank, wellness: Leaf, springs: Drop, canyon: Mountains, dayspa: Flower, hotel: Buildings }

const METRO: Stay[] = [
  { id: "biltmore", name: "Arizona Biltmore", city: "Phoenix", about: "Historic luxury, pools, golf.", spa: "Tierra Luna Spa", href: "https://www.arizonabiltmore.com/wellness/", site: "arizonabiltmore.com", kind: "historic" },
  { id: "phoenician", name: "The Phoenician", city: "Scottsdale", about: "Three-level pools, 18-hole golf.", spa: "The Phoenician Spa", href: "https://www.thephoenician.com/spa/", site: "thephoenician.com", kind: "resort" },
  { id: "camelback", name: "JW Marriott Camelback Inn", city: "Scottsdale", about: "Pueblo-style casitas, Camelback Golf Club.", spa: "The Spa at Camelback Inn", href: "https://www.marriott.com/en-us/hotels/phxcb-jw-marriott-scottsdale-camelback-inn-resort-and-spa/spa/", site: "marriott.com (JW Marriott Scottsdale Camelback Inn page)", kind: "resort" },
  { id: "princess", name: "Fairmont Scottsdale Princess", city: "Scottsdale", about: "Multiple pools, TPC Scottsdale golf.", spa: "Well & Being Spa and Sisley-Paris Spa", href: "https://www.scottsdaleprincess.com/spa-scottsdale", site: "scottsdaleprincess.com", kind: "resort" },
  { id: "sanctuary", name: "Sanctuary Camelback Mountain", city: "Paradise Valley", about: "Mountainside luxury.", spa: "Sanctuary Spa", href: "https://www.sanctuaryaz.com", site: "sanctuaryaz.com", kind: "resort" },
  { id: "royal-palms", name: "Royal Palms Resort and Spa", city: "Phoenix", about: "1929 Mediterranean retreat, 24-hour pool.", spa: "Alvadora Spa", href: "https://www.hyatt.com/unbound-collection/en-US/phxub-royal-palms-resort-and-spa/spa", site: "hyatt.com (Royal Palms page)", kind: "historic" },
  { id: "hermosa", name: "Hermosa Inn", city: "Paradise Valley", about: "1930s hacienda, 43 garden casitas.", spa: "Blue Door Spa (guests only)", href: "https://www.hermosainn.com", site: "hermosainn.com", kind: "historic" },
  { id: "valley-ho", name: "Hotel Valley Ho", city: "Old Town Scottsdale", about: "1956 mid-century icon, two pools.", spa: "VH Spa", href: "https://www.hotelvalleyho.com", site: "hotelvalleyho.com", kind: "historic" },
  { id: "andaz", name: "Andaz Scottsdale", city: "Scottsdale", about: "Bungalows on 23 acres, three pools.", spa: "Palo Verde Spa & Apothecary (adults 18+)", href: "https://www.hyatt.com/andaz/en-US/phxaz-andaz-scottsdale-resort-and-bungalows/spa", site: "hyatt.com (Andaz Scottsdale page)", kind: "resort" },
  { id: "mountain-shadows", name: "Mountain Shadows", city: "Paradise Valley", about: "Boutique, par-3 Short Course, two pools.", href: "https://www.mountainshadows.com", site: "mountainshadows.com", kind: "resort" },
  { id: "wigwam", name: "The Wigwam", city: "Litchfield Park", about: "Historic since 1929, 54 holes of golf, waterslide tower pool.", spa: "LeMond's Aveda Salon - Spa", href: "https://www.wigwamarizona.com", site: "wigwamarizona.com", kind: "historic" },
  { id: "civana", name: "CIVANA", city: "Carefree", about: "Destination wellness resort, daily classes.", href: "https://www.civanacarefree.com", site: "civanacarefree.com", kind: "wellness" },
  { id: "castle", name: "Castle Hot Springs", city: "Morristown", about: "Remote mineral hot springs resort, overnight guests only.", href: "https://www.castlehotsprings.com", site: "castlehotsprings.com", kind: "springs" },
  { id: "comfort-suites", name: "Comfort Suites Glendale", city: "Glendale", about: "All-suite hotel across from State Farm Stadium — outdoor pool, hot tub, breakfast included.", href: "https://www.choicehotels.com/en-ca/arizona/glendale/comfort-suites-hotels/az296?checkInDate=2025-01-22&checkOutDate=2025-01-23", site: "choicehotels.com (Comfort Suites Glendale page)", kind: "hotel", blackOwned: true, checked: "Dec 23, 2026" },
]

const TUCSON: Stay[] = [
  { id: "miraval", name: "Miraval Arizona", city: "Tucson", about: "All-inclusive wellness retreat, adults 18+.", spa: "Life in Balance Spa", href: "https://www.miravalresorts.com/arizona", site: "miravalresorts.com/arizona", kind: "wellness" },
  { id: "starr-pass", name: "JW Marriott Tucson Starr Pass", city: "Tucson", about: "Arnold Palmer golf, lazy river.", spa: "Hashani Spa", href: "https://www.marriott.com/en-us/hotels/tussp-jw-marriott-tucson-starr-pass-resort-and-spa/overview/", site: "marriott.com (Starr Pass page)", kind: "resort" },
  { id: "dove-mountain", name: "The Ritz-Carlton, Dove Mountain", city: "Marana", about: "Five-Star, 235-foot waterslide, Nicklaus golf, 26 miles of trails.", spa: "The Ritz-Carlton Spa, Dove Mountain", href: "https://www.ritzcarlton.com/en/hotels/tusrz-the-ritz-carlton-dove-mountain/overview/", site: "ritzcarlton.com (Dove Mountain page)", kind: "resort" },
  { id: "ventana", name: "Loews Ventana Canyon", city: "Tucson", about: "Two Tom Fazio golf courses, heated pools.", spa: "Lakeside Spa", href: "https://www.loewshotels.com/ventana-canyon", site: "loewshotels.com/ventana-canyon", kind: "resort" },
  { id: "la-paloma", name: "The Westin La Paloma", city: "Tucson", about: "Nicklaus golf, waterslide.", spa: "La Paloma Spa & Salon", href: "https://www.lapalomaresort.com", site: "lapalomaresort.com", kind: "resort" },
  { id: "hacienda", name: "Hacienda Del Sol", city: "Tucson", about: "Historic 1929 guest ranch, award-winning dining.", spa: "The Spa at Hacienda del Sol", href: "https://www.haciendadelsol.com", site: "haciendadelsol.com", kind: "historic" },
  { id: "arizona-inn", name: "Arizona Inn", city: "Tucson", about: "Historic boutique inn since 1930, casitas and gardens.", href: "https://www.arizonainn.com", site: "arizonainn.com", kind: "historic" },
]

const BEYOND: Stay[] = [
  { id: "lauberge", name: "L'Auberge de Sedona", city: "Sedona", about: "Creekside cottages on Oak Creek.", spa: "L'Apothecary Spa", href: "https://www.lauberge.com", site: "lauberge.com", kind: "resort" },
  { id: "enchantment", name: "Enchantment Resort", city: "Sedona, Boynton Canyon", about: "Casitas facing the red rocks.", spa: "Mii amo destination spa", href: "https://www.enchantmentresort.com", site: "enchantmentresort.com", kind: "canyon" },
  { id: "little-america", name: "Little America Hotel", city: "Flagstaff", about: "500 acres of Ponderosa pine, family road-trip base.", href: "https://flagstaff.littleamerica.com/", site: "flagstaff.littleamerica.com", kind: "resort" },
  { id: "el-tovar", name: "El Tovar Hotel", city: "Grand Canyon South Rim", about: "1905 National Historic Landmark on the rim. Link is the official concessioner site.", href: "https://www.grandcanyonlodges.com/lodging/el-tovar-hotel/", site: "grandcanyonlodges.com", kind: "canyon" },
  { id: "new-day", name: "Sedona's New Day Spa", city: "West Sedona", about: "Standalone day spa. Named a USA TODAY 10Best top-10 day spa, per its site.", href: "https://www.sedonanewdayspa.com", site: "sedonanewdayspa.com", kind: "dayspa" },
  { id: "jenesis-house", name: "The Jenesis House", city: "Sedona", about: "Adults-only wellness estate on four acres under the red rocks — ten suites, a tea house, a bath house, and a pool. The first Black woman-owned resort in Arizona.", spa: "Spa, bath house & tea house", href: "https://www.thejenesishouse.com", site: "thejenesishouse.com", kind: "wellness", blackOwned: true, checked: "Dec 23, 2026" },
]

const AREAS = [
  { id: "metro", label: "Phoenix & Scottsdale", hint: `${METRO.length} picks`, icon: City },
  { id: "tucson", label: "Tucson", hint: `${TUCSON.length} picks`, icon: SunHorizon },
  { id: "beyond", label: "Beyond the Metros", hint: `${BEYOND.length} picks`, icon: Mountains },
]

export function Staycations() {
  const [area, setArea] = useState("metro")
  const [open, setOpen] = useState<string | null>(null)
  const list = area === "metro" ? METRO : area === "tucson" ? TUCSON : BEYOND

  return (
    <section id="stays" aria-labelledby="stays-title" className="scroll-mt-28 border-t border-border py-ds-2xl md:py-ds-3xl">
      <SectionHead id="stays-title" icon={Bed} title="Staycations, spas & stays" />
      <p className="type-body mt-ds-lg max-w-3xl">These are general visitor picks: resorts, spas and hotels anyone can use. The Black-owned stays are marked, and the Black-owned directory is its own section.</p>
      <p className="type-caption mt-ds-xs text-muted-foreground">Each property checked on its own official website.</p>

      <IconTabs
        idBase="stays"
        label="Choose an area"
        value={area}
        onChange={(id) => {
          setArea(id)
          setOpen(null)
        }}
        className="mt-ds-xl grid gap-ds-sm sm:grid-cols-3"
        items={AREAS}
      />

      <TabPanel idBase="stays" active={area} className="mt-ds-lg">
        <ul className="grid gap-ds-md md:grid-cols-2 xl:grid-cols-3">
          {list.map((s, index) => {
            const Icon = KIND_ICON[s.kind]
            const isOpen = open === s.id
            const panelId = `stay-${s.id}`
            return (
              <li key={s.id} data-index={index} className="rounded-xl border-2 border-border bg-background has-[[aria-expanded=true]]:border-primary">
                <button type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={() => setOpen(isOpen ? null : s.id)} className="group flex min-h-20 w-full items-start gap-ds-md rounded-xl p-ds-lg text-left hover:bg-muted">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground" aria-hidden="true">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="type-heading block text-[22px]">{s.name}</span>
                    <span className="type-label block text-muted-foreground">{s.city}</span>
                    {s.blackOwned ? (
                      <span className="type-label mt-ds-xs inline-block rounded-full bg-accent px-ds-sm py-ds-xs text-accent-foreground">Black-owned</span>
                    ) : null}
                    {s.spa ? (
                      <span className="type-caption mt-ds-xs flex items-center gap-ds-xs">
                        <Sparkle className="h-4 w-4 shrink-0 text-foreground" aria-hidden="true" />
                        {s.spa}
                      </span>
                    ) : null}
                  </span>
                  <CaretDown className="mt-ds-xs h-6 w-6 shrink-0 transition-transform group-aria-expanded:rotate-180" aria-hidden="true" />
                </button>
                <div id={panelId} hidden={!isOpen} className="border-t border-border px-ds-lg pb-ds-lg pt-ds-md">
                  <p className="type-body">{s.about}</p>
                  <div className="mt-ds-md flex flex-wrap gap-ds-sm">
                    <AddToPlan item={spotItem({ id: `stay-${s.id}`, title: s.name, sub: `Stay · ${s.city}`, href: s.href })} className="ds-button ds-button-primary min-h-12 px-ds-lg" />
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="ds-button ds-button-secondary inline-flex min-h-12 items-center gap-ds-sm">
                      Official website
                      <ArrowSquareOut className="h-5 w-5" aria-hidden="true" />
                    </a>
                  </div>
                  <p className="type-mono mt-ds-sm break-words text-[12px] text-muted-foreground">{`Source: ${s.site}, official website, checked ${s.checked ?? "Dec 19, 2026"}`}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </TabPanel>
    </section>
  )
}
