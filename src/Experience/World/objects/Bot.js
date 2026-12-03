import * as THREE from "three/webgpu"
import { Prop } from "./Prop.js"

export class Bot extends Prop {
  constructor(parent) {
    super(parent, {
      name: "bot",
      position: { x: -0.3, y: 0.736, z: -0.5 },
      fit: { maxSize: 0.13, orient: "upright" },
    })
    this.addMesh(new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 24, 16),
      this.material("#7fd7ff", { roughness: 0.35 }),
    ))
    const eye = this.addMesh(new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.08, 0.04),
      this.material("#1b1b2a", { roughness: 0.2 }),
    ))
    eye.position.set(0, 0.04, 0.24)
  }

  setModel(gltf) {
    super.setModel(gltf)
    const root = this.group.children[0]
    if (root) root.rotateX(Math.PI / 2)
    this.group.updateWorldMatrix(true, true)
    const bodies = this.meshes.filter((mesh) => /corps/i.test(mesh.name))
    const seated = bodies.length ? bodies : this.meshes
    const box = new THREE.Box3()
    for (const mesh of seated) box.expandByObject(mesh)
    if (box.isEmpty()) return
    this.group.position.y += this.baseY - box.min.y
  }
}
