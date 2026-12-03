import * as THREE from "three/webgpu";
import { Experience } from "../Experience.js";
import { lightDirection } from "../lightDirection.js";
import { shadeCut } from "./flatShade.js";

const PAGE = "https://plaza.one/";
const LAYOUT_WIDTH = 1280;
const FRAME_SCALE = 0.95;

function solve(rows, values) {
  const size = values.length;
  const matrix = rows.map((row, index) => [...row, values[index]]);
  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) {
      if (Math.abs(matrix[row][column]) > Math.abs(matrix[pivot][column]))
        pivot = row;
    }
    const current = matrix[column];
    matrix[column] = matrix[pivot];
    matrix[pivot] = current;
    const diagonal = matrix[column][column];
    if (Math.abs(diagonal) < 1e-8) return null;
    for (let entry = column; entry <= size; entry += 1)
      matrix[column][entry] /= diagonal;
    for (let row = 0; row < size; row += 1) {
      if (row === column) continue;
      const factor = matrix[row][column];
      for (let entry = column; entry <= size; entry += 1) {
        matrix[row][entry] -= factor * matrix[column][entry];
      }
    }
  }
  return matrix.map((row) => row[size]);
}

function quadMatrix(from, to) {
  const rows = [];
  const values = [];
  from.forEach((point, index) => {
    const { x, y } = point;
    const X = to[index].x;
    const Y = to[index].y;
    rows.push([x, y, 1, 0, 0, 0, -x * X, -y * X]);
    values.push(X);
    rows.push([0, 0, 0, x, y, 1, -x * Y, -y * Y]);
    values.push(Y);
  });
  const coefficients = solve(rows, values);
  if (!coefficients) return null;
  const [a, b, c, d, e, f, g, h] = coefficients;
  const n = (value) => value.toFixed(6);
  return `matrix3d(${n(a)},${n(d)},0,${n(g)},${n(b)},${n(e)},0,${n(h)},0,0,1,0,${n(c)},${n(f)},0,1)`;
}

export class Screen {
  constructor() {
    this.experience = Experience.getInstance();
    this.mesh = null;
    this.size = new THREE.Vector3();
    this.projected = new THREE.Vector3();
    this.center = new THREE.Vector3();
    this.normal = new THREE.Vector3();
    this.right = new THREE.Vector3();
    this.up = new THREE.Vector3();
    this.offset = new THREE.Vector3();
    this.toCamera = new THREE.Vector3();
    this.back = new THREE.Vector3();
    this.front = new THREE.Vector3();
    this.corners = Array.from({ length: 4 }, () => new THREE.Vector3());
    this.ordered = Array.from({ length: 4 }, () => new THREE.Vector3());

    this.element = document.createElement("div");
    this.element.className = "screen";
    this.frame = document.createElement("iframe");
    this.frame.title = "Plaza One";
    this.frame.src = PAGE;
    this.frame.allow = "autoplay; fullscreen";
    this.frame.referrerPolicy = "no-referrer";
    this.shade = document.createElement("div");
    this.shade.className = "screen-shade";
    this.shade.setAttribute("aria-hidden", "true");
    this.element.append(this.frame, this.shade);
    this.experience.domElement.append(this.element);
    this.hide();

    this.experience.ticker.events.on("tick", () => this.update(), 10);
  }

  attach(mesh) {
    this.mesh = mesh;
  }

  hide() {
    this.element.style.display = "none";
  }

  readFace(mesh) {
    const geometry = mesh.geometry;
    if (!geometry.boundingBox) geometry.computeBoundingBox();
    const box = geometry.boundingBox;
    box.getSize(this.size);
    const axes = ["x", "y", "z"].sort(
      (first, second) => this.size[first] - this.size[second],
    );
    const thin = axes[0];
    const wide = axes[1];
    const tall = axes[2];
    const depths = [box.min[thin], box.max[thin]];
    let closest = Infinity;
    let chosen = 0;

    depths.forEach((depth, index) => {
      const probe = this.projected;
      probe.set(0, 0, 0);
      probe[thin] = depth;
      probe[wide] = (box.min[wide] + box.max[wide]) * 0.5;
      probe[tall] = (box.min[tall] + box.max[tall]) * 0.5;
      probe.applyMatrix4(mesh.matrixWorld);
      const distance = probe.distanceToSquared(
        this.experience.camera.camera.position,
      );
      if (distance < closest) {
        closest = distance;
        chosen = index;
      }
    });

    const depth = depths[chosen];
    const across = [box.min[wide], box.max[wide]];
    const up = [box.min[tall], box.max[tall]];
    const pairs = [
      [across[0], up[0]],
      [across[1], up[0]],
      [across[1], up[1]],
      [across[0], up[1]],
    ];
    pairs.forEach(([acrossValue, upValue], index) => {
      const corner = this.corners[index];
      corner.set(0, 0, 0);
      corner[thin] = depth;
      corner[wide] = acrossValue;
      corner[tall] = upValue;
      corner.applyMatrix4(mesh.matrixWorld);
    });

    this.back.set(0, 0, 0);
    this.front.set(0, 0, 0);
    this.back[thin] = depths[1 - chosen];
    this.front[thin] = depth;
    this.back.applyMatrix4(mesh.matrixWorld);
    this.front.applyMatrix4(mesh.matrixWorld);
    this.normal.copy(this.front).sub(this.back).normalize();
  }

  orderCorners() {
    this.center.set(0, 0, 0);
    this.corners.forEach((corner) => this.center.add(corner));
    this.center.multiplyScalar(0.25);
    this.right.crossVectors(this.up.set(0, 1, 0), this.normal);
    if (this.right.lengthSq() < 1e-8) this.right.set(1, 0, 0);
    else this.right.normalize();
    this.up.crossVectors(this.normal, this.right).normalize();

    const scored = this.corners.map((corner) => {
      this.offset.copy(corner).sub(this.center);
      return {
        corner,
        right: this.offset.dot(this.right),
        up: this.offset.dot(this.up),
      };
    });
    const pick = (signRight, signUp) => {
      let best = scored[0];
      let bestScore = -Infinity;
      scored.forEach((item) => {
        const score = item.right * signRight + item.up * signUp;
        if (score > bestScore) {
          best = item;
          bestScore = score;
        }
      });
      return best.corner;
    };
    this.ordered[0].copy(pick(-1, 1));
    this.ordered[1].copy(pick(1, 1));
    this.ordered[2].copy(pick(1, -1));
    this.ordered[3].copy(pick(-1, -1));
  }

  update() {
    const open = document.body.classList.contains("is-open");
    if (!this.mesh || !open) {
      this.hide();
      return;
    }

    const camera = this.experience.camera.camera;
    camera.updateMatrixWorld();
    this.mesh.updateWorldMatrix(true, false);
    this.readFace(this.mesh);
    this.orderCorners();
    this.toCamera.copy(camera.position).sub(this.center);
    if (this.normal.dot(this.toCamera) <= 0.02) {
      this.hide();
      return;
    }

    const bounds = this.experience.canvasElement.getBoundingClientRect();
    const origin = this.experience.domElement.getBoundingClientRect();
    const placed = [];
    let hidden = false;
    for (const corner of this.ordered) {
      this.projected.copy(corner).project(camera);
      if (this.projected.z < -1 || this.projected.z > 1) hidden = true;
      placed.push({
        x:
          (this.projected.x * 0.5 + 0.5) * bounds.width +
          bounds.left -
          origin.left,
        y:
          (-this.projected.y * 0.5 + 0.5) * bounds.height +
          bounds.top -
          origin.top,
      });
    }

    const midX =
      placed.reduce((sum, point) => sum + point.x, 0) / placed.length;
    const midY =
      placed.reduce((sum, point) => sum + point.y, 0) / placed.length;
    placed.forEach((point) => {
      point.x = midX + (point.x - midX) * FRAME_SCALE;
      point.y = midY + (point.y - midY) * FRAME_SCALE;
    });

    const worldWidth = this.ordered[0].distanceTo(this.ordered[1]);
    const worldHeight = this.ordered[0].distanceTo(this.ordered[3]);
    if (hidden || worldWidth < 1e-4 || worldHeight < 1e-4) {
      this.hide();
      return;
    }

    const layoutHeight = LAYOUT_WIDTH * (worldHeight / worldWidth);
    const matrix = quadMatrix(
      [
        { x: 0, y: 0 },
        { x: LAYOUT_WIDTH, y: 0 },
        { x: LAYOUT_WIDTH, y: layoutHeight },
        { x: 0, y: layoutHeight },
      ],
      placed,
    );
    if (!matrix) {
      this.hide();
      return;
    }

    const facing = this.normal.dot(lightDirection.value);
    const split = THREE.MathUtils.clamp(
      0.62 - (facing - shadeCut.value) * 0.7,
      0.22,
      0.9,
    );
    this.element.style.setProperty("--split", `${(split * 100).toFixed(1)}%`);
    this.element.style.display = "block";
    this.element.style.width = `${LAYOUT_WIDTH}px`;
    this.element.style.height = `${layoutHeight}px`;
    this.element.style.transform = matrix;
  }
}
