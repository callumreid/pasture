import * as THREE from "three"
import { describe, expect, test, vi } from "vitest"
import { BREEDS, type Breed } from "../breeds"

vi.mock("./atlas", async (importOriginal) => {
  const original = await importOriginal<typeof import("./atlas")>()
  return { ...original, atlasFor: () => new THREE.Texture() }
})

import { buildCow, buildHerdGeometry, buzz, disposeCow, updateHealth } from "./cow"

const newBreeds = BREEDS.filter((breed) => ["kuroge-washu", "akaushi", "nihon-tankaku", "mukaku", "beefmaster", "aurochs"].includes(breed.id))

describe("new cow shapes", () => {
  test("each breed builds in the full cow and instanced herd paths", () => {
    expect(newBreeds).toHaveLength(6)
    for (const breed of newBreeds) {
      const cow = buildCow({ id: breed.id, breed, seed: 42, pen: "awaiting", author: "test", collar: 0 })
      expect(cow.meshes).toHaveLength(7)
      expect(cow.meshes.every((mesh) => mesh.geometry.getAttribute("position").count > 0)).toBe(true)
      const herd = buildHerdGeometry(breed, 0.13)
      expect(herd.getAttribute("position").count).toBeGreaterThan(0)
      herd.dispose()
      disposeCow(cow)
    }
  })

  test("Mukaku adds no horn geometry in either detail level", () => {
    const mukaku = newBreeds.find((breed) => breed.id === "mukaku")!
    const horned: Breed = { ...mukaku, horns: "short" }
    const spec = { id: "mukaku", seed: 42, pen: "awaiting" as const, author: "test", collar: 0 }
    const cow = buildCow({ ...spec, breed: mukaku })
    const withHorns = buildCow({ ...spec, breed: horned })
    expect((cow.head.children[0] as THREE.Mesh).geometry.getAttribute("position").count)
      .toBeLessThan((withHorns.head.children[0] as THREE.Mesh).geometry.getAttribute("position").count)
    const herd = buildHerdGeometry(mukaku, 0.13)
    const hornedHerd = buildHerdGeometry(horned, 0.13)
    expect(herd.getAttribute("position").count).toBeLessThan(hornedHerd.getAttribute("position").count)
    herd.dispose()
    hornedHerd.dispose()
    disposeCow(cow)
    disposeCow(withHorns)
  })
})

test("aging and recovery retain a lifted cow, release old meshes and move the flies", () => {
  const spec = { id: "test", seed: 1, breed: BREEDS[0], pen: "awaiting" as const, author: "test", collar: 3, reviewSince: 10 }
  const cow = buildCow(spec, 10)
  const group = cow.group
  cow.rig.position.y = 2
  const original = cow.meshes[0].geometry
  const dispose = vi.spyOn(original, "dispose")
  expect(cow.flies).toBeUndefined()
  updateHealth(cow, spec, 100)
  expect(cow.meshes[0].geometry).toBe(original)
  updateHealth(cow, spec, 12 * 3_600_000 + 10)
  expect(dispose).toHaveBeenCalledOnce()
  const count = cow.flies!.count
  expect(count).toBeGreaterThan(0)
  updateHealth(cow, spec, 24 * 3_600_000 + 10)
  expect(cow.flies!.count).toBeGreaterThan(count)
  expect(cow.group).toBe(group)
  expect(cow.rig.position.y).toBe(2)
  expect(cow.meshes.every(mesh => mesh.userData.cowID === spec.id)).toBe(true)
  buzz(cow, 1)
  const positions = cow.flies!.instanceMatrix.array.slice()
  buzz(cow, 2)
  expect(cow.flies!.instanceMatrix.array).not.toEqual(positions)
  const disposeSwarm = vi.spyOn(cow.flies!, "dispose")
  updateHealth(cow, { ...spec, pen: "ready", reviewSince: undefined }, 24 * 3_600_000 + 10)
  expect(disposeSwarm).toHaveBeenCalledOnce()
  expect(cow.flies).toBeUndefined()
  expect(cow.meshes[0].geometry.attributes.position.count).toBe(original.attributes.position.count)
  expect(group.children).toEqual([cow.rig])
  disposeCow(cow)
})
