import * as THREE from "three/webgpu"
import gsap from "gsap"
import { Experience } from "./Experience.js"
import { SHOTS } from "../config/shots.js"

export class Camera {
  constructor() {
    this.experience = Experience.getInstance()
    const { ratio } = this.experience.viewport
    this.camera = new THREE.PerspectiveCamera(38, ratio, 0.1, 80)
    this.state = { ...SHOTS.wide }
    this.aim = { x: 0, y: 0 }
    this.look = { x: 0, y: 0 }
    this.apply()

    this.experience.viewport.events.on("change", () => {
      this.camera.aspect = this.experience.viewport.ratio
      this.camera.updateProjectionMatrix()
    })
    this.experience.ticker.events.on("tick", () => this.apply())
  }

  goTo(name) {
    const shot = SHOTS[name]
    if (!shot) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    gsap.to(this.state, {
      ...shot,
      duration: reduced ? 0 : 1.15,
      ease: "power3.inOut",
      overwrite: "auto",
    })
  }

  setAim(x, y) {
    this.aim.x = THREE.MathUtils.clamp(x, -1, 1)
    this.aim.y = THREE.MathUtils.clamp(y, -1, 1)
  }

  apply() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const delta = this.experience.ticker.delta
    const targetX = reduced ? 0 : this.aim.x
    const targetY = reduced ? 0 : this.aim.y
    this.look.x = THREE.MathUtils.damp(this.look.x, targetX, 3.4, delta)
    this.look.y = THREE.MathUtils.damp(this.look.y, targetY, 3.4, delta)
    this.camera.position.set(
      this.state.x + this.look.x * 0.16,
      this.state.y + this.look.y * 0.08,
      this.state.z,
    )
    this.camera.lookAt(
      this.state.tx + this.look.x * 0.04,
      this.state.ty + this.look.y * 0.02,
      this.state.tz,
    )
    const fov = this.state.fov ?? 38
    if (this.camera.fov !== fov) {
      this.camera.fov = fov
      this.camera.updateProjectionMatrix()
    }
  }
}
