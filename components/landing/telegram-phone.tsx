import Image from "next/image"
import { cn } from "@/lib/utils"

// Telegram's own light theme: pale wallpaper, white bubbles for the bot,
// green for what you send, blue for links and buttons.
const LINK = "text-[#168acd]"
const BUTTON =
  "flex-1 rounded-lg bg-black/30 py-2 text-center text-[0.8125rem] font-medium text-white backdrop-blur-sm"

function Ticks() {
  return (
    <svg
      viewBox="0 0 16 10"
      className="inline size-3 text-[#4fae4e]"
      fill="none"
    >
      <path
        d="M1 5.5 4 8.5 10 1.5M6.5 8.5 13 1.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** The bot as it looks in Telegram: you send a name, it answers with the
 *  report picture, the links under it, and two buttons. The picture is the
 *  bot's own card, drawn by the bot's own code from a real check. */
export default function TelegramPhone({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[19rem] rounded-[2.5rem] border-[6px] border-foreground bg-foreground shadow-xl shadow-primary/20",
        className
      )}
    >
      <div className="overflow-hidden rounded-[2rem] bg-white">
        {/* status bar and chat header */}
        <div className="flex items-center justify-between px-6 pt-3 text-[0.6875rem] font-semibold text-black">
          <span>9:41</span>
          <span className="h-4 w-16 rounded-full bg-black" />
          <span>100%</span>
        </div>
        <div className="flex items-center gap-2 border-b border-black/10 px-3 pt-1.5 pb-2">
          <svg
            viewBox="0 0 24 24"
            className="size-6 text-[#168acd]"
            fill="none"
          >
            <path
              d="m15 5-7 7 7 7"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="flex-1 text-center leading-tight">
            <span className="block text-[0.9375rem] font-semibold text-black">
              Unclaimed
            </span>
            <span className="block text-[0.6875rem] text-[#8a8f94]">bot</span>
          </span>
          <span className="grid size-9 place-items-center rounded-full bg-primary font-heading text-base text-primary-foreground">
            U
          </span>
        </div>

        {/* the chat, on Telegram's pale wallpaper */}
        <div
          tabIndex={0}
          role="region"
          aria-label="The bot's reply, scrollable"
          className="h-[25rem] [scrollbar-width:none] space-y-2 overflow-y-auto overscroll-contain px-2.5 py-3 [&::-webkit-scrollbar]:hidden"
          style={{
            backgroundColor: "#a5cf9a",
            backgroundImage:
              "radial-gradient(circle at 20% 15%, #dfeabc 0, transparent 45%), radial-gradient(circle at 85% 70%, #86c4a2 0, transparent 50%)",
          }}
        >
          <div className="flex justify-end">
            <p className="relative max-w-[80%] rounded-2xl rounded-br-sm bg-[#e1ffc7] px-3 py-1.5 text-sm text-black shadow-sm">
              Roastrail
              <span className="ml-2 inline-flex items-center gap-0.5 align-bottom text-[0.625rem] text-[#5fa85d]">
                9:41 <Ticks />
              </span>
            </p>
          </div>

          <div className="max-w-[92%]">
            <div className="overflow-hidden rounded-2xl rounded-bl-sm bg-white shadow-sm">
              <Image
                src="/landing/telegram-report.png"
                alt="The bot's report picture for Roastrail: Looks clear, 100 out of 100, with its web addresses, usernames and App Store result"
                width={640}
                height={836}
                className="w-full"
              />
              <div className="space-y-2 px-2.5 py-2 text-[0.75rem] leading-snug text-black">
                <p>
                  <b>Roastrail</b>: Looks clear, 100 out of 100
                </p>
                <p>
                  <b>Register</b>
                  <br />
                  <span className={LINK}>roastrail.com</span>
                  <br />
                  <span className={LINK}>roastrail.ai</span>
                </p>
                <p>
                  <b>Usernames</b>
                  <br />
                  Free: <span className={LINK}>X</span>,{" "}
                  <span className={LINK}>Instagram</span>,{" "}
                  <span className={LINK}>TikTok</span>,{" "}
                  <span className={LINK}>YouTube</span>,{" "}
                  <span className={LINK}>GitHub</span>
                </p>
                <p className="text-right text-[0.625rem] text-[#8a8f94]">
                  9:41
                </p>
              </div>
            </div>
            <div className="mt-1 flex gap-1">
              <span className={BUTTON}>Full report</span>
              <span className={BUTTON}>Share</span>
            </div>
          </div>
        </div>

        {/* the message bar */}
        <div className="flex items-center gap-3 border-t border-black/10 bg-white px-3 py-2.5 text-[#8a8f94]">
          <svg viewBox="0 0 24 24" className="size-6" fill="none">
            <path
              d="m20 11-8 8a5 5 0 0 1-7-7l8-8a3.5 3.5 0 0 1 5 5l-8 8a2 2 0 0 1-3-3l7-7"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          <span className="flex-1 rounded-full border border-black/15 px-3 py-1.5 text-sm">
            Message
          </span>
          <svg viewBox="0 0 24 24" className="size-6" fill="none">
            <rect
              x="9"
              y="3"
              width="6"
              height="12"
              rx="3"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <path
              d="M5 11a7 7 0 0 0 14 0M12 18v3"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    </div>
  )
}
