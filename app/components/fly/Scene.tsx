'use client'

import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { fly, pointer } from './store'

// Shapes the particle field morphs between.
const CORE = 0, SCATTER = 1, RING = 2, CLUSTERS = 3, NETWORK = 4, BROWSER = 5, WAVE = 6, FINALE = 7

type Cfg = { shape: number; x: number; y: number; scale: number; opacity: number; wave: number; dim: number; sway: number; wide: number }
const C = (shape: number, x: number, y: number, scale: number, opacity: number, o: Partial<Cfg> = {}): Cfg =>
  ({ shape, x, y, scale, opacity, wave: 0, dim: 0, sway: 0.6, wide: 0, ...o })

// One entry per home-page stop, in order. x/y are desktop positions; phones are remapped in Rig.
const STOPS: Cfg[] = [
  C(CORE, 3.4, 0, 1, 1, { sway: 1 }),                       // hero
  C(SCATTER, 0, 0, 1, 0.9, { dim: 1, sway: 0.15, wide: 1 }), // the leak + calculator
  C(RING, 3.3, 0, 1, 1, { sway: 0.12 }),                    // AI worker + conversation
  C(CLUSTERS, 3.5, 0, 1, 1, { sway: 0.8 }),                 // what it handles
  C(NETWORK, 3.4, 0, 1, 1, { sway: 0.5 }),                  // AI team
  C(BROWSER, 3.3, 0, 1, 1, { sway: 0.18 }),                 // website
  C(WAVE, 0, -2.3, 1, 0.8, { wave: 1, sway: 0, wide: 1 }),  // offers
  C(WAVE, 0, -2.3, 1, 0.75, { wave: 1, sway: 0, wide: 1 }), // work
  C(WAVE, 0, -2.3, 1, 0.8, { wave: 1, sway: 0, wide: 1 }),  // process
  C(WAVE, 0, -2.3, 1, 0.7, { wave: 1, sway: 0, wide: 1 }),  // faq
  C(FINALE, 0, 0, 1.15, 0.7, { sway: 1, wide: 1 }),         // close
]
const AMBIENT = C(WAVE, 0, -2.3, 1, 0.7, { wave: 1, sway: 0, wide: 1 })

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

// Every normalize / divide / sqrt / pow is clamped: Apple GPUs turned the PhantomLabs hero black
// from NaNs that SwiftShader and Intel never showed.
const vert = /* glsl */ `
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute vec3 aSeedPos;
  attribute vec2 aR;
  uniform float uTime, uMorph, uIntro, uPx, uSize, uWave, uDim, uMouseK, uPulseAge;
  uniform vec3 uMouse, uPulseO;
  varying vec3 vCol;
  varying float vA;

  vec3 safeDir(vec3 v) { return v * inversesqrt(max(dot(v, v), 1e-6)); }

  void main() {
    float t = clamp((uMorph - aR.x * 0.32) / 0.68, 0.0, 1.0);
    t = t * t * (3.0 - 2.0 * t);
    vec3 p = mix(aFrom, aTo, t);
    float burst = sin(t * 3.14159265);
    p += aSeedPos * burst * 0.55;

    float it = clamp((uIntro - aR.x * 0.45) / 0.55, 0.0, 1.0);
    it = 1.0 - (1.0 - it) * (1.0 - it) * (1.0 - it);
    p = mix(aSeedPos * vec3(10.0, 6.0, 6.0), p, it);

    p += vec3(sin(uTime * 0.7 + aR.x * 40.0), cos(uTime * 0.55 + aR.y * 40.0), sin(uTime * 0.45 + aR.x * 23.0)) * 0.035;
    p.y += uWave * (sin(p.x * 0.55 + uTime * 0.8) * cos(p.z * 0.45 + uTime * 0.6) * 0.55 + sin(p.x * 1.3 - uTime * 1.1) * 0.08);

    vec4 w = modelMatrix * vec4(p, 1.0);

    vec3 dm = w.xyz - uMouse;
    dm.z *= 0.35;
    float dl = sqrt(max(dot(dm, dm), 1e-6));
    float f = uMouseK * (1.0 - smoothstep(0.0, 1.9, dl));
    w.xyz += safeDir(dm) * f * 0.95 + cross(safeDir(dm), vec3(0.0, 0.0, 1.0)) * f * 0.45;

    vec3 dp = w.xyz - uPulseO;
    float pd = sqrt(max(dot(dp, dp), 1e-6));
    float ring = pd - uPulseAge * 7.0;
    float pk = exp(-ring * ring * 2.2) * exp(-uPulseAge * 1.4);
    w.xyz += safeDir(dp) * pk * 1.1;

    vec4 mv = viewMatrix * w;
    float d = max(-mv.z, 0.5);
    float big = step(0.985, aR.y);
    gl_PointSize = clamp(uSize * uPx * (0.6 + aR.y * 0.8 + big * 1.6) * (10.0 / d), 1.0, 22.0 * uPx);

    vec3 a = vec3(0.0, 0.91, 0.48);
    vec3 b = vec3(0.0, 0.71, 0.85);
    vec3 col = mix(a, b, aR.y);
    col = mix(col, vec3(0.85, 1.0, 0.95), big * 0.8);
    float lost = step(0.5, aR.x) * uDim;
    col = mix(col, vec3(0.35, 0.42, 0.55), lost * 0.85);
    col += vec3(0.5, 1.0, 0.8) * (f * 0.6 + pk * 0.9);
    vCol = col;
    vA = clamp(1.0 - d / 40.0, 0.0, 1.0) * clamp((d - 0.5) / 2.0, 0.0, 1.0) * (1.0 - lost * 0.6) * (0.6 + it * 0.4) * 1.25;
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
    gl_FragColor = vec4(col, clamp(a, 0.0, 1.0) * 0.32);
  }
`
const GLOW = [1, 0.25, 0.7, 0.75, 0.75, 0.45, 0.15, 1]

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => t * t * (3 - 2 * t)

function Field({ count, px }: { count: number; px: number }) {
  const shapes = useMemo(() => buildShapes(count), [count])
  const pair = useRef<[number, number]>([-1, -1])
  const group = useRef<THREE.Group>(null!)
  const cur = useRef(0)
  const born = useRef(-1)
  const { camera, size } = useThree()
  const ray = useMemo(() => new THREE.Raycaster(), [])
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), [])
  const hit = useMemo(() => new THREE.Vector3(), [])
  const ndc = useMemo(() => new THREE.Vector2(), [])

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
    g.setAttribute('aR', new THREE.BufferAttribute(rr, 2))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60)
    return g
  }, [count, shapes])

  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: frag,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 }, uMorph: { value: 0 }, uIntro: { value: 0 }, uPx: { value: px }, uSize: { value: 2.1 },
      uWave: { value: 0 }, uDim: { value: 0 }, uMouseK: { value: 0 }, uPulseAge: { value: 99 }, uOpacity: { value: 1 },
      uMouse: { value: new THREE.Vector3(99, 99, 0) }, uPulseO: { value: new THREE.Vector3(99, 99, 0) },
    },
  }), [px])

  const glowMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: glowVert, fragmentShader: glowFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uGlow: { value: 0 }, uTime: { value: 0 } },
  }), [])
  const glow = useRef<THREE.Mesh>(null!)

  useEffect(() => () => { geo.dispose(); mat.dispose(); glowMat.dispose() }, [geo, mat, glowMat])

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const time = state.clock.elapsedTime
    if (born.current < 0) born.current = time
    const u = mat.uniforms
    u.uTime.value = time
    u.uIntro.value = Math.min(1, (time - born.current) / 2.8)

    const ambient = fly.stops === 0
    const target = ambient ? 0 : Math.min(Math.max(fly.s, 0), STOPS.length - 1)
    cur.current += (target - cur.current) * (1 - Math.exp(-dt * 3.2))
    const s = cur.current
    const i0 = Math.min(Math.floor(s), STOPS.length - 1)
    const i1 = Math.min(i0 + 1, STOPS.length - 1)
    const t = s - i0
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
    u.uMorph.value = A.shape === B.shape ? 1 : t

    const k = ease(t)
    const portrait = size.width / Math.max(size.height, 1) < 0.95
    const mapX = (c: Cfg) => (portrait ? 0 : c.x)
    const mapY = (c: Cfg) => (portrait && !c.wide ? 2.15 : c.y)
    const mapS = (c: Cfg) => (portrait ? (c.wide ? 0.8 : 0.55) : 1) * c.scale
    const gx = lerp(mapX(A), mapX(B), k), gy = lerp(mapY(A), mapY(B), k), gs = lerp(mapS(A), mapS(B), k)
    u.uOpacity.value = lerp(A.opacity, B.opacity, k) * (portrait && !A.wide ? 0.9 : 1)
    u.uWave.value = lerp(A.wave, B.wave, k)
    u.uDim.value = lerp(A.dim, B.dim, k)
    const sway = lerp(A.sway, B.sway, k)
    const gTarget = lerp(GLOW[A.shape], GLOW[B.shape], k) * u.uOpacity.value * Math.min(1, u.uIntro.value * 1.5)
    glowMat.uniforms.uGlow.value += (gTarget - glowMat.uniforms.uGlow.value) * (1 - Math.exp(-dt * 3))
    glowMat.uniforms.uTime.value = time

    const m = pointer
    const g = group.current
    g.position.x += (gx - g.position.x) * (1 - Math.exp(-dt * 4))
    g.position.y += (gy - g.position.y) * (1 - Math.exp(-dt * 4))
    g.scale.setScalar(g.scale.x + (gs - g.scale.x) * (1 - Math.exp(-dt * 4)))
    const ry = Math.sin(time * 0.16) * 0.9 * sway + m.x * 0.35
    const rx = Math.sin(time * 0.11) * 0.18 * sway - m.y * 0.22
    g.rotation.y += (ry - g.rotation.y) * (1 - Math.exp(-dt * 2.5))
    g.rotation.x += (rx - g.rotation.x) * (1 - Math.exp(-dt * 2.5))

    glow.current.position.set(g.position.x, g.position.y, -0.5)
    glow.current.scale.setScalar(g.scale.x)
    camera.position.x += (m.x * 0.5 - camera.position.x) * (1 - Math.exp(-dt * 2))
    camera.position.y += (m.y * 0.35 - camera.position.y) * (1 - Math.exp(-dt * 2))
    camera.lookAt(0, 0, 0)

    ndc.set(m.x, m.y)
    ray.setFromCamera(ndc, camera)
    if (ray.ray.intersectPlane(plane, hit)) u.uMouse.value.lerp(hit, 1 - Math.exp(-dt * 12))
    const active = time - m.at < (m.touch ? 1.4 : 3.5) ? 1 : 0
    u.uMouseK.value += (active - u.uMouseK.value) * (1 - Math.exp(-dt * 4))

    if (m.pulseAt > 0 && m.pulseSeen !== m.pulseAt) {
      m.pulseSeen = m.pulseAt
      ndc.set(m.px, m.py)
      ray.setFromCamera(ndc, camera)
      if (ray.ray.intersectPlane(plane, hit)) u.uPulseO.value.copy(hit)
      u.uPulseAge.value = 0
    } else {
      u.uPulseAge.value = Math.min(u.uPulseAge.value + dt, 99)
    }
  })

  return (
    <>
      <mesh ref={glow} material={glowMat} position={[3.4, 0, -0.5]} frustumCulled={false}>
        <planeGeometry args={[11, 11]} />
      </mesh>
      <group ref={group} position={[3.4, 0, 0]}>
        <points geometry={geo} material={mat} frustumCulled={false} />
      </group>
    </>
  )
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
  useEffect(() => () => cleanup.current?.(), [])

  return (
    <Canvas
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
      <Field count={count} px={Math.min(typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1, dpr)} />
    </Canvas>
  )
}
