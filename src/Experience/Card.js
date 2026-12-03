import gsap from "gsap"
import { NOTES } from "../config/notes.js"
import { Experience } from "./Experience.js"
import { revealTitle } from "./titleReveal.js"

export class Card {
  constructor() {
    this.root = document.createElement("div")
    this.root.className = "card"
    this.root.hidden = true
    this.root.innerHTML = `
      <div class="card-panel" role="dialog" aria-modal="true">
        <p class="eyebrow" data-card="kicker"></p>
        <h2 data-card="title"></h2>
        <p data-card="body"></p>
        <button type="button" data-card="close">Volver</button>
      </div>
    `
    this.panel = this.root.querySelector(".card-panel")
    this.kicker = this.root.querySelector("[data-card='kicker']")
    this.title = this.root.querySelector("[data-card='title']")
    this.body = this.root.querySelector("[data-card='body']")
    this.intro = document.querySelector(".intro")
    document.body.append(this.root)

    this.root.querySelector("[data-card='close']").addEventListener("click", () => this.close())
    window.addEventListener("keydown", (event) => {
      if (event.code === "Escape") this.close()
    })
  }

  open(name) {
    const note = NOTES[name]
    if (!note) return
    this.kicker.textContent = note.kicker
    if (this.title._splitTitle) {
      this.title._splitTitle.revert()
      this.title._splitTitle = null
    }
    this.title.textContent = note.title
    this.body.textContent = note.body
    revealTitle(this.title)
    this.root.hidden = false
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const duration = reduced ? 0 : 0.45
    gsap.fromTo(this.panel, { autoAlpha: 0, y: 18 }, {
      autoAlpha: 1,
      y: 0,
      duration,
      ease: "power3.out",
      overwrite: "auto",
    })
    gsap.to(this.intro, { autoAlpha: 0, y: 12, duration, ease: "power2.in", overwrite: "auto" })
  }

  close() {
    if (this.root.hidden) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const duration = reduced ? 0 : 0.3
    Experience.getInstance().camera.goTo("wide")
    gsap.to(this.intro, { autoAlpha: 1, y: 0, duration: reduced ? 0 : 0.45, ease: "power3.out", overwrite: "auto" })
    gsap.to(this.panel, {
      autoAlpha: 0,
      y: 12,
      duration,
      ease: "power2.in",
      overwrite: "auto",
      onComplete: () => {
        this.root.hidden = true
      },
    })
  }
}
