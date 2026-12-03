import { Experience } from "./Experience.js"

export class Scroll {
  constructor() {
    this.experience = Experience.getInstance()
    this.runway = document.querySelector(".runway")
    this.cycle = window.innerHeight * 8
    this.jumping = false
    this.fit()
    window.addEventListener("scroll", () => this.read(), { passive: true })
    window.addEventListener("resize", () => this.fit())
    this.read()
  }

  fit() {
    this.cycle = window.innerHeight * 8
    if (this.runway) this.runway.style.height = `${this.cycle + window.innerHeight}px`
  }

  read() {
    if (this.jumping) return
    let distance = window.scrollY
    if (distance >= this.cycle) {
      this.jumping = true
      distance -= this.cycle
      window.scrollTo(0, distance)
      this.jumping = false
    }
    const night = Math.sin((distance / this.cycle) * Math.PI)
    this.experience.lighting.setNight(night)
  }
}
