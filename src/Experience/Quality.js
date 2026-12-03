export class Quality {
  constructor() {
    const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
    this.maxPixelRatio = mobile ? 1.25 : 1.75
    this.antialias = !mobile
  }
}
