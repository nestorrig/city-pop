import * as THREE from "three/webgpu"
import { Experience } from "../../Experience.js"
import { flattenMesh } from "../flatShade.js"

export class Prop {
  constructor(parent, { name, position, fit = null }) {
    this.experience = Experience.getInstance()
    this.name = name
    this.fit = fit
    this.group = new THREE.Group()
    this.group.name = name
    this.group.position.set(position.x, position.y, position.z)
    this.baseY = position.y
    parent.add(this.group)
    this.meshes = []
  }

  addMesh(mesh) {
    flattenMesh(mesh, this.name)
    mesh.userData.prop = this
    this.group.add(mesh)
    this.meshes.push(mesh)
    return mesh
  }

  material(color, extra = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      roughness: 1,
      metalness: 0,
      ...extra,
    })
  }

  setModel(gltf) {
    this.group.clear()
    this.meshes = []
    const root = gltf.scene
    this.stripUtility(root)
    if (this.fit) this.layout(root)
    this.group.add(root)
    this.collect(root)
  }

  stripUtility(root) {
    const extras = []
    root.traverse((child) => {
      if (child.isLight || child.isCamera) extras.push(child)
    })
    for (const extra of extras) extra.removeFromParent()
  }

  layout(root) {
    const { maxSize, orient } = this.fit
    if (orient) this.orient(root, orient)
    root.updateMatrixWorld(true)
    const measured = new THREE.Box3().setFromObject(root)
    const size = measured.getSize(new THREE.Vector3())
    const largest = Math.max(size.x, size.y, size.z)
    if (largest > 0 && maxSize) root.scale.multiplyScalar(maxSize / largest)
    root.updateMatrixWorld(true)
    const fitted = new THREE.Box3().setFromObject(root)
    const center = fitted.getCenter(new THREE.Vector3())
    root.position.x -= center.x
    root.position.y -= fitted.min.y
    root.position.z -= center.z
  }

  orient(root, mode) {
    root.updateMatrixWorld(true)
    const size = new THREE.Box3().setFromObject(root).getSize(new THREE.Vector3())
    const axes = [
      { axis: "x", value: size.x },
      { axis: "y", value: size.y },
      { axis: "z", value: size.z },
    ].sort((a, b) => a.value - b.value)
    const target = mode === "flat" ? axes[0].axis : axes[2].axis
    if (target === "x") root.rotateZ(Math.PI / 2)
    if (target === "z") root.rotateX(-Math.PI / 2)
  }

  collect(root) {
    root.traverse((child) => {
      if (!child.isMesh || !child.visible) return
      flattenMesh(child, this.name)
      child.userData.prop = this
      this.meshes.push(child)
    })
  }

  hover() {}

  click() {}

  update() {}
}
