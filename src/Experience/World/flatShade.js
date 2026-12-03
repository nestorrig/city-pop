import * as THREE from "three/webgpu";
import {
  color,
  float,
  length,
  max,
  min,
  mix,
  normalWorld,
  normalize,
  positionWorld,
  select,
  smoothstep,
  uniform,
  vec3,
} from "three/tsl";
import { lightDirection } from "../lightDirection.js";

export const shadeCut = uniform(0.05);
export const shadeSoft = uniform(0);

const INKS = {
  screen: ["#1a2744", "#10182e"],
  mac: ["#d8d2c4", "#b5b0a4"],
  plastic: ["#e7e3d8", "#c9c4b6"],
  keys: ["#efe8d8", "#d2cbb8"],
  keycaps: ["#d9d4c6", "#bdb6a6"],
  desk: ["#e0a15a", "#c07834"],
  logo: ["#e23b32", "#b4231c"],
  card: ["#ff8f5a", "#e06a32"],
  cable: ["#1c1e24", "#101218"],
  can: ["#f4a0c8", "#e07aaa"],
  canMetal: ["#f6f4f0", "#d4d0c8"],
  orange: ["#ff7a2e", "#e25512"],
  floppy: ["#3a73e6", "#2456c0"],
  label: ["#fff4e8", "#f0dcc4"],
  disk: ["#1a1c22", "#101218"],
  metal: ["#d5d8de", "#aeb4be"],
  bot: ["#ff9ab8", "#e87898"],
  botFace: ["#ff8aab", "#e8648c"],
  botScreen: ["#ffe14a", "#e0b423"],
  botEye: ["#1b1d26", "#101218"],
  botBead: ["#ff5f96", "#e04378"],
};

function isScreen(prop, materialName, meshName) {
  const mat = (materialName || "").toLowerCase();
  const mesh = (meshName || "").toLowerCase();
  if (mat === "hello") return true;
  if (prop !== "bot") return false;
  return (
    mesh.includes("element") ||
    mesh.includes("circle") ||
    mesh.includes("low016")
  );
}

function facingLight(center) {
  const light = normalize(lightDirection);
  const band = max(shadeSoft, float(0.0008));
  const ndotl = normalWorld.dot(light);
  const projected = light.sub(normalWorld.mul(ndotl));
  const axis = normalize(projected.add(vec3(0, 0.001, 0)));
  const spread = positionWorld.sub(center).dot(axis).mul(18);
  const across = smoothstep(shadeCut.sub(band), shadeCut.add(band), spread);
  const flat = smoothstep(shadeCut.sub(band), shadeCut.add(band), ndotl);
  return select(length(projected).greaterThan(0.2), min(across, flat), flat);
}

function inkFor(prop, materialName, meshName) {
  const mat = (materialName || "").toLowerCase();
  const mesh = (meshName || "").toLowerCase();
  if (prop === "can") return mat.includes("metal") ? INKS.canMetal : INKS.can;
  if (prop === "floppy") {
    if (mat.includes("etiquette")) return INKS.label;
    if (mat.includes("disk")) return INKS.disk;
    if (mat.includes("allum")) return INKS.metal;
    return INKS.floppy;
  }
  if (prop === "bot") {
    if (
      mesh.includes("element") ||
      mesh.includes("circle") ||
      mesh.includes("low016")
    )
      return INKS.botScreen;
    if (mesh.includes("button")) return INKS.botFace;
    if (mesh.includes("sphere")) return INKS.botBead;
    if (mesh.includes("thread")) return INKS.metal;
    return INKS.bot;
  }
  if (mat === "hello") return INKS.screen;
  if (mat === "klava_2") return INKS.keycaps;
  if (mat.includes("klava")) return INKS.keys;
  if (mat.includes("mahagon") || mat === "wood" || mat.includes("ruchki"))
    return INKS.desk;
  if (mat === "apple_2") return INKS.card;
  if (mat.includes("apple")) return INKS.logo;
  if (mat === "black" || mat.includes("katushka")) return INKS.cable;
  if (mat === "grey") return INKS.plastic;
  return INKS.mac;
}

export function flattenMaterial(source, prop, mesh) {
  if (!source || source.isMeshBasicNodeMaterial) return source;
  const [litHex, shadeHex] = inkFor(prop, source.name, mesh.name);
  const material = new THREE.MeshBasicNodeMaterial();
  const band = max(shadeSoft, float(0.000008));
  let facing = smoothstep(
    shadeCut.sub(band),
    shadeCut.add(band),
    normalWorld.dot(normalize(lightDirection)),
  );
  if (isScreen(prop, source.name, mesh.name)) {
    const center = uniform(new THREE.Vector3());
    material.userData.shadeCenter = center;
    facing = facingLight(center);
  }
  material.colorNode = mix(color(shadeHex), color(litHex), facing);
  material.side = source.side ?? THREE.FrontSide;
  material.toneMapped = false;
  return material;
}

export function flattenMesh(mesh, prop) {
  const sources = [].concat(mesh.material);
  const flat = sources.map((source) => flattenMaterial(source, prop, mesh));
  mesh.material = flat.length === 1 ? flat[0] : flat;
}

export function seatShade(mesh) {
  const materials = []
    .concat(mesh.material)
    .filter((material) => material?.userData?.shadeCenter);
  if (!materials.length) return;
  mesh.updateWorldMatrix(true, false);
  const center = new THREE.Box3()
    .setFromObject(mesh)
    .getCenter(new THREE.Vector3());
  for (const material of materials)
    material.userData.shadeCenter.value.copy(center);
}
