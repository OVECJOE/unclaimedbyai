import { LogoImage } from "@/components/app/logo-image"
import ReportRows from "@/components/landing/report-rows"
import { TierBadge } from "@/components/tier-badge"
import type { Row } from "@/lib/landing-reports"

// The same check the Telegram card beside it shows, so both tell one story.
const WEBSITES: Row[] = [
  { kind: "domain", label: "roastrail.com", value: "free", tone: "open" },
  { kind: "domain", label: "roastrail.ai", value: "free", tone: "open" },
]
const USERNAMES: Row[] = [
  { kind: "x", label: "X", value: "free", tone: "open" },
  { kind: "instagram", label: "Instagram", value: "free", tone: "open" },
  { kind: "tiktok", label: "TikTok", value: "free", tone: "open" },
]

// The extension's own right-click items (extension/src/background.ts).
const MENU = [
  'Check "Roastrail" with UnclaimedbyAI',
  'Save "Roastrail" to my shortlist',
]

/** The extension at a size you can read: a name picked out on a web page,
 *  the right-click menu it adds, and the answer in its side panel. */
export default function ExtensionScene() {
  return (
    <div className="mx-auto w-full max-w-lg">
      {/* The page someone is reading, with the name picked out and the
          menu the extension adds under it */}
      <div className="border bg-background shadow-lg shadow-primary/10">
        <div className="border-b bg-muted px-3 py-2">
          <p className="truncate border bg-background px-2.5 py-1 font-mono text-[0.6875rem] text-muted-foreground">
            notes.example/coffee-subscription-plan
          </p>
        </div>
        <div className="space-y-3 p-5 pb-16 text-sm leading-6 text-muted-foreground">
          <p className="font-heading text-xl text-foreground">
            Launch plan, week one
          </p>
          <p>
            A coffee subscription for small offices, roasted to order. Working
            name:{" "}
            <mark className="bg-primary/20 px-0.5 text-foreground">
              Roastrail
            </mark>
            , unless it is taken.
          </p>
          <ul className="w-fit max-w-full border bg-popover py-1 text-[0.8125rem] text-foreground shadow-xl">
            {MENU.map((item, index) => (
              <li
                key={item}
                className={
                  index === 0
                    ? "truncate bg-primary px-3 py-1.5 text-primary-foreground"
                    : "truncate px-3 py-1.5"
                }
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* The answer, in the side panel */}
      <div className="relative -mt-10 ml-auto w-[88%] space-y-3 border bg-card p-4 shadow-2xl shadow-primary/20 sm:w-[64%]">
        <div className="flex items-center justify-between border-b pb-2.5">
          <LogoImage href="/logo.png" className="h-5 w-auto" />
          <TierBadge tier="Excellent" />
        </div>
        <div className="flex items-baseline justify-between">
          <p className="font-heading text-2xl leading-none">Roastrail</p>
          <p className="font-heading text-2xl leading-none text-primary">100</p>
        </div>
        <ReportRows rows={WEBSITES} className="text-xs" />
        <ReportRows rows={USERNAMES} className="text-xs" />
      </div>
    </div>
  )
}
