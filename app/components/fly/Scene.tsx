'use client'

import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { fly, pointer } from './store'

// Shapes the particle field morphs between.
const CORE = 0, SCATTER = 1, RING = 2, CLUSTERS = 3, NETWORK = 4, BROWSER = 5, WAVE = 6, FINALE = 7

// ox/oy: where the object sits on screen (fraction of width/height from centre).
// th/ph/r: camera azimuth, elevation and distance around the object. gy: object height.
type Cfg = { shape: number; ox: number; th: number; ph: number; r: number; gy: number; scale: number; opacity: number; wave: number; dim: number; sway: number; wide: number }
const C = (shape: number, ox: number, th: number, ph: number, r: number, o: Partial<Cfg> = {}): Cfg =>
  ({ shape, ox, th, ph, r, gy: 0, scale: 1, opacity: 1, wave: 0, dim: 0, sway: 0.5, wide: 0, ...o })

// One entry per home-page stop, in order. The camera flies between these.
const STOPS: Cfg[] = [
  C(CORE, 0.2, 0, 0.05, 10, { sway: 1 }),                                   // hero
  C(SCATTER, 0, 0.35, 0.1, 4.6, { dim: 1, sway: 0.1, wide: 1 }),            // the leak: camera inside the cloud
  C(RING, 0.205, 0, 0, 8.4, { sway: 0 }),                                    // AI worker: ring faces you, chat inside
  C(CLUSTERS, 0.23, -0.6, 0.38, 9.6, { sway: 0.4 }),                        // what it handles: seen from above
  C(NETWORK, 0.22, 0.65, -0.28, 9.4, { sway: 0.3 }),                        // AI team: seen from below
  C(BROWSER, 0.21, -0.42, 0.12, 9.2, { sway: 0.1 }),                        // website: three-quarter view
  C(WAVE, 0, 0, 0.34, 11, { gy: -2.3, opacity: 0.85, wave: 1, sway: 0, wide: 1 }),   // offers
  C(WAVE, 0, 0.28, 0.3, 11, { gy: -2.3, opacity: 0.8, wave: 1, sway: 0, wide: 1 }),  // work
  C(WAVE, 0, -0.25, 0.36, 11, { gy: -2.3, opacity: 0.85, wave: 1, sway: 0, wide: 1 }), // process
  C(WAVE, 0, 0.1, 0.3, 11, { gy: -2.3, opacity: 0.75, wave: 1, sway: 0, wide: 1 }),  // faq
  C(FINALE, 0, 0, 0.08, 9.6, { scale: 1.15, opacity: 0.75, sway: 1, wide: 1 }),     // close
]
const AMBIENT = C(WAVE, 0, 0, 0.3, 11, { gy: -2.3, opacity: 0.75, wave: 1, sway: 0, wide: 1 })
// Glow sprite strength per shape.
const GLOW = [1, 0.25, 0.7, 0.75, 0.75, 0.45, 0.15, 1]

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildShapes(n: number) {
  const r = rng(7)
  const g = () => (r() + r() + r() - 1.5) / 1.5 // soft gaussian-ish in [-1,1]
  const mk = () => new Float32Array(n * 3)
  const S = Array.from({ length: 8 }, mk)
  const set = (a: Float32Array, i: number, x: number, y: number, z: number) => { a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z }
  const rotX = (y: number, z: number, a: number) => [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)]
  const GA = Math.PI * (3 - Math.sqrt(5))

  for (let i = 0; i < n; i++) {
    const u = r()

    // CORE: fibonacci shell + inner glow + tilted orbit ring
    {
      let x, y, z
      if (u < 0.6) {
        const k = i / n
        const yy = 1 - 2 * ((i * 7919) % n) / n
        const rad = Math.sqrt(Math.max(0, 1 - yy * yy))
        const th = GA * i
        const R = 2.05 + g() * 0.04 + k * 0
        x = Math.cos(th) * rad * R; y = yy * R; z = Math.sin(th) * rad * R
      } else if (u < 0.82) {
        const R = Math.cbrt(r()) * 1.2
        const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1)
        x = R * Math.sin(ph) * Math.cos(th); y = R * Math.cos(ph); z = R * Math.sin(ph) * Math.sin(th)
      } else {
        const th = r() * Math.PI * 2, R = 3.05 + g() * 0.06
        x = Math.cos(th) * R; y = g() * 0.03; z = Math.sin(th) * R
        ;[y, z] = rotX(y, z, 1.18)
        const c = Math.cos(0.35), s = Math.sin(0.35)
        ;[x, y] = [x * c - y * s, x * s + y * c]
      }
      set(S[CORE], i, x, y, z)
    }

    // SCATTER: leads drifting everywhere
    set(S[SCATTER], i, (r() - 0.5) * 17, (r() - 0.5) * 9.5, -5.5 + r() * 7)

    // RING: a capture ring that faces the viewer (the conversation sits inside it)
    {
      let x, y, z
      const th = r() * Math.PI * 2
      if (u < 0.72) {
        const tube = 0.2 * Math.sqrt(r()), ta = r() * Math.PI * 2
        const R = 2.45 + Math.cos(ta) * tube
        x = Math.cos(th) * R; y = Math.sin(th) * R; z = Math.sin(ta) * tube
      } else if (u < 0.9) {
        const R = 2.95 + g() * 0.03
        x = Math.cos(th) * R; y = Math.sin(th) * R; z = g() * 0.05
      } else {
        // inbound streams flowing into the ring
        const R = 3.2 + r() * 3.5, a = Math.floor(r() * 6) * (Math.PI / 3) + 0.3 + g() * 0.04
        x = Math.cos(a) * R; y = Math.sin(a) * R; z = g() * 0.1
      }
      set(S[RING], i, x, y, z)
    }

    // CLUSTERS: four channels around a hub
    {
      const centers = [[-1.55, 1.25], [1.55, 1.25], [-1.55, -1.25], [1.55, -1.25]]
      let x, y, z
      if (u < 0.82) {
        const c = centers[i % 4]
        const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1), R = 0.62 * (u < 0.62 ? 1 : Math.cbrt(r()))
        x = c[0] + R * Math.sin(ph) * Math.cos(th); y = c[1] + R * Math.cos(ph); z = R * Math.sin(ph) * Math.sin(th)
      } else if (u < 0.9) {
        const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1), R = 0.4 * Math.cbrt(r())
        x = R * Math.sin(ph) * Math.cos(th); y = R * Math.cos(ph); z = R * Math.sin(ph) * Math.sin(th)
      } else {
        const c = centers[i % 4], t = r()
        x = c[0] * t + g() * 0.02; y = c[1] * t + g() * 0.02; z = g() * 0.02
      }
      set(S[CLUSTERS], i, x, y, z)
    }

    // NETWORK: nine agents, wired to each other and to a hub
    {
      const node = (k: number) => {
        const a = (k / 9) * Math.PI * 2 + 0.2
        const [yy, zz] = rotX(Math.sin(a) * 2.5, 0, 0.5)
        return [Math.cos(a) * 2.5, yy, zz]
      }
      let x, y, z
      const k = i % 9
      if (u < 0.42) {
        const c = node(k), R = 0.26 * Math.cbrt(r())
        const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1)
        x = c[0] + R * Math.sin(ph) * Math.cos(th); y = c[1] + R * Math.cos(ph); z = c[2] + R * Math.sin(ph) * Math.sin(th)
      } else if (u < 0.52) {
        const R = 0.45 * Math.cbrt(r()), th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1)
        x = R * Math.sin(ph) * Math.cos(th); y = R * Math.cos(ph); z = R * Math.sin(ph) * Math.sin(th)
      } else if (u < 0.78) {
        const a = node(k), b = node((k + (r() < 0.5 ? 1 : 3)) % 9), t = r()
        x = a[0] + (b[0] - a[0]) * t; y = a[1] + (b[1] - a[1]) * t; z = a[2] + (b[2] - a[2]) * t
      } else {
        const a = node(k), t = r()
        x = a[0] * t; y = a[1] * t; z = a[2] * t
      }
      set(S[NETWORK], i, x + g() * 0.015, y + g() * 0.015, z)
    }

    // BROWSER: a website frame with real-looking blocks
    {
      const W = 4.8, H = 3.3
      let x = 0, y = 0, z = 0
      const rect = (x0: number, y0: number, x1: number, y1: number) => { x = x0 + r() * (x1 - x0); y = y0 + r() * (y1 - y0) }
      if (u < 0.26) {
        const p = r() * 2 * (W + H)
        if (p < W) { x = -W / 2 + p; y = H / 2 } else if (p < W + H) { x = W / 2; y = H / 2 - (p - W) }
        else if (p < 2 * W + H) { x = W / 2 - (p - W - H); y = -H / 2 } else { x = -W / 2; y = -H / 2 + (p - 2 * W - H) }
      } else if (u < 0.31) { x = -W / 2 + r() * W; y = H / 2 - 0.36 }
      else if (u < 0.33) { const d = Math.floor(r() * 3); x = -W / 2 + 0.22 + d * 0.18 + g() * 0.03; y = H / 2 - 0.18 + g() * 0.03 }
      else if (u < 0.5) { rect(-2.1, 0.25, 0.1, 0.65); z = 0.12 }
      else if (u < 0.58) { rect(-2.1, -0.15, -0.6, 0.05); z = 0.12 }
      else if (u < 0.72) { rect(0.45, -0.25, 2.1, 1.05); z = 0.25 }
      else { const c = Math.floor(r() * 3); rect(-2.1 + c * 1.45, -1.4, -0.95 + c * 1.45, -0.55); z = 0.18 }
      set(S[BROWSER], i, x + g() * 0.012, y + g() * 0.012, z + g() * 0.02)
    }

    // WAVE: an ocean of light under the content
    {
      const cols = 180, rows = Math.max(1, Math.ceil(n / cols))
      const cx = i % cols, cz = Math.floor(i / cols)
      set(S[WAVE], i, -12 + (cx / (cols - 1)) * 24 + g() * 0.03, 0, -10 + (cz / Math.max(rows - 1, 1)) * 13)
    }

    // FINALE: the core again, wider and calmer
    {
      const yy = 1 - 2 * r(), rad = Math.sqrt(Math.max(0, 1 - yy * yy)), th = r() * Math.PI * 2
      const R = u < 0.75 ? 2.6 : 2.6 + 0.6 + r() * 0.15
      if (u < 0.75) set(S[FINALE], i, Math.cos(th) * rad * R, yy * R, Math.sin(th) * rad * R)
      else set(S[FINALE], i, Math.cos(th) * R, g() * 0.04, Math.sin(th) * R)
    }
  }
  return S
}

// Points sampled from the wordmark, for the intro.
function buildLogo(n: number) {
  const out = new Float32Array(n * 3)
  const r = rng(31)
  if (typeof document === 'undefined') return out
  const W = 1200, H = 300
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const ctx = c.getContext('2d')
  if (!ctx) return out
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '800 220px Inter, "Helvetica Neue", Arial, sans-serif'
  ctx.fillText('growiq', W / 2, H / 2 + 6)
  const data = ctx.getImageData(0, 0, W, H).data
  const pts: number[] = []
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (data[(y * W + x) * 4 + 3] > 140) pts.push(x, y)
  const m = pts.length / 2
  if (m === 0) return out
  for (let i = 0; i < n; i++) {
    const k = Math.floor(r() * m)
    out[i * 3] = (pts[k * 2] / W - 0.5) * 5.0 + (r() - 0.5) * 0.02
    out[i * 3 + 1] = -(pts[k * 2 + 1] / H - 0.5) * 1.25 + (r() - 0.5) * 0.02
    out[i * 3 + 2] = (r() - 0.5) * 0.25
  }
  return out
}

// Every normalize / divide / sqrt is clamped and pow avoided: Apple GPUs turned the PhantomLabs hero
// black from NaNs that SwiftShader and Intel never showed.
const vert = /* glsl */ `
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute vec3 aSeedPos;
  attribute vec3 aLogo;
  attribute vec2 aR;
  uniform float uBright, uTime, uMorph, uLogoA, uLogoC, uPx, uSize, uWave, uDim, uFlow, uCatch, uWire, uMouseK, uPulseAge;
  uniform vec3 uMouse, uPulseO;
  varying vec3 vCol;
  varying float vA;

  vec3 safeDir(vec3 v) { return v * inversesqrt(max(dot(v, v), 1e-6)); }

  void main() {
    float t = clamp((uMorph - aR.x * 0.32) / 0.68, 0.0, 1.0);
    t = t * t * (3.0 - 2.0 * t);
    vec3 p = mix(aFrom, aTo, t);
    p += aSeedPos * sin(t * 3.14159265) * 0.55;

    // The leak: leads stream across; the unanswered half sinks and fades as it goes.
    float lost = step(0.5, aR.x);
    vec3 fp = p;
    fp.x = mod(p.x + 8.5 + uTime * (0.45 + aR.y * 0.9), 17.0) - 8.5;
    float travel = smoothstep(-6.0, 8.5, fp.x);
    fp.y -= lost * travel * 2.2;
    p = mix(p, fp, uFlow);
    float lostFade = 1.0 - lost * uFlow * travel * 0.9;

    // The catch: six inbound streams pour into the ring and light up as they arrive.
    float stream = step(0.86, aR.x);
    float ang = floor(aR.y * 6.0) * 1.0472 + 0.3;
    float ph = fract(aR.y * 13.0 - uTime * 0.2);
    float R = 2.55 + ph * 4.6;
    vec3 sp = vec3(cos(ang) * R, sin(ang) * R, (aR.y - 0.5) * 0.2);
    p = mix(p, sp, uCatch * stream);
    float caught = uCatch * stream * (1.0 - smoothstep(2.55, 4.0, R));

    // Intro: dust -> wordmark -> the scene.
    vec3 seedP = aSeedPos * vec3(10.0, 6.0, 6.0);
    float la = clamp((uLogoA - aR.x * 0.4) / 0.6, 0.0, 1.0);
    la = 1.0 - (1.0 - la) * (1.0 - la) * (1.0 - la);
    vec3 ip = mix(seedP, aLogo, la);
    float lc = clamp((uLogoC - aR.y * 0.4) / 0.6, 0.0, 1.0);
    lc = lc * lc * (3.0 - 2.0 * lc);
    p = mix(ip, p, lc);

    p += vec3(sin(uTime * 0.7 + aR.x * 40.0), cos(uTime * 0.55 + aR.y * 40.0), sin(uTime * 0.45 + aR.x * 23.0)) * 0.035;
    p.y += uWave * (sin(p.x * 0.55 + uTime * 0.8) * cos(p.z * 0.45 + uTime * 0.6) * 0.55 + sin(p.x * 1.3 - uTime * 1.1) * 0.08);

    vec4 w = modelMatrix * vec4(p, 1.0);

    vec3 dm = w.xyz - uMouse;
    float dl = sqrt(max(dot(dm, dm), 1e-6));
    float f = uMouseK * (1.0 - smoothstep(0.0, 1.9, dl));
    w.xyz += safeDir(dm) * f * 0.95 + cross(safeDir(dm), vec3(0.0, 1.0, 0.0)) * f * 0.35;

    vec3 dp = w.xyz - uPulseO;
    float pd = sqrt(max(dot(dp, dp), 1e-6));
    float ring = pd - uPulseAge * 7.0;
    float pk = exp(-ring * ring * 2.2) * exp(-uPulseAge * 1.4);
    w.xyz += safeDir(dp) * pk * 1.1;

    // AI team: hand-offs ripple outward from the hub.
    float wv = max(0.0, sin(length(p) * 2.4 - uTime * 3.2));
    wv = wv * wv; wv = wv * wv; wv = wv * wv;
    float wire = uWire * wv;

    vec4 mv = viewMatrix * w;
    float d = max(-mv.z, 0.5);
    float big = step(0.985, aR.y);
    gl_PointSize = clamp(uSize * uPx * (0.6 + aR.y * 0.8 + big * 1.6) * (10.0 / d), 1.0, 26.0 * uPx);

    vec3 col = mix(vec3(0.0, 0.91, 0.48), vec3(0.0, 0.71, 0.85), aR.y);
    col = mix(col, vec3(0.85, 1.0, 0.95), big * 0.8);
    float dimmed = lost * uDim;
    col = mix(col, vec3(0.35, 0.42, 0.55), dimmed * 0.85);
    col += vec3(0.5, 1.0, 0.8) * (f * 0.6 + pk * 0.9 + caught * 1.3 + wire * 0.9);
    vCol = col;
    float intro = max(la * (1.0 - lc), lc);
    vA = clamp(1.0 - d / 40.0, 0.0, 1.0) * clamp((d - 0.4) / 1.6, 0.0, 1.0) * (1.0 - dimmed * 0.5) * lostFade * (0.35 + intro * 0.65) * uBright;
    gl_Position = projectionMatrix * mv;
  }
`
const frag = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vCol;
  varying float vA;
  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = sqrt(max(dot(c, c), 0.0));
    float a = 1.0 - smoothstep(0.0, 0.5, d);
    a = a * a;
    gl_FragColor = vec4(vCol, a * vA * uOpacity);
  }
`
const glowVert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`
const glowFrag = /* glsl */ `
  uniform float uGlow;
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vec2 c = vUv - vec2(0.5);
    float r2 = dot(c, c);
    float a = exp(-r2 * 14.0) * 0.55 + exp(-r2 * 60.0) * 0.45;
    a *= uGlow * (0.92 + 0.08 * sin(uTime * 1.3));
    vec3 col = mix(vec3(0.0, 0.71, 0.85), vec3(0.0, 0.91, 0.48), clamp(exp(-r2 * 30.0), 0.0, 1.0));
    gl_FragColor = vec4(col, clamp(a, 0.0, 1.0) * 0.26);
  }
`

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => t * t * (3 - 2 * t)
const damp = (dt: number, k: number) => 1 - Math.exp(-dt * k)

function Field({ count, px, logo, bloom }: { count: number; px: number; logo: boolean; bloom: boolean }) {
  const bloomSize = bloom ? 1.6 : 2.1
  const shapes = useMemo(() => buildShapes(count), [count])
  const pair = useRef<[number, number]>([-1, -1])
  const group = useRef<THREE.Group>(null!)
  const glow = useRef<THREE.Mesh>(null!)
  const cur = useRef(0)
  const born = useRef(-1)
  const cam = useRef({ th: 0, ph: 0.05, r: 10, ox: 0.2, oy: 0, gy: 0 })
  const { camera, size } = useThree()
  const tmp = useMemo(() => ({ ray: new THREE.Raycaster(), plane: new THREE.Plane(), hit: new THREE.Vector3(), ndc: new THREE.Vector2(), dir: new THREE.Vector3(), c: new THREE.Vector3() }), [])

  const geo = useMemo(() => {
    const r = rng(99)
    const g = new THREE.BufferGeometry()
    const seed = new Float32Array(count * 3), rr = new Float32Array(count * 2)
    for (let i = 0; i < count; i++) {
      seed[i * 3] = r() * 2 - 1; seed[i * 3 + 1] = r() * 2 - 1; seed[i * 3 + 2] = r() * 2 - 1
      rr[i * 2] = r(); rr[i * 2 + 1] = r()
    }
    g.setAttribute('position', new THREE.BufferAttribute(shapes[CORE].slice(), 3))
    g.setAttribute('aFrom', new THREE.BufferAttribute(shapes[CORE].slice(), 3))
    g.setAttribute('aTo', new THREE.BufferAttribute(shapes[CORE].slice(), 3))
    g.setAttribute('aSeedPos', new THREE.BufferAttribute(seed, 3))
    g.setAttribute('aLogo', new THREE.BufferAttribute(buildLogo(count), 3))
    g.setAttribute('aR', new THREE.BufferAttribute(rr, 2))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60)
    return g
  }, [count, shapes])

  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 }, uMorph: { value: 0 }, uLogoA: { value: 0 }, uLogoC: { value: 0 }, uPx: { value: px }, uSize: { value: bloomSize },
      uWave: { value: 0 }, uDim: { value: 0 }, uFlow: { value: 0 }, uCatch: { value: 0 }, uWire: { value: 0 },
      uMouseK: { value: 0 }, uBright: { value: bloom ? 0.7 : 1.25 }, uPulseAge: { value: 99 }, uOpacity: { value: 1 },
      uMouse: { value: new THREE.Vector3(99, 99, 0) }, uPulseO: { value: new THREE.Vector3(99, 99, 0) },
    },
  }), [px, bloomSize, bloom])
  const glowMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: glowVert, fragmentShader: glowFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uGlow: { value: 0 }, uTime: { value: 0 } },
  }), [])

  useEffect(() => () => { geo.dispose(); mat.dispose(); glowMat.dispose() }, [geo, mat, glowMat])

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const time = state.clock.elapsedTime
    if (born.current < 0) born.current = time
    const el = time - born.current
    const u = mat.uniforms
    u.uTime.value = time
    if (logo) {
      u.uLogoA.value = Math.min(1, el / 1.4)
      u.uLogoC.value = Math.min(1, Math.max(0, (el - 3.6) / 1.6))
    } else {
      u.uLogoA.value = 0
      u.uLogoC.value = Math.min(1, el / 2.4)
    }
    const released = u.uLogoC.value

    const ambient = fly.stops === 0
    const target = ambient ? 0 : Math.min(Math.max(fly.s, 0), STOPS.length - 1)
    cur.current += (target - cur.current) * damp(dt, 3.2)
    const s = cur.current
    const i0 = Math.min(Math.floor(s), STOPS.length - 1)
    const i1 = Math.min(i0 + 1, STOPS.length - 1)
    const tt = Math.min(1, Math.max(0, (s - i0 - 0.12) / 0.76)) // hold each shape at both ends of the gap
    const A = ambient ? AMBIENT : STOPS[i0]
    const B = ambient ? AMBIENT : STOPS[i1]

    if (pair.current[0] !== A.shape || pair.current[1] !== B.shape) {
      pair.current = [A.shape, B.shape]
      const from = geo.getAttribute('aFrom') as THREE.BufferAttribute
      const to = geo.getAttribute('aTo') as THREE.BufferAttribute
      ;(from.array as Float32Array).set(shapes[A.shape])
      ;(to.array as Float32Array).set(shapes[B.shape])
      from.needsUpdate = true
      to.needsUpdate = true
    }
    u.uMorph.value = A.shape === B.shape ? 1 : tt

    const k = ease(tt)
    const is = (c: Cfg, sh: number) => (c.shape === sh ? 1 : 0)
    const portrait = size.width / Math.max(size.height, 1) < 0.95
    const sc = (c: Cfg) => (portrait ? (c.wide ? 0.8 : 0.55) : 1) * c.scale
    u.uOpacity.value = lerp(A.opacity, B.opacity, k)
    u.uWave.value = lerp(A.wave, B.wave, k)
    u.uDim.value = lerp(A.dim, B.dim, k)
    u.uFlow.value = lerp(is(A, SCATTER), is(B, SCATTER), k) * released
    u.uCatch.value = lerp(is(A, RING), is(B, RING), k) * released
    u.uWire.value = lerp(is(A, NETWORK), is(B, NETWORK), k)
    const sway = lerp(A.sway, B.sway, k) * released

    // Camera flight
    const m = pointer
    const c = cam.current
    const f = damp(dt, 3.5)
    c.th += (lerp(A.th, B.th, k) + m.x * 0.14 - c.th) * f
    c.ph += (lerp(A.ph, B.ph, k) + m.y * 0.09 - c.ph) * f
    c.r += (lerp(A.r, B.r, k) - c.r) * f
    c.gy += (lerp(A.gy, B.gy, k) - c.gy) * f
    const oxT = portrait ? 0 : lerp(A.ox, B.ox, k)
    const oyT = portrait ? lerp(A.wide ? 0 : 0.2, B.wide ? 0 : 0.2, k) : 0
    c.ox += (oxT - c.ox) * f
    c.oy += (oyT - c.oy) * f
    const R = portrait ? c.r * 1.05 : c.r
    camera.position.set(Math.cos(c.ph) * Math.sin(c.th) * R, c.gy + Math.sin(c.ph) * R, Math.cos(c.ph) * Math.cos(c.th) * R)
    camera.lookAt(0, c.gy, 0)
    const pc = camera as THREE.PerspectiveCamera
    pc.setViewOffset(size.width, size.height, -c.ox * size.width, c.oy * size.height, size.width, size.height)

    const g = group.current
    g.position.set(0, c.gy, 0)
    g.scale.setScalar(g.scale.x + (sc(A) * (1 - k) + sc(B) * k - g.scale.x) * damp(dt, 4))
    const ry = Math.sin(time * 0.16) * 0.9 * sway
    const rx = Math.sin(time * 0.11) * 0.18 * sway
    g.rotation.y += (ry - g.rotation.y) * damp(dt, 2.5)
    g.rotation.x += (rx - g.rotation.x) * damp(dt, 2.5)

    glow.current.position.copy(g.position)
    glow.current.quaternion.copy(camera.quaternion)
    glow.current.scale.setScalar(g.scale.x)
    const gTarget = (bloom ? 0.35 : 1) * lerp(GLOW[A.shape], GLOW[B.shape], k) * u.uOpacity.value * Math.min(1, released * 1.2 + u.uLogoA.value * 0.4)
    glowMat.uniforms.uGlow.value += (gTarget - glowMat.uniforms.uGlow.value) * damp(dt, 3)
    glowMat.uniforms.uTime.value = time

    // Pointer -> a plane through the object facing the camera
    camera.getWorldDirection(tmp.dir)
    tmp.plane.setFromNormalAndCoplanarPoint(tmp.dir.clone().negate(), g.position)
    tmp.ndc.set(m.x, m.y)
    tmp.ray.setFromCamera(tmp.ndc, camera)
    if (tmp.ray.ray.intersectPlane(tmp.plane, tmp.hit)) u.uMouse.value.lerp(tmp.hit, damp(dt, 12))
    const active = time - m.at < (m.touch ? 1.4 : 3.5) ? 1 : 0
    u.uMouseK.value += (active - u.uMouseK.value) * damp(dt, 4)

    if (m.pulseAt > 0 && m.pulseSeen !== m.pulseAt) {
      m.pulseSeen = m.pulseAt
      tmp.ndc.set(m.px, m.py)
      tmp.ray.setFromCamera(tmp.ndc, camera)
      if (tmp.ray.ray.intersectPlane(tmp.plane, tmp.hit)) u.uPulseO.value.copy(tmp.hit)
      u.uPulseAge.value = 0
    } else {
      u.uPulseAge.value = Math.min(u.uPulseAge.value + dt, 99)
    }
  })

  return (
    <>
      <mesh ref={glow} material={glowMat} frustumCulled={false}>
        <planeGeometry args={[11, 11]} />
      </mesh>
      <group ref={group}>
        <points geometry={geo} material={mat} frustumCulled={false} />
      </group>
    </>
  )
}

function Bloom() {
  const { gl, scene, camera, size } = useThree()
  const composer = useMemo(() => {
    const c = new EffectComposer(gl)
    c.addPass(new RenderPass(scene, camera))
    c.addPass(new UnrealBloomPass(new THREE.Vector2(512, 512), 0.42, 0.35, 0.32))
    c.addPass(new OutputPass())
    return c
  }, [gl, scene, camera])
  useEffect(() => {
    composer.setPixelRatio(Math.min(gl.getPixelRatio(), 1.5))
    composer.setSize(size.width, size.height)
  }, [composer, size, gl])
  useEffect(() => () => composer.dispose(), [composer])
  useFrame(() => composer.render(), 1)
  return null
}

function Clock() {
  const { clock } = useThree()
  useEffect(() => { pointer.clock = () => clock.elapsedTime }, [clock])
  return null
}

export default function Scene({ lite, onLost }: { lite: boolean; onLost: () => void }) {
  const dpr = lite ? 1.5 : 1.75
  const count = lite ? 7000 : 16000
  const cleanup = useRef<(() => void) | null>(null)
  const logo = useMemo(() => {
    if (fly.stops === 0) return false
    try {
      if (sessionStorage.getItem('gq-intro')) return false
      sessionStorage.setItem('gq-intro', '1')
    } catch { /* storage blocked: still play it */ }
    return true
  }, [])
  useEffect(() => () => cleanup.current?.(), [])

  return (
    <Canvas
      flat
      dpr={[1, dpr]}
      camera={{ fov: 45, near: 0.1, far: 120, position: [0, 0, 10] }}
      gl={{ antialias: false, alpha: true, powerPreference: lite ? 'default' : 'high-performance' }}
      onCreated={({ gl }) => {
        const el = gl.domElement
        const lost = (e: Event) => { e.preventDefault(); onLost() }
        el.addEventListener('webglcontextlost', lost)
        cleanup.current = () => el.removeEventListener('webglcontextlost', lost)
        gl.setClearColor(0x000000, 0)
      }}
    >
      <Clock />
      <Field count={count} px={Math.min(typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1, dpr)} logo={logo} bloom={!lite} />
      {!lite && <Bloom />}
    </Canvas>
  )
}
