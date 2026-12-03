import * as THREE from "three/webgpu"
import { Prop } from "./Prop.js"

const HIDDEN_NODES = [
  "Plane.024",
  "Cube.004",
  "Cube.016",
  "Cube.017",
  "Cube.018",
  "Plane.022",
  "Plane.023",
  "Plane.025",
  "Plane.026",
  "Cylinder.015",
  "Torus.002",
  "Torus.003",
  "Cylinder.016",
  "Cylinder.017",
  "Cylinder.018",
  "Cylinder.019",
  "Cylinder.020",
  "stul",
  "pol",
]

const HIDDEN_MATERIALS = [
  "decal_2",
  "decal_3",
  "stiv_2",
  "stiv_3",
  "Material.021",
  "knigi",
  "oblogka",
  "stranica",
  "derevo",
  "grifel",
  "grifel.001",
  "grifel.002",
  "grifel.004",
  "grifel.005",
  "cvet",
  "cvet.001",
  "cvet.002",
  "cvet.003",
  "cvet.004",
]

function plain(name) {
  return (name || "").replaceAll(".", "").toLowerCase()
}

function matchesId(name, id) {
  const value = plain(name)
  const key = plain(id)
  return value === key || value.startsWith(`${key}_`)
}

export class Monitor extends Prop {
  constructor(parent) {
    super(parent, { name: "monitor", position: { x: 0, y: 0, z: 0 } })
    this.addMesh(new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.48, 0.36),
      this.material("#d9d3c5"),
    ))
    const screen = this.addMesh(new THREE.Mesh(
      new THREE.PlaneGeometry(0.32, 0.24),
      this.material("#7fd4e8"),
    ))
    screen.position.set(0, 0.22, 0.19)
  }

  setModel(gltf) {
    this.group.clear()
    this.meshes = []
    const root = gltf.scene
    this.stripUtility(root)
    root.traverse((child) => {
      const materials = child.isMesh ? [].concat(child.material) : []
      const hideNode = HIDDEN_NODES.some((id) => matchesId(child.name, id))
      const hideMaterial = materials.some((material) =>
        HIDDEN_MATERIALS.some((id) => matchesId(material?.name || "", id)),
      )
      if (hideNode || hideMaterial) child.visible = false
      if (materials.some((material) => plain(material?.name) === "hello")) {
        child.userData.screen = true
      }
    })
    root.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), Math.PI / 2)
    this.group.add(root)
    this.collect(root)
  }
}
