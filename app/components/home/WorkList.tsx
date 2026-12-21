'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight } from 'lucide-react'
import { CLIENTS } from '../offers'

// Client list with a live-site preview that follows the cursor (desktop) or sits inline (touch).
export default function WorkList() {
  const [hover, setHover] = useState<number | null>(null)
  const card = useRef<HTMLDivElement>(null)
  const pos = useRef({ x: 0, y: 0, cx: 0, cy: 0, vx: 0 })
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  useEffect(() => {
    let raf = 0
    const loop = () => {
      const p = pos.current
      const nx = p.cx + (p.x - p.cx) * 0.14
      p.vx = nx - p.cx
      p.cx = nx
      p.cy += (p.y - p.cy) * 0.14
      if (card.current) card.current.style.transform = `translate3d(${p.cx + 28}px, ${p.cy - 150}px, 0) rotate(${Math.max(-8, Math.min(8, p.vx * 0.6))}deg)`
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className="work-list" onPointerMove={(e) => { pos.current.x = e.clientX; pos.current.y = e.clientY }} onPointerLeave={() => setHover(null)}>
      {CLIENTS.map((c, i) => (
        <div key={c.name} className="work-row gq-spot" style={{ ['--i' as string]: i }} onPointerEnter={(e) => { if (e.pointerType === 'mouse') { if (hover === null) { pos.current.cx = e.clientX; pos.current.cy = e.clientY } setHover(i) } }}>
          <img className="work-thumb" src={c.img} alt="" loading="lazy" width={960} height={600} />
          <span className="work-n">{String(i + 1).padStart(2, '0')}</span>
          <div className="work-main">
            <h3>{c.name}</h3>
            <p>{c.built}</p>
          </div>
          <div className="work-links">
            {c.study && <Link href={c.study}>Case study</Link>}
            <a href={c.url} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${c.name}`}>
              Visit <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      ))}
      {mounted && createPortal(<div ref={card} className={`work-preview ${hover !== null ? 'on' : ''}`} aria-hidden="true">
        {CLIENTS.map((c, i) => (
          <img key={c.name} src={c.img} alt="" className={i === hover ? 'on' : ''} loading="lazy" />
        ))}
        <span className="work-preview-bar"><i /><i /><i /></span>
      </div>, document.body)}
    </div>
  )
}
