import type { El } from "@/lib/wordmark"

/**
 * Small symbols a name can carry, each drawn in a 100 by 100 box in flat
 * colour. A name gets one when its own words mention the idea: a leash gives a loop, a bill gives a coin, a nest gives a
 * house. A name that mentions nothing gets a plain shape instead.
 */

const S = 13
const line = (d: string, tone: "ink" | "accent" = "ink", sw = S): El => ({
  tag: "path",
  d,
  fill: "none",
  stroke: tone,
  sw,
  cap: "round",
  join: "round",
})
const solid = (d: string, tone: "ink" | "accent" = "accent"): El => ({
  tag: "path",
  d,
  fill: tone,
})
const dot = (
  cx: number,
  cy: number,
  r: number,
  tone: "ink" | "accent" = "accent"
): El => ({
  tag: "circle",
  cx,
  cy,
  r,
  fill: tone,
})
const ring = (
  cx: number,
  cy: number,
  r: number,
  tone: "ink" | "accent" = "ink",
  sw = S
): El => ({
  tag: "circle",
  cx,
  cy,
  r,
  fill: "none",
  stroke: tone,
  sw,
})

type Concept = { words: string[]; draw: () => El[] }

export const CONCEPTS: Record<string, Concept> = {
  loop: {
    words: [
      "leash",
      "link",
      "chain",
      "tie",
      "bond",
      "pair",
      "match",
      "join",
      "connect",
      "knot",
      "loop",
      "weave",
      "bind",
      "hook",
    ],
    draw: () => [ring(34, 50, 21), ring(66, 50, 21, "accent")],
  },
  spark: {
    words: [
      "spark",
      "idea",
      "bright",
      "light",
      "lamp",
      "lantern",
      "glow",
      "star",
      "shine",
      "flare",
      "beam",
      "kindle",
      "ember",
      "flame",
      "candle",
    ],
    draw: () => [
      solid("M50 6Q54 46 94 50Q54 54 50 94Q46 54 6 50Q46 46 50 6Z"),
      dot(80, 20, 7, "ink"),
    ],
  },
  leaf: {
    words: [
      "leaf",
      "fern",
      "plant",
      "grow",
      "green",
      "cedar",
      "garden",
      "tree",
      "seed",
      "sprout",
      "bloom",
      "clover",
      "moss",
      "maple",
      "birch",
      "herb",
      "root",
      "orchard",
      "meadow",
      "forest",
    ],
    draw: () => [
      solid("M16 82C14 42 42 16 86 16C86 60 60 86 16 82Z"),
      line("M16 84L52 48", "ink", 8),
    ],
  },
  drop: {
    words: [
      "drop",
      "pour",
      "drip",
      "water",
      "brew",
      "rain",
      "tide",
      "river",
      "wash",
      "sip",
      "wave",
      "stream",
      "dew",
      "splash",
      "spring",
      "ocean",
      "harbor",
      "harbour",
      "dock",
      "quay",
    ],
    draw: () => [
      solid("M50 8C50 8 20 42 20 62A30 30 0 0 0 80 62C80 42 50 8 50 8Z"),
    ],
  },
  cup: {
    words: [
      "cup",
      "mug",
      "coffee",
      "roast",
      "bean",
      "grind",
      "cafe",
      "espresso",
      "mocha",
      "latte",
      "tea",
      "kettle",
      "crema",
      "barista",
    ],
    draw: () => [
      solid("M16 38H72V56A28 28 0 0 1 44 84A28 28 0 0 1 16 56Z"),
      ring(78, 52, 11, "ink", 8),
      line("M36 12Q30 20 36 26M52 12Q46 20 52 26", "ink", 7),
    ],
  },
  paw: {
    words: [
      "paw",
      "pup",
      "dog",
      "pet",
      "kennel",
      "wag",
      "tail",
      "hound",
      "bark",
      "kitten",
      "puppy",
      "fetch",
      "canine",
      "leash",
    ],
    draw: () => [
      dot(50, 66, 22),
      dot(22, 44, 9),
      dot(40, 28, 9.5),
      dot(60, 28, 9.5),
      dot(78, 44, 9),
    ],
  },
  house: {
    words: [
      "home",
      "nest",
      "hive",
      "hearth",
      "shelter",
      "roof",
      "lodge",
      "house",
      "cabin",
      "haven",
      "den",
      "burrow",
      "abode",
      "stay",
      "rent",
      "estate",
      "land",
    ],
    draw: () => [
      line("M14 50L50 18L86 50"),
      line("M26 44V82H74V44"),
      dot(50, 66, 7, "ink"),
    ],
  },
  arrow: {
    words: [
      "send",
      "ship",
      "go",
      "move",
      "post",
      "route",
      "path",
      "trail",
      "ride",
      "run",
      "fly",
      "kite",
      "dash",
      "deliver",
      "courier",
      "remit",
      "forward",
      "launch",
      "pilot",
      "sail",
    ],
    draw: () => [line("M16 50H82"), line("M56 24L84 50L56 76", "accent")],
  },
  coin: {
    words: [
      "pay",
      "bill",
      "fee",
      "cash",
      "coin",
      "money",
      "invoice",
      "ledger",
      "count",
      "tally",
      "earn",
      "due",
      "owed",
      "tax",
      "price",
      "fund",
      "budget",
      "wage",
      "rent",
      "gig",
      "claim",
      "chit",
    ],
    draw: () => [ring(50, 50, 34), line("M50 34V66", "accent", 11)],
  },
  check: {
    words: [
      "done",
      "verify",
      "sign",
      "proof",
      "trust",
      "true",
      "settle",
      "paid",
      "tick",
      "right",
      "clear",
      "sure",
      "ack",
      "approve",
      "certain",
      "valid",
    ],
    draw: () => [line("M18 52L42 76L82 26", "accent", 16)],
  },
  bubble: {
    words: [
      "talk",
      "chat",
      "voice",
      "say",
      "ask",
      "speak",
      "tell",
      "call",
      "echo",
      "chime",
      "bell",
      "word",
      "text",
      "message",
      "remind",
      "ping",
      "hello",
      "voice",
    ],
    draw: () => [
      solid(
        "M22 18H78A12 12 0 0 1 90 30V56A12 12 0 0 1 78 68H54L34 86V68H22A12 12 0 0 1 10 56V30A12 12 0 0 1 22 18Z"
      ),
    ],
  },
  person: {
    words: [
      "mentor",
      "people",
      "team",
      "folk",
      "friend",
      "guide",
      "host",
      "client",
      "member",
      "coach",
      "family",
      "kin",
      "human",
      "crew",
      "tribe",
      "neighbor",
      "foster",
      "adopt",
      "mentee",
      "student",
      "teacher",
    ],
    draw: () => [dot(50, 30, 15), solid("M20 90A30 30 0 0 1 80 90Z", "accent")],
  },
  mountain: {
    words: [
      "ridge",
      "peak",
      "cairn",
      "summit",
      "stone",
      "moor",
      "hill",
      "slate",
      "cobble",
      "rock",
      "cliff",
      "crag",
      "alp",
      "mount",
      "boulder",
      "granite",
      "shale",
    ],
    draw: () => [
      solid("M6 82L38 26L56 56L66 40L94 82Z"),
      dot(74, 18, 7, "ink"),
    ],
  },
  orbit: {
    words: [
      "sol",
      "sun",
      "day",
      "dawn",
      "orbit",
      "halo",
      "comet",
      "moon",
      "planet",
      "cosmos",
      "nova",
      "lunar",
      "solar",
      "orb",
      "round",
      "circle",
      "cycle",
      "month",
      "season",
    ],
    draw: () => [dot(50, 50, 16), ring(50, 50, 36, "ink", 8), dot(80, 24, 8)],
  },
  book: {
    words: [
      "page",
      "read",
      "note",
      "story",
      "learn",
      "quill",
      "ink",
      "write",
      "book",
      "chapter",
      "journal",
      "diary",
      "paper",
      "folio",
      "script",
      "tale",
      "study",
    ],
    draw: () => [
      solid(
        "M50 28C38 18 20 18 8 22V76C20 72 38 72 50 80C62 72 80 72 92 76V22C80 18 62 18 50 28Z"
      ),
    ],
  },
  shield: {
    words: [
      "guard",
      "safe",
      "lock",
      "keep",
      "secure",
      "anchor",
      "shield",
      "armor",
      "watch",
      "protect",
      "vault",
      "ward",
      "fort",
      "bastion",
      "sentry",
      "defend",
    ],
    draw: () => [
      solid("M50 8L86 22V50C86 70 70 84 50 92C30 84 14 70 14 50V22Z"),
    ],
  },
  heart: {
    words: [
      "love",
      "care",
      "hope",
      "amor",
      "kind",
      "heart",
      "cherish",
      "warm",
      "dear",
      "tender",
      "sweet",
      "adore",
      "kinship",
      "cuddle",
    ],
    draw: () => [
      solid(
        "M50 88C12 60 8 34 27 21C40 12 50 21 50 32C50 21 60 12 73 21C92 34 88 60 50 88Z"
      ),
    ],
  },
  bolt: {
    words: [
      "quick",
      "fast",
      "flash",
      "pronto",
      "zip",
      "swift",
      "bolt",
      "rapid",
      "instant",
      "speed",
      "snap",
      "volt",
      "charge",
      "power",
      "turbo",
      "now",
    ],
    draw: () => [solid("M58 6L20 56H46L38 94L80 42H54Z")],
  },
  // Plain shapes for a name that mentions nothing in particular.
  stack: {
    words: [],
    draw: () => [
      line("M20 30H80"),
      line("M20 50H64", "accent"),
      line("M20 70H48"),
    ],
  },
  halves: {
    words: [],
    draw: () => [
      solid("M50 12A38 38 0 0 0 50 88Z", "ink"),
      solid("M50 12A38 38 0 0 1 50 88Z"),
    ],
  },
  triangle: {
    words: [],
    draw: () => [line("M50 16L86 80H14Z", "accent", 15), dot(50, 60, 8, "ink")],
  },
  petal: {
    words: [],
    draw: () => [dot(50, 32, 19), dot(32, 62, 19, "ink"), dot(68, 62, 19)],
  },
}

const PLAIN = ["stack", "halves", "triangle", "petal"]

/** Every idea the name itself mentions, in the order it appears. The
 *  description is never read: it is full of ordinary words that say nothing
 *  about the name. */
export function mentioned(name: string): string[] {
  const text = name.toLowerCase().replace(/[^a-z]/g, "")
  const found: { id: string; at: number }[] = []
  for (const [id, concept] of Object.entries(CONCEPTS)) {
    for (const word of concept.words) {
      if (word.length < 3) continue
      const at = text.indexOf(word)
      if (at >= 0 && !found.some((hit) => hit.id === id)) found.push({ id, at })
    }
  }
  return found.sort((a, b) => a.at - b.at).map((hit) => hit.id)
}

/** The symbol for a name: one of the ideas in it, a different one on each
 *  look, or a plain shape when it mentions none. */
export function conceptFor(
  name: string,
  seed: number,
  step: number
): { id: string; els: El[] } {
  const ideas = mentioned(name)
  const id = ideas.length
    ? ideas[step % ideas.length]
    : PLAIN[(seed + step) % PLAIN.length]
  return { id, els: CONCEPTS[id].draw() }
}

/** Draw a named symbol, or null if there is no such symbol. */
/** A small repeatable number stream, so a symbol built from a name's seed
 *  comes out the same every time for that name. */
function stream(seed: number) {
  let state = seed >>> 0 || 1
  return (n: number) => {
    state = Math.imul(state ^ (state >>> 15), 2246822519) >>> 0
    state = Math.imul(state ^ (state >>> 13), 3266489917) >>> 0
    return ((state ^ (state >>> 16)) >>> 0) % n
  }
}

/**
 * Symbols with no fixed picture: each is built from the name's own seed, so
 * two names that choose the same id still get different marks. They suit a
 * name with no object to show.
 */
const MADE: Record<string, (seed: number) => El[]> = {
  // Overlapping discs around a centre, three to six of them.
  orbitals: (seed) => {
    const pick = stream(seed)
    const n = 3 + pick(4)
    const turn = pick(360)
    return Array.from({ length: n }, (_, k) => {
      const a = ((turn + (360 / n) * k) * Math.PI) / 180
      return dot(
        50 + 21 * Math.cos(a),
        50 + 21 * Math.sin(a),
        26,
        k % 2 ? "accent" : "ink"
      )
    })
  },
  // A two by two of quarter shapes, like a tiled pattern.
  tiles: (seed) => {
    const pick = stream(seed)
    const els: El[] = []
    for (let row = 0; row < 2; row += 1) {
      for (let col = 0; col < 2; col += 1) {
        const x = 8 + col * 43
        const y = 8 + row * 43
        const tone = (pick(2) ? "accent" : "ink") as "ink" | "accent"
        const form = pick(4)
        const q = 41
        if (form === 0) els.push(dot(x + q / 2, y + q / 2, q / 2, tone))
        else if (form === 1) {
          // quarter disc, corner chosen at random
          const c = pick(4)
          const cx = c % 2 ? x + q : x
          const cy = c > 1 ? y + q : y
          const sx = c % 2 ? -1 : 1
          const sy = c > 1 ? -1 : 1
          els.push(
            solid(
              `M${cx} ${cy}L${cx + sx * q} ${cy}A${q} ${q} 0 0 ${sx * sy > 0 ? 1 : 0} ${cx} ${cy + sy * q}Z`,
              tone
            )
          )
        } else if (form === 2)
          els.push(solid(`M${x} ${y}h${q}v${q}h-${q}Z`, tone))
        else
          els.push(
            solid(
              `M${x + q / 2} ${y}L${x + q} ${y + q / 2}L${x + q / 2} ${y + q}L${x} ${y + q / 2}Z`,
              tone
            )
          )
      }
    }
    return els
  },
  // Rounded bars of uneven height, like a signal or a skyline.
  bars: (seed) => {
    const pick = stream(seed)
    const n = 3 + pick(3)
    const w = 100 / (n * 2 - 1) - 1
    return Array.from({ length: n }, (_, k) => {
      const h = 34 + pick(56)
      const x = k * w * 2 + w / 2
      return line(
        `M${x + 2} ${92 - h}L${x + 2} 92`,
        k === n - 1 ? "accent" : "ink",
        w * 1.1
      )
    })
  },
  // A disc with one wedge taken out, turned a different way for each name.
  wedge: (seed) => {
    const pick = stream(seed)
    const turn = pick(4) * 90 + 45
    return [
      {
        ...solid("M50 50L50 6A44 44 0 1 1 6 50Z", "ink"),
        transform: `rotate(${turn - 45} 50 50)`,
      },
      {
        ...solid("M50 50L50 6A44 44 0 0 0 6 50Z", "accent"),
        transform: `rotate(${turn - 45} 50 50) translate(-5 -5)`,
      },
    ]
  },
  // A grid of dots where a few swell, like a pixel or a network.
  grid: (seed) => {
    const pick = stream(seed)
    const els: El[] = []
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 3; col += 1) {
        const big = pick(5) === 0
        els.push(
          dot(
            20 + col * 30,
            20 + row * 30,
            big ? 13 : 7,
            big ? "accent" : "ink"
          )
        )
      }
    }
    return els
  },
  // Concentric rings, two or three, some thick and some thin.
  rings: (seed) => {
    const pick = stream(seed)
    const n = 2 + pick(2)
    return Array.from({ length: n }, (_, k) =>
      ring(
        50,
        50,
        42 - k * (n === 2 ? 20 : 14),
        k === n - 1 ? "accent" : "ink",
        6 + pick(9)
      )
    )
  },
  // Two overlapping squares, turned, like a fold or a facet.
  facets: (seed) => {
    const pick = stream(seed)
    const a = 15 + pick(30)
    return [
      {
        ...solid("M22 22h42v42h-42Z", "ink"),
        transform: `rotate(${a} 43 43)`,
      },
      {
        ...solid("M38 38h42v42h-42Z", "accent"),
        transform: `rotate(${-a} 59 59)`,
      },
    ]
  },
}

export const MADE_IDS = Object.keys(MADE)

export function drawConcept(id: string, seed = 0): El[] | null {
  if (id in MADE) return MADE[id](seed)
  return CONCEPTS[id]?.draw() ?? null
}
