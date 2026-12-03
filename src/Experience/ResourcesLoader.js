import * as THREE from "three/webgpu"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"
import { MODELS } from "../config/assets.js"

export class ResourcesLoader {
  constructor() {
    this.loader = new GLTFLoader()
    this.items = new Map()
    this.done = 0
    this.total = 1
  }

  async load(onProgress) {
    const jobs = Object.entries(MODELS).filter(([, url]) => url)
    this.done = 0
    this.total = Math.max(jobs.length, 1)
    onProgress?.(0)
    await Promise.all(jobs.map(([name, url]) => this.loadOne(name, url, onProgress)))
    onProgress?.(1)
    return this.items
  }

  loadOne(name, url, onProgress) {
    return new Promise((resolve) => {
      this.loader.load(
        url,
        (gltf) => {
          this.items.set(name, gltf)
          this.step(onProgress)
          resolve(gltf)
        },
        undefined,
        () => {
          this.step(onProgress)
          resolve(null)
        },
      )
    })
  }

  step(onProgress) {
    this.done += 1
    onProgress?.(Math.min(this.done / this.total, 1))
  }
}
