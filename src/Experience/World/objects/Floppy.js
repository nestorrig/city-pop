import * as THREE from "three/webgpu"
import { Prop } from "./Prop.js"

export class Floppy extends Prop {
  constructor(parent) {
    super(parent, {
      name: "floppy",
      position: { x: -0.46, y: 0.736, z: -0.1 },
      fit: { maxSize: 0.12, orient: "flat" },
    })
    this.addMesh(new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.08, 0.95),
      this.material("#2f6fed"),
    ))
    const label = this.addMesh(new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.02, 0.48),
      this.material("#fff4ea"),
    ))
    label.position.set(0.05, 0.05, 0.08)
  }
}
