'use client'

import { useEffect, useRef, useState } from 'react'

const SCRIPT: { from: 'lead' | 'ai'; text: string }[] = [
  { from: 'lead', text: 'Hi, water is leaking under my kitchen sink. Can someone come out?' },
  { from: 'ai', text: 'Sorry to hear that. Yes, we can help. Is it a slow drip, or is water pooling on the floor?' },
  { from: 'lead', text: 'Slow drip. I put a bucket under it.' },
  { from: 'ai', text: 'Good call. I have tomorrow 8 to 10 AM or 1 to 3 PM. Which works better?' },
  { from: 'lead', text: '8 to 10 please' },
  { from: 'ai', text: 'You are booked for tomorrow, 8 to 10 AM. You will get a text when the technician is on the way.' },
]

export default function Conversation() {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(0)
  const [typing, setTyping] = useState(false)
  const [run, setRun] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) { setShown(SCRIPT.length); return }
    let timers: number[] = []
    const play = () => {
      timers.forEach(clearTimeout); timers = []
      setShown(0)
      let t = 400
      SCRIPT.forEach((m, i) => {
        if (m.from === 'ai') { timers.push(window.setTimeout(() => setTyping(true), t)); t += 1100 }
        timers.push(window.setTimeout(() => { setTyping(false); setShown(i + 1) }, t))
        t += m.from === 'ai' ? 900 : 1000
      })
    }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { play(); io.disconnect() } }, { threshold: 0.4 })
    io.observe(el)
    return () => { io.disconnect(); timers.forEach(clearTimeout) }
  }, [run])

  const done = shown >= SCRIPT.length
  return (
    <div ref={ref} className="convo gq-glass" data-no-pulse>
      <div className="convo-top">
        <span className="convo-dot" /> <span>New lead · 9:42 PM</span>
        <span className="gq-chip" style={{ marginLeft: 'auto' }}>Illustration</span>
      </div>
      <div className="convo-body" aria-live="polite">
        {SCRIPT.slice(0, shown).map((m, i) => (
          <div key={i} className={`bub bub-${m.from}`}>{m.text}</div>
        ))}
        {typing && <div className="bub bub-ai bub-typing"><i /><i /><i /></div>}
      </div>
      <div className={`convo-foot ${done ? 'on' : ''}`}>
        <span className="tag">Booked · Tomorrow 8-10 AM</span>
        <span className="tag">Added to CRM</span>
        {done && <button className="convo-replay" onClick={() => setRun((r) => r + 1)}>Replay</button>}
      </div>
      <p className="convo-note">Example of how a custom AI worker could handle an after-hours lead. Every build is scoped to your business.</p>
    </div>
  )
}
