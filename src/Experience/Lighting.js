import * as THREE from "three/webgpu"
import { clamp, float, max, mix, pow, uniform, uv } from "three/tsl"
import { Experience } from "./Experience.js"
import { lightDirection } from "./lightDirection.js"
import { veilCurve, veilEnd, veilFrom, veilStart, veilTint, veilTo } from "./veil.js"

export class Lighting {
  constructor() {
    this.experience = Experience.getInstance()
    this.night = uniform(0)
    this.day = new THREE.Color("#ff8a3d")
    this.dusk = new THREE.Color("#2454d6")
    this.sun = new THREE.Vector3(0.46, 0.74, -0.48).normalize()
    this.moon = new THREE.Vector3(-0.58, 0.2, 0.48).normalize()
    this.direction = this.sun.clone()
    this.holdNight = false
    this.holdLight = false
    this.experience.scene.add(new THREE.AmbientLight("#ffffff", 1))
    this.experience.scene.background = this.day.clone()
    this.backdrop = uniform(this.day.clone())
    this.veil = this.createVeil()
    lightDirection.value.copy(this.direction)
    this.fitVeil()
    this.experience.ticker.events.on("tick", () => this.fitVeil(), 5)
  }

  createVeil() {
    const delta = veilEnd.sub(veilStart)
    const along = clamp(uv().y.sub(veilStart).div(delta.add(float(0.0001))), 0, 1)
    const curved = pow(along, max(veilCurve, float(0.05)))
    const fade = mix(veilFrom, veilTo, curved)
    const material = new THREE.MeshBasicNodeMaterial()
    material.colorNode = mix(this.backdrop, veilTint, fade)
    material.toneMapped = false
    material.depthWrite = true
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material)
    veil.name = "sky"
    veil.frustumCulled = false
    veil.raycast = () => {}
    const camera = this.experience.camera.camera
    camera.add(veil)
    this.experience.scene.add(camera)
    return veil
  }

  fitVeil() {
    const camera = this.experience.camera.camera
    const distance = 16
    const height = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * distance
    const width = height * camera.aspect
    this.veil.position.set(0, 0, -distance)
    this.veil.scale.set(width, height, 1)
  }

  setNight(amount, source = "scroll") {
    if (source === "scroll" && this.holdNight) return
    const night = THREE.MathUtils.clamp(amount, 0, 1)
    this.night.value = night
    if (!this.holdLight) this.placeSun(night)
    this.paint(night)
  }

  placeSun(night) {
    this.direction.lerpVectors(this.sun, this.moon, night)
    if (this.direction.lengthSq() < 1e-6) this.direction.copy(this.sun)
    this.direction.normalize()
    lightDirection.value.copy(this.direction)
  }

  setDirection(x, y, z) {
    this.holdLight = true
    this.direction.set(x, y, z)
    if (this.direction.lengthSq() < 1e-6) this.direction.set(0, 1, 0)
    this.direction.normalize()
    lightDirection.value.copy(this.direction)
    this.paint(this.night.value)
  }

  paint(night) {
    this.experience.scene.background.lerpColors(this.day, this.dusk, night)
    this.backdrop.value.copy(this.experience.scene.background)
    document.body.style.background = `#${this.experience.scene.background.getHexString()}`
    const screen = this.experience.world?.screen?.element
    if (!screen) return
    screen.style.setProperty("--glow", (1 - night * 0.12).toFixed(3))
    const angle = THREE.MathUtils.radToDeg(Math.atan2(this.direction.x, this.direction.y)) + 180
    screen.style.setProperty("--sun", `${angle.toFixed(1)}deg`)
  }
}
