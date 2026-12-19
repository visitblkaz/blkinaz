import {
  Baseball, Basketball, Bank, Binoculars, Buildings, Butterfly, CalendarStar, Car, Cactus, Champagne, Cheers, CowboyHat,
  FlagCheckered, Fish, Football, ForkKnife, Golf, Horse, MoonStars, Mountains, MusicNotes, Pepper, PersonSimpleHike,
  Planet, Plant, PawPrint, RoadHorizon, Sailboat, ShootingStar, Snowflake, SoccerBall, Tree, Drop, Atom, PuzzlePiece,
  Flower, Path, Hamburger, Crown, Signpost,
} from "@phosphor-icons/react"
import type { AppIcon } from "@/lib/data"

/*
 * Hub Feed 2 — verified general-visitor content, researched Dec 19, 2026.
 * Text follows the feed exactly. Nothing here comes from outside the feed.
 */

export type FeedLink = { href: string; label?: string }
export type FeedItem = {
  id: string
  title: string
  place?: string
  icon: AppIcon
  /** Short gold flag on the card face (status or key rule). */
  badge?: string
  body: string[]
  /** Ordered steps, shown as a numbered list (official wording). */
  steps?: string[]
  /** Bulleted points (official wording). */
  points?: string[]
  source: string
  links: FeedLink[]
}
export type FeedGroup = { title?: string; items: FeedItem[] }
export type FeedSectionData = { id: string; title: string; icon: AppIcon; intro?: string; introSource?: string; introLink?: FeedLink; groups: FeedGroup[] }

export const dayTrips: FeedSectionData = {
  id: "day-trips",
  title: "Day trips",
  icon: Car,
  groups: [{ items: [
    { id: "grand-canyon", title: "Grand Canyon — South Rim", icon: Mountains, body: ["Open all year, about 90% of park visitation.", "NPS lists the drive from Phoenix as approximately 231 miles and approximately four hours (I-17 to Flagstaff, I-40 to Williams, Highway 64 north)."], source: "National Park Service", links: [{ href: "https://www.nps.gov/grca/planyourvisit/directions.htm" }] },
    { id: "sedona", title: "Sedona", icon: Mountains, body: ["Red Rock Country city at the mouth of Oak Creek Canyon: red sandstone formations, arts community, Airport Mesa, Cathedral Rock, Bell Rock, and Boynton Canyon vortex sites.", "Approximately 113 miles and 2 hours from Phoenix."], source: "Visit Sedona / Sedona Chamber of Commerce & Tourism Bureau, 2026", links: [{ href: "https://visitsedona.com/about-us/" }] },
    { id: "antelope", title: "Antelope Canyon", place: "Near Page, Navajo Nation", icon: Mountains, badge: "Navajo guided tour required", body: ["Slot canyons in Lake Powell Navajo Tribal Park near Page, in the LeChee Chapter of the Navajo Nation.", "A Navajo Nation guided tour is required — Navajo Nation Parks & Recreation states, “Tour guides are mandatory in Antelope Canyon.”", "Approximately 275 miles and 4½ hours each way from Phoenix (planning estimate)."], source: "Navajo Nation Parks & Recreation", links: [{ href: "https://navajonationparks.org/tribal-parks/lake-powell/" }] },
    { id: "horseshoe", title: "Horseshoe Bend", place: "Glen Canyon National Recreation Area", icon: Mountains, body: ["A roughly 1,000-foot-deep, 270-degree bend in the Colorado River in Glen Canyon National Recreation Area.", "The overlook hike is 1.5 miles round-trip. Parking is on City of Page land, is paid, and NPS/America the Beautiful passes do not cover that parking lot.", "Approximately 275 miles and 4½ hours each way from Phoenix (planning estimate)."], source: "National Park Service, 2026", links: [{ href: "https://www.nps.gov/glca/planyourvisit/horseshoe-bend.htm" }] },
    { id: "monument-valley", title: "Monument Valley Navajo Tribal Park", place: "Navajo Nation, Arizona and Utah", icon: Mountains, badge: "Loop: guided tours only", body: ["Navajo Nation park (Navajo name Tse'Bii'Ndzisgaii), 91,696 acres across Arizona and Utah at 5,564 feet.", "The 17-mile loop is open to guided tours only, entry is first come, first served, and motorcycles are not accepted into the loop drive.", "Approximately 320 miles and 5½–6 hours each way from Phoenix (planning estimate)."], source: "Navajo Nation Parks & Recreation", links: [{ href: "https://navajonationparks.org/monument-valley/" }] },
    { id: "jerome", title: "Jerome", icon: Bank, body: ["Historic copper-mining town on Cleopatra Hill. Jerome State Historic Park's 1916 Douglas Mansion is a museum of Jerome-area and Douglas-family history.", "Approximately 110 miles and 2 hours from Phoenix (time published by Visit Arizona)."], source: "Arizona State Parks & Trails / Visit Arizona, 2026", links: [{ href: "https://azstateparks.com/jerome" }] },
    { id: "tombstone", title: "Tombstone", icon: CowboyHat, body: ["The “Town too Tough to Die”: O.K. Corral, Boothill Graveyard, gunfight shows and re-enactments, and museums.", "Approximately 185 miles and 3–3½ hours each way from Phoenix (planning estimate)."], source: "City of Tombstone, 2026", links: [{ href: "https://cityoftombstoneaz.gov/" }] },
    { id: "bisbee", title: "Bisbee", icon: Buildings, body: ["Former mining town in the Mule Mountains, now galleries and shops along crooked streets. The Copper Queen Mine tour gives visitors lanterns and helmets for a single-file train ride 1,500 feet into the mine.", "Approximately 205–210 miles and 3½–4 hours each way from Phoenix (planning estimate)."], source: "Visit Arizona / Discover Bisbee, 2026", links: [{ href: "https://www.visitarizona.com/places/cities/bisbee" }] },
    { id: "seligman", title: "Seligman", place: "Route 66", icon: RoadHorizon, body: ["Preserves “the Americana of yesteryear” at the start of the longest surviving section of Route 66, 160 miles to Topock; became the “Birthplace of Historic Route 66” in 1987.", "Approximately 165 miles and 2 hours 45 minutes from Phoenix (time published by Visit Arizona)."], source: "Visit Arizona, 2026", links: [{ href: "https://www.visitarizona.com/places/cities/seligman" }] },
    { id: "kingman", title: "Kingman", place: "Route 66", icon: RoadHorizon, body: ["Historic Route 66 city. The Powerhouse visitor center houses the Arizona Route 66 Museum, with vintage autos and neon signs.", "Approximately 195 miles and 3 hours from Phoenix (time published by Visit Arizona)."], source: "Visit Arizona, 2026", links: [{ href: "https://www.visitarizona.com/places/cities/kingman" }] },
    { id: "winslow", title: "Winslow", place: "Route 66", icon: RoadHorizon, body: ["Railroad and Route 66 town known for Standin' on the Corner Park at 2nd Street and Kinsley Avenue and the 1929 La Posada Hotel.", "Approximately 200 miles and 3–3½ hours each way from Phoenix (planning estimate)."], source: "Visit Arizona, 2026", links: [{ href: "https://www.visitarizona.com/places/cities/winslow" }] },
    { id: "flagstaff", title: "Flagstaff", place: "Route 66", icon: RoadHorizon, body: ["7,000-foot-elevation mountain city on historic Route 66 and the Santa Fe Railroad, a Grand Canyon gateway, and the first dark-sky community designated by DarkSky International.", "Approximately 145 miles and 2–2½ hours from Phoenix (planning estimate)."], source: "Visit Arizona, 2026", links: [{ href: "https://www.visitarizona.com/places/cities/flagstaff" }] },
  ] }],
}

export const outdoors: FeedSectionData = {
  id: "outdoors",
  title: "Outdoors",
  icon: PersonSimpleHike,
  groups: [{ items: [
    { id: "camelback", title: "Camelback Mountain — Cholla Trail", place: "Phoenix", icon: PersonSimpleHike, badge: "Extremely Difficult", body: ["City of Phoenix rates it “Extremely Difficult”: 1.5 miles, 1,420 feet of elevation change, summit 2,704 feet, “completely exposed to the elements” with “little shade.”", "The upper third is extremely steep and boulder-strewn, and the city recommends only capable, prepared, experienced hikers attempt the final third.", "On NWS Extreme Heat Warning days, Echo Canyon and Cholla Trail are restricted from 8 a.m. to 5 p.m."], source: "City of Phoenix, 2026", links: [{ href: "https://www.phoenix.gov/administration/departments/parks/activities-facilities/trails/heat-safety.html" }] },
    { id: "piestewa", title: "Piestewa Peak — Summit Trail", place: "Phoenix", icon: PersonSimpleHike, badge: "Extremely Difficult", body: ["City of Phoenix rates it “Extremely Difficult”: 1.2 miles and 1,200 feet of elevation change, steep and jagged switchbacks and modified steps.", "On NWS Extreme Heat Warning days the Summit Trail and associated Phoenix Mountains Preserve trails are restricted from 8 a.m. to 5 p.m.", "The lower Freedom Trail is rated “Difficult,” 3.7 miles, 720 feet."], source: "City of Phoenix, 2026", links: [{ href: "https://www.phoenix.gov/administration/departments/parks/activities-facilities/trails/piestewa-peak-dreamy-draw/piestewa-trails.html" }] },
    { id: "saguaro-np", title: "Saguaro National Park", place: "Tucson", icon: Cactus, body: ["Two districts flanking Tucson (Rincon Mountain District East, Tucson Mountain District West), more than 150 miles of designated trails.", "No car or RV camping, and hike-in campsites are only in the East district."], source: "National Park Service, 2026", links: [{ href: "https://www.nps.gov/sagu/index.htm" }] },
    { id: "dbg", title: "Desert Botanical Garden", place: "Phoenix", icon: Flower, body: ["Sonoran Desert garden at 1201 N. Galvin Parkway with 5 trails, 50,000 plants, and 4,800 plant species.", "Check the official site for seasonal hours and admission."], source: "Desert Botanical Garden, 2026", links: [{ href: "https://dbg.org/" }] },
    { id: "heard", title: "Heard Museum", place: "Phoenix", icon: Bank, body: ["Museum dedicated to the advancement of American Indian art, presenting the stories of American Indian people from a first-person perspective."], source: "Heard Museum, 2026", links: [{ href: "https://heard.org/" }] },
    { id: "mim", title: "Musical Instrument Museum (MIM)", place: "Phoenix", icon: MusicNotes, body: ["“The World's Only Global Musical Instrument Museum®.”", "Open daily 9 a.m.–5 p.m. per the museum."], source: "Musical Instrument Museum, 2026", links: [{ href: "https://mim.org/" }] },
    { id: "saguaro-lake", title: "Saguaro Lake", place: "Tonto National Forest", icon: Sailboat, body: ["Sonoran Desert lake rimmed with canyon walls and saguaro-studded shores in Tonto National Forest."], source: "U.S. Forest Service, Tonto National Forest, 2026", links: [{ href: "https://www.fs.usda.gov/r03/tonto/recreation/saguaro-lake" }] },
    { id: "lake-pleasant", title: "Lake Pleasant", place: "Northwest Valley", icon: Sailboat, body: ["Northwest-Valley regional park offering camping, boating, fishing, swimming, hiking, picnicking, and wildlife viewing."], source: "Maricopa County Parks & Recreation, 2026", links: [{ href: "https://www.maricopacountyparks.net/park-locator/lake-pleasant-regional-park/" }] },
    { id: "roosevelt-lake", title: "Roosevelt Lake", place: "Tonto National Forest", icon: Sailboat, body: ["Desert lake in Tonto National Forest allowing motorized and non-motorized boats, with numerous campgrounds, picnic sites, and boat launches."], source: "U.S. Forest Service, Tonto National Forest, 2026", links: [{ href: "https://www.fs.usda.gov/r03/tonto/recreation/roosevelt-lake-day-use-and-camping-areas" }] },
    { id: "tubing", title: "Salt River Tubing", place: "Mesa", icon: Drop, badge: "Seasonal", body: ["A float on the “gentle, meandering” Salt River through Tonto National Forest.", "The operator's published 2026 season opened April 25, 2026, moved to Fridays–Sundays only in September, and ended at the end of September, subject to change. No 2027 dates published yet."], source: "Salt River Tubing, 2026", links: [{ href: "https://www.srtubing.com/" }] },
    { id: "snowbowl", title: "Arizona Snowbowl", place: "Flagstaff", icon: Snowflake, body: ["Ski resort with 777 acres of skiable terrain, a 2,300-foot vertical drop, 8 lifts, and a long winter season typically spanning November to late April or early May."], source: "Arizona Snowbowl, 2026", links: [{ href: "https://www.snowbowl.ski/" }] },
  ] }],
}

const UWM = "https://www.uwm.com/press-release-october-2-2025"
export const sports: FeedSectionData = {
  id: "sports",
  title: "Sports",
  icon: Basketball,
  groups: [{ items: [
    { id: "suns", title: "Phoenix Suns", place: "Mortgage Matchup Center, downtown Phoenix", icon: Basketball, body: ["Play at Mortgage Matchup Center, downtown Phoenix."], source: "Phoenix Suns / Phoenix Mercury / United Wholesale Mortgage, 2025", links: [{ href: UWM }] },
    { id: "mercury", title: "Phoenix Mercury", place: "Mortgage Matchup Center, downtown Phoenix", icon: Basketball, body: ["Play at Mortgage Matchup Center, downtown Phoenix."], source: "Phoenix Suns / Phoenix Mercury / United Wholesale Mortgage, 2025", links: [{ href: UWM }] },
    { id: "dbacks", title: "Arizona Diamondbacks", place: "Chase Field, Phoenix", icon: Baseball, body: ["Play at Chase Field, Phoenix."], source: "Arizona Diamondbacks / MLB, 2026", links: [{ href: "https://www.mlb.com/dbacks/ballpark/information" }] },
    { id: "cardinals", title: "Arizona Cardinals", place: "State Farm Stadium, Glendale", icon: Football, body: ["Play at State Farm Stadium, Glendale."], source: "State Farm Stadium, 2026", links: [{ href: "https://www.statefarmstadium.com/about" }] },
    { id: "asu", title: "Arizona State Sun Devils", place: "Tempe", icon: Football, body: ["Football at Mountain America Stadium and basketball at Desert Financial Arena, both in Tempe."], source: "Sun Devil Athletics, 2026", links: [{ href: "https://thesundevils.com/sports/mens-basketball/schedule" }] },
    { id: "ua", title: "University of Arizona Wildcats", place: "Tucson", icon: Football, body: ["Football at Casino Del Sol Stadium and basketball at McKale Center at ALKEME Arena, both in Tucson.", "These are the university's current venue names; the football venue was formerly Arizona Stadium."], source: "University of Arizona Athletics, 2026", links: [{ href: "https://arizonawildcats.com/facilities/mckale-center-at-alkeme-arena/11" }] },
    { id: "rising", title: "Phoenix Rising FC", place: "Phoenix Rising Stadium, Phoenix", icon: SoccerBall, body: ["Play at Phoenix Rising Stadium in Phoenix, at 38th and Washington, just north of Phoenix Sky Harbor International Airport."], source: "Phoenix Rising FC, 2026", links: [{ href: "https://www.phxrisingfc.com/match/stadium/" }] },
  ] }],
}

export const bigCalendar: FeedSectionData = {
  id: "big-calendar",
  title: "The big annual calendar",
  icon: CalendarStar,
  groups: [{ items: [
    { id: "barrett-jackson", title: "Barrett-Jackson", place: "January · Scottsdale", icon: Car, body: ["The 2027 Scottsdale Auction is published for January 23–31, 2027, at WestWorld of Scottsdale."], source: "Barrett-Jackson, 2027", links: [{ href: "https://www.Barrett-Jackson.com/media/press-releases/2014-mclaren-p1-2019-mclaren-senna-1955-mercedes-benz-300sl-gullwing-2014-mercedes-benz-sls-amg-black-series-and-2021-lamborghini-aventador-svj-headline-elite-selection-of-coveted-supercars-selling-at-barrett-jackson-2027-scottsdale-auction", label: "barrett-jackson.com" }] },
    { id: "phoenix-open", title: "WM Phoenix Open", place: "February · TPC Scottsdale", icon: Golf, body: ["The 92nd edition is published for February 8–14, 2027. The 72-hole PGA TOUR event runs Thursday, February 11–Sunday, February 14.", "Hosted by The Thunderbirds."], source: "WM Phoenix Open, 2027", links: [{ href: "https://wmphoenixopen.com/tournament-fact-sheet/" }] },
    { id: "cactus-league", title: "Cactus League Spring Training", place: "February–March · Valley-wide", icon: Baseball, body: ["“Fifteen Major League teams, ten ballparks and five weeks of baseball across the Valley of the Sun.”", "The published 2027 schedule runs February 19–March 23 with 229 games across American Family Fields of Phoenix, Camelback Ranch-Glendale, Goodyear Ballpark, Hohokam Stadium, Peoria Stadium / Peoria Sports Complex, Salt River Fields at Talking Stick, Scottsdale Stadium, Sloan Park, Surprise Stadium, and Tempe Diablo Stadium."], source: "Cactus League, 2027", links: [{ href: "https://cactusleague.com/schedule.php" }] },
    { id: "renfest", title: "Arizona Renaissance Festival", place: "February–April weekends · Gold Canyon", icon: Crown, body: ["Saturdays and Sundays, February 6–April 4, 2027 (9 weekends), seven miles east of Apache Junction on U.S. Highway 60."], source: "Arizona Renaissance Festival, 2027", links: [{ href: "https://arizona.renfestinfo.com/" }] },
    { id: "nascar", title: "NASCAR at Phoenix Raceway", place: "Spring and fall weekends · Avondale", icon: FlagCheckered, badge: "Fall weekend — not the championship", body: ["2027 races: March 13–14 and October 22–24.", "Phoenix Raceway labels October 22–24, 2027 a “Fall NASCAR Weekend.” It is NOT the championship finale: NASCAR's 2027 schedule marks the October 24 Cup race as a Chase race, with the finale at Homestead-Miami on November 14, 2027."], source: "NASCAR / Phoenix Raceway, 2027", links: [{ href: "https://www.phoenixraceway.com/the-perch/" }] },
    { id: "arabian", title: "Scottsdale Arabian Horse Show", place: "February · Scottsdale", icon: Horse, body: ["The 72nd annual edition is published for February 11–21, 2027, issued by the Arabian Horse Association of Arizona."], source: "Scottsdale Arabian Horse Show / Arabian Horse Association of Arizona, 2027", links: [{ href: "https://www.scottsdaleshow.com/schedules/scottsdale-show-schedule" }] },
    { id: "fiesta-bowl", title: "Fiesta Bowl", place: "Late December / early January · Glendale", icon: Football, body: ["The College Football Playoff lists the CFP Quarterfinal at the Vrbo Fiesta Bowl for Wednesday, December 30, 2026, at State Farm Stadium in Glendale."], source: "College Football Playoff, 2026", links: [{ href: "https://collegefootballplayoff.com/sports/2021/9/7/fiesta-bowl" }] },
    { id: "restaurant-week", title: "Arizona Restaurant Week", place: "Spring and fall · statewide", icon: ForkKnife, body: ["A 10-day tasting tour each season, with participating eateries offering prix-fixe dinners at $33, $44, or $55 per person or per couple.", "Most recently published: Fall 2026, September 18–27. 2027 dates not yet published."], source: "Arizona Restaurant Association, 2026", links: [{ href: "https://azrestaurant.org/events/arizona-restaurant-week/" }] },
  ] }],
}

export const familyAttractions: FeedSectionData = {
  id: "family",
  title: "Family attractions",
  icon: PawPrint,
  groups: [{ items: [
    { id: "phoenix-zoo", title: "Phoenix Zoo", place: "Phoenix (Papago Park)", icon: PawPrint, body: ["Nonprofit zoo opened in 1962, covering 125 acres, operated by the Arizona Center for Nature Conservation.", "The only AZA-accredited zoo in the Valley, drawing roughly 1.4 million guests a year."], source: "Phoenix Zoo, 2026", links: [{ href: "https://phoenixzoo.org", label: "phoenixzoo.org" }] },
    { id: "odysea", title: "OdySea Aquarium", place: "Scottsdale", icon: Fish, body: ["The largest aquarium in the Southwest, at Arizona Boardwalk on the Salt River Pima-Maricopa Indian Community in Scottsdale.", "More than 2 million gallons and AZA-accredited, per its own About page."], source: "OdySea Aquarium, 2026", links: [{ href: "https://odyseaaquarium.com/about", label: "odyseaaquarium.com/about" }] },
    { id: "science-center", title: "Arizona Science Center", place: "Downtown Phoenix", icon: Atom, body: ["Hands-on science museum at 600 E. Washington St. with 300+ exhibits, the Dorrance DOME planetarium, and a five-story giant-screen theater."], source: "Arizona Science Center, 2026", links: [{ href: "https://azscience.org", label: "azscience.org" }] },
    { id: "childrens-museum", title: "Children's Museum of Phoenix", place: "Downtown Phoenix", icon: PuzzlePiece, body: ["Play museum for ages birth–10 at 215 N. 7th St., in the historic Monroe School building, with 300+ play experiences."], source: "Children's Museum of Phoenix, 2026", links: [{ href: "https://childrensmuseumofphoenix.org/about-the-museum", label: "childrensmuseumofphoenix.org" }] },
    { id: "wildlife-world", title: "Wildlife World Zoo, Aquarium & Safari Park", place: "Litchfield Park", icon: Binoculars, body: ["Combined zoo, aquarium, and safari park at 16501 W. Northern Ave. with 600+ species, per its own site."], source: "Wildlife World Zoo, 2026", links: [{ href: "https://wildlifeworld.com", label: "wildlifeworld.com" }] },
    { id: "butterfly", title: "Butterfly Wonderland", place: "Scottsdale", icon: Butterfly, body: ["The largest indoor butterfly conservatory in America, per its own About page: thousands of free-flying butterflies in a glass conservatory at Arizona Boardwalk."], source: "Butterfly Wonderland, 2026", links: [{ href: "https://butterflywonderland.com/about", label: "butterflywonderland.com/about" }] },
  ] }],
}

const TTB = "https://www.ttb.gov/regulated-commodities/beverage-alcohol/wine/ava-establishment-dates"
export const wineCountry: FeedSectionData = {
  id: "wine",
  title: "Wine country",
  icon: Cheers,
  intro: "Arizona has exactly three federally recognized American Viticultural Areas (AVAs), established by the Alcohol and Tobacco Tax and Trade Bureau (TTB) by final rule in the Federal Register.",
  introSource: "TTB",
  introLink: { href: TTB },
  groups: [
    { title: "The three AVAs", items: [
      { id: "sonoita", title: "Sonoita AVA", place: "Established October 26, 1984", icon: Plant, body: ["Arizona's first AVA: high grassland wine country around Sonoita and Elgin, south of Tucson, across Santa Cruz, Pima, and Cochise Counties, roughly 325 square miles."], source: "TTB, 1984", links: [{ href: TTB }] },
      { id: "willcox", title: "Willcox AVA", place: "Established 2016", icon: Plant, body: ["Arizona's second AVA: the state's largest at approximately 526,000 acres (822 square miles) in Cochise and Graham Counties, centered on the town of Willcox.", "A wine-industry guide to Arizona's regions puts Willcox at over two-thirds of the state's wine grapes."], source: "TTB, 2016", links: [{ href: TTB }] },
      { id: "verde-valley", title: "Verde Valley AVA", place: "Established 2021", icon: Plant, body: ["Arizona's third AVA: about 200 square miles in Yavapai County around Cottonwood, Clarkdale, and Cornville.", "At the time of the petition it had 24 commercial vineyards (about 125 acres) and 11 wineries."], source: "TTB, 2021", links: [{ href: TTB }] },
    ] },
    { title: "Three wineries", items: [
      { id: "page-springs", title: "Page Springs Cellars", place: "Cornville · Verde Valley AVA", icon: Champagne, body: ["Winery and bistro on Oak Creek at 1500 N. Page Springs Rd., about 20 minutes from Sedona.", "Its own FAQ names Syrah as the wine it is best known for."], source: "Page Springs Cellars, 2026", links: [{ href: "https://pagespringscellars.com/faqs", label: "pagespringscellars.com/faqs" }] },
      { id: "callaghan", title: "Callaghan Vineyards", place: "Elgin · Sonoita AVA", icon: Champagne, body: ["Founded in 1990 by Kent Callaghan at 336 Elgin Rd.; a 25-acre vineyard at 4,800 feet growing Mediterranean and Spanish varieties.", "Its wines have been served at the White House four times, per its own site."], source: "Callaghan Vineyards, 2026", links: [{ href: "https://callaghanvineyards.com", label: "callaghanvineyards.com" }] },
      { id: "carlson-creek", title: "Carlson Creek Vineyard", place: "Willcox · Willcox AVA", icon: Champagne, body: ["Family-owned estate winery. Its on-site winery opened in 2022 at 4574 E. Robbs Rd., Willcox, with a tasting room there and additional tasting rooms in Scottsdale and Cottonwood."], source: "Carlson Creek Vineyard, 2026", links: [{ href: "https://carlsoncreek.com", label: "carlsoncreek.com" }] },
    ] },
  ],
}

const VA_DARK = "https://explore.visitarizona.com/checkout/474/visit-arizona/4095/visit-arizona-experiences/deal/9250/starstruck-arizona-dark-sky-expedition?template=embed"
export const darkSkies: FeedSectionData = {
  id: "dark-skies",
  title: "Dark skies",
  icon: MoonStars,
  groups: [{ items: [
    { id: "flagstaff-dark", title: "Flagstaff", place: "The world's first International Dark Sky City", icon: MoonStars, body: ["Designated October 24, 2001 by DarkSky International (then the International Dark-Sky Association). The designation founded the International Dark Sky Places program."], source: "DarkSky International, 2001", links: [{ href: "https://darksky.org/news/how-one-arizona-city-inspired-a-global-conservation-program" }] },
    { id: "grand-canyon-dark", title: "Grand Canyon National Park", place: "International Dark Sky Park", icon: ShootingStar, body: ["Provisional status in 2016 and full certification in June 2019, after a multi-year retrofit of its exterior lighting."], source: "DarkSky International / National Park Service, 2019", links: [{ href: "https://darksky.org/places/grand-canyon-national-park-dark-sky-park/" }] },
    { id: "oracle", title: "Oracle State Park", place: "International Dark Sky Park", icon: ShootingStar, body: ["Designated 2014. In the northern foothills of the Santa Catalina Mountains, where the Catalinas block Tucson's skyglow, giving a convenient, authentic dark-sky experience close to the city."], source: "Visit Arizona / DarkSky International, 2014", links: [{ href: VA_DARK, label: "visitarizona.com" }] },
    { id: "kartchner", title: "Kartchner Caverns State Park", place: "International Dark Sky Park", icon: ShootingStar, body: ["Designated 2017. The living limestone cave state park south of Benson pairs its cave tours with certified dark skies."], source: "Visit Arizona / DarkSky International, 2017", links: [{ href: VA_DARK, label: "visitarizona.com" }] },
    { id: "saguaro-dark", title: "Saguaro National Park", place: "Urban Night Sky Place", icon: Cactus, badge: "Urban Night Sky Place — not a Dark Sky Park", body: ["Certified November 13, 2023 as an Urban Night Sky Place, not a Dark Sky Park — the ninth in the world at the time.", "A park in two districts flanking Tucson that protects an authentic nighttime experience in the midst of a large urban area."], source: "National Park Service / DarkSky International, 2023", links: [{ href: "https://www.nps.gov/sagu/learn/news/2023-11-13_https-www-nps-gov-sagu-learn-news-2023-11-13_urban-night-sky-place-announcement-htm.htm" }] },
    { id: "lowell", title: "Lowell Observatory", place: "Flagstaff", icon: Planet, body: ["The visitor anchor: founded in 1894 on Mars Hill, where Pluto was discovered by Clyde Tombaugh in February 1930.", "Visitors get the Giovale Open Deck Observatory (six telescopes, including a 32-inch reflector, among the largest public observing setups in Arizona), the 1896 24-inch Clark Refractor, and the Pluto Discovery Dome."], source: "Lowell Observatory, 2026", links: [{ href: "https://lowell.edu", label: "lowell.edu" }] },
  ] }],
}

export const scenicDrives: FeedSectionData = {
  id: "scenic-drives",
  title: "Scenic drives",
  icon: Path,
  intro: "Distances and times are approximate; road status changes — check ADOT (AZ 511) before driving.",
  groups: [{ items: [
    { id: "oak-creek", title: "Oak Creek Canyon — SR 89A", place: "Sedona to Flagstaff", icon: Signpost, badge: "Partially closed — not a through route", body: [
      "Current status, checked December 19, 2026: PARTIALLY CLOSED. Do not plan it as a through drive.",
      "November 2026 flooding severely damaged the switchbacks section. Per ADOT, the highway remains closed from approximately milepost 387, just south of Pine Flat Campground, to the Oak Creek Vista overlook at milepost 390, with no estimated time for completion.",
      "The road is open from Sedona up the canyon to about milepost 387. Travel between Sedona and Flagstaff runs on SR 179 and Interstate 17.",
      "The drive: a 15-mile National Scenic Byway stretch climbing about 2,200 feet from Sedona through the canyon to the switchbacks and Oak Creek Vista, about an hour of driving without stops.",
    ], source: "U.S. Forest Service, Coconino National Forest / ADOT via City of Sedona, November 12, 2026", links: [{ href: "https://www.fs.usda.gov/r03/coconino/recreation/oak-creek-canyon-scenic-drive" }, { href: "https://www.sedonaaz.gov/Home/Components/News/News/8063/1198" }] },
    { id: "apache-trail", title: "Apache Trail — SR 88", place: "Apache Junction to Roosevelt Lake", icon: Signpost, badge: "Middle section: primitive road", body: [
      "Historic road built in 1904 to haul construction materials for Roosevelt Dam (completed 1911).",
      "Open end-to-end again, but the reopened middle is not a regular-car road. The 5-mile unpaved section from Fish Creek Vista (milepost 222) to milepost 227 near Reavis Trailhead Road — closed since September 2019 flooding — reopened in September 2024 under an interim project that restored limited access. It reopened as a primitive road, not a rebuilt highway.",
      "The steep 1.5-mile Fish Creek Hill stretch (mileposts 222–223.5) is signed “CAUTION: PRIMITIVE ROAD — No Trailers — 4-Wheel Drive and UTVs Only (Except Authorized Vehicles).”",
      "The last eastbound turnaround is Fish Creek Vista (milepost 222) and the last westbound turnaround is Reavis Trailhead Road (milepost 227.6). Trailers and boats reach Apache Lake from the east side via SR 188.",
      "Canyon Lake, Tortilla Flat, and the paved western portion from Apache Junction remain accessible to regular vehicles.",
    ], source: "ADOT, 2026", links: [{ href: "https://azdot.gov/SR88ApacheTrail" }] },
    { id: "red-rock-byway", title: "Red Rock Scenic Byway — SR 179", place: "Village of Oak Creek to Sedona", icon: RoadHorizon, body: [
      "A 7.5-mile designated section (mileposts 302.5–310) past Bell Rock, Courthouse Butte, Cathedral Rock, and the Chapel of the Holy Cross turnoff; about 20 minutes of driving, several hours with stops.",
      "An All-American Road — the Federal Highway Administration's highest scenic-byway designation, and Arizona's first — announced September 22, 2005.",
    ], source: "ADOT / Arizona Memory Project, 2005", links: [{ href: "https://redrockscenicbyway.org/history-of-the-byway" }] },
    { id: "catalina-highway", title: "Catalina Highway (Sky Island Scenic Byway)", place: "Tucson to Mt. Lemmon", icon: Tree, body: [
      "The only paved road into the upper Santa Catalina Mountains, climbing from Tanque Verde Road in northeast Tucson toward the Mt. Lemmon summit.",
      "A 27-mile stretch from the Lower Sonoran desert life zone to Canadian-zone forest — the biological equivalent of driving from Mexico to Canada — rising from about 2,800 feet to over 8,000 feet, with temperatures up to about 30°F cooler at the top; about an hour of driving plus stops.",
      "The road can close for snow or fire danger.",
    ], source: "U.S. Forest Service, Coronado National Forest, 2026", links: [{ href: "https://www.fs.usda.gov/r03/coronado/recreation/catalina-highway-scenic-drive" }] },
  ] }],
}

export const arizonaFood: FeedSectionData = {
  id: "food",
  title: "Arizona food",
  icon: ForkKnife,
  groups: [{ items: [
    { id: "sonoran-dog", title: "The Sonoran hot dog", place: "Tucson", icon: Hamburger, body: [
      "A bacon-wrapped frank, grilled and set into a soft bolillo-style roll, topped with pinto beans, diced tomato and onion, mustard, mayonnaise, and jalapeño salsa, usually with a grilled güero chile alongside.",
      "It originated in Hermosillo, Sonora, and crossed into Tucson with street-cart vendors. Tucson made it its signature: its best-known stands are El Güero Canelo (a James Beard America's Classics winner in 2018) and BK, Visit Tucson runs an official Sonoran Dog Trail, and UNESCO named Tucson its first U.S. Creative City of Gastronomy in 2015.",
    ], source: "Visit Tucson, 2026", links: [{ href: "https://www.visittucson.org/blog/post/its-a-sonoran-thing/" }] },
    { id: "chimichanga", title: "The chimichanga", place: "An Arizona argument", icon: Pepper, badge: "Two claims, no winner", body: [
      "A burrito deep-fried until the tortilla blisters gold. Both claims below are claims; we do not pick a winner.",
      "Tucson's claim: El Charro Café (founded in 1922 by Monica Flin) tells that Flin accidentally dropped a burrito into the deep fryer, started a Spanish curse in front of her young nieces and nephews, caught herself, and said “chimichanga” instead — roughly, “thingamajig.” Tellings date the accident anywhere from the restaurant's early years to the early 1950s.",
      "Phoenix's claim: Macayo's says its founder, Woody Johnson, invented the chimichanga in 1946 as a fryer experiment at his first restaurant, Woody's El Nido, and that by 1952, when Woody's El Nido became Macayo's, it was a main menu item.",
      "No contemporary document settles the dispute; the earliest print record found is a 1960 Casa Molina advertisement in Tucson. In 2011 the two rival restaurants jointly backed a petition to make the chimichanga Arizona's official state food; it failed.",
    ], source: "Phoenix New Times, 2014 / Food Republic, 2026", links: [{ href: "https://www.macayo.com/" }, { href: "https://elcharrocafe.com/" }] },
    { id: "prickly-pear", title: "Prickly pear", place: "Statewide", icon: Cactus, body: [
      "The magenta fruit of the prickly pear cactus (the fruit is called tuna) is Arizona's signature desert flavor: its syrup sweetens and colors margaritas and lemonades at bars and resorts across the state, and the fruit is made into jellies and candies.",
      "The Arizona-Sonora Desert Museum notes the fruit also feeds desert wildlife, including javelinas and jackrabbits.",
    ], source: "The Arizona Republic, 2026", links: [{ href: "https://www.azcentral.com/story/travel/arizona/2026/06/23/prickly-pear-drinks-phoenix-hotels/89232408007/", label: "azcentral.com" }] },
  ] }],
}

