import gsap from "gsap"
import { Pane } from "tweakpane"
import { SHOTS } from "../config/shots.js"
import { Experience } from "./Experience.js"
import { lightDirection } from "./lightDirection.js"
import { shadeCut, shadeSoft } from "./World/flatShade.js"
import { veilCurve, veilEnd, veilFrom, veilStart, veilTint, veilTo } from "./veil.js"
import { edgeColor, edgeHigh, edgeLow, edgeStrength, nightGain } from "./Rendering.js"

function rawChannels(hex) {
  const value = Number.parseInt(hex.replace("#", ""), 16)
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255]
}

function rawHex(vector) {
  const channel = (amount) => Math.round(Math.min(Math.max(amount, 0), 1) * 255).toString(16).padStart(2, "0")
  return `#${channel(vector.x)}${channel(vector.y)}${channel(vector.z)}`
}

export class Debug {
  constructor() {
    this.experience = Experience.getInstance()
    this.lighting = this.experience.lighting
    this.dragging = false
    this.syncing = false
    this.day = {
      night: this.lighting.night.value,
      followScroll: true,
      dayColor: `#${this.lighting.day.getHexString()}`,
      nightColor: `#${this.lighting.dusk.getHexString()}`,
    }
    const light = lightDirection.value
    this.light = {
      x: light.x,
      y: light.y,
      z: light.z,
      followSun: true,
    }

    this.pane = new Pane({ title: "Debug" })
    this.pane.element.style.position = "fixed"
    this.pane.element.style.zIndex = "8"
    this.dayFolder = this.pane.addFolder({ title: "Día" })
    this.dayFolder.addBinding(this.day, "night", { min: 0, max: 1, step: 0.001 }).on("change", (event) => {
      if (this.syncing) return
      this.day.followScroll = false
      this.lighting.holdNight = true
      this.lighting.setNight(event.value, "debug")
    })
    this.dayFolder.addBinding(this.day, "followScroll", { label: "scroll" }).on("change", (event) => {
      if (this.syncing) return
      this.lighting.holdNight = !event.value
      if (event.value) this.experience.scroll.read()
    })
    this.dayFolder.addBinding(this.day, "dayColor", { label: "día", view: "color" }).on("change", (event) => {
      if (this.syncing) return
      this.lighting.day.set(event.value)
      this.lighting.paint(this.lighting.night.value)
    })
    this.dayFolder.addBinding(this.day, "nightColor", { label: "noche", view: "color" }).on("change", (event) => {
      if (this.syncing) return
      this.lighting.dusk.set(event.value)
      this.lighting.paint(this.lighting.night.value)
    })

    this.lightFolder = this.pane.addFolder({ title: "Luz" })
    this.lightFolder.addBinding(this.light, "x", { min: -1, max: 1 }).on("change", (event) => {
      if (this.syncing) return
      this.steer(event)
    })
    this.lightFolder.addBinding(this.light, "y", { min: -1, max: 1 }).on("change", (event) => {
      if (this.syncing) return
      this.steer(event)
    })
    this.lightFolder.addBinding(this.light, "z", { min: -1, max: 1 }).on("change", (event) => {
      if (this.syncing) return
      this.steer(event)
    })
    this.lightFolder.addBinding(this.light, "followSun", { label: "seguir al día" }).on("change", (event) => {
      if (this.syncing) return
      this.lighting.holdLight = !event.value
      if (event.value) {
        this.lighting.placeSun(this.lighting.night.value)
        this.lighting.paint(this.lighting.night.value)
      }
    })

    this.material = {
      cut: shadeCut.value,
      soft: shadeSoft.value,
      edgeLow: edgeLow.value,
      edgeHigh: edgeHigh.value,
      edge: edgeStrength.value,
      edgeColor: rawHex(edgeColor.value),
      nightGain: nightGain.value,
    }
    const material = this.pane.addFolder({ title: "Material" })
    material.addBinding(this.material, "cut", { label: "corte", min: -1, max: 1, step: 0.01 }).on("change", (event) => {
      if (this.syncing) return
      shadeCut.value = event.value
    })
    material.addBinding(this.material, "soft", { label: "suavidad", min: 0, max: 0.6, step: 0.01 }).on("change", (event) => {
      if (this.syncing) return
      shadeSoft.value = event.value
    })
    material.addBinding(this.material, "edgeLow", { label: "borde min", min: 0, max: 1, step: 0.01 }).on("change", (event) => {
      if (this.syncing) return
      edgeLow.value = Math.min(event.value, this.material.edgeHigh - 0.01)
    })
    material.addBinding(this.material, "edgeHigh", { label: "borde max", min: 0, max: 1, step: 0.01 }).on("change", (event) => {
      if (this.syncing) return
      edgeHigh.value = Math.max(event.value, this.material.edgeLow + 0.01)
    })
    material.addBinding(this.material, "edge", { label: "tinta", min: 0, max: 1, step: 0.01 }).on("change", (event) => {
      if (this.syncing) return
      edgeStrength.value = event.value
    })
    material.addBinding(this.material, "edgeColor", { label: "color del borde", view: "color" }).on("change", (event) => {
      if (this.syncing) return
      const [red, green, blue] = rawChannels(event.value)
      edgeColor.value.set(red, green, blue)
    })
    material.addBinding(this.material, "nightGain", { label: "noche", min: 0.4, max: 1, step: 0.01 }).on("change", (event) => {
      if (this.syncing) return
      nightGain.value = event.value
    })

    this.sky = {
      color: rawHex(veilTint.value),
      start: veilStart.value,
      end: veilEnd.value,
      from: veilFrom.value,
      to: veilTo.value,
      curve: veilCurve.value,
    }
    const sky = this.pane.addFolder({ title: "Cielo" })
    sky.addBinding(this.sky, "color", { label: "color", view: "color" }).on("change", (event) => {
      if (this.syncing) return
      const [red, green, blue] = rawChannels(event.value)
      veilTint.value.set(red, green, blue)
    })
    sky.addBinding(this.sky, "start", { label: "inicio", min: 0, max: 1, step: 0.01 }).on("change", (event) => {
      if (this.syncing) return
      veilStart.value = event.value
    })
    sky.addBinding(this.sky, "end", { label: "final", min: 0, max: 1, step: 0.01 }).on("change", (event) => {
      if (this.syncing) return
      veilEnd.value = event.value
    })
    sky.addBinding(this.sky, "from", { label: "opacidad inicio", min: 0, max: 1, step: 0.01 }).on("change", (event) => {
      if (this.syncing) return
      veilFrom.value = event.value
    })
    sky.addBinding(this.sky, "to", { label: "opacidad final", min: 0, max: 1, step: 0.01 }).on("change", (event) => {
      if (this.syncing) return
      veilTo.value = event.value
    })
    sky.addBinding(this.sky, "curve", { label: "curva", min: 0.15, max: 4, step: 0.01 }).on("change", (event) => {
      if (this.syncing) return
      veilCurve.value = event.value
    })

    const camera = this.pane.addFolder({ title: "Cámara" })
    Object.keys(SHOTS).forEach((name) => {
      camera.addButton({ title: name }).on("click", () => this.experience.camera.goTo(name))
    })
    const state = this.experience.camera.state
    ;["x", "y", "z", "fov"].forEach((key) => {
      const limits = key === "fov" ? { min: 16, max: 70 } : { min: -3, max: 3 }
      camera.addBinding(state, key, limits).on("change", () => {
        if (this.syncing) return
        gsap.killTweensOf(state)
      })
    })

    this.onTick = () => this.refresh()
    this.onPointerDown = () => { this.dragging = true }
    this.onPointerUp = () => { this.dragging = false }
    this.pane.element.addEventListener("pointerdown", this.onPointerDown)
    window.addEventListener("pointerup", this.onPointerUp)
    this.experience.ticker.events.on("tick", this.onTick, 20)
  }

  steer() {
    this.light.followSun = false
    this.lighting.setDirection(this.light.x, this.light.y, this.light.z)
  }

  refresh() {
    if (this.dragging) return
    const light = lightDirection.value
    this.light.x = light.x
    this.light.y = light.y
    this.light.z = light.z
    this.day.night = this.lighting.night.value
    this.syncing = true
    this.pane.refresh()
    this.syncing = false
  }

  dispose() {
    this.experience.ticker.events.off("tick", this.onTick)
    this.pane.element.removeEventListener("pointerdown", this.onPointerDown)
    window.removeEventListener("pointerup", this.onPointerUp)
    this.lighting.holdNight = false
    this.lighting.holdLight = false
    this.pane.dispose()
    this.experience.scroll.read()
  }
}
