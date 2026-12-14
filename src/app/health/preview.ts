import * as THREE from "three"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"
import { BREEDS } from "@/lib/pasture/breeds"
import { HOUR } from "@/lib/pasture/health"
import { buildCow, buzz, disposeCow, updateHealth, type CowSpec } from "@/lib/pasture/scene/cow"
import { buildScenery } from "@/lib/pasture/scene/scenery"

/** The same rig as the field, with a sample review clock and no GitHub data. */
export function preview(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.shadowMap.enabled = true
  const scene = new THREE.Scene()
  const scenery = buildScenery(scene)
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 500)
  const controls = new OrbitControls(camera, canvas)
  controls.enablePan = controls.enableZoom = false
  controls.maxPolarAngle = Math.PI * 0.49
  controls.target.set(-11, 1.3, 15)
  camera.position.set(-11, 2.4, 21)
  controls.update()
  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!h || !w) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.max(0.3, 0.33 / camera.aspect)))
    camera.updateProjectionMatrix()
  })
  resize.observe(canvas)
  const spec: CowSpec = { id: "sample", pen: "awaiting", breed: BREEDS[0], author: "sample", collar: 0, seed: 7, reviewSince: HOUR }
  const cow = buildCow(spec, HOUR * 25)
  cow.group.position.set(-11, 0, 15)
  cow.group.rotation.y = 1.06
  scene.add(cow.group)
  let last = 0
  renderer.setAnimationLoop((ms) => {
    const t = ms / 1000
    scenery.tick(t, Math.min(0.05, t - last))
    last = t
    cow.tail.rotation.z = Math.sin(t * 2) * 0.3
    cow.head.rotation.y = Math.sin(t * 0.9) * 0.22
    buzz(cow, t)
    renderer.render(scene, camera)
  })
  return {
    seek(minutes: number) {
      updateHealth(cow, spec, HOUR + minutes * 60_000)
    },
    dispose() {
      renderer.setAnimationLoop(null)
      resize.disconnect()
      controls.dispose()
      scenery.sky.dispose()
      scene.remove(cow.group)
      disposeCow(cow)
      scene.traverse((obj) => {
        if (obj instanceof THREE.InstancedMesh) obj.dispose()
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose()
          for (const material of [obj.material].flat()) {
            material.map?.dispose()
            material.dispose()
          }
        }
      })
      renderer.dispose()
    },
  }
}
