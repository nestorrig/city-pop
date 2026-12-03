import * as THREE from "three/webgpu"
import { Prop } from "./Prop.js"

export class Can extends Prop {
  constructor(parent) {
    super(parent, {
      name: "can",
      position: { x: 0.34, y: 0.736, z: -0.02 },
      fit: { maxSize: 0.22, orient: "upright" },
    })
    const body = this.addMesh(new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.72, 24),
      this.material("#ff4f93", { metalness: 0.45, roughness: 0.28 }),
    ))
    body.position.y = 0.36
    const top = this.addMesh(new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.2, 0.06, 24),
      this.material("#f4f1ea", { metalness: 0.7, roughness: 0.2 }),
    ))
    top.position.y = 0.74
  }

}
