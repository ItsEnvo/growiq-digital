'use client'

import { useEffect, useState } from 'react'

export default function ChapterRail({ labels }: { labels: string[] }) {
  const [active, setActive] = useState(0)
  useEffect(() => {
    const on = (e: Event) => setActive((e as CustomEvent<number>).detail)
    window.addEventListener('gq-stop', on)
    return () => window.removeEventListener('gq-stop', on)
  }, [])
  const go = (i: number) => {
    const el = document.querySelectorAll<HTMLElement>('section[data-stop]')[i]
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
  return (
    <nav className="rail" aria-label="Page chapters">
      {labels.map((l, i) => (
        <button key={l} onClick={() => go(i)} className={i === active ? 'on' : ''} aria-current={i === active ? 'step' : undefined}>
          <span className="rail-label">{l}</span>
          <span className="rail-dot" />
        </button>
      ))}
      <div className="rail-count">{String(active + 1).padStart(2, '0')} / {String(labels.length).padStart(2, '0')}</div>
    </nav>
  )
}
