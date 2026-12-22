/**
 * The Bucket List (locked Dec 21, 2026): 25 places to check off across a
 * year, on the Visit door. Every stop is a listing already in the directory
 * with working links — no new places, no photos. Progress is saved on the
 * visitor's own device only.
 */
export type BucketStop = {
  /** Directory listing slug — also the saved check-off key. */
  slug: string
  /** What to do there, in plain words. */
  do: string
  /** City the stop sits in (matches the listing). */
  city: string
}

export const BUCKET_LIST: BucketStop[] = [
  { slug: "grassrootz-bookstore", do: "Spend an hour with the shelves at Grassrootz Bookstore in Eastlake Park", city: "Phoenix" },
  { slug: "the-diaspora-collective-soko-market-at-latha", do: "Shop the Soko market at the Diaspora Collective in Heritage Square", city: "Phoenix" },
  { slug: "straw-and-wool", do: "Try on a hat at Straw and Wool on Roosevelt Row", city: "Phoenix" },
  { slug: "stardust-and-sage", do: "Step into Stardust & Sage, the apothecary on Roosevelt Row", city: "Phoenix" },
  { slug: "thrift-stories-boutique", do: "Dig through both storefronts at Thrift Stories Boutique", city: "Phoenix" },
  { slug: "lo-los-chicken-waffles", do: "Sit down to chicken and waffles at Lo-Lo's", city: "Phoenix" },
  { slug: "latha-restaurant-and-bar", do: "Eat across the diaspora at LATHA, then walk its market", city: "Phoenix" },
  { slug: "a-t-oasis-coffee-and-tea-shop", do: "Take coffee slow at A.T. Oasis", city: "Phoenix" },
  { slug: "sugarjam-the-southern-kitchen", do: "Do brunch at SugarJam in the Scottsdale Airpark", city: "Scottsdale" },
  { slug: "mobazz-barbershop", do: "Get a cut at MoBazz in Old Town Scottsdale", city: "Scottsdale" },
  { slug: "lush-cafe-and-lounge", do: "Catch dinner with live music at Lush in Tempe", city: "Tempe" },
  { slug: "blk-arizona-run-club", do: "Run a Sunday morning at Tempe Town Lake with the run club", city: "Tempe" },
  { slug: "free-expressions-by-dashonna", do: "Book hair care at Free Expressions in Downtown Tempe", city: "Tempe" },
  { slug: "warren-s-supper-club", do: "Make a night of Warren's Supper Club in Chandler", city: "Chandler" },
  { slug: "hairloks-by-arlette", do: "Visit HAIRLOKS by ARLETTE, doing locs and braids since 1996", city: "Chandler" },
  { slug: "ambiance-beauty-bar", do: "Stop by Ambiance Beauty Bar in Mesa", city: "Mesa" },
  { slug: "chef-brian-s-comfort-kitchen", do: "Reserve a table at Chef Brian's Comfort Kitchen in Tucson", city: "Tucson" },
  { slug: "zemam-s-ethiopian-restaurant", do: "Eat at Zemam's, family-owned on Broadway since 1993", city: "Tucson" },
  { slug: "janet-and-ray-s", do: "Try the Caribbean-soul menu at Janet & Ray's on East 22nd", city: "Tucson" },
  { slug: "urban-fresh", do: "Go plant-based downtown at Urban Fresh", city: "Tucson" },
  { slug: "blue-lotus-artists-collective-blac", do: "See a show at Blue Lotus Artists' Collective in the Pioneer Building", city: "Tucson" },
  { slug: "barbea-williams-performing-company", do: "Take a dance class with Barbea Williams Performing Company", city: "Tucson" },
  { slug: "kuttz-barber-shop-and-college", do: "Road-trip to Kuttz Barber Shop & College in Flagstaff", city: "Flagstaff" },
  { slug: "real-life-ministries-surprise", do: "Spend a Sunday morning at Real Life Ministries in Surprise", city: "Surprise" },
  { slug: "euphoria-reign", do: "Visit Euphoria Reign, the vegan salon and wig studio in Youngtown", city: "Youngtown" },
]
