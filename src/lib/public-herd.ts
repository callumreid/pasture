import { parseRepositories } from "./repo-scope"
import type { Herd, OpenMode, OpenPullRequest, MergedPullRequest, Scope } from "./pasture/types"

export type PublicTarget = { by: "author" | "org" | "repo"; query: string }

const LOGIN = /^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i
const DAY = 86_400_000

/** Only accept names, never arbitrary GitHub search syntax or a caller-supplied endpoint. */
export function publicTarget(by: string, raw: string): PublicTarget | undefined {
  if (by === "repo") {
    const repos = parseRepositories(raw)
    return repos ? { by, query: repos.join(",") } : undefined
  }
  const query = raw.trim().replace(/^@/, "").toLowerCase()
  return (by === "author" || by === "org") && LOGIN.test(query) ? { by, query } : undefined
}

type Item = {
  html_url: string
  number: number
  title: string
  user: { login: string; avatar_url: string } | null
  draft?: boolean
  created_at: string
  updated_at: string
  pull_request?: { merged_at?: string | null }
  labels: { name: string }[]
}
type Page = { total_count: number; incomplete_results: boolean; items: Item[] }

const anonymous = (signal: AbortSignal) => ({
  signal: AbortSignal.any([signal, AbortSignal.timeout(20_000)]),
  credentials: "omit",
  referrerPolicy: "no-referrer",
  redirect: "error",
  cache: "no-store",
} as const)

/** This path goes directly from the browser to GitHub, even on a signed-in or single-token deployment. */
export async function publicStats(repo: string, number: number, signal: AbortSignal) {
  if (!Number.isSafeInteger(number) || number < 1 || parseRepositories(repo)?.[0] !== repo.toLowerCase()) return
  const response = await fetch(`https://api.github.com/repos/${repo}/pulls/${number}`, anonymous(signal))
  if (!response.ok) return
  const pr = await response.json()
  return { additions: pr.additions, deletions: pr.deletions, changedFiles: pr.changed_files }
}

function matches(target: PublicTarget, repo: string, author: string) {
  if (target.by === "author") return target.query === author.toLowerCase()
  if (target.by === "org") return target.query === repo.split("/")[0].toLowerCase()
  return target.query.split(",").includes(repo.toLowerCase())
}

function details(item: Item, target: PublicTarget) {
  const match = /^https:\/\/github\.com\/([\w-]+\/[\w.-]+)\/pull\/(\d+)$/.exec(item.html_url)
  if (!match || !item.pull_request || Number(match[2]) !== item.number) return
  const repo = match[1]
  const author = item.user?.login ?? "ghost"
  if (!matches(target, repo, author)) return
  return {
    repo, number: item.number, url: item.html_url, title: item.title, author,
    authorAvatar: item.user?.avatar_url ?? null, createdAt: item.created_at,
    labels: item.labels.map((label) => label.name), base: "",
  }
}

function scopeOf({ by, query }: PublicTarget): Scope {
  return { kind: by === "repo" ? "repos" : by === "author" ? "me" : "org", login: query }
}

// One screenful per query. Reuse searches across timeframe changes to conserve the anonymous IP budget.
export function publicReader(input: PublicTarget) {
  const target = publicTarget(input.by, input.query)
  if (!target) throw new Error("Invalid public search")
  const cache = new Map<string, { page: Page; at: number }>()
  let retryAt = 0
  const qualifier = target.query.split(",").map((value) => `${target.by}:${value}`).join(" ")
  async function search(filter: string, signal: AbortSignal): Promise<Page> {
    const cached = cache.get(filter)
    if (cached && Date.now() - cached.at < 60_000) return cached.page
    const limit = () => new Error(`GitHub’s public search limit was reached. Try again after ${new Date(retryAt).toLocaleTimeString()}.`)
    if (Date.now() < retryAt) throw limit()
    const params = new URLSearchParams({
      q: `is:public is:pr archived:false ${qualifier} ${filter}`, sort: "updated", order: "desc", per_page: "100",
    })
    const response = await fetch(`https://api.github.com/search/issues?${params}`, anonymous(signal))
    if (response.status === 403 || response.status === 429) {
      const reset = Number(response.headers.get("x-ratelimit-reset")) * 1000
      retryAt = reset > Date.now() ? reset : Date.now() + 60_000
      throw limit()
    }
    if (response.status === 422) throw new Error("Check the spelling and make sure each repository or account is public.")
    if (!response.ok) throw new Error(`GitHub public search returned ${response.status}. Try refreshing shortly.`)
    const page: Page = await response.json()
    cache.set(filter, { page, at: Date.now() })
    return page
  }

  return async (days: number, openMode: OpenMode, signal: AbortSignal): Promise<Herd> => {
    signal.throwIfAborted()
    const now = Date.now()
    const since = now - days * DAY
    const [active, recent] = await Promise.all([
      search("is:open", signal),
      search(`is:merged merged:>=${new Date(since).toISOString().slice(0, 10)}`, signal),
    ])
    const rows = active.items.filter((item) => openMode === "all" || Date.parse(item.updated_at) >= since)
    const approved = new Set<string>()
    const changes = new Set<string>()
    const partial = (page: Page) => page.incomplete_results || page.total_count > page.items.length
    let truncatedOpen = partial(active)
    if (rows.some((row) => !row.draft)) {
      const reviews = await Promise.allSettled([search("is:open review:approved", signal), search("is:open review:changes_requested", signal)])
      signal.throwIfAborted()
      reviews.forEach((result, index) => {
        if (result.status === "rejected" || partial(result.value)) truncatedOpen = true
        if (result.status === "fulfilled") {
          for (const item of result.value.items) (index === 0 ? approved : changes).add(item.html_url)
        }
      })
    }
    const open: OpenPullRequest[] = []
    const merged: MergedPullRequest[] = []
    for (const row of rows) {
      const pr = details(row, target)
      if (!pr) continue
      // Public search cannot establish CI, unresolved threads, or merge readiness.
      const review = changes.has(pr.url) ? "changes-requested" : approved.has(pr.url) ? "approved" : "none"
      open.push({
        ...pr, updatedAt: row.updated_at, isDraft: !!row.draft, review,
        state: row.draft ? "draft" : review === "none" ? "open" : review,
        head: "", checks: "none", unresolvedCount: 0, reviewers: [], inMergeQueue: false,
        behind: false, autoMerge: false, reRequested: false,
      })
    }
    for (const row of recent.items) {
      const pr = details(row, target)
      const mergedAt = row.pull_request?.merged_at
      if (pr && mergedAt && Date.parse(mergedAt) >= since) merged.push({ ...pr, mergedBy: null, mergedAt })
    }
    merged.sort((a, b) => Date.parse(b.mergedAt) - Date.parse(a.mergedAt))
    return {
      scope: scopeOf(target), days, openMode, fetchedAt: now, open, merged, closed: [], people: [],
      truncatedOpen, truncatedMerged: partial(recent),
    }
  }
}
