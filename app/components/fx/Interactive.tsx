'use client'

import { useEffect, useRef } from 'react'

// Site-wide interaction layer: scroll reveals, a cursor light, magnetic buttons,
// cursor-tracking spotlight + tilt on cards. Pointer effects only on fine pointers.
export default function Interactive() {
  const glow = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = document.documentElement
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) } }),
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
    )
    const watch = () => document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => io.observe(el))
    watch()
    const mo = new MutationObserver(watch)
    mo.observe(document.body, { childList: true, subtree: true })

    const fine = window.matchMedia('(pointer: fine)').matches
    if (!fine || reduced) return () => { io.disconnect(); mo.disconnect() }

    root.classList.add('gq-fine')
    let mx = -999, my = -999, gx = -999, gy = -999, raf = 0
    const loop = () => {
      gx += (mx - gx) * 0.16; gy += (my - gy) * 0.16
      if (glow.current) glow.current.style.transform = `translate3d(${gx}px, ${gy}px, 0)`
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    const onMove = (e: PointerEvent) => {
      mx = e.clientX; my = e.clientY
      const t = e.target as Element | null
      const card = t?.closest<HTMLElement>('.gq-spot')
      if (card) {
        const r = card.getBoundingClientRect()
        const px = (e.clientX - r.left) / Math.max(r.width, 1), py = (e.clientY - r.top) / Math.max(r.height, 1)
        card.style.setProperty('--mx', `${px * 100}%`)
        card.style.setProperty('--my', `${py * 100}%`)
        if (card.classList.contains('gq-tilt')) card.style.setProperty('--rx', `${(0.5 - py) * 7}deg`), card.style.setProperty('--ry', `${(px - 0.5) * 9}deg`)
      }
      const btn = t?.closest<HTMLElement>('.gq-btn')
      document.querySelectorAll<HTMLElement>('.gq-btn.is-mag').forEach((b) => { if (b !== btn) { b.classList.remove('is-mag'); b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px') } })
      if (btn) {
        const r = btn.getBoundingClientRect()
        btn.classList.add('is-mag')
        btn.style.setProperty('--tx', `${(e.clientX - (r.left + r.width / 2)) * 0.22}px`)
        btn.style.setProperty('--ty', `${(e.clientY - (r.top + r.height / 2)) * 0.3}px`)
      }
      root.classList.toggle('gq-hover', !!t?.closest('a,button,input,select,textarea,.gq-spot'))
    }
    const onLeave = (e: PointerEvent) => {
      const card = (e.target as Element | null)?.closest?.<HTMLElement>('.gq-tilt')
      if (card) { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg') }
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerout', onLeave, { passive: true })
    return () => {
      io.disconnect(); mo.disconnect(); cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerout', onLeave)
      root.classList.remove('gq-fine')
    }
  }, [])

  return <div ref={glow} className="gq-cursor" aria-hidden="true" />
}
