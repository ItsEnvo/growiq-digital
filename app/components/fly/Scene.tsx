'use client'

import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { fly } from './store'

const GREEN = new THREE.Color('#00e87b')
const CYAN = new THREE.Color('#00b4d8')
const DIM = new THREE.Color('#5b6b8a')

const N = 11 // stations; matches the stops on the home page
const GAP = 14
const station = (i: number) => new THREE.Vector3(Math.sin(i * 0.9) * 2.2, Math.cos(i * 0.7) * 0.8, -i * GAP)

// Deterministic pseudo-random so SSR-free client renders are stable between mounts.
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

const vert = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uPx;
  uniform float uSize;
  varying float vAlpha;
  varying float vSeed;
  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.2 + aSeed * 6.2831) * 0.35;
    p.y += cos(uTime * 0.17 + aSeed * 12.566) * 0.35;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float d = max(-mv.z, 0.5);
    gl_PointSize = clamp(uSize * uPx * (9.0 / d), 1.0, 22.0 * uPx);
    vAlpha = clamp(1.0 - d / 70.0, 0.0, 1.0) * clamp((d - 0.5) / 2.5, 0.0, 1.0);
    vSeed = aSeed;
    gl_Position = projectionMatrix * mv;
  }
`
const frag = /* glsl */ `
  varying float vAlpha;
  varying float vSeed;
  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float r = clamp(length(c) * 2.0, 0.0, 1.0);
    float a = (1.0 - r) * (1.0 - r);
    vec3 col = mix(vec3(0.0, 0.91, 0.48), vec3(0.0, 0.71, 0.85), clamp(vSeed, 0.0, 1.0));
    gl_FragColor = vec4(col, a * vAlpha * 0.9);
  }
`

function Particles({ count, px }: { count: number; px: number }) {
  const mat = useRef<THREE.ShaderMaterial>(null)
  const { positions, seeds } = useMemo(() => {
    const r = rng(7)
    const pos = new Float32Array(count * 3)
    const sd = new Float32Array(count)
    const depth = (N - 1) * GAP + 50
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (r() - 0.5) * 34
      pos[i * 3 + 1] = (r() - 0.5) * 20
      pos[i * 3 + 2] = 14 - r() * depth
      sd[i] = r()
    }
    return { positions: pos, seeds: sd }
  }, [count])
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPx: { value: px }, uSize: { value: 1.6 } }), [px])

  useFrame((state) => {
    if (mat.current) mat.current.uniforms.uTime.value = state.clock.elapsedTime % 600
  })

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={mat}
        vertexShader={vert}
        fragmentShader={frag}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

// A wireframe or solid mesh that remembers its resting opacity so the station can glow when in focus.
function M({ geo, color = GREEN, opacity = 0.5, wire = true, position, rotation, scale }: {
  geo: THREE.BufferGeometry
  color?: THREE.Color
  opacity?: number
  wire?: boolean
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: number | [number, number, number]
}) {
  return (
    <mesh geometry={geo} position={position} rotation={rotation} scale={scale} userData={{ base: opacity }}>
      <meshBasicMaterial color={color} wireframe={wire} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  )
}

type Spin = { ref: React.RefObject<THREE.Object3D | null>; axis: 'x' | 'y' | 'z'; speed: number }

function Station({ i, spins, children }: { i: number; spins?: Spin[]; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null)
  const p = useMemo(() => station(i), [i])
  useFrame((_, dt) => {
    const grp = g.current
    if (!grp) return
    const d = i - fly.s
    const dist = Math.abs(d)
    grp.visible = d > -0.65 && d < 2.6
    if (!grp.visible) return
    const e = Math.max(0, 1 - dist)
    const k = (0.35 + 0.65 * e) * (d < 0 ? Math.max(0, 1 + d * 1.5) : 1)
    grp.scale.setScalar(0.85 + 0.15 * e)
    grp.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.isMesh && m.userData.base !== undefined) (m.material as THREE.MeshBasicMaterial).opacity = m.userData.base * k
    })
    const step = Math.min(dt, 0.05)
    spins?.forEach((s) => {
      const t = s.ref.current
      if (t) t.rotation[s.axis] += s.speed * step
    })
  })
  return <group ref={g} position={p}>{children}</group>
}

const ico = (r: number, d = 1) => new THREE.IcosahedronGeometry(r, d)
const torus = (r: number, t: number, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, 8, 64, arc)

function S0() {
  const a = useRef<THREE.Mesh>(null)
  const b = useRef<THREE.Mesh>(null)
  const geos = useMemo(() => ({ core: ico(1.5, 1), glow: new THREE.SphereGeometry(0.55, 24, 24), ring: torus(2.6, 0.012) }), [])
  return (
    <Station i={0} spins={[{ ref: a, axis: 'y', speed: 0.18 }, { ref: b, axis: 'z', speed: 0.25 }]}>
      <mesh ref={a}><primitive object={geos.core} attach="geometry" /><meshBasicMaterial color={GREEN} wireframe transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
      <M geo={geos.glow} color={CYAN} opacity={0.5} wire={false} />
      <group rotation={[1.2, 0, 0]}><mesh ref={b}><primitive object={geos.ring} attach="geometry" /><meshBasicMaterial color={CYAN} transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh></group>
    </Station>
  )
}

function S1() {
  const a = useRef<THREE.Mesh>(null)
  const geos = useMemo(() => ({ o: new THREE.OctahedronGeometry(1.3, 0), arc: torus(2.4, 0.015, 4.4) }), [])
  return (
    <Station i={1} spins={[{ ref: a, axis: 'y', speed: 0.08 }]}>
      <mesh ref={a} userData={{ base: 0.5 }}><primitive object={geos.o} attach="geometry" /><meshBasicMaterial color={DIM} wireframe transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
      <M geo={geos.arc} color={DIM} opacity={0.6} wire={false} rotation={[0.3, 0, 0.6]} />
    </Station>
  )
}

function S2() {
  const a = useRef<THREE.Mesh>(null)
  const b = useRef<THREE.Mesh>(null)
  const c = useRef<THREE.Mesh>(null)
  const geos = useMemo(() => ({ core: new THREE.SphereGeometry(0.9, 32, 32), shell: ico(1.5, 2), r1: torus(2.3, 0.02), r2: torus(3, 0.015) }), [])
  return (
    <Station i={2} spins={[{ ref: a, axis: 'y', speed: 0.3 }, { ref: b, axis: 'x', speed: 0.4 }, { ref: c, axis: 'y', speed: -0.3 }]}>
      <M geo={geos.core} color={GREEN} opacity={0.35} wire={false} />
      <mesh ref={a} userData={{ base: 0.4 }}><primitive object={geos.shell} attach="geometry" /><meshBasicMaterial color={CYAN} wireframe transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
      <mesh ref={b} userData={{ base: 0.7 }}><primitive object={geos.r1} attach="geometry" /><meshBasicMaterial color={GREEN} transparent opacity={0.7} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
      <mesh ref={c} rotation={[0.9, 0, 0]} userData={{ base: 0.6 }}><primitive object={geos.r2} attach="geometry" /><meshBasicMaterial color={CYAN} transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
    </Station>
  )
}

function S3() {
  const orbit = useRef<THREE.Group>(null)
  const geos = useMemo(() => ({ core: new THREE.SphereGeometry(0.6, 24, 24), sat: new THREE.SphereGeometry(0.28, 16, 16), ring: torus(2.5, 0.012) }), [])
  return (
    <Station i={3} spins={[{ ref: orbit, axis: 'y', speed: 0.35 }]}>
      <M geo={geos.core} color={GREEN} opacity={0.5} wire={false} />
      <group ref={orbit}>
        {[0, 1, 2, 3].map((k) => {
          const a = (k / 4) * Math.PI * 2
          return <M key={k} geo={geos.sat} color={k % 2 ? CYAN : GREEN} opacity={0.8} wire={false} position={[Math.cos(a) * 2.5, 0, Math.sin(a) * 2.5]} />
        })}
        <M geo={geos.ring} color={CYAN} opacity={0.35} wire={false} rotation={[Math.PI / 2, 0, 0]} />
      </group>
    </Station>
  )
}

function S4() {
  const grp = useRef<THREE.Group>(null)
  const { pts, lines, geo, sat } = useMemo(() => {
    const r = rng(21)
    const pts: THREE.Vector3[] = []
    for (let k = 0; k < 9; k++) {
      const u = r() * 2 - 1
      const th = r() * Math.PI * 2
      const rad = 1.6 + r() * 1.2
      const s = Math.sqrt(Math.max(0, 1 - u * u))
      pts.push(new THREE.Vector3(Math.cos(th) * s * rad, u * rad * 0.8, Math.sin(th) * s * rad))
    }
    const v: number[] = []
    pts.forEach((a, ia) => pts.forEach((b, ib) => { if (ib > ia && a.distanceTo(b) < 2.9) v.push(a.x, a.y, a.z, b.x, b.y, b.z) }))
    const lg = new THREE.BufferGeometry()
    lg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
    return { pts, lines: lg, geo: new THREE.SphereGeometry(0.2, 14, 14), sat: new THREE.SphereGeometry(0.42, 18, 18) }
  }, [])
  return (
    <Station i={4} spins={[{ ref: grp, axis: 'y', speed: 0.12 }]}>
      <group ref={grp}>
        <lineSegments geometry={lines}><lineBasicMaterial color={CYAN} transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} /></lineSegments>
        {pts.map((p, k) => <M key={k} geo={k === 0 ? sat : geo} color={k % 3 ? GREEN : CYAN} opacity={0.85} wire={false} position={[p.x, p.y, p.z]} />)}
      </group>
    </Station>
  )
}

function S5() {
  const grp = useRef<THREE.Group>(null)
  const geos = useMemo(() => ({ p: new THREE.PlaneGeometry(4.2, 2.7, 6, 4), bar: new THREE.PlaneGeometry(4.2, 0.35) }), [])
  return (
    <Station i={5} spins={[{ ref: grp, axis: 'y', speed: 0.05 }]}>
      <group ref={grp} rotation={[0.05, -0.5, 0]}>
        <M geo={geos.p} color={CYAN} opacity={0.35} position={[0, 0, -1]} />
        <M geo={geos.p} color={GREEN} opacity={0.45} position={[0, 0, 0]} />
        <M geo={geos.bar} color={GREEN} opacity={0.35} wire={false} position={[0, 1.15, 0.01]} />
        <M geo={geos.p} color={CYAN} opacity={0.35} position={[0, 0, 1]} />
      </group>
    </Station>
  )
}

function S6() {
  const grp = useRef<THREE.Group>(null)
  const geos = useMemo(() => ({ a: new THREE.BoxGeometry(1, 1.6, 1), b: new THREE.BoxGeometry(1, 2.6, 1), c: new THREE.BoxGeometry(1, 3.8, 1) }), [])
  return (
    <Station i={6} spins={[{ ref: grp, axis: 'y', speed: 0.1 }]}>
      <group ref={grp}>
        <M geo={geos.a} color={CYAN} opacity={0.6} position={[-2, -1.1, 0]} />
        <M geo={geos.b} color={GREEN} opacity={0.6} position={[0, -0.6, 0]} />
        <M geo={geos.c} color={CYAN} opacity={0.6} position={[2, 0, 0]} />
      </group>
    </Station>
  )
}

function S7() {
  const grp = useRef<THREE.Group>(null)
  const geo = useMemo(() => new THREE.BoxGeometry(0.9, 0.9, 0.9), [])
  return (
    <Station i={7} spins={[{ ref: grp, axis: 'y', speed: 0.25 }]}>
      <group ref={grp}>
        {[0, 1, 2, 3, 4].map((k) => {
          const a = (k / 5) * Math.PI * 2
          return <M key={k} geo={geo} color={k % 2 ? CYAN : GREEN} opacity={0.7} position={[Math.cos(a) * 2.6, 0, Math.sin(a) * 2.6]} rotation={[0.4, a, 0.2]} />
        })}
      </group>
    </Station>
  )
}

function S8() {
  const geo = useMemo(() => torus(2.2, 0.03), [])
  return (
    <Station i={8}>
      {[0, 1, 2].map((k) => <M key={k} geo={geo} color={k === 1 ? GREEN : CYAN} opacity={0.7} wire={false} position={[0, 0, -k * 2.4]} scale={1 - k * 0.12} />)}
    </Station>
  )
}

function S9() {
  const a = useRef<THREE.Mesh>(null)
  const geo = useMemo(() => ico(1.4, 1), [])
  return (
    <Station i={9} spins={[{ ref: a, axis: 'y', speed: 0.1 }]}>
      <mesh ref={a} userData={{ base: 0.4 }}><primitive object={geo} attach="geometry" /><meshBasicMaterial color={CYAN} wireframe transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
    </Station>
  )
}

function S10() {
  const geos = useMemo(() => ({ ring: torus(1, 0.02), core: new THREE.SphereGeometry(0.7, 28, 28) }), [])
  return (
    <Station i={10}>
      <M geo={geos.core} color={GREEN} opacity={0.5} wire={false} />
      {[1.4, 2.2, 3.1, 4.2, 5.6].map((r, k) => <M key={k} geo={geos.ring} color={k % 2 ? CYAN : GREEN} opacity={0.65 - k * 0.07} wire={false} scale={r} position={[0, 0, -k * 0.6]} />)}
    </Station>
  )
}

// Per-stop framing. Stops with full-width content (offers, work, FAQ, close) keep the subject small and
// centered behind the copy; the others push it to the right (desktop) or up (phone).
const WIDE_STOP = [0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1]
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

function Rig() {
  const { camera, size } = useThree()
  const cur = useRef(0)
  const { look, railGeo } = useMemo(() => {
    const lp: THREE.Vector3[] = []
    for (let i = 0; i < N; i++) lp.push(station(i))
    const look = new THREE.CatmullRomCurve3(lp)
    const railGeo = new THREE.BufferGeometry().setFromPoints(look.getPoints(300))
    return { look, railGeo }
  }, [])
  const tmp = useMemo(() => ({ l: new THREE.Vector3() }), [])

  useFrame((_, dt) => {
    const target = Math.min(Math.max(fly.s, 0), N - 1)
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 4)
    cur.current += (target - cur.current) * k
    const s = cur.current
    look.getPoint(Math.min(Math.max(s / (N - 1), 0), 1), tmp.l)

    const i0 = Math.min(Math.floor(s), N - 1)
    const i1 = Math.min(i0 + 1, N - 1)
    const f = s - i0
    const w = lerp(WIDE_STOP[i0], WIDE_STOP[i1], f)
    const landscape = size.width / Math.max(size.height, 1) > 1.15
    const ambient = fly.stops === 0
    const dist = ambient ? 24 : landscape ? lerp(8.5, 18, w) : lerp(13, 22, w)
    const side = ambient ? (landscape ? 10 : 0) : landscape ? lerp(3.1, 0, w) : 0
    const lift = landscape || ambient ? 0 : lerp(3.4, 0, w)

    camera.position.set(tmp.l.x - side, tmp.l.y + 0.25, tmp.l.z + dist)
    camera.lookAt(tmp.l.x - side, tmp.l.y - lift, tmp.l.z)
  })

  const rail = useMemo(
    () => new THREE.Line(railGeo, new THREE.LineBasicMaterial({ color: CYAN, transparent: true, opacity: 0.12, depthWrite: false })),
    [railGeo],
  )
  return <primitive object={rail} />
}

export default function Scene({ lite, onLost }: { lite: boolean; onLost: () => void }) {
  const dpr = lite ? 1.5 : 1.75
  const count = lite ? 900 : 2600
  const cleanup = useRef<(() => void) | null>(null)
  useEffect(() => () => cleanup.current?.(), [])

  return (
    <Canvas
      dpr={[1, dpr]}
      camera={{ fov: 55, near: 0.1, far: 200, position: [0, 0, 10] }}
      gl={{ antialias: false, alpha: true, powerPreference: lite ? 'default' : 'high-performance' }}
      onCreated={({ gl }) => {
        const el = gl.domElement
        const lost = (e: Event) => { e.preventDefault(); onLost() }
        el.addEventListener('webglcontextlost', lost)
        cleanup.current = () => el.removeEventListener('webglcontextlost', lost)
        gl.setClearColor(0x000000, 0)
      }}
    >
      <Rig />
      <Particles count={count} px={Math.min(typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1, dpr)} />
      <S0 /><S1 /><S2 /><S3 /><S4 /><S5 /><S6 /><S7 /><S8 /><S9 /><S10 />
    </Canvas>
  )
}
