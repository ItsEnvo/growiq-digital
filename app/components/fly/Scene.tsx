'use client'

import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { fly } from './store'

const N = 11 // stops on the home page
// Stops with full-width content (offers, work, FAQ, close): the hero recedes and fades.
const WIDE_STOP = [0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1]
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const bump = (s: number, i: number) => Math.max(0, 1 - Math.abs(s - i) * 1.25)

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

// Every normalize / pow / divide below is clamped so zero or negative inputs cannot produce NaN
// (Apple GPUs turned the PhantomLabs hero black from exactly that).
const fresnelVert = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalMatrix * normal;
    vV = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`
const fresnelFrag = /* glsl */ `
  uniform vec3 uColA;
  uniform vec3 uColB;
  uniform float uOpacity;
  varying vec3 vN;
  varying vec3 vV;
  vec3 sn(vec3 v) { return v * inversesqrt(max(dot(v, v), 1e-6)); }
  void main() {
    vec3 n = sn(vN);
    vec3 v = sn(vV);
    float ndv = clamp(dot(n, v), 0.0, 1.0);
    float r = clamp(1.0 - ndv, 0.0, 1.0);
    float rim = r * r * sqrt(r);
    vec3 col = mix(uColA, uColB, clamp(rim * 1.3, 0.0, 1.0));
    float a = clamp(rim * 0.95 + ndv * ndv * 0.16, 0.0, 1.0) * uOpacity;
    gl_FragColor = vec4(col * (0.4 + rim * 1.2), a);
  }
`

const pointVert = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uPx;
  uniform float uSize;
  varying float vAlpha;
  varying float vSeed;
  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.15 + aSeed * 6.2831) * 0.4;
    p.y += cos(uTime * 0.13 + aSeed * 12.566) * 0.4;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float d = max(-mv.z, 0.5);
    gl_PointSize = clamp(uSize * uPx * (9.0 / d), 1.0, 14.0 * uPx);
    vAlpha = clamp(1.0 - d / 60.0, 0.0, 1.0) * clamp((d - 0.5) / 2.5, 0.0, 1.0);
    vSeed = aSeed;
    gl_Position = projectionMatrix * mv;
  }
`
const pointFrag = /* glsl */ `
  uniform float uOpacity;
  varying float vAlpha;
  varying float vSeed;
  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float r = clamp(length(c) * 2.0, 0.0, 1.0);
    float a = (1.0 - r) * (1.0 - r);
    vec3 col = mix(vec3(0.0, 0.91, 0.48), vec3(0.0, 0.71, 0.85), clamp(vSeed, 0.0, 1.0));
    gl_FragColor = vec4(col, a * vAlpha * 0.7 * uOpacity);
  }
`

const GREEN = new THREE.Color('#00e87b')
const CYAN = new THREE.Color('#00b4d8')

function Particles({ count, px, master }: { count: number; px: number; master: React.RefObject<{ k: number }> }) {
  const mat = useRef<THREE.ShaderMaterial>(null)
  const { positions, seeds } = useMemo(() => {
    const r = rng(7)
    const pos = new Float32Array(count * 3)
    const sd = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      // shell around the hero, keeping the middle clear
      const u = r() * 2 - 1
      const th = r() * Math.PI * 2
      const rad = 6 + r() * 30
      const s = Math.sqrt(Math.max(0, 1 - u * u))
      pos[i * 3] = Math.cos(th) * s * rad
      pos[i * 3 + 1] = u * rad * 0.6
      pos[i * 3 + 2] = Math.sin(th) * s * rad
      sd[i] = r()
    }
    return { positions: pos, seeds: sd }
  }, [count])
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPx: { value: px }, uSize: { value: 1.3 }, uOpacity: { value: 1 } }), [px])

  useFrame((state) => {
    if (!mat.current) return
    mat.current.uniforms.uTime.value = state.clock.elapsedTime % 600
    mat.current.uniforms.uOpacity.value = 0.35 + 0.65 * (master.current?.k ?? 1)
  })

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial ref={mat} vertexShader={pointVert} fragmentShader={pointFrag} uniforms={uniforms}
        transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}

function makeFresnel(a: THREE.Color, b: THREE.Color) {
  return new THREE.ShaderMaterial({
    vertexShader: fresnelVert,
    fragmentShader: fresnelFrag,
    uniforms: { uColA: { value: a }, uColB: { value: b }, uOpacity: { value: 1 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
}

// Soft bloom stand-in: an additive radial-gradient sprite behind the core.
function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, 'rgba(0,232,123,0.55)')
  grad.addColorStop(0.35, 'rgba(0,200,160,0.16)')
  grad.addColorStop(1, 'rgba(0,180,216,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function setFade(obj: THREE.Object3D, k: number) {
  obj.visible = k > 0.01
  if (!obj.visible) return
  obj.traverse((o) => {
    const m = o as THREE.Mesh
    if (m.userData.base === undefined || !m.material) return
    const mat = m.material as THREE.Material & { uniforms?: Record<string, { value: number }> }
    if (mat.uniforms?.uOpacity) mat.uniforms.uOpacity.value = m.userData.base * k
    else mat.opacity = m.userData.base * k
  })
}

function Hero({ lite, master }: { lite: boolean; master: React.RefObject<{ k: number }> }) {
  const root = useRef<THREE.Group>(null)
  const lattice = useRef<THREE.Mesh>(null)
  const ringA = useRef<THREE.Mesh>(null)
  const ringB = useRef<THREE.Mesh>(null)
  const orbit = useRef<THREE.Group>(null)
  const team = useRef<THREE.Group>(null)
  const panels = useRef<THREE.Group>(null)
  const sat = useRef<THREE.Group>(null)
  const core = useRef<THREE.Group>(null)
  const glow = useRef<THREE.Sprite>(null)

  const seg = lite ? 32 : 64
  const g = useMemo(() => {
    const r = rng(21)
    const pts: THREE.Vector3[] = []
    for (let k = 0; k < 9; k++) {
      const u = r() * 2 - 1
      const th = r() * Math.PI * 2
      const rad = 3.3 + r() * 1.4
      const s = Math.sqrt(Math.max(0, 1 - u * u))
      pts.push(new THREE.Vector3(Math.cos(th) * s * rad, u * rad * 0.6, Math.sin(th) * s * rad))
    }
    const v: number[] = []
    pts.forEach((a, ia) => pts.forEach((b, ib) => { if (ib > ia && a.distanceTo(b) < 3.6) v.push(a.x, a.y, a.z, b.x, b.y, b.z) }))
    const lg = new THREE.BufferGeometry()
    lg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
    const rect = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-1.5, -0.95, 0), new THREE.Vector3(1.5, -0.95, 0), new THREE.Vector3(1.5, 0.95, 0), new THREE.Vector3(-1.5, 0.95, 0),
    ])
    return {
      pts, lg, rect,
      core: new THREE.SphereGeometry(1.2, seg, seg),
      inner: new THREE.SphereGeometry(0.62, seg, seg),
      lattice: new THREE.IcosahedronGeometry(1.75, 2),
      ring1: new THREE.TorusGeometry(2.35, 0.006, 6, 160),
      ring2: new THREE.TorusGeometry(3.0, 0.004, 6, 160),
      node: new THREE.SphereGeometry(0.17, 20, 20),
      matA: makeFresnel(GREEN, CYAN),
      matB: makeFresnel(CYAN, GREEN),
      tex: glowTexture(),
    }
  }, [seg])

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const s = fly.s
    const m = master.current?.k ?? 1
    if (root.current) root.current.rotation.y += dt * 0.06
    if (lattice.current) lattice.current.rotation.y -= dt * 0.1
    if (ringA.current) ringA.current.rotation.z += dt * 0.18
    if (ringB.current) ringB.current.rotation.z -= dt * 0.12
    if (orbit.current) orbit.current.rotation.y += dt * 0.4
    if (team.current) team.current.rotation.y += dt * 0.08
    if (core.current) setFade(core.current, 0.35 + 0.65 * m)
    if (glow.current) (glow.current.material as THREE.SpriteMaterial).opacity = (0.25 + 0.75 * bump(s, 2)) * m * 0.8
    if (sat.current) setFade(sat.current, bump(s, 3) * m)
    if (team.current) setFade(team.current, bump(s, 4) * m)
    if (panels.current) setFade(panels.current, bump(s, 5) * m)
    if (ringA.current) setFade(ringA.current, 0.8 * m)
    if (ringB.current) setFade(ringB.current, 0.6 * m)
    if (lattice.current) setFade(lattice.current, 0.3 * m)
  })

  return (
    <group ref={root}>
      <sprite ref={glow} scale={[9, 9, 1]}>
        <spriteMaterial map={g.tex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.5} />
      </sprite>
      <group ref={core}>
        <mesh geometry={g.core} material={g.matA} userData={{ base: 1 }} />
        <mesh geometry={g.inner} material={g.matB} userData={{ base: 0.9 }} />
      </group>
      {!lite && (
        <mesh ref={lattice} geometry={g.lattice} userData={{ base: 0.3 }}>
          <meshBasicMaterial color={CYAN} wireframe transparent opacity={0.3} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      )}
      <group rotation={[1.25, 0.2, 0]}>
        <mesh ref={ringA} geometry={g.ring1} userData={{ base: 0.8 }}>
          <meshBasicMaterial color={GREEN} transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>
      <group rotation={[0.5, 0, 0.9]}>
        <mesh ref={ringB} geometry={g.ring2} userData={{ base: 0.6 }}>
          <meshBasicMaterial color={CYAN} transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>

      <group ref={sat}>
        <group ref={orbit}>
          {[0, 1, 2, 3].map((k) => {
            const a = (k / 4) * Math.PI * 2
            return <mesh key={k} geometry={g.node} material={k % 2 ? g.matB : g.matA} userData={{ base: 1 }} position={[Math.cos(a) * 2.9, Math.sin(a * 2) * 0.3, Math.sin(a) * 2.9]} scale={1.3} />
          })}
        </group>
      </group>

      <group ref={team}>
        <lineSegments geometry={g.lg} userData={{ base: 0.35 }}>
          <lineBasicMaterial color={CYAN} transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} />
        </lineSegments>
        {g.pts.map((p, k) => <mesh key={k} geometry={g.node} material={k % 2 ? g.matB : g.matA} userData={{ base: 1 }} position={p} />)}
      </group>

      <group ref={panels}>
        {[0, 1, 2].map((k) => {
          const a = k * 0.9 - 0.9
          return (
            <lineLoop key={k} geometry={g.rect} position={[Math.sin(a) * 3.6, (k - 1) * 0.35, Math.cos(a) * 3.6]} rotation={[0, a, 0]} userData={{ base: 0.6 - k * 0.12 }}>
              <lineBasicMaterial color={k === 1 ? GREEN : CYAN} transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} />
            </lineLoop>
          )
        })}
      </group>
    </group>
  )
}

function Rig({ master }: { master: React.RefObject<{ k: number }> }) {
  const { camera, size } = useThree()
  const cur = useRef(0)

  useFrame((_, dt) => {
    const target = Math.min(Math.max(fly.s, 0), N - 1)
    cur.current += (target - cur.current) * (1 - Math.exp(-Math.min(dt, 0.05) * 3.5))
    const s = cur.current
    const i0 = Math.min(Math.floor(s), N - 1)
    const i1 = Math.min(i0 + 1, N - 1)
    const w = lerp(WIDE_STOP[i0], WIDE_STOP[i1], s - i0)
    const ambient = fly.stops === 0
    const landscape = size.width / Math.max(size.height, 1) > 1.15
    const wideK = ambient ? 1 : w

    master.current.k = lerp(1, 0.1, Math.min(1, wideK * 1.6))

    const theta = ambient ? 0.9 + (fly.s - 9) * 0.4 : s * 0.52
    const R = (landscape ? 8.2 : 15) + wideK * 4
    camera.position.set(Math.sin(theta) * R, Math.sin(s * 0.7) * 1.1 + 0.6, Math.cos(theta) * R)
    camera.lookAt(0, 0, 0)

    // Slide the hero out of the text column: right on landscape, up on phones.
    const cam = camera as THREE.PerspectiveCamera
    const dx = landscape ? lerp(0.2, ambient ? 0.3 : 0.0, wideK) * size.width : 0
    const dy = landscape ? 0 : lerp(0.33, 0.0, wideK) * size.height
    cam.setViewOffset(size.width, size.height, -dx, dy, size.width, size.height)
  })
  return null
}

export default function Scene({ lite, onLost }: { lite: boolean; onLost: () => void }) {
  const dpr = lite ? 1.5 : 1.75
  const count = lite ? 700 : 1800
  const cleanup = useRef<(() => void) | null>(null)
  const master = useRef({ k: 1 })
  useEffect(() => () => cleanup.current?.(), [])

  return (
    <Canvas
      dpr={[1, dpr]}
      camera={{ fov: 50, near: 0.1, far: 200, position: [0, 0, 9] }}
      gl={{ antialias: !lite, alpha: true, powerPreference: lite ? 'default' : 'high-performance' }}
      onCreated={({ gl }) => {
        const el = gl.domElement
        const lost = (e: Event) => { e.preventDefault(); onLost() }
        el.addEventListener('webglcontextlost', lost)
        cleanup.current = () => el.removeEventListener('webglcontextlost', lost)
        gl.setClearColor(0x000000, 0)
      }}
    >
      <Rig master={master} />
      <Particles count={count} px={Math.min(typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1, dpr)} master={master} />
      <Hero lite={lite} master={master} />
    </Canvas>
  )
}
