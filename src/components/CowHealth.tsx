import { condition, decayAt, HOUR, reviewSince } from "@/lib/pasture/health"
import type { OpenPullRequest } from "@/lib/pasture/types"

export function CowHealth({ pr, now }: { pr: OpenPullRequest; now: number }) {
  const since = reviewSince(pr)
  if (!since) return null
  const decay = decayAt(since, now)
  const minutes = Math.floor(Math.max(0, now - since) * 60 / HOUR)
  const hours = Math.floor(minutes / 60)
  const wait = hours >= 48 ? `${Math.floor(hours / 24)}d ${hours % 24}h` : hours ? `${hours}h ${minutes % 60}m` : `${minutes}m`
  return (
    <div className="cow-health" title="Cows start thinning after an hour in review and turn skeletal at 24 hours.">
      <meter aria-label="Cow health" value={1 - decay} low={0.3} high={0.6} optimum={1} />
      <strong>{condition(decay)}</strong> · {wait} in review
    </div>
  )
}
