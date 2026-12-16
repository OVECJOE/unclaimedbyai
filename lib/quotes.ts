/**
 * What people said, word for word, with their permission. Quotes arrive by
 * email from the feedback card (lib/quote.ts); copy one here only when the
 * email says "Permission: yes". The home page shows this list only when it
 * has something in it.
 */
export type Quote = {
  /** Their words, unedited. */
  text: string
  /** The name they gave. */
  name: string
  /** What they do, if they said. */
  role?: string
}

export const QUOTES: Quote[] = []

/** The person behind it, signed under the story on the home page. */
export const FOUNDER = {
  name: "Victor Ohachor",
  role: "Built UnclaimedbyAI",
  /** A square picture in /public; initials when null. A 3D otter, by
   *  choice, rendered with three.js. */
  photo: "/founder.webp" as string | null,
  photoAlt: "A smiling 3D otter holding a violet U tile",
  links: [
    { label: "LinkedIn", href: "https://linkedin.com/in/victorohachor" },
    { label: "X", href: "https://x.com/UnclaimedByAI" },
  ],
}
