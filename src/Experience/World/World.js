import * as THREE from "three/webgpu"
import { Experience } from "../Experience.js"
import { Stage } from "./Stage.js"
import { Monitor } from "./objects/Monitor.js"
import { Can } from "./objects/Can.js"
import { Floppy } from "./objects/Floppy.js"
import { Bot } from "./objects/Bot.js"
import { Screen } from "./Screen.js"
import { seatShade } from "./flatShade.js"

export class World {
  constructor() {
    this.experience = Experience.getInstance()
    this.group = new THREE.Group()
    this.experience.scene.add(this.group)

    new Stage(this.group)
    this.props = [
      new Monitor(this.group),
      new Can(this.group),
      new Floppy(this.group),
      new Bot(this.group),
    ]
    this.byName = new Map(this.props.map((prop) => [prop.name, prop]))
    this.targets = this.props.flatMap((prop) => prop.meshes)
    this.screen = new Screen()
  }

  useModels(items) {
    for (const [name, gltf] of items) {
      const prop = this.byName.get(name)
      if (!prop || !gltf) continue
      prop.setModel(gltf)
    }
    this.targets = this.props.flatMap((prop) => prop.meshes)
    this.targets.forEach((mesh) => seatShade(mesh))
    const monitor = this.byName.get("monitor")
    const glass = monitor?.meshes.find((mesh) => mesh.userData.screen)
    if (glass) this.screen.attach(glass)
  }
}
