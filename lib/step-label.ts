import type { PendingName } from "./api"

const STEP_LABELS: Record<string, string> = {
  domains: "Checking domains",
  socials: "Checking handles",
  ai: "Consulting AI models",
  app_stores: "Searching the App Store",
  scoring: "Scoring",
}

function stepLabel(step: string | null): string {
  if (!step) return "Working"
  return STEP_LABELS[step] ?? "Working"
}

/** Where a running check has got to, in words. */
export function liveStepLabel(job: PendingName["job"]): string {
  if (!job) return "Working"
  if (job.current_step) return stepLabel(job.current_step)
  const snapshot = job.snapshot
  if (!snapshot) return "Starting checks"
  // Domains, handles and chatbots are all asked at once and answers
  // arrive one by one, so the honest label is a running count.
  const landed =
    (snapshot.domains?.length ?? 0) +
    (snapshot.socials?.length ?? 0) +
    (snapshot.ai?.models.length ?? 0)
  if (landed === 0) return "Starting checks"
  return `${landed} ${landed === 1 ? "answer" : "answers"} in so far`
}
