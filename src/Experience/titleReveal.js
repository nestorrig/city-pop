import gsap from "gsap"
import { SplitText } from "gsap/SplitText"

gsap.registerPlugin(SplitText)

const DISPLAY = '400 16px "Righteous"'
const TEXT = '400 16px "Jost"'

let fontsReady = null

function facesReady() {
  return document.fonts.check(DISPLAY) && document.fonts.check(TEXT)
}

function whenFontsReady() {
  if (facesReady()) return Promise.resolve()
  if (!fontsReady) {
    fontsReady = (async () => {
      for (let attempt = 0; attempt < 40; attempt += 1) {
        const [display, text] = await Promise.all([
          document.fonts.load(DISPLAY),
          document.fonts.load(TEXT),
        ])
        if (display.length && text.length) {
          await document.fonts.ready
          return
        }
        await new Promise((resolve) => setTimeout(resolve, 50))
      }
      await document.fonts.ready
    })()
  }
  return fontsReady
}

export function revealTitle(element, { delay = 0, unit = "words" } = {}) {
  if (!element) return null
  if (element._splitTitle) {
    element._splitTitle.revert()
    element._splitTitle = null
  }
  const token = (element._splitToken = (element._splitToken || 0) + 1)
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches

  const run = () => {
    if (element._splitToken !== token || !element.isConnected) return null
    gsap.set(element, { autoAlpha: 1 })
    if (reduced || !facesReady()) return null
    const byLetter = unit === "chars"
    const split = SplitText.create(element, {
      type: byLetter ? "chars" : "words",
      mask: byLetter ? "chars" : "words",
      charsClass: "char",
      wordsClass: "word",
      autoSplit: true,
      aria: "auto",
      onSplit(self) {
        return gsap.from(byLetter ? self.chars : self.words, {
          yPercent: 110,
          duration: byLetter ? 0.7 : 0.8,
          ease: "power3.out",
          stagger: byLetter ? 0.04 : 0.12,
          delay,
        })
      },
    })
    element._splitTitle = split
    return split
  }

  if (facesReady()) return run()
  whenFontsReady().then(run)
  return null
}
