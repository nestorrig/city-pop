import gsap from "gsap";
import { Experience } from "./Experience.js";
import { revealTitle } from "./titleReveal.js";

const CLIP_RADIUS = 20;

export class Overlay {
  constructor() {
    this.experience = Experience.getInstance();
    this.root = document.querySelector(".gate");
    this.frame = document.querySelector(".clip-frame");
    this.bar = this.root.querySelector(".loader-bar");
    this.button = this.root.querySelector("button");
    this.music = document.querySelector(".music");
    this.button.addEventListener("click", () => this.enter());
    this.experience.audio.bindControl(this.music);
    this.insetX = 50;
    this.insetY = 50;
    this.clipX = 50;
    this.clipY = 50;
    this.clipRadius = CLIP_RADIUS;
    this.ready = false;
    this.opening = false;
    this.fitClip();
    this.applyClip(50, 50);
    window.addEventListener("resize", () => {
      if (!document.body.classList.contains("is-open")) this.fitClip();
    });
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    gsap.to(this.root.querySelectorAll(".gate-copy > *:not(h1)"), {
      autoAlpha: 1,
      duration: reduced ? 0 : 0.8,
      delay: reduced ? 0 : 0.2,
      stagger: 0.14,
      ease: "power2.out",
    });
    revealTitle(this.root.querySelector("h1"), {
      delay: reduced ? 0 : 0.15,
      unit: "chars",
    });
  }

  fitClip() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    let frameHeight = height * 0.7;
    let frameWidth = frameHeight * 0.75;
    if (frameWidth > width * 0.78) {
      frameWidth = width * 0.78;
      frameHeight = frameWidth * (4 / 3);
    }
    this.insetX = ((width - frameWidth) / 2 / width) * 100;
    this.insetY = ((height - frameHeight) / 2 / height) * 100;
    if (
      this.ready &&
      !this.opening &&
      !document.body.classList.contains("is-open")
    ) {
      this.applyClip(this.insetX, this.insetY);
    }
  }

  applyClip(x, y, radius = this.clipRadius) {
    this.clipX = x;
    this.clipY = y;
    this.clipRadius = radius;
    const round = `${radius}px`;
    this.experience.domElement.style.clipPath = `inset(${y}% ${x}% ${y}% ${x}% round ${round})`;
    this.experience.domElement.style.borderRadius = round;
    this.frame.style.top = `${y}%`;
    this.frame.style.left = `${x}%`;
    this.frame.style.width = `${100 - x * 2}%`;
    this.frame.style.height = `${100 - y * 2}%`;
    this.frame.style.borderRadius = round;
  }

  setProgress(value) {
    const progress = Math.min(Math.max(value, 0), 1);
    this.bar.style.width = `${progress * 100}%`;
  }

  reveal() {
    if (this.ready) return;
    this.ready = true;
    this.opening = true;
    this.fitClip();
    this.applyClip(50, 50);
    document.body.classList.add("is-peek");
    this.button.disabled = false;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const frame = { x: 50, y: 50 };
    this.peekTween = gsap.to(frame, {
      x: this.insetX,
      y: this.insetY,
      duration: reduced ? 0 : 0.95,
      ease: "power3.inOut",
      onUpdate: () => this.applyClip(frame.x, frame.y),
      onComplete: () => {
        this.opening = false;
      },
    });
  }

  enter() {
    if (!this.ready || this.button.disabled) return;
    this.peekTween?.kill();
    this.opening = false;
    document.body.classList.add("is-open");
    this.experience.audio.unlock();
    this.music.hidden = false;
    this.root.hidden = true;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const reveal = { x: this.clipX, y: this.clipY, radius: this.clipRadius };
    gsap.to(reveal, {
      x: 0,
      y: 0,
      radius: 0,
      duration: reduced ? 0 : 1.15,
      ease: "power3.inOut",
      onUpdate: () => this.applyClip(reveal.x, reveal.y, reveal.radius),
    });
    gsap.set(".intro", { autoAlpha: 1, y: 0 });
    revealTitle(document.querySelector(".intro h2"), {
      delay: reduced ? 0 : 0.2,
    });
    gsap.from(".intro p", {
      autoAlpha: 0,
      y: 14,
      duration: reduced ? 0 : 0.6,
      delay: reduced ? 0 : 0.45,
      ease: "power3.out",
    });
    gsap.fromTo(
      ".points",
      {
        autoAlpha: 0,
      },
      {
        autoAlpha: 1,
        duration: reduced ? 0 : 0.7,
        delay: reduced ? 0 : 0.45,
        ease: "power3.out",
      },
    );
  }
}
