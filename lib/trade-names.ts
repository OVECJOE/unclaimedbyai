import { SAMPLE } from "@/lib/landing-sample"
import type { Design } from "@/lib/wordmark"

export type TradeName = { name: string; why: string; design?: Design }

export type Trade = {
  slug: string
  /** As it reads in "names for my ...", like "bakery". */
  business: string
  names: TradeName[]
}

/** The day every name below was last asked about by hand, and had a free
 *  .com. The pages ask again on their own; this is the date they fall back to when
 *  the registry does not answer. Change it only after asking about them all. */
export const LISTED_ON = "2026-12-18"

const list = (rows: [name: string, why: string][]): TradeName[] =>
  rows.map(([name, why]) => ({
    name,
    why,
    // Some names already have a logo, from the home page's own example.
    design: SAMPLE.names.find((one) => one.name === name)?.design,
  }))

export const TRADES: Trade[] = [
  {
    slug: "bakery",
    business: "bakery",
    names: list([
      ["Ovenhour", "The hour the bread comes out."],
      ["Weekbake", "For a bakery with a weekly order."],
      ["Breadhour", "Says bread, and when to come for it."],
      ["Ovenlark", "Larks are up early. So are bakers."],
      ["Emberbake", "Warm, for wood-fired bread."],
      ["Doughlark", "Light and cheerful, for buns and doughnuts."],
      ["Bakeotter", "A friendly animal for the sign."],
      ["Doughember", "Dough and a glowing oven, for pizza or sourdough."],
      ["Pastrytide", "Pastry that comes in fresh, like the tide."],
    ]),
  },
  {
    slug: "candle",
    business: "candle business",
    names: list([
      ["Poured by Dusk", "Says the candles are poured by hand."],
      ["Dim the Lamps", "What people do before they light one."],
      ["Slowwick", "For candles that burn a long time."],
      ["Soot and Honey", "Dark and sweet, for beeswax."],
      ["Sunday Wick", "The slow day of the week."],
      ["Match and Wax", "The two things you need."],
      ["Candlefig", "Short, with a scent already in it."],
      ["Wick and Whistle", "Light-hearted, easy to say."],
      ["Kindlepot", "For candles poured into pots and jars."],
      ["Waxpetal", "For floral scents."],
      ["Eveningwax", "Says when to light it."],
      ["Maple Tallow", "For tallow candles and autumn scents."],
    ]),
  },
  {
    slug: "coffee-shop",
    business: "coffee shop",
    names: list([
      ["Saucer and Spoon", "For a sit-down place with real cups."],
      ["Tiny Cortado", "For a small shop that takes coffee seriously."],
      ["Roastling", "Small and young, for a new roaster."],
      ["Mornbean", "Morning and bean in one short word."],
      ["Cuppa Hill", "Sounds like a place people meet."],
      ["Pourhollow", "For pour-over coffee."],
      ["Crematide", "Crema is the gold layer on an espresso."],
      ["Bean Orchard", "For a shop that cares where beans grow."],
      ["Beanotter", "A friendly animal for the cup."],
      ["Brewfern", "Green and calm, for a shop full of plants."],
      ["Cuplark", "Larks are up early. So are coffee drinkers."],
      ["Roastmoor", "Dark and outdoorsy, for a strong roast."],
    ]),
  },
  {
    slug: "cleaning",
    business: "cleaning business",
    names: list([
      ["Tidy by Noon", "A promise about when you finish."],
      ["Suddenly Tidy", "How the house feels afterwards."],
      ["Mops and Manners", "Says the cleaners are polite too."],
      ["Dust and Gone", "Says the job in three words."],
      ["Rag and Polish", "Old-fashioned and careful."],
      ["Mop and Mint", "Fresh, and easy to remember."],
      ["Duster and Co", "Plain, for a small team."],
      ["Mop Parade", "Cheerful, for a van people notice."],
      ["Scrub and Song", "For cleaners who enjoy the work."],
      ["Sunday Mop", "For weekly home cleaning."],
      ["Gleamotter", "A friendly animal for the van."],
      ["Shinehollow", "Softer, for homes rather than offices."],
    ]),
  },
  {
    slug: "clothing",
    business: "clothing brand",
    names: list([
      ["Needle and Plum", "Sewing and a colour."],
      ["Pocket and Pleat", "Two details people look for."],
      ["Collar and Clover", "For shirts with a country feel."],
      ["Seam and Sparrow", "Small and light, for childrenswear."],
      ["Sleeve and Stone", "Solid, for workwear or menswear."],
      ["Button and Thyme", "Gentle, for handmade clothes."],
      ["Rack and Ruffle", "Playful, for dresses."],
      ["Pleat and Pine", "For autumn and winter pieces."],
      ["Thread by Noon", "For quick alterations or small runs."],
      ["Cotton Parade", "Bright, for basics and T-shirts."],
      ["Stitchmoor", "One word, for knitwear and wool."],
      ["Stitchotter", "A friendly animal for the label."],
    ]),
  },
  {
    slug: "dog-grooming",
    business: "dog grooming business",
    names: list([
      ["Goodboy Bath", "What every owner says, plus the service."],
      ["Waggle and Wash", "Says happy dogs and clean ones."],
      ["Mutt and Mint", "For every breed, and a fresh smell."],
      ["Snout and Soap", "Says the whole job in three words."],
      ["Scruffless", "What the dog is when it leaves."],
      ["Tailsuds", "Short, from nose to tail."],
      ["Pup and Comb", "Plain and gentle."],
      ["Neatmutt", "Before and after in one word."],
      ["Curlyhound", "For poodles and doodles."],
      ["Hound and Soap", "For big dogs too."],
      ["Sudsyhound", "Bubbly, easy to draw."],
      ["Fluffotter", "Soft and silly, for small breeds."],
    ]),
  },
  {
    slug: "skincare",
    business: "skincare brand",
    names: list([
      ["Dew and Clay", "A light product and a deep one."],
      ["Barefacehour", "The quiet time before bed."],
      ["Calm and Clay", "For masks and slow evenings."],
      ["Glow by Noon", "For a morning routine."],
      ["Petal and Oat", "Two soft ingredients."],
      ["Balm and Birch", "Clean and Nordic."],
      ["Face and Fern", "Plain and plant-based."],
      ["Skin and Thyme", "A herb, and a play on time."],
      ["Oat and Aloe", "Says what is in the jar."],
      ["Fernbalm", "One word, for a single hero product."],
      ["Lotusoat", "Short, with two ingredients in it."],
      ["Dewparade", "Bright, for a younger brand."],
    ]),
  },
  {
    slug: "photography",
    business: "photography business",
    names: list([
      ["Light and Larch", "For outdoor and wedding work."],
      ["Shutter and Sage", "Calm, for portraits and families."],
      ["Lens and Lark", "For early light and early starts."],
      ["Filmfern", "For people who still shoot film."],
      ["Stilllark", "A bird held still, like a photo."],
      ["Shutterfern", "Says photography, with something living."],
      ["Lensmoss", "Earthy, for nature work."],
      ["Fotolark", "Short and cheerful, for events."],
      ["Flashwren", "Small and quick, for parties."],
      ["Shutterwren", "Gentle, for newborn photos."],
      ["Lensharrow", "Stronger, for commercial work."],
      ["Shuttermoor", "Wide and open, for landscapes."],
    ]),
  },
  {
    slug: "landscaping",
    business: "landscaping business",
    names: list([
      ["Hedge and Hoe", "Two tools, easy to remember."],
      ["Moss and Mower", "Says lawns and gardens."],
      ["Digger and Fern", "For heavy work and planting."],
      ["Shovel and Shade", "For trees and patios."],
      ["Evergreen Rake", "For work all year round."],
      ["Mulch and Moss", "For beds and borders."],
      ["Lawn Harbor", "Steady, for regular mowing."],
      ["Turfwren", "Short, for laying turf."],
      ["Hedgelark", "Cheerful, for hedge trimming."],
      ["Groundfern", "For ground cover and planting."],
      ["Greenharrow", "A harrow is a tool that levels soil."],
      ["Lawnwren", "Small and neat, for small gardens."],
    ]),
  },
  {
    slug: "catering",
    business: "catering business",
    names: list([
      ["Plate and Plum", "Simple, with a colour for the brand."],
      ["Tray and Thyme", "For canapés and party trays."],
      ["Warm Platter", "Says the food arrives hot."],
      ["Platterfox", "Clever and quick, for office lunches."],
      ["Banquet Fox", "For weddings and big tables."],
      ["Feastlark", "Cheerful, for outdoor parties."],
      ["Ladlewren", "Homely, for soups and stews."],
      ["Platefern", "Fresh, for vegetarian menus."],
      ["Feastfern", "For garden parties."],
      ["Feastotter", "A friendly animal for the van."],
      ["Feastwren", "For small gatherings."],
      ["Cateringlark", "Says catering in the name itself."],
    ]),
  },
]

export const tradeTitle = (trade: Trade) =>
  `${trade.business.charAt(0).toUpperCase()}${trade.business.slice(1)} names with a free .com`
