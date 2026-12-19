import {
  AirplaneTilt, Bug, Car, Clock, CloudLightning, Drop, Gauge, HandPalm, IdentificationCard, Lightning, PersonSimpleHike,
  ShieldCheck, ShieldWarning, Ticket, ThermometerHot, Tipi, Waves, Wind, Mountains, MapTrifold,
} from "@phosphor-icons/react"
import type { FeedSectionData } from "@/lib/visitFeed2"

/* Hub Feed 2 — practical and safety entries. Official wording kept exactly as given in the feed. */

export const desertSafety: FeedSectionData = {
  id: "desert-safety",
  title: "Monsoon & desert safety",
  icon: CloudLightning,
  groups: [{ items: [
    { id: "monsoon", title: "Monsoon season", place: "June 15 – September 30, every year", icon: CloudLightning, body: ["June 15 through September 30, every year: the Southwest U.S. National Weather Service offices define that fixed window as “The Monsoon.”", "A period of extreme heat is typically ongoing at its onset, followed by daily rounds of thunderstorms."], source: "National Weather Service, Monsoon Safety", links: [{ href: "https://www.weather.gov/twc/MonsoonSafety" }] },
    { id: "dust", title: "Dust storms", place: "Official wording", icon: Wind, badge: "Pull Aside, Stay Alive", body: ["Never drive into a dust storm. If you cannot exit the highway before it hits:"], steps: [
      "Check traffic and slow down.",
      "Pull completely off the paved roadway (not in a travel lane or on the shoulder).",
      "Set the emergency brake.",
      "Turn off ALL vehicle lights including flashers.",
      "Take your foot off the brake.",
      "Stay in the vehicle with your seatbelt on until it passes.",
    ], points: ["Lights are turned off so drivers behind you do not follow your lights and crash into your parked car."], source: "Arizona Department of Transportation, June 8, 2026", links: [{ href: "https://azdot.gov/news/never-drive-dust-storms-pull-aside-stay-alive" }] },
    { id: "floods", title: "Flash floods", place: "Official wording", icon: Waves, badge: "Turn Around, Don't Drown", body: ["Never drive through flooded roadways."], points: [
      "Road beds may be washed out under the water.",
      "Six inches of water reaches the bottom of most passenger cars and can cause loss of control and stalling.",
      "A foot of water floats many vehicles.",
      "Two feet of rushing water can carry away most vehicles including SUVs and pickups.",
      "Six inches of moving water can also knock a person off their feet.",
      "Do not camp or park along streams and washes during threatening weather.",
    ], source: "National Weather Service", links: [{ href: "http://www.weather.gov/tsa/hydro_TADD", label: "weather.gov" }] },
    { id: "heat", title: "Heat safety basics", place: "Official wording", icon: ThermometerHot, body: [
      "Stay cool: stay in air-conditioned buildings, do not rely on a fan as your primary cooling device, limit outdoor activity especially at midday, wear loose, lightweight, light-colored clothing, and check on at-risk friends, family, and neighbors at least twice a day.",
      "Stay hydrated: drink more than usual and do not wait until you are thirsty; drink two to four cups of water every hour while working or exercising outside; avoid alcohol and high-sugar liquids.",
      "Heat stroke — body temperature above 103°, hot red dry or moist skin, rapid strong pulse, possible unconsciousness — is a medical emergency: call 911 immediately and move the person to a cooler place.",
    ], source: "Arizona Department of Health Services, 2026", links: [{ href: "https://www.azdhs.gov/documents/preparedness/epidemiology-disease-control/extreme-weather/heat/heat-warning-safety-tips.pdf", label: "azdhs.gov (PDF)" }] },
    { id: "scorpions", title: "Scorpions", place: "Arizona bark scorpion", icon: Bug, body: [
      "The Arizona bark scorpion (adults about 2–3 inches) is the only scorpion of medical concern in the United States.",
      "Bark scorpions shelter in crevices by day (common around buildings and hollow block walls in the low desert), are active at night, and are active most of the year when nighttime temperatures are above 70°F.",
      "Stings are painful and can be deadly for small children without medical support — seek immediate care for a stung child.",
    ], source: "University of Arizona Cooperative Extension, az1768, 2018", links: [{ href: "https://extension.arizona.edu/sites/extension.arizona.edu/files/pubs/az1768-2018.pdf", label: "extension.arizona.edu (PDF)" }] },
    { id: "trail-closures", title: "Trail closures in extreme heat", place: "City of Phoenix", icon: PersonSimpleHike, badge: "Closed 8 a.m.–5 p.m. on warning days", body: [
      "Under the City of Phoenix Trail Heat Safety Program, the Camelback Mountain trails, the Piestewa Peak Summit Trail and its connecting routes, and the Holbert, Mormon, and Hau'pal Loop trails at South Mountain are closed from 8 a.m. to 5 p.m. on days when the National Weather Service issues an Extreme Heat Warning.",
      "Access to the National Trail from the Pima Canyon Trailhead is also restricted during those warnings.",
    ], source: "City of Phoenix, Parks and Recreation Board, October 22, 2026", links: [{ href: "https://www.phoenix.gov/content/dam/phoenix/parkssite/documents/boardmeetings/10.22.2026_parks_and_recreation_board_packet.pdf", label: "phoenix.gov (PDF)" }] },
  ] }],
}

export const newResidents: FeedSectionData = {
  id: "new-residents",
  title: "New resident basics",
  icon: IdentificationCard,
  groups: [{ items: [
    { id: "license", title: "License and registration", place: "Due immediately", icon: IdentificationCard, badge: "Immediately — no grace period", body: ["ADOT MVD states: “State law requires that you obtain an Arizona vehicle registration and driver license, immediately if any of the following apply”:"], points: [
      "You work in Arizona (other than seasonal agricultural work).",
      "You are registered to vote in Arizona.",
      "You place children in school without paying the nonresident tuition rate.",
      "You have a business with an office in Arizona that bases and operates vehicles in this state.",
      "You obtain a state license or pay school tuition at the Arizona resident rate.",
      "Your business operates vehicles transporting goods or passengers within Arizona.",
      "You remain in Arizona for a total of seven months or more during any calendar year, regardless of your permanent residence.",
    ], steps: undefined, source: "Arizona Department of Transportation, Motor Vehicle Division, 2026", links: [{ href: "https://azdot.gov/mvd/services/driver-license-ID/new-to-arizona" }] },
    { id: "emissions", title: "Emissions testing", place: "Phoenix and Tucson metro areas", icon: Gauge, body: [
      "Required in the Phoenix and Tucson metropolitan areas, including if you commute into them. ADEQ runs the program and ADOT advises completing the test before visiting an MVD office.",
      "Vehicles five years old or less, 1966 model year or older, and electric vehicles are among the exemptions.",
      "For renewals, test no sooner than 90 days before the registration expires; results are sent electronically to MVD.",
    ], source: "Arizona Department of Environmental Quality / ADOT, 2026", links: [{ href: "https://azdeq.gov/emissions-testing-essential" }] },
    { id: "electricity", title: "Electricity — APS or SRP, by address", place: "Phoenix metro", icon: Lightning, body: [
      "APS (Arizona Public Service) is the state's largest and longest-serving energy provider, serving approximately 1.5 million customers across 11 of Arizona's 15 counties.",
      "SRP (Salt River Project) is a community-based, not-for-profit providing water and power to more than 2 million people in central Arizona, including more than 1.2 million electric customers.",
      "Parts of the Phoenix metro fall in each territory — check the specific address with the utilities rather than assuming by city.",
    ], source: "APS / SRP, 2026", links: [{ href: "https://www.aps.com/en/about/" }, { href: "https://www.srpnet.com/about/about-srp" }] },
    { id: "water", title: "Water in the desert", place: "City of Phoenix", icon: Drop, body: [
      "The City of Phoenix states its reliable water supply remains strong despite long-term drought: nearly 60% comes from the Salt and Verde Rivers delivered by SRP, about 40% from the Colorado River delivered by the Central Arizona Project, and about 2% from groundwater.",
      "The state's Assured Water Supply Program lets Phoenix plan 100 years and beyond.",
    ], source: "City of Phoenix, Water Services, 2026", links: [{ href: "https://www.phoenix.gov/administration/departments/waterservices/supply-conservation/drought/drought-shortage-operations.html" }] },
    { id: "aza", title: "The second airport: Mesa Gateway (AZA)", place: "Southeastern Mesa", icon: AirplaneTilt, body: [
      "In southeastern Mesa, about 20 miles southeast of Phoenix; a reliever airport for Phoenix Sky Harbor International Airport and an operating base for Allegiant Air.",
      "Renamed from Phoenix-Mesa Gateway to Mesa Gateway Airport on December 17, 2024.",
    ], source: "Mesa Gateway Airport, 2024", links: [{ href: "https://gatewayairport.com", label: "gatewayairport.com" }] },
  ] }],
}

export const rockyPoint: FeedSectionData = {
  id: "rocky-point",
  title: "Rocky Point practical",
  icon: MapTrifold,
  groups: [{ items: [
    { id: "reentry", title: "Coming back by land — documents", place: "U.S. re-entry", icon: IdentificationCard, body: [
      "U.S. citizens 16 and older need a WHTI-compliant document: a U.S. passport book, a U.S. passport card, an enhanced driver's license, or a trusted traveler card (SENTRI/Global Entry).",
      "U.S. and Canadian citizen children under 16 may present a birth certificate.",
      "A regular or REAL ID driver's license alone is not a border document.",
    ], source: "U.S. Customs and Border Protection, WHTI guidance (compiled by Baja Bound, verified September 2026)", links: [{ href: "https://www.bajabound.com/travel-guide/documents-for-us-reentry?r=meta", label: "bajabound.com" }] },
    { id: "mx-insurance", title: "Mexican auto insurance is legally required", place: "Mexico and Sonora", icon: ShieldCheck, body: [
      "Since 2013, Mexican federal law (Ley de Caminos, Puentes y Autotransporte Federal, Article 63 Bis) has required every vehicle on federal roads, highways, and bridges to carry civil liability insurance, and U.S. or Canadian policies are not recognized — the policy must be issued by a Mexican insurance company.",
      "Sonora also requires liability insurance by state law (since April 2025).",
      "Liability insurance is still required inside the Sonora free zone, even though no vehicle import permit is needed there.",
    ], source: "Baja Bound, 2026", links: [{ href: "https://www.bajabound.com/insurance-info/understanding-mexican-insurance-laws" }] },
    { id: "lukeville", title: "Lukeville crossing hours", place: "Highway 85 & Border, Lukeville, AZ", icon: Clock, badge: "6 a.m.–8 p.m. daily · not 24 hours", body: [
      "6:00 a.m. to 8:00 p.m. daily (Arizona time), per the office hours CBP publishes for the Lukeville, Arizona port of entry.",
      "It is not a 24-hour port — plan the return drive to be in line well before 8:00 p.m.",
      "Note: CBP's own Lukeville page also carries a passenger-processing table with a conflicting Sunday line; the office-hours block and CBP's live wait-times feed both say 6 a.m.–8 p.m. every day, so check the CBP page before a Sunday or holiday crossing.",
    ], source: "U.S. Customs and Border Protection, 2026", links: [{ href: "https://www.cbp.gov/about/contact/ports/lukeville-arizona-2602" }] },
    { id: "sonora-advisory", title: "Sonora travel advisory", place: "U.S. Department of State", icon: ShieldWarning, badge: "Level 3 — Reconsider Travel", body: ["Sonora is Level 3 — Reconsider Travel, U.S. Department of State, May 29, 2026."], source: "U.S. Department of State, Mexico Travel Advisory, May 29, 2026", links: [{ href: "https://travel.state.gov/en/international-travel/travel-advisories/mexico" }] },
  ] }],
}

export const tribalLands: FeedSectionData = {
  id: "tribal-lands",
  title: "Visiting tribal lands",
  icon: Tipi,
  groups: [{ items: [
    { id: "navajo-parks", title: "Navajo Tribal Parks are not national parks", place: "Antelope Canyon · Monument Valley", icon: Ticket, badge: "National park pass not accepted", body: [
      "Antelope Canyon and Monument Valley are managed by Navajo Nation Parks & Recreation on Navajo Nation land.",
      "The National Park Pass (America the Beautiful) is NOT accepted at any Navajo Tribal Park location. Entry fees are per person, per entry, per location, and guided tours cost extra.",
    ], source: "Navajo Nation Parks & Recreation", links: [{ href: "https://navajonationparks.org/guided-tour-operators/" }] },
    { id: "antelope-tour", title: "Antelope Canyon — guided tour only", place: "Lake Powell Navajo Tribal Park", icon: Mountains, badge: "Guide mandatory", body: [
      "All areas of the Lake Powell – Antelope Canyon locations are accessible only via guided tour; tour guides are mandatory for every Antelope Canyon location, booked through the operators Navajo Nation Parks & Recreation lists.",
      "The tribal entry fee is $15 per person, per location, per day, on top of the tour price.",
    ], source: "Navajo Nation Parks & Recreation", links: [{ href: "https://navajonationparks.org/guided-tour-operators/antelope-canyon-tour-operators/" }] },
    { id: "monument-fees", title: "Monument Valley", place: "Entry and permits", icon: Car, body: [
      "Entry is $10 per person per day plus $15 per vehicle.",
      "Motorcycles are not accepted into the 17-mile loop drive because of rough terrain and deep sand.",
      "Hiking beyond the Wildcat Trail requires a Backcountry Permit from the Visitor Center (sign in/out before hiking), and photography, filming, weddings, and paintings require a Special Use Permit.",
    ], source: "Navajo Nation Parks & Recreation", links: [{ href: "https://navajonationparks.org/monument-valley/" }] },
    { id: "etiquette", title: "Etiquette", place: "In Navajo Nation Parks & Recreation's own words", icon: HandPalm, body: [
      "“Respect the privacy and customs of the Navajo people. Do not wander across residential areas or disturb property. Obtain permission before taking pictures of the Navajo people.”",
    ], points: [
      "Commercial photographs or video require a valid permit.",
      "Stay on designated trails and routes.",
      "Pets are not allowed in Navajo Tribal Park areas.",
      "Do not climb on the monuments, sacred sites, or buttes, and do not write on rock walls or leave debris — all Navajo Tribal Park scenic areas are considered sacred sites protected by Navajo Nation law.",
      "Do not disturb or remove animals, plants, rocks, or artifacts.",
      "Drones, dogs, and firearms are prohibited on the Navajo Nation.",
      "All areas of the Navajo Nation are closed to non-Navajos unless they hold a valid camping, hiking, or backcountry permit.",
    ], source: "Navajo Nation Parks & Recreation, Rules & Regulations", links: [{ href: "https://navajonationparks.org/rules-regulations/" }] },
  ] }],
}
