import * as Tone from "tone"
import { TRACKS } from "../config/assets.js"

export class Audio {
  constructor() {
    this.ready = false
    this.muted = false
    this.usingFile = false
    this.musicOn = false
    this.order = this.shuffle(TRACKS)
    this.cursor = 0
    this.offset = 0
    this.holding = false
    this.startedAt = 0
    this.players = new Map(TRACKS.map((url) => {
      const player = new Tone.Player({
        url,
        loop: false,
        onload: () => {
          if (this.musicOn && player === this.currentPlayer() && player.state !== "started") {
            this.startCurrent()
          }
        },
        onerror: () => {
          this.usingFile = false
        },
        onstop: () => this.finished(player),
      })
      player.volume.value = -8
      return [url, player]
    }))
  }

  async unlock() {
    if (this.ready) return
    await Tone.start()
    this.ready = true
    this.build()
    this.toggleMusic()
  }

  build() {
    this.bus = new Tone.Gain(1).toDestination()

    this.hoverSynth = new Tone.FMSynth({
      harmonicity: 2.4,
      modulationIndex: 4,
      envelope: { attack: 0.01, decay: 0.12, sustain: 0, release: 0.08 },
    }).connect(this.bus)
    this.hoverSynth.volume.value = -22

    this.clickSynth = new Tone.MembraneSynth({
      pitchDecay: 0.04,
      octaves: 2,
      envelope: { attack: 0.001, decay: 0.18, sustain: 0, release: 0.08 },
    }).connect(this.bus)
    this.clickSynth.volume.value = -14
    this.players.forEach((player) => player.connect(this.bus))
  }

  shuffle(list) {
    const copy = [...list]
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(Math.random() * (index + 1))
      const current = copy[index]
      copy[index] = copy[swap]
      copy[swap] = current
    }
    return copy
  }

  currentPlayer() {
    return this.players?.get(this.order[this.cursor]) ?? null
  }

  startCurrent() {
    const player = this.currentPlayer()
    if (!player?.loaded || player.state === "started") return false
    this.usingFile = true
    this.startedAt = Tone.now()
    player.start(Tone.now(), this.offset)
    return true
  }

  finished(player) {
    if (this.holding) {
      this.holding = false
      return
    }
    if (!this.musicOn || player !== this.currentPlayer()) return
    this.offset = 0
    const previous = this.order[this.cursor]
    this.cursor += 1
    if (this.cursor >= this.order.length) {
      this.order = this.shuffle(TRACKS)
      if (this.order[0] === previous && this.order.length > 1) {
        const first = this.order[0]
        this.order[0] = this.order[1]
        this.order[1] = first
      }
      this.cursor = 0
    }
    this.startCurrent()
  }

  hold() {
    const player = this.currentPlayer()
    if (!player || player.state !== "started") return
    const elapsed = Math.max(0, Tone.now() - this.startedAt)
    const duration = player.buffer?.duration || 0
    this.offset = duration ? Math.min(this.offset + elapsed, Math.max(duration - 0.05, 0)) : 0
    this.holding = true
    player.stop()
  }

  release() {
    this.startCurrent()
  }

  bindControl(button) {
    this.control = button
    button.addEventListener("click", () => this.toggleMusic())
  }

  syncControl() {
    if (!this.control) return
    const paused = !this.musicOn
    this.control.textContent = paused ? "Seguir" : "Pausa"
    this.control.setAttribute("aria-pressed", paused ? "true" : "false")
  }

  playHover() {
    if (!this.ready || this.muted) return
    this.hoverSynth.triggerAttackRelease("A5", "32n")
  }

  playClick() {
    if (!this.ready || this.muted) return
    this.clickSynth.triggerAttackRelease("C2", "16n")
  }

  toggleMusic() {
    if (!this.ready) return
    this.musicOn = !this.musicOn
    if (!this.musicOn) this.hold()
    else this.release()
    this.syncControl()
  }

  toggleMute() {
    this.muted = !this.muted
    this.bus.gain.value = this.muted ? 0 : 1
  }
}
