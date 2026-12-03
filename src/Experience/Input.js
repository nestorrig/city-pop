import * as THREE from "three/webgpu"
import { Experience } from "./Experience.js"

const ORDER = ["wide", "monitor", "can", "floppy", "bot"]

export class Input {
  constructor() {
    this.experience = Experience.getInstance()
    this.pointer = new THREE.Vector2()
    this.raycaster = new THREE.Raycaster()
    this.keys = new Set()
    this.hovered = null
    this.focus = "wide"

    window.addEventListener("pointermove", (event) => this.onMove(event))
    window.addEventListener("pointerdown", (event) => this.onDown(event))
    window.addEventListener("keydown", (event) => this.onKey(event))
    window.addEventListener("keyup", (event) => this.keys.delete(event.code))
    this.experience.ticker.events.on("tick", () => this.update())
  }

  onMove(event) {
    this.pointer.x = (event.clientX / window.innerWidth) * 2 - 1
    this.pointer.y = -(event.clientY / window.innerHeight) * 2 + 1
    this.experience.camera.setAim(this.pointer.x, this.pointer.y)
  }

  onDown(event) {
    if (event.target.closest("button, a, .card")) return
    this.experience.audio.unlock()
    const hit = this.cast()
    if (!hit) return
    this.experience.audio.playClick()
    this.focus = hit.name
    this.experience.camera.goTo(hit.name)
    this.experience.card.open(hit.name)
  }

  onKey(event) {
    this.keys.add(event.code)
    if (event.code === "KeyM") this.experience.audio.toggleMute()
    if (event.code === "Space") {
      event.preventDefault()
      this.experience.audio.toggleMusic()
    }
    if (event.code === "ArrowRight" || event.code === "ArrowLeft") {
      const step = event.code === "ArrowRight" ? 1 : -1
      const index = ORDER.indexOf(this.focus)
      const next = ORDER[(index + step + ORDER.length) % ORDER.length]
      this.focus = next
      this.experience.camera.goTo(next)
      this.experience.audio.playClick()
    }
  }

  update() {
    const hit = this.cast()
    if (hit === this.hovered) return
    this.hovered?.hover(false)
    hit?.hover(true)
    if (hit && hit !== this.hovered) this.experience.audio.playHover()
    this.hovered = hit
    document.body.dataset.cursor = hit ? "hot" : ""
  }

  cast() {
    const world = this.experience.world
    if (!world) return null
    this.raycaster.setFromCamera(this.pointer, this.experience.camera.camera)
    const hits = this.raycaster.intersectObjects(world.targets, false)
    return hits[0]?.object.userData.prop ?? null
  }
}
