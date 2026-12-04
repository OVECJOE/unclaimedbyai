import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import Prompter, {
  fillPrompter,
  type PrompterMode,
} from "@/components/app/prompter"
import LetterField from "@/components/fields/letter-field"
import { Button } from "@/components/ui/button"
import { createSearch, directCheck } from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"
import { classifyText, getSelectionHandoff, loadApiKey } from "../api"
import { compareHref, LIMIT, saveNames, splitNames } from "../lists"
import { navigate } from "../router"
import Shortlist from "./Shortlist"

// The site hero's own words.
const COPY: Record<PrompterMode, [string, string, string]> = {
  idea: [
    "Got an idea?",
    "Let’s name it.",
    "Tell us what you’re making. We dream up names, then show you which web addresses and usernames are still free.",
  ],
  name: [
    "Got a name?",
    "See who has it.",
    "Type it in. We look for its web address, usernames and apps, and ask chatbots what they think it means.",
  ],
}

/** What was highlighted and right-clicked goes into the box, with the mode
 *  a model reads it as. */
async function takeSelection(selection: string): Promise<void> {
  const key = await loadApiKey()
  const reading = key
    ? await classifyText(selection, key).catch(() => null)
    : null
  const mode: PrompterMode =
    reading?.kind ?? (selection.split(/\s+/).length > 2 ? "idea" : "name")
  fillPrompter({
    mode,
    value: mode === "name" ? (reading?.screenAs ?? selection) : selection,
  })
}

/** Handoffs already taken, so a remount does not act twice. */
async function clearHandoff(): Promise<void> {
  await chrome.storage.session.remove(["selection", "intent"])
}

export default function Home({
  signedIn,
  onSignIn,
}: {
  signedIn: boolean
  onSignIn: () => void
}) {
  const [mode, setMode] = useState<PrompterMode>("idea")
  const [pending, setPending] = useState(false)
  const [question, answer, body] = COPY[mode]
  const [list, setList] = useState<string[]>([])
  const check = useRef<(value: string, chosen: PrompterMode) => void>(() => {})
  const busy = useRef(false)

  useEffect(() => {
    const take = async () => {
      if (busy.current) return
      busy.current = true
      const { selection, intent } = await getSelectionHandoff()
      if (selection) {
        await clearHandoff()
        const names = intent === "text" || !intent ? splitNames(selection) : []
        setList(names)
        if (intent === "check") check.current(selection, "name")
        else if (intent === "page") {
          fillPrompter({ mode: "idea", value: selection })
        } else if (!names.length) await takeSelection(selection)
      }
      busy.current = false
    }
    void take()
    const changed = (_: unknown, area: string) => {
      if (area === "session") void take()
    }
    chrome.storage.onChanged.addListener(changed)
    return () => chrome.storage.onChanged.removeListener(changed)
  }, [])

  async function submit(value: string, chosen: PrompterMode) {
    if (!signedIn) return onSignIn()
    setPending(true)
    try {
      if (chosen === "idea") {
        const search = await createSearch({ query: value })
        navigate(`/dashboard/history/${search.id}`)
      } else {
        const { search_id } = await directCheck({ name: value })
        navigate(
          `/dashboard/history/${search_id}/results/${encodeURIComponent(value)}`
        )
      }
    } catch (error) {
      toastApiError(error, "That didn't start. Try again.")
      setPending(false)
    }
  }

  useEffect(() => {
    check.current = (value, chosen) => void submit(value, chosen)
  })

  return (
    <section className="relative isolate min-h-[calc(100svh-7.5rem)] overflow-hidden">
      <LetterField quiet fade="both" />
      <div className="space-y-6 px-4 pt-12 pb-10">
        <h1 data-field-avoid className="font-heading text-5xl leading-[1.02]">
          {question} <span className="block text-primary">{answer}</span>
        </h1>
        <p data-field-avoid className="min-h-24 text-muted-foreground">
          {body}
        </p>
        {list.length ? (
          <div data-field-avoid className="space-y-2 border bg-background p-3">
            <p className="text-sm">
              {list.length > LIMIT
                ? `${list.length} names highlighted. The first ${LIMIT} will be compared.`
                : `${list.length} names highlighted.`}
            </p>
            <p className="text-sm text-muted-foreground">{list.join(", ")}</p>
            <div className="flex gap-2">
              <Button
                className="flex-1"
                onClick={() =>
                  signedIn ? navigate(compareHref(list)) : onSignIn()
                }
              >
                Compare them
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  void saveNames(list).then(() => setList([]))
                }}
              >
                Save
              </Button>
            </div>
          </div>
        ) : null}
        <div data-field-avoid>
          <Prompter
            pending={pending}
            onModeChange={setMode}
            onSubmit={(value, chosen) => void submit(value, chosen)}
          />
        </div>
        {signedIn ? (
          <div data-field-avoid>
            <Shortlist />
          </div>
        ) : null}
        {signedIn ? null : (
          <div data-field-avoid className="space-y-2">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                onSignIn()
                toast("Sign in in the window that opened.")
              }}
            >
              Sign in to start
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}
