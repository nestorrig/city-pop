import * as THREE from "three/webgpu"
import { Events } from "./Events.js"
import { Quality } from "./Quality.js"
import { Ticker } from "./Ticker.js"
import { Viewport } from "./Viewport.js"
import { Rendering } from "./Rendering.js"
import { ResourcesLoader } from "./ResourcesLoader.js"
import { Camera } from "./Camera.js"
import { Lighting } from "./Lighting.js"
import { World } from "./World/World.js"
import { Input } from "./Input.js"
import { Audio } from "./Audio.js"
import { Scroll } from "./Scroll.js"
import { Overlay } from "./Overlay.js"
import { Card } from "./Card.js"
import { Points } from "./Points.js"

export class Experience {
  static getInstance() {
    return Experience.instance
  }

  constructor() {
    if (Experience.instance) return Experience.instance
    Experience.instance = this
    this.init()
  }

  async init() {
    this.domElement = document.querySelector(".experience")
    this.canvasElement = this.domElement.querySelector("canvas.webgl")
    this.events = new Events()

    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color("#3454c8")

    this.quality = new Quality()
    this.ticker = new Ticker()
    this.viewport = new Viewport(this.domElement)
    this.rendering = new Rendering()
    await this.rendering.setRenderer()

    this.camera = new Camera()
    this.audio = new Audio()
    this.overlay = new Overlay()
    this.lighting = new Lighting()
    this.world = new World()
    this.card = new Card()
    this.points = new Points()
    this.input = new Input()
    this.scroll = new Scroll()
    this.rendering.start()
    window.addEventListener("hashchange", () => this.syncDebug())
    this.syncDebug()

    const resources = new ResourcesLoader()
    const items = await resources.load((progress) => this.overlay.setProgress(progress))
    this.world.useModels(items)
    this.overlay.setProgress(1)
    this.overlay.reveal()
  }

  async syncDebug() {
    const wanted = location.hash === "#debug"
    if (wanted && !this.debug) {
      const { Debug } = await import("./Debug.js")
      if (location.hash !== "#debug" || this.debug) return
      this.debug = new Debug()
    } else if (!wanted && this.debug) {
      this.debug.dispose()
      this.debug = null
    }
  }
}
