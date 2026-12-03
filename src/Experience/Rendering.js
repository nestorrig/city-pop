import * as THREE from "three/webgpu";
import {
  float,
  mix,
  pass,
  renderOutput,
  smoothstep,
  uniform,
  vec3,
  vec4,
} from "three/tsl";
import { sobel } from "three/addons/tsl/display/SobelOperatorNode.js";
import { Experience } from "./Experience.js";

export const edgeLow = uniform(0.05);
export const edgeHigh = uniform(0.32);
export const edgeStrength = uniform(1);
export const edgeColor = uniform(new THREE.Vector3(0.08, 0.07, 0.1));
export const nightGain = uniform(0.9);

export class Rendering {
  constructor() {
    this.experience = Experience.getInstance();
  }

  async setRenderer() {
    this.renderer = new THREE.WebGPURenderer({
      canvas: this.experience.canvasElement,
      powerPreference: "high-performance",
      antialias: false,
    });
    this.renderer.setSize(
      this.experience.viewport.width,
      this.experience.viewport.height,
    );
    this.renderer.setPixelRatio(this.experience.viewport.pixelRatio);
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setAnimationLoop((elapsed) =>
      this.experience.ticker.update(elapsed),
    );
    await this.renderer.init();
  }

  start() {
    const scenePass = pass(
      this.experience.scene,
      this.experience.camera.camera,
    );
    const toned = renderOutput(scenePass);
    const edge = sobel(toned).r;
    const line = smoothstep(edgeLow, edgeHigh, edge).mul(edgeStrength);
    const picture = mix(toned.rgb, edgeColor, line);
    const night = this.experience.lighting.night;
    const gain = mix(float(1), nightGain, night);
    const grade = mix(vec3(1, 0.94, 0.84), vec3(0.78, 0.86, 1), night);

    this.pipeline = new THREE.RenderPipeline(this.renderer);
    this.pipeline.outputColorTransform = false;
    this.pipeline.outputNode = vec4(picture.mul(grade).mul(gain), 1);

    this.experience.ticker.events.on("tick", () => this.render(), 998);
    this.experience.viewport.events.on("change", () => this.resize());
  }

  resize() {
    this.renderer.setSize(
      this.experience.viewport.width,
      this.experience.viewport.height,
    );
    this.renderer.setPixelRatio(this.experience.viewport.pixelRatio);
  }

  render() {
    this.pipeline.render();
  }
}
