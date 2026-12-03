import * as THREE from "three/webgpu"
import { Experience } from "./Experience.js"
import { NOTES } from "../config/notes.js"

export class Points {
  constructor() {
    this.experience = Experience.getInstance()
    this.raycaster = new THREE.Raycaster()
    this.center = new THREE.Vector3()
    this.toward = new THREE.Vector3()
    this.screen = new THREE.Vector3()
    this.root = document.createElement("div")
    this.root.className = "points"
    this.points = Object.entries(NOTES).map(([name, note]) => {
      const element = document.createElement("button")
      element.type = "button"
      element.className = "point"
      element.textContent = "?"
      element.setAttribute("aria-label", note.label)
      element.addEventListener("click", () => {
        this.experience.audio.unlock()
        this.experience.audio.playClick()
        this.experience.camera.goTo(name)
        this.experience.card.open(name)
      })
      this.root.append(element)
      return { name, element, position: new THREE.Vector3() }
    })
    document.body.append(this.root)
    this.experience.ticker.events.on("tick", () => this.update(), 12)
  }

  update() {
    const open = document.body.classList.contains("is-open")
    const camera = this.experience.camera.camera
    camera.updateMatrixWorld()
    const width = window.innerWidth
    const height = window.innerHeight
    const targets = this.experience.world?.targets ?? []

    for (const point of this.points) {
      const prop = this.experience.world?.byName.get(point.name)
      if (!open || !prop) {
        point.element.classList.remove("visible")
        continue
      }

      const glass = point.name === "monitor"
        ? prop.meshes.find((mesh) => mesh.userData.screen)
        : null
      if (glass) {
        if (!glass.geometry.boundingBox) glass.geometry.computeBoundingBox()
        const box = glass.geometry.boundingBox
        this.center.set(
          (box.min.x + box.max.x) * 0.5,
          box.max.y,
          (box.min.z + box.max.z) * 0.5,
        )
        glass.updateWorldMatrix(true, false)
        this.center.applyMatrix4(glass.matrixWorld)
      } else {
        prop.group.getWorldPosition(this.center)
      }
      this.toward.copy(camera.position).sub(this.center).normalize()
      this.center.addScaledVector(this.toward, glass ? 0.05 : 0.14)
      if (!glass) this.center.y += 0.1
      this.screen.copy(this.center).project(camera)
      const behind = this.screen.z < -1 || this.screen.z > 1
      this.raycaster.setFromCamera(this.screen, camera)
      const hit = this.raycaster.intersectObjects(targets, false)
        .find((item) => item.object.userData.prop !== prop)
      const distance = this.center.distanceTo(camera.position)
      const blocked = hit && hit.distance + 0.04 < distance
      point.element.classList.toggle("visible", !behind && !blocked)
      const x = this.screen.x * width * 0.5
      const y = -this.screen.y * height * 0.5
      point.element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
    }
  }
}
