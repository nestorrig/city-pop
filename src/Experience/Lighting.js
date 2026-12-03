import * as THREE from "three/webgpu"
import { uniform } from "three/tsl"
import { Experience } from "./Experience.js"
import { lightDirection } from "./lightDirection.js"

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
    lightDirection.value.copy(this.direction)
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
    document.body.style.background = `#${this.experience.scene.background.getHexString()}`
    const screen = this.experience.world?.screen?.element
    if (!screen) return
    screen.style.setProperty("--glow", (1 - night * 0.12).toFixed(3))
    const angle = THREE.MathUtils.radToDeg(Math.atan2(this.direction.x, this.direction.y)) + 180
    screen.style.setProperty("--sun", `${angle.toFixed(1)}deg`)
  }
}
