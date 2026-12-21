'use client'

import { useEffect, useRef, useState } from 'react'

const fmt = (n: number) => '$' + Math.round(n).toLocaleString('en-US')

function useCount(target: number) {
  const [v, setV] = useState(target)
  const cur = useRef(target)
  useEffect(() => {
    let raf = 0
    const tick = () => {
      cur.current += (target - cur.current) * 0.18
      if (Math.abs(target - cur.current) < 1) cur.current = target
      setV(cur.current)
      if (cur.current !== target) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target])
  return v
}

function Slider({ label, value, min, max, step, onChange, show }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; show: string }) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <label className="lm-row">
      <span className="lm-label">{label}<b>{show}</b></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} style={{ ['--pct' as string]: `${pct}%` }} />
    </label>
  )
}

export default function LeadMath() {
  const [missed, setMissed] = useState(8)
  const [value, setValue] = useState(800)
  const [rate, setRate] = useState(30)
  const monthly = missed * 4.33 * (rate / 100) * value
  const shown = useCount(monthly)

  return (
    <div className="gq-glass gq-spot lm" data-no-pulse>
      <div className="lm-head">
        <span className="gq-chip">Run your own numbers</span>
      </div>
      <Slider label="Calls and messages that go unanswered each week" value={missed} min={1} max={40} step={1} onChange={setMissed} show={String(missed)} />
      <Slider label="Average value of a job" value={value} min={200} max={10000} step={100} onChange={setValue} show={fmt(value)} />
      <Slider label="How many of those would have booked" value={rate} min={10} max={60} step={5} onChange={setRate} show={`${rate}%`} />
      <div className="lm-out">
        <div className="lm-num">{fmt(shown)}<span>/mo</span></div>
        <p>in work that goes to whoever answered first.</p>
      </div>
      <p className="lm-foot">An estimate from your inputs, not a promise of results. An AI worker starts at $997/mo.</p>
    </div>
  )
}
