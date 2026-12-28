import { afterEach, expect, test, vi } from "vitest"
import { publicReader, publicStats, publicTarget } from "./public-herd"

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const signal = new AbortController().signal
const now = new Date().toISOString()
const old = "2020-01-01T00:00:00Z"

function row(repo: string, number = 1, login = "alice") {
  return {
    number, title: "Move the gate", html_url: `https://github.com/${repo}/pull/${number}`,
    created_at: old, updated_at: now, user: { login, avatar_url: "" },
    pull_request: { merged_at: null as string | null }, labels: [{ name: "feature" }],
  }
}

function page(items: ReturnType<typeof row>[], total = items.length) {
  return Response.json({ items, total_count: total, incomplete_results: false })
}

function github(search: (query: string) => Response) {
  const request = vi.fn(async (url: string, init: RequestInit) => {
    const { origin, pathname, searchParams } = new URL(url)
    expect(origin).toBe("https://api.github.com")
    expect(pathname).toBe("/search/issues")
    expect(searchParams.get("per_page")).toBe("100")
    expect(init).toMatchObject({ credentials: "omit", referrerPolicy: "no-referrer", redirect: "error" })
    expect(init.headers).toBeUndefined()
    const query = searchParams.get("q")!
    expect(query).toContain("is:public is:pr ")
    return search(query)
  })
  vi.stubGlobal("fetch", request)
  return request
}

test("only accepts GitHub logins or explicit repository sets and never falls back to broad search", () => {
  const request = github(() => page([]))
  expect(publicTarget("author", " @AliCE ")).toEqual({ by: "author", query: "alice" })
  expect(publicTarget("org", "team-1")).toEqual({ by: "org", query: "team-1" })
  expect(publicTarget("repo", "B/two, A/one a/One")).toEqual({ by: "repo", query: "a/one,b/two" })
  expect(publicTarget("org", "alice org:someone")).toBeUndefined()
  expect(publicTarget("other", "alice")).toBeUndefined()
  expect(publicTarget("author", "alice@example.com")).toBeUndefined()
  expect(publicTarget("repo", "alice/test repo:any")).toBeUndefined()
  expect(() => publicReader({ by: "author", query: "a OR is:private" })).toThrow("Invalid")
  expect(request).not.toHaveBeenCalled()
})

test("scopes all searches, keeps equal PR numbers distinct and never infers CI or merge readiness", async () => {
  const a = row("A/one")
  const b = row("b/two")
  const draft = { ...row("a/one", 2), draft: true }
  const other = row("a/other")
  const request = github((q) => {
    expect(q).toContain("repo:a/one repo:b/two ")
    if (q.includes("is:merged")) {
      return page([row("A/one", 3), row("a/other", 5), row("b/two", 4)].map((pr) => ({
        ...pr, pull_request: { merged_at: pr.number === 4 ? old : now },
      })))
    }
    if (q.includes("review:approved")) return page([a, b, draft])
    if (q.includes("review:changes_requested")) return page([a])
    return page([a, b, draft, other, { ...a, html_url: "https://example.org/a/one/pull/1" }, { ...a, number: 99 }])
  })
  const read = publicReader({ by: "repo", query: "a/one,b/two" })
  const herd = await read(30, "all", signal)
  expect(herd.open.map((pr) => [pr.repo, pr.state, pr.checks])).toEqual([
    ["A/one", "changes-requested", "none"], ["b/two", "approved", "none"], ["a/one", "draft", "none"],
  ])
  expect(herd.merged.map((pr) => pr.repo)).toEqual(["A/one"])
  expect(herd.truncatedOpen).toBe(false)
  await read(30, "active", signal)
  expect(request).toHaveBeenCalledTimes(4)
  await read(7, "active", signal)
  expect(request).toHaveBeenCalledTimes(5)
})

test("matches the author exactly, filters activity locally and reports truncated search or unavailable review data", async () => {
  github((q) => {
    expect(q).toContain("author:alice ")
    if (q.includes("review:")) return new Response(null, { status: 503 })
    if (q.includes("is:merged")) return page([], 120)
    return page([row("org/project", 1, "Alice"), row("org/project", 2, "bob"), { ...row("other/project"), updated_at: old }])
  })
  const read = publicReader({ by: "author", query: "alice" })
  const herd = await read(1, "active", signal)
  expect(herd.open.map((pr) => pr.state)).toEqual(["open"])
  expect(herd.truncatedOpen).toBe(true)
  expect(herd.truncatedMerged).toBe(true)
  expect((await read(1, "all", signal)).open).toHaveLength(2)
})

test("matches organization exactly and skips review lookups when there are only drafts", async () => {
  const request = github((q) => {
    expect(q).toContain("org:org ")
    return page([row("ORG/project"), row("org-2/project")].map((pr) => ({ ...pr, draft: true })))
  })
  const herd = await publicReader({ by: "org", query: "org" })(7, "all", signal)
  expect(herd.open.map((pr) => pr.repo)).toEqual(["ORG/project"])
  expect(request).toHaveBeenCalledTimes(2)
})

test.each([403, 429])("backs off on a %i without switching to a privileged request", async (status) => {
  const request = github(() => new Response(null, { status }))
  const read = publicReader({ by: "author", query: "alice" })
  await expect(read(1, "all", signal)).rejects.toThrow("search limit")
  await expect(read(1, "all", signal)).rejects.toThrow("search limit")
  expect(request).toHaveBeenCalledTimes(2)
})

test("aborted reads make no calls and invalid searches surface an actionable error", async () => {
  const request = github(() => new Response(null, { status: 422 }))
  const read = publicReader({ by: "repo", query: "org/repo" })
  await expect(read(1, "all", AbortSignal.abort())).rejects.toThrow()
  expect(request).not.toHaveBeenCalled()
  await expect(read(1, "all", signal)).rejects.toThrow("public")
})

test("the inspector can only read one public PR and omits credentials", async () => {
  const request = vi.fn(async () => Response.json({ additions: 1, deletions: 2, changed_files: 3 }))
  vi.stubGlobal("fetch", request)
  for (const repo of ["org/..", "org/repo,org/two", "org/repo?token=x"]) {
    expect(await publicStats(repo, 1, signal)).toBeUndefined()
  }
  expect(await publicStats("org/repo", -1, signal)).toBeUndefined()
  expect(await publicStats("Org/repo", 8, signal)).toEqual({ additions: 1, deletions: 2, changedFiles: 3 })
  expect(request).toHaveBeenCalledTimes(1)
  expect(request).toHaveBeenCalledWith("https://api.github.com/repos/Org/repo/pulls/8", {
    credentials: "omit", referrerPolicy: "no-referrer", redirect: "error", cache: "no-store", signal: expect.any(AbortSignal),
  })
})
