"use server"

import { getSql } from "@/lib/blog/db"
import { API_ORIGIN, type CheckReport, type SearchDetail } from "@/lib/api"
import { challengeIsOpen } from "@/lib/challenge-config"
import { slugToName } from "@/lib/utils"

export type ChallengeState = { ok: boolean; message: string }

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const HANDLE_PATTERN = /^[A-Za-z0-9_]{1,15}$/
const OUR_HOSTS = new Set([
  "unclaimedbyai.com",
  "www.unclaimedbyai.com",
  "localhost",
])

let ready: Promise<unknown> | undefined

/** Creates the table on first use, so no manual step stands between a deploy and a working form. */
function ensureTable() {
  const sql = getSql()
  ready ??= (async () => {
    await sql`create table if not exists challenge_entries (
      id bigserial primary key,
      email text not null check (char_length(email) between 3 and 254),
      x_handle text not null check (char_length(x_handle) between 1 and 15),
      name text not null check (char_length(name) = 4),
      report_url text not null,
      check_status text not null check (check_status in ('verified', 'needs_review')),
      created_at timestamptz not null default now()
    )`
    await sql`create unique index if not exists challenge_entries_email_idx
      on challenge_entries (lower(email))`
  })().catch((error) => {
    ready = undefined
    throw error
  })
  return ready
}

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_ORIGIN}${path}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    })
    return res.ok ? ((await res.json()) as T) : null
  } catch {
    return null
  }
}

/** What the report says about the .com and the X handle, or null when it cannot be read. */
async function readReport(
  name: string
): Promise<{ comFree: boolean | null; xFree: boolean | null } | null> {
  const search = await getJson<SearchDetail>(
    `/api/v1/searches/by-query?q=${encodeURIComponent(name)}`
  )
  const match = search?.names
    .filter(
      (item) =>
        item.name.toLowerCase() === name.toLowerCase() &&
        item.latest_check !== null
    )
    .sort((a, b) => b.latest_check!.attempt_no - a.latest_check!.attempt_no)[0]
  if (!match?.latest_check) return null
  const report = await getJson<CheckReport>(
    `/api/v1/reports/${match.latest_check.public_id}`
  )
  if (!report) return null
  const state = (status?: string): boolean | null =>
    status === "available" ? true : status === "taken" ? false : null
  return {
    comFree: state(report.domains.find((row) => row.tld === "com")?.status),
    xFree: state(report.socials.find((row) => row.platform === "x")?.status),
  }
}

export async function enterChallenge(
  _previous: ChallengeState,
  formData: FormData
): Promise<ChallengeState> {
  // Honeypot and speed trap, as on the contact form: look like success, store nothing.
  const honeypot = formData.get("website")
  if (typeof honeypot === "string" && honeypot.trim() !== "") {
    return { ok: true, message: "You're in. Good luck." }
  }
  const started = Number(formData.get("started") ?? 0)
  if (started > 0 && Date.now() - started < 3000) {
    return { ok: true, message: "You're in. Good luck." }
  }

  if (!challengeIsOpen()) {
    return {
      ok: false,
      message: "The challenge has closed. Thank you for playing.",
    }
  }

  const email = String(formData.get("email") ?? "").trim()
  const handle = String(formData.get("handle") ?? "")
    .trim()
    .replace(/^@/, "")
  const link = String(formData.get("report") ?? "").trim()

  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    return { ok: false, message: "That email doesn't look right." }
  }
  if (!HANDLE_PATTERN.test(handle)) {
    return {
      ok: false,
      message:
        "Your X handle is 1 to 15 letters, numbers or underscores, with no spaces.",
    }
  }

  let name = ""
  let reportUrl = ""
  try {
    const url = new URL(link)
    const segments = url.pathname.split("/").filter(Boolean)
    if (
      !OUR_HOSTS.has(url.hostname) ||
      segments[0] !== "check" ||
      !segments[1]
    ) {
      throw new Error("not a report link")
    }
    name = slugToName(segments[1])
    reportUrl = `${url.origin}/check/${segments[1]}`
  } catch {
    return {
      ok: false,
      message:
        "Paste the link to your name's report page, the one that starts with unclaimedbyai.com/check/.",
    }
  }
  if (!/^[A-Za-z]{4}$/.test(name)) {
    return {
      ok: false,
      message: `"${name}" isn't four letters. The name must be exactly four letters, with no spaces or numbers.`,
    }
  }

  const read = await readReport(name)
  if (read?.comFree === false) {
    return {
      ok: false,
      message: `The report shows ${name.toLowerCase()}.com is already taken. Find another name.`,
    }
  }
  if (read?.xFree === false) {
    return {
      ok: false,
      message: `The report shows @${name.toLowerCase()} is already taken on X. Find another name.`,
    }
  }
  const status =
    read?.comFree === true && read?.xFree === true ? "verified" : "needs_review"

  try {
    await ensureTable()
    const sql = getSql()
    const existing =
      (await sql`select 1 from challenge_entries where lower(email) = lower(${email}) limit 1`) as unknown[]
    if (existing.length) {
      return {
        ok: false,
        message: "That email has already entered. Each person gets one entry.",
      }
    }
    await sql`insert into challenge_entries (email, x_handle, name, report_url, check_status)
      values (${email}, ${handle}, ${name.toLowerCase()}, ${reportUrl}, ${status})`
  } catch (error) {
    console.error("Challenge entry failed", error)
    return {
      ok: false,
      message:
        "We couldn't save that. Try again in a minute, or email hello@unclaimedbyai.com.",
    }
  }
  return {
    ok: true,
    message: `You're in with ${name.toLowerCase()}. Good luck. We'll email you if you win.`,
  }
}
