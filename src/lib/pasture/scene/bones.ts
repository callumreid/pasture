import * as THREE from "three"
import { SWATCH, toSwatch } from "./atlas"

type Point = [number, number, number]

function oval([x, y, z]: Point, [w, h, d]: Point, color: number = SWATCH.bone) {
  return toSwatch(new THREE.SphereGeometry(1, 12, 8).scale(w, h, d).translate(x, y, z), color)
}

function bone(radius: number, ...points: Point[]) {
  const path = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
  return toSwatch(new THREE.TubeGeometry(path, points.length * 3, radius, 7), SWATCH.bone)
}

/** Keep the shoulders and hips tied to the live rig's leg pivots. The shrinking coat reveals the ribs. */
export function skeleton(legY: number, spine: number, pivots: [number, number][]) {
  const parts = [
    bone(0.075, [0, spine - 0.16, -0.9], [0, spine, -0.5], [0, spine, 0.4], [0, spine - 0.08, 0.73], [0, spine + 0.06, 1.23]),
    bone(0.05, [0, legY + 0.18, -0.18], [0, legY + 0.08, 0.28], [0, legY + 0.21, 0.66]),
  ]
  for (let i = 0; i < 10; i++) {
    parts.push(oval([0, spine, -0.6 + i * 0.135], [0.105, 0.11, 0.046]))
  }
  for (const [x, z] of pivots) {
    parts.push(
      bone(0.067, [x, legY, z], [x, legY + 0.33, z + 0.08], [x * 0.9, spine - 0.16, z], [0, spine, z]),
      oval([x, legY + 0.04, z], [0.1, 0.11, 0.1]),
      oval([x * 0.7, spine - 0.1, z], [0.14, 0.16, z < 0 ? 0.2 : 0.1]),
    )
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const z = -0.26 + 0.145 * i
      const w = side * (0.4 - 0.012 * (i - 3) ** 2)
      parts.push(bone(0.036, [0, spine, z], [w * 0.85, spine - 0.16, z - 0.04],
        [w, spine - 0.5, z - 0.07], [w * 0.6, legY + 0.23, z - 0.02], [0, legY + 0.13, z + 0.08]))
    }
  }
  return parts
}

export function skull() {
  const parts = [
    oval([0, 0.11, 0.08], [0.33, 0.28, 0.32]),
    oval([0, 0, 0.38], [0.19, 0.16, 0.36]),
    oval([0, -0.21, 0.42], [0.15, 0.048, 0.26]),
  ]
  for (const s of [-1, 1]) {
    parts.push(
      oval([s * 0.245, 0.12, 0.26], [0.112, 0.133, 0.124], SWATCH.dark),
      oval([s * 0.08, 0, 0.675], [0.047, 0.08, 0.057], SWATCH.dark),
      bone(0.043, [s * 0.22, 0.03, 0.15], [s * 0.19, -0.19, 0.28], [s * 0.1, -0.21, 0.55]),
    )
    for (let i = 0; i < 4; i++) {
      parts.push(oval([s * 0.106, -0.142, 0.37 + 0.073 * i], [0.042, 0.066, 0.033], SWATCH.white))
    }
  }
  return parts
}

export function shin(length: number) {
  return [
    bone(0.047, [0, 0, 0], [0, -0.44, -0.04], [0, -length + 0.05, 0.01]),
    oval([0, -0.44, -0.04], [0.08, 0.08, 0.08]),
    oval([0, -length + 0.055, 0.04], [0.104, 0.065, 0.12], SWATCH.hoof),
  ]
}

export function tailBones() {
  return [bone(0.027, [0, 0, 0], [0, -0.22, -0.1], [0, -0.65, -0.04])]
}

export function flyParts() {
  return [
    oval([0, 0, 0], [0.048, 0.045, 0.071], SWATCH.dark),
    ...[-1, 1].map((s) => oval([s * 0.058, 0.036, -0.025], [0.057, 0.016, 0.036], SWATCH.white)),
  ]
}
