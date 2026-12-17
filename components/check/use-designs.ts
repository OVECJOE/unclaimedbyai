"use client"

/**
 * A visitor's own logos for a name: the ones they made, the one showing,
 * and how many people designed it this week.
 *
 * The page opens on the name's public logo, or on the design in the link
 * (?d=), or else on the visitor's newest. A new design becomes the one
 * showing, and the address bar takes its link so sharing the page shares
 * it. When the API asks for an email, the request waits until one is
 * confirmed and then runs.
 */
import { useCallback, useEffect, useRef, useState } from "react"
import { ApiError, searchByQuery } from "@/lib/api"
import {
  designInterest,
  makeDesign,
  myDesigns,
  type VisitorDesign,
} from "@/lib/guest"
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
  /** True while a design waits for the visitor to confirm an email. */
  needEmail: boolean
  redesign: (brief?: string) => Promise<void>
  choose: (id: string | null) => void
  /** The email was confirmed: run the design that was waiting. */
  confirmed: () => Promise<void>
  dismissEmail: () => void
}

function showInAddress(id: string | null) {
  const url = new URL(window.location.href)
  if (id) url.searchParams.set("d", id)
  else url.searchParams.delete("d")
  window.history.replaceState(window.history.state, "", url)
}

export function useDesigns(
  name: string,
  publicDesign: Design | null,
  shared: VisitorDesign | null = null
): Designs {
  const [mine, setMine] = useState<VisitorDesign[]>([])
  const [current, setCurrent] = useState<VisitorDesign | null>(shared)
  const [people, setPeople] = useState(0)
  const [designing, setDesigning] = useState(false)
  const [needEmail, setNeedEmail] = useState(false)
  const waiting = useRef<{ brief?: string } | null>(null)
  // A name checked moments ago gets its logo a few seconds after the
  // check: until then, ask for it now and then.
  const [arrived, setArrived] = useState<Design | null>(null)
  const [gaveUp, setGaveUp] = useState(false)

  useEffect(() => {
    if (publicDesign) return
    let tries = 0
    const timer = window.setInterval(async () => {
      tries += 1
      if (tries > 10) {
        window.clearInterval(timer)
        setGaveUp(true)
        return
      }
      const found = await searchByQuery(name).catch(() => null)
      const mark = found?.names.find(
        (item) => item.name.toLowerCase() === name.toLowerCase()
      )?.mark
      if (mark) {
        setArrived(mark)
        window.clearInterval(timer)
      }
    }, 4000)
    return () => window.clearInterval(timer)
  }, [name, publicDesign])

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
      setDesigning(true)
      try {
        const made = await makeDesign(name, brief)
        setMine((list) => [made, ...list])
        setCurrent(made)
        showInAddress(made.id)
        waiting.current = null
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          waiting.current = { brief }
          setNeedEmail(true)
          return
        }
        throw error
      } finally {
        setDesigning(false)
      }
    },
    [name]
  )

  const choose = useCallback(
    (id: string | null) => {
      const found = id ? (mine.find((item) => item.id === id) ?? null) : null
      setCurrent(found)
      showInAddress(found?.id ?? null)
    },
    [mine]
  )

  const confirmed = useCallback(async () => {
    setNeedEmail(false)
    // The free design now belongs to the email: read the list again.
    const found = await myDesigns(name).catch(() => null)
    if (found) setMine(found.items)
    const ask = waiting.current
    if (ask) await run(ask.brief)
  }, [name, run])

  return {
    publicDesign: publicDesign ?? arrived,
    missing: gaveUp && !publicDesign && !arrived && !current,
    design: current?.design ?? publicDesign ?? arrived,
    current,
    mine,
    people,
    designing,
    needEmail,
    redesign: run,
    choose,
    confirmed,
    dismissEmail: () => {
      waiting.current = null
      setNeedEmail(false)
    },
  }
}
