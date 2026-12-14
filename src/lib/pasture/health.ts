import type { PrState } from "../pr-state"

export const HOUR = 3_600_000
export type ReviewEvent = { requestedAt?: string; startedAt?: string } | null

/** Keep review requests separate from lifecycle events for changes-requested PRs. */
export function reviewClock(createdAt: string, events: ReviewEvent[], changes?: { last: number; pending: boolean; head?: string }) {
  let request = 0
  let start = Date.parse(createdAt) || 0
  for (const event of events) {
    if (event?.requestedAt) request = Math.max(request, Date.parse(event.requestedAt) || 0)
    if (event?.startedAt) start = Math.max(start, Date.parse(event.startedAt) || 0)
  }
  // The head commit is only a proxy when a push put the ball back in the reviewer's court.
  const head = Date.parse(changes?.head ?? "") || 0
  const explicit = !!changes && request > changes.last
  const inferred = !!changes && !explicit && changes.pending && head > changes.last
  return { reRequested: explicit || inferred, since: Math.max(start, request, inferred ? head : 0) || undefined }
}

export function reviewSince(pr: { state: PrState; reviewStartedAt?: number }) {
  return pr.state === "awaiting-review" || pr.state === "re-requested" ? pr.reviewStartedAt : undefined
}

/** Half-hour steps keep the meshes stable between changes. Only a full day gets a skull. */
export function decayAt(since: number | undefined, now: number) {
  if (!since || !Number.isFinite(since)) return 0
  const hours = (now - since) / HOUR
  if (hours <= 1) return 0
  if (hours >= 24) return 1
  return (1 + Math.floor((hours - 1) * 2)) / 47
}

export function condition(decay: number) {
  if (decay === 1) return "Skeletal"
  if (decay >= 0.7) return "Skin and bones"
  if (decay >= 0.4) return "Scrawny"
  return decay > 0 ? "Peckish" : "Healthy"
}
