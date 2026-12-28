const OWNER = /^[A-Za-z0-9](?:-?[A-Za-z0-9])*$/
const NAME = /^[A-Za-z0-9._-]{1,100}$/

/** A selection is a set. Spelling, order and repeated entries must not split the herd cache. */
export function parseRepositories(raw: string): string[] | undefined {
  const repos = new Set<string>()
  for (const entry of raw.trim().split(/\s*,\s*|\s+/)) {
    const [owner, name, extra] = entry.split("/")
    if (extra !== undefined || !owner || owner.length > 39 || !OWNER.test(owner)) return
    if (!name || !NAME.test(name) || name === "." || name === "..") return
    repos.add(entry.toLowerCase())
    if (repos.size > 5) return
  }
  const sorted = [...repos].sort()
  if (sorted.join(",").length <= 160) return sorted
}

export function parseRepoScope(scope: string): string[] | undefined {
  return scope.startsWith("repos:") ? parseRepositories(scope.slice(6)) : undefined
}
