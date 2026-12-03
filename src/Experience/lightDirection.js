import * as THREE from "three/webgpu"
import { uniform } from "three/tsl"

export const lightDirection = uniform(new THREE.Vector3(0.46, 0.74, -0.48).normalize())
