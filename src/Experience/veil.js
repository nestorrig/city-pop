import * as THREE from "three/webgpu"
import { uniform } from "three/tsl"

export const veilTint = uniform(new THREE.Vector3(1, 1, 1))
export const veilStart = uniform(0.61)
export const veilEnd = uniform(0.22)
export const veilFrom = uniform(0)
export const veilTo = uniform(1)
export const veilCurve = uniform(2.33)
