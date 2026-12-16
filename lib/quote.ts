"use server"

import { getMeServer } from "@/lib/api-server"
import { SITE_NAME } from "@/lib/site"

export type QuoteState = { ok: boolean; message: string }

/**
 * A sentence someone wrote after a check went well, sent to the inbox for a
 * person to read. Nothing is published from here: a quote reaches the site
 * only when it is copied into lib/quotes.ts by hand, and only with the
 * permission ticked below.
 */
export async function sendQuote(
  _previous: QuoteState,
  formData: FormData
): Promise<QuoteState> {
  const quote = String(formData.get("quote") ?? "").trim()
  const signature = String(formData.get("signature") ?? "").trim()
  const allowed = formData.get("allowed") === "on"
  const context = String(formData.get("context") ?? "").slice(0, 200)

  if (quote.length < 5 || quote.length > 400) {
    return { ok: false, message: "A sentence or two, up to 400 characters." }
  }
  if (signature.length > 120) {
    return { ok: false, message: "Keep the name under 120 characters." }
  }

  const user = await getMeServer().catch(() => null)
  const text = [
    `"${quote}"`,
    `- ${signature || "(no name given)"}`,
    "",
    allowed
      ? "Permission: yes, may be shown on the site with this name."
      : "Permission: NO. Do not publish.",
    `Account: ${user?.email ?? "not signed in"}`,
    `From: ${context || "unknown"}`,
  ].join("\n")

  const key = process.env.RESEND_API_KEY
  const from = process.env.BLOG_EMAIL_FROM
  if (!key || !from) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`Quote:\n${text}`)
      return { ok: true, message: "Thank you." }
    }
    console.error(
      "Quote form unavailable: RESEND_API_KEY/BLOG_EMAIL_FROM unset"
    )
    return { ok: false, message: "Couldn't send that just now." }
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: ["hello@unclaimedbyai.com"],
        ...(user?.email ? { reply_to: user.email } : {}),
        subject: `[${SITE_NAME} quote] ${allowed ? "" : "(private) "}${signature || "Anonymous"}`,
        text,
      }),
    })
    if (!res.ok) {
      console.error(`Resend responded with ${res.status}`)
      return { ok: false, message: "Couldn't send that just now." }
    }
    return { ok: true, message: "Thank you." }
  } catch (error) {
    console.error("Quote email failed", error)
    return { ok: false, message: "Couldn't send that just now." }
  }
}
