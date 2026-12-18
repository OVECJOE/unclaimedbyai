"use client"

/**
 * A person's own logos for a name: the ones they drew, the one showing, and
 * how many people designed it this week.
 *
 * The page opens on the name's public logo, or on the design in the link
 * (?d=), or else on the person's newest. A new logo needs an account: a
 * signed-out press goes to sign up and comes back to the page. A new design
 * becomes the one showing, and the address bar takes its link so sharing
 * the page shares it.
 */
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { ApiError, searchByQuery } from "@/lib/api"
import {
  designInterest,
  makeDesign,
  myDesigns,
  type VisitorDesign,
} from "@/lib/guest"
import { drawnLine } from "@/lib/site"
import type { Design } from "@/lib/wordmark"

export type Designs = {
  /** The name's own logo, once it is known. */
  publicDesign: Design | null
  /** No logo came for the name: the visitor is asked to make one. */
  missing: boolean
  /** The logo showing now. */
  design: Design | null
  /** The visitor's design showing, when it is one of theirs or shared. */
  current: VisitorDesign | null
  mine: VisitorDesign[]
  /** Different people who designed this name in the last week. */
  people: number
  designing: boolean
  /** New logos need an account; without one a press goes to sign up. */
  signedIn: boolean
  /** They asked for another with no free logo or credit left. */
  short: boolean
  setShort: (short: boolean) => void
  redesign: (brief?: string) => Promise<void>
  choose: (id: string | null) => void
}

/** Where a signed-out person signs up, coming back to this page after. */
export function signUpHref(): string {
  const back = window.location.pathname + window.location.search
  return `/auth?next=${encodeURIComponent(back)}`
}

function showInAddress(id: string | null) {
  const url = new URL(window.location.href)
  if (id) url.searchParams.set("d", id)
  else url.searchParams.delete("d")
  window.history.replaceState(window.history.state, "", url)
}

/** A design only counts as a logo once its mark has been drawn. */
const drawn = (design: Design | null | undefined) =>
  design?.art ? design : null

export function useDesigns(
  name: string,
  given: Design | null,
  shared: VisitorDesign | null = null,
  signedIn = false,
  /** The name was checked moments ago, so its logo may be on its way. */
  expected = false
): Designs {
  const publicDesign = drawn(given)
  const [mine, setMine] = useState<VisitorDesign[]>([])
  const [current, setCurrent] = useState<VisitorDesign | null>(shared)
  const [people, setPeople] = useState(0)
  const [designing, setDesigning] = useState(false)
  const router = useRouter()
  // A name checked moments ago has its mark drawn after the check, which
  // takes up to a minute or two: until then, ask for it now and then.
  const [arrived, setArrived] = useState<Design | null>(null)
  const [gaveUp, setGaveUp] = useState(!expected)
  /** No free logo and no credit left for another. */
  const [short, setShort] = useState(false)

  useEffect(() => {
    if (publicDesign || !expected) return
    let tries = 0
    const timer = window.setInterval(async () => {
      tries += 1
      if (tries > 40) {
        window.clearInterval(timer)
        setGaveUp(true)
        return
      }
      const found = await searchByQuery(name).catch(() => null)
      const mark = drawn(
        found?.names.find(
          (item) => item.name.toLowerCase() === name.toLowerCase()
        )?.mark
      )
      if (mark) {
        setArrived(mark)
        window.clearInterval(timer)
      }
    }, 3000)
    return () => window.clearInterval(timer)
  }, [name, publicDesign, expected])

  useEffect(() => {
    let live = true
    myDesigns(name)
      .then((found) => {
        if (!live) return
        setMine(found.items)
        // A shared link shows its own logo; otherwise the visitor's newest.
        if (!shared && found.items[0]) setCurrent(found.items[0])
      })
      .catch(() => undefined)
    designInterest(name)
      .then((found) => live && setPeople(found.people))
      .catch(() => undefined)
    return () => {
      live = false
    }
  }, [name, shared])

  const run = useCallback(
    async (brief?: string) => {
      if (!signedIn) return router.push(signUpHref())
      setDesigning(true)
      try {
        const made = await makeDesign(name, brief)
        setMine((list) => [made, ...list])
        setCurrent(made)
        showInAddress(made.id)
        if (!made.owned) toast.success(drawnLine(made.free_left, made.credits))
      } catch (error) {
        // Signed out in another tab since the page loaded.
        if (error instanceof ApiError && error.status === 401)
          return router.push(signUpHref())
        if (error instanceof ApiError && error.status === 402)
          return setShort(true)
        throw error
      } finally {
        setDesigning(false)
      }
    },
    [name, signedIn, router]
  )

  const choose = useCallback(
    (id: string | null) => {
      const found = id ? (mine.find((item) => item.id === id) ?? null) : null
      setCurrent(found)
      showInAddress(found?.id ?? null)
    },
    [mine]
  )

  return {
    publicDesign: publicDesign ?? arrived,
    missing: gaveUp && !publicDesign && !arrived && !current,
    design: drawn(current?.design) ?? publicDesign ?? arrived,
    current,
    mine,
    people,
    designing,
    signedIn,
    short,
    setShort,
    redesign: run,
    choose,
  }
}
