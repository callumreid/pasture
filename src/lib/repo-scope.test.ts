import { afterEach, expect, test, vi } from "vitest"
import { fetchHerd, scopeQualifier } from "./github"
import { parseRepositories, parseRepoScope } from "./repo-scope"

vi.mock("server-only", () => ({}))
afterEach(() => { vi.unstubAllGlobals() })

test("normalizes a set of repositories, including dotfiles and mixed separators", () => {
  expect(parseRepositories("  Foo-BAR/cow_code, a/.github\nfoo-bar/Cow_code\tA/b.c  ")).toEqual(["a/.github", "a/b.c", "foo-bar/cow_code"])
  expect(parseRepoScope("repos:Org/Z,ORG/a")).toEqual(["org/a", "org/z"])
  expect(parseRepoScope("Org/Z")).toBeUndefined()
  expect(parseRepoScope("repos:")).toBeUndefined()
})

test.each([
  "", " ", "owner", "/name", "owner/", "org/repo/", "-org/name", "org-/name", "o--rg/name",
  "org/.", "org/..", "a/one,,b/two", "a/one,", "a/one org:other", "a/one OR b/two",
  "https://github.com/a/b", "a/b#12", "a/b?foo", "x/y,z/☃", "org/*", "o/" + "a".repeat(101),
  "a".repeat(40) + "/repo", "a/b,c/d,e/f,g/h,i/j,k/l", "a/" + "b".repeat(78) + ",c/" + "d".repeat(78),
])("rejects the whole malformed selection %j", (value) => {
  expect(parseRepositories(value)).toBeUndefined()
})

test("allows five distinct repositories and 160 canonical characters", () => {
  expect(parseRepositories("a/b,c/d,e/f,g/h,i/j,A/B")).toHaveLength(5)
  expect(parseRepositories("a/" + "b".repeat(78) + ",c/" + "d".repeat(77))?.join(",")).toHaveLength(160)
})

test("keeps existing author and org qualifiers and never falls back from an invalid selection", () => {
  expect(scopeQualifier({ kind: "me", login: "alice" })).toBe("author:alice")
  expect(scopeQualifier({ kind: "org", login: "acme" })).toBe("org:acme")
  expect(scopeQualifier({ kind: "repos", login: "acme/tools,b/one" })).toBe("repo:acme/tools repo:b/one")
  expect(() => scopeQualifier({ kind: "repos", login: "acme/tools org:other" })).toThrow("Invalid repository selection")
})

test("every GraphQL search and refresh is scoped, even if GitHub includes other repositories", async () => {
  const now = Date.UTC(2026, 8, 1)
  const timestamp = new Date(now).toISOString()
  const queries: string[] = []
  vi.stubGlobal("fetch", async (_url: string, options: RequestInit) => {
    const { variables: { q } } = JSON.parse(String(options.body))
    queries.push(q)
    const nodes = ["Acme/Tools", "b/one", "acme/tools-other"].map((nameWithOwner, number) => ({
      repository: { nameWithOwner }, number, author: { login: "user" + number },
      createdAt: timestamp, updatedAt: timestamp, mergedAt: timestamp, closedAt: timestamp,
      reviewThreads: { nodes: [] }, commits: { nodes: [] },
    }))
    return Response.json({ data: { search: { issueCount: nodes.length, pageInfo: { hasNextPage: false }, nodes } } })
  })
  const scope = { kind: "repos", login: "acme/tools,b/one" } as const
  const input = { scope, days: 1, openMode: "all" } as const
  const herd = await fetchHerd("test", input, now)
  const refreshed = await fetchHerd("test", input, now + 1000, herd)
  for (const result of [herd, refreshed]) {
    for (const rows of [result.open, result.merged, result.closed]) {
      expect(rows.map((pr) => pr.repo)).toEqual(["Acme/Tools", "b/one"])
    }
    expect(result.people.map((person) => person.login)).toEqual(["user0", "user1"])
    expect(result.mergedTotal).toBe(2)
  }
  expect(queries.length).toBeGreaterThan(0)
  for (const q of queries) expect(q).toContain(" repo:acme/tools repo:b/one ")
})
