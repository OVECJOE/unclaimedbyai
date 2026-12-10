// Whether a card is being shown inside the 3D room, which then looks after
// where it sits: the card must not scroll the page or take focus by itself.
import { createContext } from "react"

export const Staged = createContext(false)
