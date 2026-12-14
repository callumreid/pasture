import { describe, expect, test } from "vitest"
import { condition, decayAt, HOUR, reviewClock, reviewSince } from "./health"

const opened = "2026-12-01T12:00:00Z"
const start = Date.parse(opened)
const at = (hours: number) => new Date(start + hours * HOUR).toISOString()

describe("review wait", () => {
  test("uses opening for a non-draft, then the latest review round", () => {
    expect(reviewClock(opened, []).since).toBe(start)
    const events = [{ requestedAt: at(2) }, null, { startedAt: at(12) }]
    expect(reviewClock(opened, events)).toEqual({ since: start + 12 * HOUR, reRequested: false })
    expect(reviewClock(opened, [...events, { requestedAt: at(15) }]).since).toBe(start + 15 * HOUR)
    const changes = { last: start + 5 * HOUR, pending: true, head: at(20) }
    expect(reviewClock(opened, events, changes)).toEqual({ reRequested: true, since: start + 20 * HOUR })
    expect(reviewClock(opened, events, { ...changes, pending: false }).reRequested).toBe(false)
    expect(reviewClock(opened, events, { ...changes, head: at(1) }).reRequested).toBe(false)
    expect(reviewClock(opened, [{ requestedAt: at(15) }], changes)).toEqual({ reRequested: true, since: start + 15 * HOUR })
  })

  test("only the reviewer's turn counts, even when checks share a pen", () => {
    for (const state of ["awaiting-review", "re-requested"] as const) {
      expect(reviewSince({ state, reviewStartedAt: start })).toBe(start)
    }
    for (const state of ["draft", "merge-queue", "ready", "changes-requested", "checks-failing", "unresolved"] as const) {
      expect(reviewSince({ state, reviewStartedAt: start })).toBeUndefined()
    }
  })

  test("unknown and future starts are healthy", () => {
    expect(decayAt(reviewClock("invalid", [null]).since, start)).toBe(0)
    expect(decayAt(undefined, start)).toBe(0)
    expect(decayAt(start + HOUR, start)).toBe(0)
  })

  test("grace hour, progressive loss, skeletal at exactly 24 hours", () => {
    const decay = (hours: number) => decayAt(start, start + hours * HOUR)
    expect(decay(1)).toBe(0)
    expect(decayAt(start, start + HOUR + 1)).toBeGreaterThan(0)
    for (let h = 2; h <= 24; h++) expect(decay(h)).toBeGreaterThan(decay(h - 1))
    expect(decayAt(start, start + 24 * HOUR - 1)).toBeLessThan(1)
    expect(decay(24)).toBe(1)
    expect(decay(240)).toBe(1)
    expect([0, 6, 12, 18, 24].map(h => condition(decay(h)))).toEqual(["Healthy", "Peckish", "Scrawny", "Skin and bones", "Skeletal"])
  })
})
