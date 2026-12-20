'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { fly } from './store'

const Scene = dynamic(() => import('./Scene'), { ssr: false })

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

// Fixed full-screen backdrop. The CSS look renders immediately; the 3D scene mounts after
// first paint and only when motion is allowed and WebGL works.
export default function Backdrop() {
  const [mode, setMode] = useState<null | { lite: boolean }>(null)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const lite =
      window.matchMedia('(max-width: 820px)').matches ||
      (navigator.hardwareConcurrency || 8) <= 4 ||
      ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4

    let raf = 0
    const update = () => {
      raf = 0
      const stops = Array.from(document.querySelectorAll<HTMLElement>('[data-stop]'))
      const vh = window.innerHeight
      fly.stops = stops.length
      if (stops.length === 0) {
        const max = document.documentElement.scrollHeight - vh
        // Pages without stops hold on the wide-framed closing stations so the 3D sits behind the copy.
        fly.s = 9 + (max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0)
        return
      }
      // distance of each stop's center from the viewport center; the camera sits between
      // the two stops that straddle the viewport center.
      const d = stops.map((el) => {
        const r = el.getBoundingClientRect()
        return r.top + r.height / 2 - vh / 2
      })
      let s = stops.length - 1
      if (d[0] >= 0) s = 0
      else {
        for (let i = 1; i < d.length; i++) {
          if (d[i] >= 0) {
            const span = d[i] - d[i - 1]
            s = i - 1 + (span > 1 ? -d[i - 1] / span : 0)
            break
          }
        }
      }
      fly.s = s
      stops.forEach((el, i) => {
        const dist = Math.abs(d[i]) / (vh * 0.62)
        const inner = el.firstElementChild as HTMLElement | null
        if (inner) inner.style.setProperty('--p', reduced ? '1' : String(Math.max(0, 1 - dist * dist)))
      })
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    let t = 0
    if (!reduced && hasWebGL()) {
      t = window.setTimeout(() => setMode({ lite }), 150)
    }
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
      clearTimeout(t)
    }
  }, [])

  return (
    <div className="gq-backdrop" aria-hidden="true">
      {mode && <Scene lite={mode.lite} onLost={() => setMode(null)} />}
    </div>
  )
}
