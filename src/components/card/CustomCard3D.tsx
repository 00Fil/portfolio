"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { onIntroLift } from "@/lib/intro";
import { getTheme } from "@/lib/theme";
import { profile } from "@/content/profile";

export type CustomCard3DHandle = {
  flip: () => void;
  showBack: () => void;
};

type Props = {
  name?: string;
  logo?: string;
  colors?: string[];
  creds: { user: string; pass: string; url: string } | null;
  copiedText: string;
  tip: "user" | "pass" | null;
  onCopy: (k: "user" | "pass") => void;
  ariaLabel: string;
};

// Dimensioni fisiche reali ISO CR80 (85.6mm x 54.0mm) in unita' 3D
const CARD_W = 8.56;
const CARD_H = 5.4;
const CARD_R = 0.34;
const CARD_T = 0.14;
const FLOOR_Y = -3.7;
const ROOM_X = 10.8;
const ROOM_Y_TOP = 5.4;
const ROOM_Z_BACK = -8.5;
const ROOM_Z_FRONT = 22.0;
const DEFAULT_HEX = "#3A5864";

function parseHexRgb(hex?: string): [number, number, number] {
  const clean = (hex || DEFAULT_HEX).replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const n = Number.parseInt(full, 16);
  if (Number.isNaN(n)) return [58 / 255, 88 / 255, 100 / 255];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function packPalette(colors?: string[]): { data: Float32Array; count: number; primary: string } {
  const valid = (colors ?? []).filter((c) => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 4);
  const list = valid.length ? valid : [DEFAULT_HEX];
  const data = new Float32Array(12);
  for (let i = 0; i < 4; i++) {
    const [r, g, b] = parseHexRgb(list[Math.min(i, list.length - 1)]);
    data[i * 3] = r;
    data[i * 3 + 1] = g;
    data[i * 3 + 2] = b;
  }
  return { data, count: list.length, primary: list[0] };
}

const CAM_POS: [number, number, number] = [0, 1.25, 16.2];
const CAM_TARGET: [number, number, number] = [0, -0.35, 0];

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// --- Matematica 4x4 column-major minimale ---
function mat4Perspective(fovRad: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1 / Math.tan(fovRad * 0.5);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function mat4LookAt(eye: [number, number, number], target: [number, number, number]): Float32Array {
  let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len; zy /= len; zz /= len;
  // up = (0, 1, 0)
  let xx = zz, xy = 0, xz = -zx;
  len = Math.hypot(xx, xy, xz) || 1;
  xx /= len; xy /= len; xz /= len;
  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;
  return new Float32Array([
    xx, yx, zx, 0,
    xy, yy, zy, 0,
    xz, yz, zz, 0,
    -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
    -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
    -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
    1,
  ]);
}

function mat4Mul(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3];
    }
  }
  return out;
}

/** Matrice modello: T(tx, ty, tz) * Rz(rz) * Rx(rx) * Ry(ry) + rotazione 3x3 */
function buildModelMatrix(
  tx: number,
  ty: number,
  tz: number,
  rx: number,
  ry: number,
  rz: number,
): { model: Float32Array; rot3: Float32Array } {
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const cz = Math.cos(rz), sz = Math.sin(rz);

  // Rx * Ry (rx > 0 inclina la parte alta indietro, fronte verso l'alto)
  const a00 = cy,       a01 = 0,   a02 = sy;
  const a10 = -sx * sy, a11 = cx,  a12 = sx * cy;
  const a20 = -cx * sy, a21 = -sx, a22 = cx * cy;

  // Rz * (Rx * Ry)
  const r00 = cz * a00 - sz * a10, r01 = cz * a01 - sz * a11, r02 = cz * a02 - sz * a12;
  const r10 = sz * a00 + cz * a10, r11 = sz * a01 + cz * a11, r12 = sz * a02 + cz * a12;
  const r20 = a20,                 r21 = a21,                 r22 = a22;

  const model = new Float32Array([
    r00, r10, r20, 0,
    r01, r11, r21, 0,
    r02, r12, r22, 0,
    tx,  ty,  tz,  1,
  ]);
  const rot3 = new Float32Array([
    r00, r10, r20,
    r01, r11, r21,
    r02, r12, r22,
  ]);
  return { model, rot3 };
}

// --- Costruzione geometria 3D card con bordi arrotondati 100% pieni e smussati ---
function buildCardGeometry() {
  const hw = CARD_W * 0.5;
  const hh = CARD_H * 0.5;
  const r = CARD_R;
  const ht = CARD_T * 0.5;
  const bev = 0.016;
  const segsPerCorner = 24;

  // Contorno arrotondato in senso antiorario (+Z guarda verso la camera)
  const contour: Array<{ x: number; y: number; nx: number; ny: number }> = [];
  const corners = [
    { cx: hw - r, cy: hh - r, a0: 0, a1: Math.PI * 0.5 },
    { cx: -hw + r, cy: hh - r, a0: Math.PI * 0.5, a1: Math.PI },
    { cx: -hw + r, cy: -hh + r, a0: Math.PI, a1: Math.PI * 1.5 },
    { cx: hw - r, cy: -hh + r, a0: Math.PI * 1.5, a1: Math.PI * 2 },
  ];
  for (const c of corners) {
    for (let i = 0; i <= segsPerCorner; i++) {
      const a = c.a0 + (c.a1 - c.a0) * (i / segsPerCorner);
      const ca = Math.cos(a), sa = Math.sin(a);
      contour.push({ x: c.cx + ca * r, y: c.cy + sa * r, nx: ca, ny: sa });
    }
  }
  const N = contour.length;

  // Attributi per vertice: pos(3), normal(3), uv(2), matId(1) -> 9 float
  const verts: number[] = [];
  const indices: number[] = [];
  const pushV = (x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number, m: number) => {
    verts.push(x, y, z, nx, ny, nz, u, v, m);
    return verts.length / 9 - 1;
  };

  // 1. Faccia frontale (z = +ht, leggermente rientrata di bev per raccordarsi allo smusso)
  const fCenter = pushV(0, 0, ht, 0, 0, 1, 0.5, 0.5, 0);
  const fRing: number[] = [];
  for (let i = 0; i < N; i++) {
    const p = contour[i];
    const x = p.x - p.nx * bev;
    const y = p.y - p.ny * bev;
    fRing.push(pushV(x, y, ht, 0, 0, 1, x / CARD_W + 0.5, 0.5 - y / CARD_H, 0));
  }
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    indices.push(fCenter, fRing[i], fRing[j]);
  }

  // 2. Faccia posteriore (z = -ht)
  const bCenter = pushV(0, 0, -ht, 0, 0, -1, 0.5, 0.5, 1);
  const bRing: number[] = [];
  for (let i = 0; i < N; i++) {
    const p = contour[i];
    const x = p.x - p.nx * bev;
    const y = p.y - p.ny * bev;
    bRing.push(pushV(x, y, -ht, 0, 0, -1, 0.5 - x / CARD_W, 0.5 - y / CARD_H, 1));
  }
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    indices.push(bCenter, bRing[j], bRing[i]);
  }

  // 3. Bordo 3D continuo con 4 anelli (smusso fronte -> lato esterno -> smusso retro)
  const rings = [
    { inset: bev, z: ht, nz: 0.72, nr: 0.69 },
    { inset: 0, z: ht - bev, nz: 0.15, nr: 0.988 },
    { inset: 0, z: -ht + bev, nz: -0.15, nr: 0.988 },
    { inset: bev, z: -ht, nz: -0.72, nr: 0.69 },
  ];
  const ringIdx: number[][] = [];
  for (const rg of rings) {
    const arr: number[] = [];
    for (let i = 0; i < N; i++) {
      const p = contour[i];
      const x = p.x - p.nx * rg.inset;
      const y = p.y - p.ny * rg.inset;
      arr.push(pushV(x, y, rg.z, p.nx * rg.nr, p.ny * rg.nr, rg.nz, i / N, (rg.z + ht) / CARD_T, 2));
    }
    ringIdx.push(arr);
  }
  for (let rIdx = 0; rIdx < rings.length - 1; rIdx++) {
    const a = ringIdx[rIdx];
    const b = ringIdx[rIdx + 1];
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      indices.push(a[i], b[i], b[j], a[i], b[j], a[j]);
    }
  }

  return { vertices: new Float32Array(verts), indices: new Uint32Array(indices) };
}

// --- Mesh 3D ad alta risoluzione per il "Ciao!" a goccia d'acqua spostata in Z ---
function buildCiaoMesh(cols = 280, rows = 96) {
  const x0 = -CARD_W * 0.5 + 0.1168 * CARD_W;
  const x1 = x0 + 0.771 * CARD_W;
  const yTop = CARD_H * 0.5 - 0.25 * CARD_H;
  const yBot = yTop - 0.416652 * CARD_H;
  const zBase = CARD_T * 0.5 - 0.002;

  const verts = new Float32Array((cols + 1) * (rows + 1) * 5);
  let ptr = 0;
  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    const y = yTop + (yBot - yTop) * v;
    for (let i = 0; i <= cols; i++) {
      const u = i / cols;
      const x = x0 + (x1 - x0) * u;
      verts[ptr++] = x;
      verts[ptr++] = y;
      verts[ptr++] = zBase;
      verts[ptr++] = u;
      verts[ptr++] = v;
    }
  }
  const indices = new Uint32Array(cols * rows * 6);
  let idx = 0;
  const stride = cols + 1;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = j * stride + i;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices[idx++] = a;
      indices[idx++] = c;
      indices[idx++] = b;
      indices[idx++] = b;
      indices[idx++] = c;
      indices[idx++] = d;
    }
  }
  return { vertices: verts, indices };
}

// --- Mesh 3D CONFORME a capsula concentrica per le 2 pillole sul retro (zero spigoli/seghettature) ---
function buildBackPillsMesh() {
  const pills = [
    { id: 0, v0: 0.30, v1: 0.478 },
    { id: 1, v0: 0.525, v1: 0.703 },
  ];
  const u0 = 0.1262;
  const pwU = 0.7477;
  const phV = 0.178;
  const pillW = pwU * CARD_W;
  const pillH = phV * CARD_H;
  const aspect = pillW / pillH;
  const rOuter = 0.48;
  const halfSpan = aspect * 0.5 - rOuter;
  const zBase = -CARD_T * 0.5 + 0.002;

  // 64 punti lisci lungo il contorno esatto della capsula (32 per semicerchio)
  const arcSegs = 32;
  const contour: Array<{ nx: number; ny: number; side: number }> = [];
  for (let i = 0; i <= arcSegs; i++) {
    const a = -Math.PI * 0.5 + (Math.PI * i) / arcSegs; // semicerchio destro
    contour.push({ nx: Math.cos(a), ny: Math.sin(a), side: 1 });
  }
  for (let i = 0; i <= arcSegs; i++) {
    const a = Math.PI * 0.5 + (Math.PI * i) / arcSegs; // semicerchio sinistro
    contour.push({ nx: Math.cos(a), ny: Math.sin(a), side: -1 });
  }
  const N = contour.length;
  const rings = 12; // 12 anelli concentrici fluidi dal bordo fino al piano superiore

  const verts: number[] = [];
  const indices: number[] = [];
  const pushV = (x: number, y: number, z: number, pu: number, pv: number, bu: number, bv: number, id: number) => {
    verts.push(x, y, z, pu, pv, bu, bv, id);
    return verts.length / 8 - 1;
  };

  for (const p of pills) {
    const ringIndices: number[][] = [];
    for (let rIdx = 0; rIdx <= rings; rIdx++) {
      const f = rIdx / rings; // 0 = bordo esterno saldato alla card, 1 = centro piatto
      const inset = f * 0.25;
      const rad = Math.max(0.001, rOuter - inset);
      const u = Math.min(1, inset / 0.24);
      const h = Math.sqrt(Math.max(0, 1 - (1 - u) * (1 - u)));
      const z = zBase - h * 0.18;
      const row: number[] = [];
      for (let i = 0; i < N; i++) {
        const c = contour[i];
        const qx = c.side * halfSpan + c.nx * rad;
        const qy = c.ny * rad;
        const pu = qx / aspect + 0.5;
        const pv = qy + 0.5;
        const bu = u0 + pwU * pu;
        const bv = p.v0 + phV * pv;
        const x = (0.5 - bu) * CARD_W;
        const y = (0.5 - bv) * CARD_H;
        row.push(pushV(x, y, z, pu, pv, bu, bv, p.id));
      }
      ringIndices.push(row);
    }

    // Quad strip tra gli anelli concentrici
    for (let rIdx = 0; rIdx < rings; rIdx++) {
      const a = ringIndices[rIdx];
      const b = ringIndices[rIdx + 1];
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N;
        indices.push(a[i], a[j], b[i], a[j], b[j], b[i]);
      }
    }

    // Chiusura del plateau centrale (ventaglio dal centro della capsula all'ultimo anello)
    const cBu = u0 + pwU * 0.5;
    const cBv = p.v0 + phV * 0.5;
    const centerIdx = pushV((0.5 - cBu) * CARD_W, (0.5 - cBv) * CARD_H, zBase - 0.18, 0.5, 0.5, cBu, cBv, p.id);
    const inner = ringIndices[rings];
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      indices.push(centerIdx, inner[i], inner[j]);
    }
  }

  return { vertices: new Float32Array(verts), indices: new Uint32Array(indices) };
}

// --- Ambiente 3D architettonico (pavimento, soffitto, parete fondo, pareti laterali) con LED caldi sugli spigoli superiori ---
function buildFloorGeometry() {
  const x = ROOM_X;
  const yb = FLOOR_Y;
  const yt = ROOM_Y_TOP;
  const zb = ROOM_Z_BACK;
  const zf = ROOM_Z_FRONT;

  const verts: number[] = [];
  const indices: number[] = [];
  const quad = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    d: [number, number, number],
    n: [number, number, number],
  ) => {
    const base = verts.length / 6;
    for (const p of [a, b, c, d]) verts.push(p[0], p[1], p[2], n[0], n[1], n[2]);
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };

  // Pavimento (normal +Y)
  quad([-x, yb, zb], [-x, yb, zf], [x, yb, zf], [x, yb, zb], [0, 1, 0]);
  // Soffitto (normal -Y)
  quad([-x, yt, zf], [-x, yt, zb], [x, yt, zb], [x, yt, zf], [0, -1, 0]);
  // Parete di fondo (normal +Z)
  quad([-x, yb, zb], [x, yb, zb], [x, yt, zb], [-x, yt, zb], [0, 0, 1]);
  // Parete sinistra (normal +X)
  quad([-x, yb, zf], [-x, yb, zb], [-x, yt, zb], [-x, yt, zf], [1, 0, 0]);
  // Parete destra (normal -X)
  quad([x, yb, zb], [x, yb, zf], [x, yt, zf], [x, yt, zb], [-1, 0, 0]);

  return { vertices: new Float32Array(verts), indices: new Uint16Array(indices) };
}

// --- Shaders WebGL2 ---
const FLOOR_VERT = `#version 300 es
in vec3 aPos;
in vec3 aNorm;
uniform mat4 uVP;
out vec3 vWorld;
out vec3 vNorm;
void main() {
  vWorld = aPos;
  vNorm = aNorm;
  gl_Position = uVP * vec4(aPos, 1.0);
}`;

const FLOOR_FRAG = `#version 300 es
precision highp float;
in vec3 vWorld;
in vec3 vNorm;
uniform vec3 uCardPos;
uniform vec3 uCardRot; // rx, ry, rz
uniform float uDark;   // 0.0 = light, 1.0 = dark
out vec4 outColor;

void main() {
  const float RX = ${ROOM_X.toFixed(2)};
  const float YB = ${FLOOR_Y.toFixed(2)};
  const float YT = ${ROOM_Y_TOP.toFixed(2)};
  const float ZB = ${ROOM_Z_BACK.toFixed(2)};

  // Colori architettonici base per stanza chiara e scura
  vec3 lightWall = vec3(0.955, 0.953, 0.945);
  vec3 lightFloor = vec3(0.985, 0.984, 0.978);
  vec3 lightCeil = vec3(0.945, 0.942, 0.935);

  vec3 darkWall = vec3(0.055, 0.064, 0.082);
  vec3 darkFloor = vec3(0.036, 0.042, 0.055);
  vec3 darkCeil = vec3(0.045, 0.052, 0.068);

  vec3 wallCol = mix(lightWall, darkWall, uDark);
  vec3 floorCol = mix(lightFloor, darkFloor, uDark);
  vec3 ceilCol = mix(lightCeil, darkCeil, uDark);

  vec3 base = vNorm.y > 0.5 ? floorCol : (vNorm.y < -0.5 ? ceilCol : wallCol);

  // Occlusione morbida sugli spigoli verticali e alla base delle pareti
  float dLeftWall = max(0.0, vWorld.x + RX);
  float dRightWall = max(0.0, RX - vWorld.x);
  float dBackWall = max(0.0, vWorld.z - ZB);
  float dFloor = max(0.0, vWorld.y - YB);
  float dCeil = max(0.0, YT - vWorld.y);

  float cornerAO = 1.0
    - exp(-(dLeftWall + dBackWall) * 0.55) * 0.14
    - exp(-(dRightWall + dBackWall) * 0.55) * 0.14
    - exp(-(dFloor + dBackWall) * 0.65) * 0.12
    - exp(-(dFloor + min(dLeftWall, dRightWall)) * 0.65) * 0.10;
  base *= mix(1.0, cornerAO, mix(0.45, 0.85, uDark));

  // Luce a LED calda (~2850K) lungo tutti gli spigoli superiori (soffitto <-> pareti fondo, sx, dx)
  float dEdgeBack = length(vec2(dCeil, dBackWall));
  float dEdgeLeft = length(vec2(dCeil, dLeftWall));
  float dEdgeRight = length(vec2(dCeil, dRightWall));
  float dLed = min(dEdgeBack, min(dEdgeLeft, dEdgeRight));

  // Filamento LED caldo nitido nello spigolo + alone morbido che lava pareti e soffitto
  float ledCore = exp(-dLed * 8.5);
  float ledGlow = exp(-dLed * 1.15) * 0.55 + exp(-dLed * 0.34) * 0.24;
  // Sul pavimento un riflesso caldo molto tenue dall'alto
  float floorWarmth = vNorm.y > 0.5 ? exp(-dot(vWorld.xz * vec2(0.08, 0.09), vWorld.xz * vec2(0.08, 0.09))) * 0.12 : 0.0;

  vec3 ledCoreCol = vec3(1.0, 0.91, 0.74);
  vec3 ledWashCol = vec3(1.0, 0.75, 0.44);
  float glowStrength = mix(0.28, 0.95, uDark);
  float coreStrength = mix(0.55, 1.35, uDark);

  vec3 col = base
    + ledWashCol * (ledGlow * glowStrength + floorWarmth * mix(0.18, 0.55, uDark))
    + ledCoreCol * (ledCore * coreStrength);

  // Ombra 3D dinamica della card sul pavimento
  if (vNorm.y > 0.5) {
    float h = max(0.35, uCardPos.y - YB);
    float cosY = abs(cos(uCardRot.y));
    float sinX = abs(sin(uCardRot.x));
    float spread = 0.85 + h * 0.24;

    vec2 p = vWorld.xz - vec2(uCardPos.x, uCardPos.z);
    float rx = max(0.55, 4.15 * cosY + 0.45) * spread;
    float rz = max(0.75, 1.15 + 2.4 * sinX) * spread;

    vec2 q = p / vec2(rx, rz);
    float d2 = dot(q, q);
    float heightFade = clamp(1.0 / (1.0 + h * 0.16), 0.14, 1.0);
    float sh = exp(-d2 * 1.95) * mix(0.24, 0.58, uDark) * heightFade * (0.55 + 0.45 * cosY);
    float core = exp(-d2 * 5.2) * mix(0.12, 0.32, uDark) * heightFade * (0.45 + 0.55 * cosY);
    col *= (1.0 - clamp(sh + core, 0.0, mix(0.34, 0.72, uDark)));
  }

  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

const CARD_VERT = `#version 300 es
in vec3 aPos;
in vec3 aNorm;
in vec2 aUv;
in float aMat;
uniform mat4 uVP;
uniform mat4 uModel;
uniform mat3 uRot3;
out vec3 vWorldPos;
out vec3 vWorldNorm;
out vec2 vUv;
out float vMat;
void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWorldPos = wp.xyz;
  vWorldNorm = normalize(uRot3 * aNorm);
  vUv = aUv;
  vMat = aMat;
  gl_Position = uVP * wp;
}`;

const CARD_FRAG = `#version 300 es
precision highp float;
in vec3 vWorldPos;
in vec3 vWorldNorm;
in vec2 vUv;
in float vMat;

uniform vec3 uCamPos;
uniform vec3 uCardColors[4];
uniform float uColorCount;
uniform mat3 uRot3;
uniform float uProgress;
uniform float uDark;
uniform sampler2D uFrontTex;
uniform sampler2D uBackTex;
uniform sampler2D uData;
uniform sampler2D uPass2;

out vec4 outColor;

const vec2 DATA_TEXEL = vec2(1.0 / 1320.0, 1.0 / 450.0);

vec3 sampleCardBg(vec2 uv) {
  if (uColorCount <= 1.5) return uCardColors[0];
  float t = clamp(uv.x * 0.72 + uv.y * 0.48 - 0.10, 0.0, 1.0);
  float s = t * (uColorCount - 1.0);
  if (s < 1.0) return mix(uCardColors[0], uCardColors[1], s);
  if (s < 2.0) return mix(uCardColors[1], uCardColors[2], s - 1.0);
  return mix(uCardColors[2], uCardColors[3], clamp(s - 2.0, 0.0, 1.0));
}

vec4 sampleData(vec2 duv) {
  if (duv.x < 0.0 || duv.x > 1.0 || duv.y < 0.0 || duv.y > 1.0) return vec4(0.0, 0.0, 1.0, 0.0);
  return texture(uData, duv);
}

float revealTime(float tVal) {
  if (tVal > 0.994 && uProgress < 0.995) return 0.0;
  float edge = 0.018;
  float p = uProgress * (1.0 + edge * 1.4) - edge * 0.2;
  float t = clamp((p - (tVal - edge)) / (edge * 1.4), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

void main() {
  vec3 N = normalize(vWorldNorm);
  vec3 V = normalize(uCamPos - vWorldPos);
  vec3 L1 = normalize(vec3(-0.22, 0.82, 0.53));
  vec3 L2 = normalize(vec3(0.55, 0.35, 0.75));

  float diff1 = max(dot(N, L1), 0.0);
  float diff2 = max(dot(N, L2), 0.0);
  vec3 H1 = normalize(L1 + V);
  vec3 H2 = normalize(L2 + V);
  float spec1 = pow(max(dot(N, H1), 0.0), 46.0) * 0.22;
  float spec2 = pow(max(dot(N, H2), 0.0), 20.0) * 0.08;
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.6);

  vec3 base = sampleCardBg(vUv);
  if (vMat > 1.5) {
    // Bordo 3D solido arrotondato: leggermente piu' profondo con riflesso satinato netto
    base *= 0.89;
    spec1 *= 1.75;
  }

  vec3 specTint = mix(vec3(0.92, 0.95, 0.97), vec3(1.0, 0.86, 0.66), uDark * 0.72);
  float amb = mix(0.66, 0.50, uDark);
  vec3 col = base * (amb + 0.38 * diff1 + 0.16 * diff2) + specTint * (spec1 + spec2 + fresnel * mix(0.15, 0.22, uDark));
  // Riflesso caldo dei LED superiori sul bordo superiore della card
  float topLed = max(N.y, 0.0) * mix(0.10, 0.32, uDark);
  col += vec3(1.0, 0.78, 0.48) * topLed;

  if (vMat < 0.5) {
    // Ombra morbida e vellutata della goccia 3D "Ciao!" sulla faccia frontale della card
    vec2 duv = vec2((vUv.x - 0.1168) / 0.771, (vUv.y - 0.25) / 0.416652);
    if (duv.x > -0.05 && duv.x < 1.05 && duv.y > -0.08 && duv.y < 1.12) {
      vec3 L_local = normalize(transpose(uRot3) * L1);
      vec2 shDir = vec2(-L_local.x, L_local.y) * vec2(0.010, 0.025);
      vec2 sUv = duv - shDir;
      vec2 rad = DATA_TEXEL * 11.0;
      float sh = 0.0;
      vec4 s0 = sampleData(sUv);
      float r0 = revealTime(s0.b);
      sh += s0.g * r0 * 0.32;
      vec4 s1 = sampleData(sUv + vec2( rad.x, 0.0)); sh += s1.g * revealTime(s1.b) * 0.17;
      vec4 s2 = sampleData(sUv + vec2(-rad.x, 0.0)); sh += s2.g * revealTime(s2.b) * 0.17;
      vec4 s3 = sampleData(sUv + vec2(0.0,  rad.y)); sh += s3.g * revealTime(s3.b) * 0.17;
      vec4 s4 = sampleData(sUv + vec2(0.0, -rad.y)); sh += s4.g * revealTime(s4.b) * 0.17;

      float core = smoothstep(0.32, 0.90, s0.r) * r0;
      float shAlpha = clamp(sh * 0.48 * (1.0 - 0.38 * core), 0.0, 0.50);
      float caustic = core * 0.16 * max(L_local.y, 0.0);
      col = mix(col, col * 0.28, shAlpha);
      col += vec3(0.60, 0.78, 0.86) * caustic;
    }

    // Firma in basso (logo/nome x marchio)
    vec4 signTex = texture(uFrontTex, vUv);
    col = mix(col, signTex.rgb, signTex.a);
  } else if (vMat < 1.5) {
    // Ombra morbida di contatto delle due pillole 3D sul retro della card
    vec3 L_local = normalize(transpose(uRot3) * L1);
    vec2 shOff = vec2(L_local.x, L_local.y) * vec2(0.012, 0.022);
    vec2 sUv = vUv - shOff;
    float pAspect = (0.7477 * 8.56) / (0.178 * 5.4);
    float halfSpan = pAspect * 0.5 - 0.5;
    float d1 = length(vec2(max(abs((sUv.x - 0.5) / 0.7477 * pAspect) - halfSpan, 0.0), (sUv.y - 0.389) / 0.178)) - 0.5;
    float d2 = length(vec2(max(abs((sUv.x - 0.5) / 0.7477 * pAspect) - halfSpan, 0.0), (sUv.y - 0.614) / 0.178)) - 0.5;
    float dMin = min(d1, d2);
    float pillShadow = (1.0 - smoothstep(-0.08, 0.22, dMin)) * 0.42;
    col = mix(col, col * 0.26, pillShadow);
  }

  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

const CIAO_VERT = `#version 300 es
in vec3 aPos;
in vec2 aUv;

uniform mat4 uVP;
uniform mat4 uModel;
uniform sampler2D uData;
uniform float uProgress;

out vec2 vDuv;
out vec3 vWorldPos;

const vec2 TEXEL = vec2(1.0 / 1320.0, 1.0 / 450.0);

float revealTime(float tVal) {
  if (tVal > 0.994 && uProgress < 0.995) return 0.0;
  float edge = 0.018;
  float p = uProgress * (1.0 + edge * 1.4) - edge * 0.2;
  float t = clamp((p - (tVal - edge)) / (edge * 1.4), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

float capHeight(vec4 d) {
  float rev = revealTime(d.b);
  // Profilo semisferico vero anche sulla punta mobile: ogni estremo aperto e' tondo come una goccia
  float tipDome = sqrt(max(0.0, 1.0 - (1.0 - rev) * (1.0 - rev)));
  return d.r * tipDome;
}

void main() {
  vec4 dat = texture(uData, aUv);

  // Filtro gaussiano 9-tap ampio senza tagli netti su dat.g:
  // elimina ogni spigolo/seghettatura lungo il perimetro attaccato alla card
  vec2 o = TEXEL * 4.2;
  float hSmooth = capHeight(dat) * 0.25
    + capHeight(texture(uData, aUv + vec2( o.x,  0.0))) * 0.125
    + capHeight(texture(uData, aUv + vec2(-o.x,  0.0))) * 0.125
    + capHeight(texture(uData, aUv + vec2( 0.0,  o.y))) * 0.125
    + capHeight(texture(uData, aUv + vec2( 0.0, -o.y))) * 0.125
    + capHeight(texture(uData, aUv + vec2( o.x,  o.y))) * 0.0625
    + capHeight(texture(uData, aUv + vec2(-o.x,  o.y))) * 0.0625
    + capHeight(texture(uData, aUv + vec2( o.x, -o.y))) * 0.0625
    + capHeight(texture(uData, aUv + vec2(-o.x, -o.y))) * 0.0625;

  vec3 pos = aPos;
  pos.z += pow(max(0.0, hSmooth), 1.35) * 0.23;

  vec4 wp = uModel * vec4(pos, 1.0);
  vWorldPos = wp.xyz;
  vDuv = aUv;
  gl_Position = uVP * wp;
}`;

const CIAO_FRAG = `#version 300 es
precision highp float;
in vec2 vDuv;
in vec3 vWorldPos;

uniform sampler2D uData;
uniform sampler2D uPass2;
uniform mat3 uRot3;
uniform vec3 uCamPos;
uniform vec3 uCardColors[4];
uniform float uColorCount;
uniform float uProgress;
uniform float uDark;

out vec4 outColor;

const vec2 TEXEL = vec2(1.0 / 1320.0, 1.0 / 450.0);
const float U_IOR = 1.50;
const float U_DISPERSION = 0.26;
const float U_REFLECTION = 1.04;

vec3 sampleCardBg(vec2 uv) {
  if (uColorCount <= 1.5) return uCardColors[0];
  float t = clamp(uv.x * 0.72 + uv.y * 0.48 - 0.10, 0.0, 1.0);
  float s = t * (uColorCount - 1.0);
  if (s < 1.0) return mix(uCardColors[0], uCardColors[1], s);
  if (s < 2.0) return mix(uCardColors[1], uCardColors[2], s - 1.0);
  return mix(uCardColors[2], uCardColors[3], clamp(s - 2.0, 0.0, 1.0));
}

vec4 sampleData(vec2 duv) {
  if (duv.x < 0.0 || duv.x > 1.0 || duv.y < 0.0 || duv.y > 1.0) return vec4(0.0, 0.0, 1.0, 0.0);
  return texture(uData, duv);
}

float revealTime(float tVal) {
  if (tVal > 0.994 && uProgress < 0.995) return 0.0;
  float edge = 0.018;
  float p = uProgress * (1.0 + edge * 1.4) - edge * 0.2;
  float t = clamp((p - (tVal - edge)) / (edge * 1.4), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

float capHeightAt(vec2 duv) {
  vec4 d = sampleData(duv);
  float rev = revealTime(d.b);
  float tipDome = sqrt(max(0.0, 1.0 - (1.0 - rev) * (1.0 - rev)));
  return d.r * tipDome;
}

// Filtro gaussiano 9-tap sull'altezza rivelata: superficie a specchio con estremita' perfettamente tonde
float smoothHeight(vec2 duv) {
  vec2 o = TEXEL * 3.0;
  float s = capHeightAt(duv) * 0.25;
  s += capHeightAt(duv + vec2( o.x,  0.0)) * 0.125;
  s += capHeightAt(duv + vec2(-o.x,  0.0)) * 0.125;
  s += capHeightAt(duv + vec2( 0.0,  o.y)) * 0.125;
  s += capHeightAt(duv + vec2( 0.0, -o.y)) * 0.125;
  s += capHeightAt(duv + vec2( o.x,  o.y)) * 0.0625;
  s += capHeightAt(duv + vec2(-o.x,  o.y)) * 0.0625;
  s += capHeightAt(duv + vec2( o.x, -o.y)) * 0.0625;
  s += capHeightAt(duv + vec2(-o.x, -o.y)) * 0.0625;
  return s;
}

// Motore FluidGlass: studio HDR softbox pulito + riflesso LED caldo in dark mode
vec3 studio(vec3 d) {
  vec2 a = vec2(atan(d.x, d.z), d.y);
  float key = smoothstep(0.46, 0.22, abs(a.x + 0.60)) * smoothstep(0.32, 0.12, abs(a.y - 0.50));
  float strip = smoothstep(0.14, 0.05, abs(a.x - 0.94)) * smoothstep(0.82, 0.34, abs(a.y - 0.06));
  float dome = smoothstep(0.0, 1.0, d.z) * 0.045;
  vec3 warmTint = mix(vec3(1.0), vec3(1.0, 0.85, 0.62), uDark * 0.82);
  return warmTint * (vec3(16.0) * key + vec3(7.5) * strip) + vec3(dome);
}

vec4 fgLight(vec3 d, float weight) {
  vec3 c = studio(d) * weight;
  float a = clamp(max(c.r, max(c.g, c.b)), 0.0, 1.0);
  return vec4(min(c, vec3(a)), a);
}

// Superficie della card (mono o gradiente) + caustica interna vista attraverso il vetro
vec3 cardSurfaceAt(vec2 duv, vec3 cardN, vec3 V, vec3 L1_local) {
  vec2 cardUv = vec2(0.1168 + duv.x * 0.771, 0.25 + duv.y * 0.416652);
  vec3 cardCol = sampleCardBg(cardUv);
  vec3 L1 = normalize(vec3(-0.22, 0.82, 0.53));
  vec3 L2 = normalize(vec3(0.55, 0.35, 0.75));
  float diff1 = max(dot(cardN, L1), 0.0);
  float diff2 = max(dot(cardN, L2), 0.0);
  vec3 H1 = normalize(L1 + V);
  float spec = pow(max(dot(cardN, H1), 0.0), 46.0) * 0.22;
  float grad = 0.94 + 0.14 * clamp(1.0 - duv.y, 0.0, 1.0);
  vec3 col = cardCol * grad * (0.68 + 0.36 * diff1 + 0.15 * diff2) + vec3(0.88, 0.94, 0.97) * spec;

  vec4 sd = sampleData(duv);
  float sRev = revealTime(sd.b);
  float depth = sd.r * sRev;
  float caustic = smoothstep(0.16, 0.64, depth) * (U_IOR - 1.0) * 0.52 * max(L1_local.y, 0.2);
  float darkRim = exp(-depth * 7.8) * 0.22 * sRev;
  col = col * (1.0 - darkRim) + vec3(0.78, 0.90, 0.96) * caustic;
  return clamp(col, 0.0, 1.0);
}

void main() {
  vec4 dat = sampleData(vDuv);
  float rev = revealTime(dat.b);
  float aa = max(fwidth(dat.g) * 1.15, 0.055);
  float edgeA = smoothstep(0.30 - aa, 0.30 + aa, dat.g);
  float alpha = edgeA * smoothstep(0.0, 0.42, rev);
  if (alpha < 0.01) discard;

  float hC = smoothHeight(vDuv);

  vec2 gStep = TEXEL * 3.6;
  float hR = smoothHeight(vDuv + vec2(gStep.x, 0.0));
  float hL = smoothHeight(vDuv - vec2(gStep.x, 0.0));
  float hD = smoothHeight(vDuv + vec2(0.0, gStep.y));
  float hU = smoothHeight(vDuv - vec2(0.0, gStep.y));

  float slope = 4.6;
  vec3 N_local = normalize(vec3(-(hR - hL) * slope, (hD - hU) * slope, 1.0));
  vec3 N_world = normalize(uRot3 * N_local);
  vec3 cardN = normalize(uRot3 * vec3(0.0, 0.0, 1.0));

  vec3 V_world = normalize(uCamPos - vWorldPos);
  vec3 rd = -V_world;
  vec3 L1_local = normalize(transpose(uRot3) * normalize(vec3(-0.22, 0.82, 0.53)));

  // FluidGlass: Schlick Fresnel con IOR = 1.50
  float cosi = clamp(-dot(rd, N_world), 0.0, 1.0);
  float f0 = pow((U_IOR - 1.0) / (U_IOR + 1.0), 2.0);
  float fresnel = f0 + (1.0 - f0) * pow(1.0 - cosi, 5.0);

  // Rifrazione + dispersione cromatica RGB pulita attraverso la goccia 3D
  vec3 rdLocal = normalize(transpose(uRot3) * rd);
  vec3 insideG = refract(rdLocal, N_local, 1.0 / U_IOR);
  vec3 spread = vec3(-1.0, 0.0, 1.0) * U_DISPERSION * 0.06;
  vec3 insideR = refract(rdLocal, N_local, 1.0 / (U_IOR + spread.x));
  vec3 insideB = refract(rdLocal, N_local, 1.0 / (U_IOR + spread.z));

  float thick = 0.012 + 0.070 * hC;
  vec2 hitR = vDuv + vec2(insideR.x, -insideR.y) / max(abs(insideR.z), 0.25) * thick;
  vec2 hitG = vDuv + vec2(insideG.x, -insideG.y) / max(abs(insideG.z), 0.25) * thick;
  vec2 hitB = vDuv + vec2(insideB.x, -insideB.y) / max(abs(insideB.z), 0.25) * thick;

  vec3 colR = cardSurfaceAt(hitR, cardN, V_world, L1_local);
  vec3 colG = cardSurfaceAt(hitG, cardN, V_world, L1_local);
  vec3 colB = cardSurfaceAt(hitB, cardN, V_world, L1_local);
  vec4 transmitted = vec4(colR.r, colG.g, colB.b, 1.0);

  // Riflessione speculare studio FluidGlass (key + strip softboxes)
  vec3 mirrorDir = reflect(rd, N_world);
  vec4 mirror = fgLight(mirrorDir, U_REFLECTION);
  vec4 reflected = fgLight(mirrorDir, U_REFLECTION * fresnel);

  // Composizione ottica FluidGlass: reflected + transmitted * (1 - reflected.a) + edge + rimLight
  vec4 glass = reflected + transmitted * (1.0 - reflected.a);
  float edge = 1.0 - smoothstep(0.05, 0.32, cosi);
  glass = mix(glass, mirror + transmitted * (1.0 - mirror.a), edge * 0.72);

  vec2 facing = normalize(vec2(-0.42, 0.55));
  float rimLight = pow(1.0 - cosi, 3.0) * (0.25 + 0.75 * abs(dot(normalize(N_local.xy + 1e-5), facing))) * 0.46 * U_REFLECTION;
  rimLight *= smoothstep(0.0, 0.08, cosi);
  glass.rgb = vec3(rimLight) + glass.rgb * (1.0 - rimLight);

  // Scia luminosa liquida delicata mentre la penna ridiscende lo stelo della 'i'
  float t2 = texture(uPass2, vDuv).r;
  if (t2 < 0.99) {
    float wave = exp(-pow((uProgress - t2) / 0.018, 2.0));
    glass.rgb += vec3(0.28, 0.36, 0.42) * wave * (0.35 + 0.65 * hC);
  }

  outColor = vec4(clamp(glass.rgb, 0.0, 1.0), alpha);
}`;

const PILL_VERT = `#version 300 es
in vec3 aPos;
in vec2 aPillUv;
in vec2 aBackUv;
in float aPillId;

uniform mat4 uVP;
uniform mat4 uModel;

out vec2 vPillUv;
out vec2 vBackUv;
out vec3 vWorldPos;
out float vPillId;

void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWorldPos = wp.xyz;
  vPillUv = aPillUv;
  vBackUv = aBackUv;
  vPillId = aPillId;
  gl_Position = uVP * wp;
}`;

const PILL_FRAG = `#version 300 es
precision highp float;
in vec2 vPillUv;
in vec2 vBackUv;
in vec3 vWorldPos;
in float vPillId;

uniform mat3 uRot3;
uniform vec3 uCamPos;
uniform vec3 uCardColors[4];
uniform float uColorCount;
uniform sampler2D uBackTex;
uniform float uCopiedPill; // -1.0 = nessuna, 0.0 = user, 1.0 = pass
uniform float uDark;

out vec4 outColor;

const float PILL_ASPECT = (0.7477 * 8.56) / (0.178 * 5.4);
const float U_IOR = 1.50;
const float U_DISPERSION = 0.24;
const float U_REFLECTION = 1.04;

vec3 sampleCardBg(vec2 uv) {
  if (uColorCount <= 1.5) return uCardColors[0];
  float t = clamp(uv.x * 0.72 + uv.y * 0.48 - 0.10, 0.0, 1.0);
  float s = t * (uColorCount - 1.0);
  if (s < 1.0) return mix(uCardColors[0], uCardColors[1], s);
  if (s < 2.0) return mix(uCardColors[1], uCardColors[2], s - 1.0);
  return mix(uCardColors[2], uCardColors[3], clamp(s - 2.0, 0.0, 1.0));
}

float pillSdf(vec2 uv) {
  vec2 q = (uv - 0.5) * vec2(PILL_ASPECT, 1.0);
  float r = 0.48;
  float halfSpan = PILL_ASPECT * 0.5 - r;
  return length(vec2(max(abs(q.x) - halfSpan, 0.0), q.y)) - r;
}

float pillHeight(vec2 uv) {
  float dist = max(0.0, -pillSdf(uv));
  float u = clamp(dist / 0.24, 0.0, 1.0);
  return sqrt(max(0.0, 1.0 - (1.0 - u) * (1.0 - u)));
}

vec3 studio(vec3 d) {
  vec2 a = vec2(atan(d.x, d.z), d.y);
  float key = smoothstep(0.46, 0.22, abs(a.x + 0.60)) * smoothstep(0.32, 0.12, abs(a.y - 0.50));
  float strip = smoothstep(0.14, 0.05, abs(a.x - 0.94)) * smoothstep(0.82, 0.34, abs(a.y - 0.06));
  float dome = smoothstep(0.0, 1.0, d.z) * 0.045;
  vec3 warmTint = mix(vec3(1.0), vec3(1.0, 0.85, 0.62), uDark * 0.82);
  return warmTint * (vec3(16.0) * key + vec3(7.5) * strip) + vec3(dome);
}

vec4 fgLight(vec3 d, float weight) {
  vec3 c = studio(d) * weight;
  float a = clamp(max(c.r, max(c.g, c.b)), 0.0, 1.0);
  return vec4(min(c, vec3(a)), a);
}

vec3 backSurfaceAt(vec2 buv, vec3 backN, vec3 V) {
  vec3 cardCol = sampleCardBg(buv);
  vec3 L1 = normalize(vec3(-0.22, 0.82, 0.53));
  vec3 L2 = normalize(vec3(0.55, 0.35, 0.75));
  float diff1 = max(dot(backN, L1), 0.0);
  float diff2 = max(dot(backN, L2), 0.0);
  vec3 H1 = normalize(L1 + V);
  float spec = pow(max(dot(backN, H1), 0.0), 46.0) * 0.20;
  vec3 col = cardCol * (0.72 + 0.34 * diff1 + 0.14 * diff2) + vec3(0.88, 0.94, 0.97) * spec;

  vec4 txt = texture(uBackTex, clamp(buv, 0.002, 0.998));
  col = mix(col, txt.rgb, txt.a);
  return clamp(col, 0.0, 1.0);
}

void main() {
  float sd = pillSdf(vPillUv);
  float aa = max(fwidth(sd) * 1.25, 0.004);
  float alpha = 1.0 - smoothstep(-aa, aa, sd);
  if (alpha < 0.01) discard;

  float hC = pillHeight(vPillUv);
  vec2 eps = vec2(0.003, 0.018);
  float hR = pillHeight(vPillUv + vec2(eps.x, 0.0));
  float hL = pillHeight(vPillUv - vec2(eps.x, 0.0));
  float hD = pillHeight(vPillUv + vec2(0.0, eps.y));
  float hU = pillHeight(vPillUv - vec2(0.0, eps.y));

  // Sul retro +u va verso -X, +v va verso -Y, e la normale sporge verso -Z
  float slopeX = 0.52;
  float slopeY = 2.85;
  vec3 N_local = normalize(vec3((hR - hL) * slopeX, (hD - hU) * slopeY, -1.0));
  vec3 N_world = normalize(uRot3 * N_local);
  vec3 backN = normalize(uRot3 * vec3(0.0, 0.0, -1.0));

  vec3 V_world = normalize(uCamPos - vWorldPos);
  vec3 rd = -V_world;

  // FluidGlass: Schlick Fresnel con IOR = 1.50
  float cosi = clamp(-dot(rd, N_world), 0.0, 1.0);
  float f0 = pow((U_IOR - 1.0) / (U_IOR + 1.0), 2.0);
  float fresnel = f0 + (1.0 - f0) * pow(1.0 - cosi, 5.0);

  // Rifrazione + dispersione RGB sul contenuto della pillola (testo/icona o overlay copiato full-pill)
  vec3 rdLocal = normalize(transpose(uRot3) * rd);
  vec3 insideG = refract(rdLocal, N_local, 1.0 / U_IOR);
  vec3 spread = vec3(-1.0, 0.0, 1.0) * U_DISPERSION * 0.06;
  vec3 insideR = refract(rdLocal, N_local, 1.0 / (U_IOR + spread.x));
  vec3 insideB = refract(rdLocal, N_local, 1.0 / (U_IOR + spread.z));

  float edgeBend = 1.0 - smoothstep(0.0, 0.92, hC);
  float thick = 0.006 + 0.042 * edgeBend;
  vec2 hitR = vBackUv + vec2(-insideR.x, -insideR.y) / max(abs(insideR.z), 0.28) * thick;
  vec2 hitG = vBackUv + vec2(-insideG.x, -insideG.y) / max(abs(insideG.z), 0.28) * thick;
  vec2 hitB = vBackUv + vec2(-insideB.x, -insideB.y) / max(abs(insideB.z), 0.28) * thick;

  vec3 colR = backSurfaceAt(hitR, backN, V_world);
  vec3 colG = backSurfaceAt(hitG, backN, V_world);
  vec3 colB = backSurfaceAt(hitB, backN, V_world);
  vec4 transmitted = vec4(colR.r, colG.g, colB.b, 1.0);

  vec3 mirrorDir = reflect(rd, N_world);
  vec4 mirror = fgLight(mirrorDir, U_REFLECTION);
  vec4 reflected = fgLight(mirrorDir, U_REFLECTION * fresnel);

  vec4 glass = reflected + transmitted * (1.0 - reflected.a);
  float edge = 1.0 - smoothstep(0.05, 0.34, cosi);
  glass = mix(glass, mirror + transmitted * (1.0 - mirror.a), edge * 0.68);

  vec2 facing = normalize(vec2(-0.42, 0.55));
  float rimLight = pow(1.0 - cosi, 3.0) * (0.25 + 0.75 * abs(dot(normalize(N_local.xy + 1e-5), facing))) * 0.44 * U_REFLECTION;
  rimLight *= smoothstep(0.0, 0.08, cosi);
  glass.rgb = vec3(rimLight) + glass.rgb * (1.0 - rimLight);

  // Leggero bagliore quando questa pillola mostra l'overlay "Copiato"
  if (abs(vPillId - uCopiedPill) < 0.25) {
    glass.rgb = mix(glass.rgb, vec3(1.0), 0.12);
  }

  outColor = vec4(clamp(glass.rgb, 0.0, 1.0), alpha);
}`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  return sh;
}

function linkProgram(gl: WebGL2RenderingContext, vert: string, frag: string) {
  const p = gl.createProgram()!;
  gl.attachShader(p, compileShader(gl, gl.VERTEX_SHADER, vert));
  gl.attachShader(p, compileShader(gl, gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(p);
  return p;
}

function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export const CustomCard3D = forwardRef<CustomCard3DHandle, Props>(function CustomCard3D(
  { name, logo, colors, creds, copiedText, tip, onCopy, ariaLabel },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pal = packPalette(colors);
  const propsRef = useRef({ name, logo, palette: pal, creds, copiedText, tip, onCopy });
  propsRef.current = { name, logo, palette: pal, creds, copiedText, tip, onCopy };

  const stRef = useRef({
    // Stato interattivo
    ry: 0,
    rx: 0,
    rz: 0,
    vy: 0,
    vx: 0,
    snap: 0,
    px: 0,
    py: 0,
    drag: false,
    moved: 0,
    lastX: 0,
    lastY: 0,
    lastT: 0,
    // Stato entrata 3D (caduta + giravolte + lievitazione)
    introActive: true,
    introStarted: false,
    introStartMs: 0,
    ciaoStarted: false,
    ciaoStartMs: 0,
    ciaoProgress: 0,
    reduce: false,
    cardY: 9.2,
    cardZ: -3.2,
    redrawBack: () => {},
  });

  useImperativeHandle(ref, () => ({
    flip() {
      const a = stRef.current;
      a.introActive = false;
      a.snap = Math.round(a.ry / 180) * 180 + 180;
    },
    showBack() {
      const a = stRef.current;
      a.introActive = false;
      a.snap = Math.round(a.ry / 180) * 180 + (((Math.round(a.ry / 180) % 2) + 2) % 2 === 0 ? 180 : 0);
    },
  }), []);

  useEffect(() => {
    stRef.current.redrawBack();
  }, [creds, tip, copiedText]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    stRef.current.reduce = reduce;
    if (reduce) {
      const a = stRef.current;
      a.introActive = false;
      a.introStarted = true;
      a.ciaoStarted = true;
      a.ciaoProgress = 1;
      a.cardY = 0;
      a.cardZ = 0;
      a.rx = 0;
      a.ry = 0;
      a.rz = 0;
      return;
    }
    return onIntroLift(() => {
      const a = stRef.current;
      a.introStarted = true;
      a.introStartMs = performance.now();
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance" });
    if (!gl) return;

    let dead = false;

    // Programs
    const floorProg = linkProgram(gl, FLOOR_VERT, FLOOR_FRAG);
    const cardProg = linkProgram(gl, CARD_VERT, CARD_FRAG);
    const ciaoProg = linkProgram(gl, CIAO_VERT, CIAO_FRAG);
    const pillProg = linkProgram(gl, PILL_VERT, PILL_FRAG);

    // Geometries + VAOs
    const floorGeo = buildFloorGeometry();
    const floorVao = gl.createVertexArray()!;
    gl.bindVertexArray(floorVao);
    const floorVbo = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, floorVbo);
    gl.bufferData(gl.ARRAY_BUFFER, floorGeo.vertices, gl.STATIC_DRAW);
    const fStride = 6 * 4;
    const fPosLoc = gl.getAttribLocation(floorProg, "aPos");
    const fNormLoc = gl.getAttribLocation(floorProg, "aNorm");
    gl.enableVertexAttribArray(fPosLoc);
    gl.vertexAttribPointer(fPosLoc, 3, gl.FLOAT, false, fStride, 0);
    gl.enableVertexAttribArray(fNormLoc);
    gl.vertexAttribPointer(fNormLoc, 3, gl.FLOAT, false, fStride, 12);
    const floorIbo = gl.createBuffer()!;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, floorIbo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, floorGeo.indices, gl.STATIC_DRAW);

    const cardGeo = buildCardGeometry();
    const cardVao = gl.createVertexArray()!;
    gl.bindVertexArray(cardVao);
    const cardVbo = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, cardVbo);
    gl.bufferData(gl.ARRAY_BUFFER, cardGeo.vertices, gl.STATIC_DRAW);
    const cStride = 9 * 4;
    const cPos = gl.getAttribLocation(cardProg, "aPos");
    const cNorm = gl.getAttribLocation(cardProg, "aNorm");
    const cUv = gl.getAttribLocation(cardProg, "aUv");
    const cMat = gl.getAttribLocation(cardProg, "aMat");
    gl.enableVertexAttribArray(cPos); gl.vertexAttribPointer(cPos, 3, gl.FLOAT, false, cStride, 0);
    gl.enableVertexAttribArray(cNorm); gl.vertexAttribPointer(cNorm, 3, gl.FLOAT, false, cStride, 12);
    gl.enableVertexAttribArray(cUv); gl.vertexAttribPointer(cUv, 2, gl.FLOAT, false, cStride, 24);
    gl.enableVertexAttribArray(cMat); gl.vertexAttribPointer(cMat, 1, gl.FLOAT, false, cStride, 32);
    const cardIbo = gl.createBuffer()!;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, cardIbo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, cardGeo.indices, gl.STATIC_DRAW);

    const ciaoGeo = buildCiaoMesh(400, 140);
    const ciaoVao = gl.createVertexArray()!;
    gl.bindVertexArray(ciaoVao);
    const ciaoVbo = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, ciaoVbo);
    gl.bufferData(gl.ARRAY_BUFFER, ciaoGeo.vertices, gl.STATIC_DRAW);
    const gStride = 5 * 4;
    const gPos = gl.getAttribLocation(ciaoProg, "aPos");
    const gUv = gl.getAttribLocation(ciaoProg, "aUv");
    gl.enableVertexAttribArray(gPos); gl.vertexAttribPointer(gPos, 3, gl.FLOAT, false, gStride, 0);
    gl.enableVertexAttribArray(gUv); gl.vertexAttribPointer(gUv, 2, gl.FLOAT, false, gStride, 12);
    const ciaoIbo = gl.createBuffer()!;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ciaoIbo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ciaoGeo.indices, gl.STATIC_DRAW);

    const pillGeo = buildBackPillsMesh();
    const pillVao = gl.createVertexArray()!;
    gl.bindVertexArray(pillVao);
    const pillVbo = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, pillVbo);
    gl.bufferData(gl.ARRAY_BUFFER, pillGeo.vertices, gl.STATIC_DRAW);
    const pStride = 8 * 4;
    const pPos = gl.getAttribLocation(pillProg, "aPos");
    const pPillUv = gl.getAttribLocation(pillProg, "aPillUv");
    const pBackUv = gl.getAttribLocation(pillProg, "aBackUv");
    const pPillId = gl.getAttribLocation(pillProg, "aPillId");
    gl.enableVertexAttribArray(pPos); gl.vertexAttribPointer(pPos, 3, gl.FLOAT, false, pStride, 0);
    gl.enableVertexAttribArray(pPillUv); gl.vertexAttribPointer(pPillUv, 2, gl.FLOAT, false, pStride, 12);
    gl.enableVertexAttribArray(pBackUv); gl.vertexAttribPointer(pBackUv, 2, gl.FLOAT, false, pStride, 20);
    gl.enableVertexAttribArray(pPillId); gl.vertexAttribPointer(pPillId, 1, gl.FLOAT, false, pStride, 28);
    const pillIbo = gl.createBuffer()!;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, pillIbo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, pillGeo.indices, gl.STATIC_DRAW);
    gl.bindVertexArray(null);

    // Textures
    const makeTex = (unit: number) => {
      const tex = gl.createTexture()!;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 255, 0]));
      return tex;
    };
    const dataTex = makeTex(0);
    const pass2Tex = makeTex(1);
    const frontTex = makeTex(2);
    const backTex = makeTex(3);

    let dataReady = 0;
    const loadImgTex = (url: string, tex: WebGLTexture, unit: number) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (dead) return;
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        dataReady++;
      };
      img.src = url;
    };
    loadImgTex("/card/ciao-data.png", dataTex, 0);
    loadImgTex("/card/ciao-pass2.png", pass2Tex, 1);

    // Canvas 2D ad alta risoluzione per firma frontale e pillole posteriori
    const frontCv = document.createElement("canvas");
    frontCv.width = 1712;
    frontCv.height = 1080;
    const renderFrontTex = (logoImg?: HTMLImageElement) => {
      if (dead) return;
      const ctx = frontCv.getContext("2d")!;
      ctx.clearRect(0, 0, frontCv.width, frontCv.height);
      const { name: nm } = propsRef.current;
      const yCenter = frontCv.height - 68;
      ctx.fillStyle = "#ffffff";
      ctx.textBaseline = "middle";

      const logoH = 56;
      const logoW = logoImg && logoImg.naturalHeight ? Math.min(200, (logoImg.naturalWidth / logoImg.naturalHeight) * logoH) : 0;
      ctx.font = "700 46px system-ui, -apple-system, sans-serif";
      const leftText = !logoImg && nm ? nm : "";
      const leftW = logoImg ? logoW : ctx.measureText(leftText).width;

      const xFont = "400 44px system-ui, -apple-system, sans-serif";
      ctx.font = xFont;
      const xW = ctx.measureText("×").width;

      const logoFontVar = getComputedStyle(document.documentElement).getPropertyValue("--font-logo").trim();
      const meFont = `500 56px ${logoFontVar || "Georgia, serif"}`;
      ctx.font = meFont;
      const meText = profile.name;
      const meW = ctx.measureText(meText).width;

      const gap = 24;
      const totalW = leftW + gap + xW + gap + meW;
      let curX = (frontCv.width - totalW) * 0.5;

      if (logoImg && logoW > 0) {
        ctx.drawImage(logoImg, curX, yCenter - logoH * 0.5, logoW, logoH);
      } else if (leftText) {
        ctx.font = "700 46px system-ui, -apple-system, sans-serif";
        ctx.fillText(leftText, curX, yCenter);
      }
      curX += leftW + gap;

      ctx.globalAlpha = 0.78;
      ctx.font = xFont;
      ctx.fillText("×", curX, yCenter);
      ctx.globalAlpha = 1;
      curX += xW + gap;

      ctx.font = meFont;
      ctx.fillText(meText, curX, yCenter);

      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, frontTex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, frontCv);
    };

    let loadedLogo: HTMLImageElement | undefined;
    if (propsRef.current.logo) {
      const lImg = new Image();
      lImg.crossOrigin = "anonymous";
      lImg.onload = () => { loadedLogo = lImg; renderFrontTex(lImg); };
      lImg.onerror = () => renderFrontTex();
      lImg.src = propsRef.current.logo;
    } else {
      renderFrontTex();
    }
    document.fonts?.ready.then(() => { if (!dead) renderFrontTex(loadedLogo); });

    const backCv = document.createElement("canvas");
    backCv.width = 1712;
    backCv.height = 1080;
    const renderBackTex = () => {
      if (dead) return;
      const ctx = backCv.getContext("2d")!;
      ctx.clearRect(0, 0, backCv.width, backCv.height);
      const { creds: cr, tip: tp, copiedText: cp } = propsRef.current;

      const drawPill = (topFrac: number, text: string, isDots: boolean, isTip: boolean, isUser: boolean) => {
        const px = 0.1262 * backCv.width;
        const pw = 0.7477 * backCv.width;
        const py = topFrac * backCv.height;
        const ph = 0.178 * backCv.height;
        const iy = py + ph * 0.5;

        if (isTip) {
          // Overlay completo che copre 100% della pillola quando si copia
          const grad = ctx.createLinearGradient(0, py, 0, py + ph);
          grad.addColorStop(0, "rgba(255, 255, 255, 0.96)");
          grad.addColorStop(1, "rgba(228, 241, 247, 0.92)");
          drawRoundedRect(ctx, px, py, pw, ph, ph * 0.5);
          ctx.fillStyle = grad;
          ctx.fill();

          // Checkmark + testo "Copiato" centrati sull'intero input
          ctx.font = "700 54px system-ui, -apple-system, sans-serif";
          const labelW = ctx.measureText(cp).width;
          const checkW = 42;
          const gap = 22;
          const startX = px + (pw - (checkW + gap + labelW)) * 0.5;

          ctx.strokeStyle = "#14262e";
          ctx.lineWidth = 8;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          ctx.moveTo(startX, iy + 2);
          ctx.lineTo(startX + 14, iy + 16);
          ctx.lineTo(startX + checkW, iy - 14);
          ctx.stroke();

          ctx.fillStyle = "#14262e";
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText(cp, startX + checkW + gap, iy + 2);
          return;
        }

        // Contenuto bianco nitido rifratto direttamente attraverso la pillola 3D in liquid glass
        ctx.strokeStyle = isDots ? "rgba(255, 255, 255, 0.72)" : "rgba(255, 255, 255, 0.95)";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        const ix = px + 88;
        if (isUser) {
          ctx.beginPath();
          ctx.arc(ix, iy - 12, 14, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(ix, iy + 26, 22, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(ix - 8, iy, 13, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(ix + 5, iy);
          ctx.lineTo(ix + 26, iy);
          ctx.lineTo(ix + 26, iy + 9);
          ctx.stroke();
        }

        ctx.fillStyle = isDots ? "rgba(255, 255, 255, 0.70)" : "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `700 ${isUser ? 66 : 54}px system-ui, -apple-system, sans-serif`;
        ctx.fillText(text, px + pw * 0.5, iy + 2);
        ctx.textAlign = "left";
      };

      drawPill(0.30, cr ? cr.user : "• • • • • • • •", !cr, tp === "user", true);
      drawPill(0.525, cr ? cr.pass : "• • • • • • • • • •", !cr, tp === "pass", false);

      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, backTex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, backCv);
    };
    stRef.current.redrawBack = renderBackTex;
    renderBackTex();

    // Uniform locations
    const fLoc = {
      uVP: gl.getUniformLocation(floorProg, "uVP"),
      uCardPos: gl.getUniformLocation(floorProg, "uCardPos"),
      uCardRot: gl.getUniformLocation(floorProg, "uCardRot"),
      uDark: gl.getUniformLocation(floorProg, "uDark"),
    };
    const cLoc = {
      uVP: gl.getUniformLocation(cardProg, "uVP"),
      uModel: gl.getUniformLocation(cardProg, "uModel"),
      uRot3: gl.getUniformLocation(cardProg, "uRot3"),
      uCamPos: gl.getUniformLocation(cardProg, "uCamPos"),
      uCardColors: gl.getUniformLocation(cardProg, "uCardColors"),
      uColorCount: gl.getUniformLocation(cardProg, "uColorCount"),
      uProgress: gl.getUniformLocation(cardProg, "uProgress"),
      uDark: gl.getUniformLocation(cardProg, "uDark"),
      uFrontTex: gl.getUniformLocation(cardProg, "uFrontTex"),
      uBackTex: gl.getUniformLocation(cardProg, "uBackTex"),
      uData: gl.getUniformLocation(cardProg, "uData"),
      uPass2: gl.getUniformLocation(cardProg, "uPass2"),
    };
    const gLoc = {
      uVP: gl.getUniformLocation(ciaoProg, "uVP"),
      uModel: gl.getUniformLocation(ciaoProg, "uModel"),
      uRot3: gl.getUniformLocation(ciaoProg, "uRot3"),
      uCamPos: gl.getUniformLocation(ciaoProg, "uCamPos"),
      uCardColors: gl.getUniformLocation(ciaoProg, "uCardColors"),
      uColorCount: gl.getUniformLocation(ciaoProg, "uColorCount"),
      uProgress: gl.getUniformLocation(ciaoProg, "uProgress"),
      uDark: gl.getUniformLocation(ciaoProg, "uDark"),
      uData: gl.getUniformLocation(ciaoProg, "uData"),
      uPass2: gl.getUniformLocation(ciaoProg, "uPass2"),
    };
    const pLoc = {
      uVP: gl.getUniformLocation(pillProg, "uVP"),
      uModel: gl.getUniformLocation(pillProg, "uModel"),
      uRot3: gl.getUniformLocation(pillProg, "uRot3"),
      uCamPos: gl.getUniformLocation(pillProg, "uCamPos"),
      uCardColors: gl.getUniformLocation(pillProg, "uCardColors"),
      uColorCount: gl.getUniformLocation(pillProg, "uColorCount"),
      uBackTex: gl.getUniformLocation(pillProg, "uBackTex"),
      uCopiedPill: gl.getUniformLocation(pillProg, "uCopiedPill"),
      uDark: gl.getUniformLocation(pillProg, "uDark"),
    };

    let darkTarget = getTheme() === "dark" ? 1 : 0;
    let darkVal = darkTarget;
    const themeMo = new MutationObserver(() => {
      darkTarget = getTheme() === "dark" ? 1 : 0;
    });
    themeMo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const viewMat = mat4LookAt(CAM_POS, CAM_TARGET);
    let projMat = mat4Perspective((34 * Math.PI) / 180, 1, 0.5, 100);
    let vpMat = mat4Mul(projMat, viewMat);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(2, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(2, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      const aspect = canvas.width / canvas.height;
      // Su schermi stretti (mobile) allarga leggermente il FOV cosi' la card entra comodamente
      const fov = aspect < 1.1 ? (34 * Math.PI) / 180 / Math.max(0.58, aspect * 0.92) : (34 * Math.PI) / 180;
      projMat = mat4Perspective(Math.min(fov, (58 * Math.PI) / 180), aspect, 0.5, 100);
      vpMat = mat4Mul(projMat, viewMat);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);

    let raf = 0;
    let lastNow = performance.now();
    let hoverStartMs = lastNow;

    const frame = (now: number) => {
      if (dead) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      const a = stRef.current;

      // 1. Animazione entrata: caduta nel centro -> lievitazione -> giravolte fluide
      if (a.introActive) {
        if (!a.introStarted) {
          a.cardY = 9.2;
          a.cardZ = -3.2;
          a.ry = -405;
          a.rx = -32;
          a.rz = 16;
        } else {
          const t = Math.min(1, (now - a.introStartMs) / 1680);
          const easeOut = 1 - Math.pow(1 - t, 4.2);
          // Caduta con morbido affondo verso il pavimento e risalita in lievitazione
          const dip = Math.sin(t * Math.PI) * Math.pow(1 - t, 1.45) * -1.35;
          a.cardY = 9.2 * Math.pow(1 - t, 3.4) + dip;
          a.cardZ = -3.2 * (1 - easeOut);
          // Giravolta fluida di 360+ gradi che rallenta morbidamente in posizione frontale
          a.ry = -390 * Math.pow(1 - t, 3.6);
          a.rx = -28 * Math.pow(1 - t, 3.0) + Math.sin(t * Math.PI * 2) * (1 - t) * 8;
          a.rz = 14 * Math.pow(1 - t, 3.2) - Math.sin(t * Math.PI * 1.5) * (1 - t) * 6;

          // Avvia la scrittura veloce del "Ciao!" leggermente prima che la card si fermi
          if (!a.ciaoStarted && t >= 0.48) {
            a.ciaoStarted = true;
            a.ciaoStartMs = now;
          }
          if (t >= 1) {
            a.introActive = false;
            hoverStartMs = now;
            a.cardY = 0;
            a.cardZ = 0;
            a.ry = 0;
            a.rx = 0;
            a.rz = 0;
          }
        }
      } else {
        // Lievitazione morbida continua nello spazio 3D (fase continua da 0 senza salti)
        const hover = a.reduce ? 0 : Math.sin((now - hoverStartMs) * 0.0013) * 0.075;
        a.cardY += (hover - a.cardY) * (1 - Math.exp(-dt * 5.5));
        a.cardZ += (0 - a.cardZ) * (1 - Math.exp(-dt * 5.5));
        a.rz += (0 - a.rz) * (1 - Math.exp(-dt * 7));

        if (!a.drag) {
          const ty = a.snap + (a.reduce ? 0 : a.px * 7.5);
          const tx = a.reduce ? 0 : -a.py * 6.5;
          const k = 20, c = 9.0;
          a.vy += ((ty - a.ry) * k - a.vy * c) * dt;
          a.vx += ((tx - a.rx) * k - a.vx * c) * dt;
          a.ry += a.vy * dt;
          a.rx += a.vx * dt;
        }
      }

      // 2. Animazione scrittura "Ciao!" piu' veloce (2.05s)
      if (a.ciaoStarted && a.ciaoProgress < 1) {
        a.ciaoProgress = Math.min(1, (now - a.ciaoStartMs) / 2050);
      }

      const rxRad = (a.rx * Math.PI) / 180;
      const ryRad = (a.ry * Math.PI) / 180;
      const rzRad = (a.rz * Math.PI) / 180;
      const { model, rot3 } = buildModelMatrix(0, a.cardY, a.cardZ, rxRad, ryRad, rzRad);

      darkVal += (darkTarget - darkVal) * (1 - Math.exp(-dt * 7));
      const bgClear = 1 - darkVal * 0.96;
      gl.clearColor(bgClear, bgClear, bgClear + darkVal * 0.015, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      // Passo 1: Ambiente 3D architettonico con LED caldi sugli spigoli superiori + ombra dinamica
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      gl.useProgram(floorProg);
      gl.bindVertexArray(floorVao);
      gl.uniformMatrix4fv(fLoc.uVP, false, vpMat);
      gl.uniform3f(fLoc.uCardPos, 0, a.cardY, a.cardZ);
      gl.uniform3f(fLoc.uCardRot, rxRad, ryRad, rzRad);
      gl.uniform1f(fLoc.uDark, darkVal);
      gl.drawElements(gl.TRIANGLES, floorGeo.indices.length, gl.UNSIGNED_SHORT, 0);

      const palCur = propsRef.current.palette;

      // Passo 2: Card 3D solida con bordi arrotondati 100% pieni
      gl.useProgram(cardProg);
      gl.bindVertexArray(cardVao);
      gl.uniformMatrix4fv(cLoc.uVP, false, vpMat);
      gl.uniformMatrix4fv(cLoc.uModel, false, model);
      gl.uniformMatrix3fv(cLoc.uRot3, false, rot3);
      gl.uniform3fv(cLoc.uCamPos, CAM_POS);
      gl.uniform3fv(cLoc.uCardColors, palCur.data);
      gl.uniform1f(cLoc.uColorCount, palCur.count);
      gl.uniform1f(cLoc.uProgress, a.ciaoProgress);
      gl.uniform1f(cLoc.uDark, darkVal);
      gl.uniform1i(cLoc.uData, 0);
      gl.uniform1i(cLoc.uPass2, 1);
      gl.uniform1i(cLoc.uFrontTex, 2);
      gl.uniform1i(cLoc.uBackTex, 3);
      gl.drawElements(gl.TRIANGLES, cardGeo.indices.length, gl.UNSIGNED_INT, 0);

      // Passo 3: Vero rilievo 3D a goccia d'acqua "Ciao!" (mesh spostata lungo +Z)
      if (dataReady >= 2 && a.ciaoProgress > 0.001) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(ciaoProg);
        gl.bindVertexArray(ciaoVao);
        gl.uniformMatrix4fv(gLoc.uVP, false, vpMat);
        gl.uniformMatrix4fv(gLoc.uModel, false, model);
        gl.uniformMatrix3fv(gLoc.uRot3, false, rot3);
        gl.uniform3fv(gLoc.uCamPos, CAM_POS);
        gl.uniform3fv(gLoc.uCardColors, palCur.data);
        gl.uniform1f(gLoc.uColorCount, palCur.count);
        gl.uniform1f(gLoc.uProgress, a.ciaoProgress);
        gl.uniform1f(gLoc.uDark, darkVal);
        gl.uniform1i(gLoc.uData, 0);
        gl.uniform1i(gLoc.uPass2, 1);
        gl.drawElements(gl.TRIANGLES, ciaoGeo.indices.length, gl.UNSIGNED_INT, 0);
      }

      // Passo 4: Pillole credenziali 3D in liquid glass sul retro (sporgenti in -Z)
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(pillProg);
      gl.bindVertexArray(pillVao);
      gl.uniformMatrix4fv(pLoc.uVP, false, vpMat);
      gl.uniformMatrix4fv(pLoc.uModel, false, model);
      gl.uniformMatrix3fv(pLoc.uRot3, false, rot3);
      gl.uniform3fv(pLoc.uCamPos, CAM_POS);
      gl.uniform3fv(pLoc.uCardColors, palCur.data);
      gl.uniform1f(pLoc.uColorCount, palCur.count);
      gl.uniform1i(pLoc.uBackTex, 3);
      const copiedId = propsRef.current.tip === "user" ? 0 : propsRef.current.tip === "pass" ? 1 : -1;
      gl.uniform1f(pLoc.uCopiedPill, copiedId);
      gl.uniform1f(pLoc.uDark, darkVal);
      gl.drawElements(gl.TRIANGLES, pillGeo.indices.length, gl.UNSIGNED_INT, 0);

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      themeMo.disconnect();
      gl.deleteTexture(dataTex);
      gl.deleteTexture(pass2Tex);
      gl.deleteTexture(frontTex);
      gl.deleteTexture(backTex);
      gl.deleteBuffer(floorVbo); gl.deleteBuffer(floorIbo); gl.deleteVertexArray(floorVao);
      gl.deleteBuffer(cardVbo); gl.deleteBuffer(cardIbo); gl.deleteVertexArray(cardVao);
      gl.deleteBuffer(ciaoVbo); gl.deleteBuffer(ciaoIbo); gl.deleteVertexArray(ciaoVao);
      gl.deleteBuffer(pillVbo); gl.deleteBuffer(pillIbo); gl.deleteVertexArray(pillVao);
      gl.deleteProgram(floorProg); gl.deleteProgram(cardProg); gl.deleteProgram(ciaoProg); gl.deleteProgram(pillProg);
    };
  }, []);

  const updatePointer = (e: React.PointerEvent) => {
    const r = canvasRef.current!.getBoundingClientRect();
    stRef.current.px = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
    stRef.current.py = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    const a = stRef.current;
    a.introActive = false;
    a.drag = true;
    a.moved = 0;
    a.vy = 0;
    a.vx = 0;
    a.lastX = e.clientX;
    a.lastY = e.clientY;
    a.lastT = performance.now();
    canvasRef.current!.style.cursor = "grabbing";
    canvasRef.current!.setPointerCapture(e.pointerId);
    updatePointer(e);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const a = stRef.current;
    updatePointer(e);
    if (a.drag) {
      const dx = e.clientX - a.lastX;
      const dy = e.clientY - a.lastY;
      const now = performance.now();
      const dtm = Math.max(1, now - a.lastT);
      a.moved += Math.abs(dx) + Math.abs(dy);
      a.ry += dx * 0.48;
      a.rx = clamp(a.rx - dy * 0.30, -58, 58);
      a.vy = (dx * 0.48) / (dtm / 1000);
      a.vx = (-dy * 0.30) / (dtm / 1000);
      a.lastX = e.clientX;
      a.lastY = e.clientY;
      a.lastT = now;
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const a = stRef.current;
    if (!a.drag) return;
    a.drag = false;
    if (canvasRef.current) canvasRef.current.style.cursor = "grab";
    canvasRef.current?.releasePointerCapture(e.pointerId);
    if (a.moved < 6) {
      const ang = ((a.ry % 360) + 360) % 360;
      const showingBack = ang > 90 && ang < 270;
      if (showingBack && propsRef.current.creds) {
        const r = canvasRef.current!.getBoundingClientRect();
        const ny = (e.clientY - r.top) / r.height;
        if (ny > 0.36 && ny < 0.50) {
          propsRef.current.onCopy("user");
          return;
        }
        if (ny >= 0.50 && ny < 0.64) {
          propsRef.current.onCopy("pass");
          return;
        }
      }
      a.snap = Math.round(a.ry / 180) * 180 + 180;
    } else {
      a.snap = Math.round((a.ry + clamp(a.vy, -700, 700) * 0.16) / 180) * 180;
    }
  };

  const onPointerLeave = () => {
    const a = stRef.current;
    if (!a.drag) {
      a.px = 0;
      a.py = 0;
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={onPointerLeave}
      role="button"
      tabIndex={0}
      aria-label={ariaLabel}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " " || e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          const a = stRef.current;
          a.introActive = false;
          a.snap = Math.round(a.ry / 180) * 180 + 180;
        }
      }}
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100dvh",
        display: "block",
        touchAction: "none",
        cursor: "grab",
        zIndex: 1,
        background: "var(--bg-canvas)",
      }}
      data-card-color={pal.primary}
    />
  );
});
