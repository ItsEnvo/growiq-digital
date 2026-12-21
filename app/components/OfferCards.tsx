import Link from 'next/link'
import { Check } from 'lucide-react'
import { OFFERS } from './offers'

export default function OfferCards({ detail = false }: { detail?: boolean }) {
  return (
    <div className="offer-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
      {OFFERS.map((o) => (
        <article
          key={o.id}
          id={detail ? o.id : undefined}
          className="gq-glass gq-spot gq-tilt offer-card"
          style={{
            padding: 28, display: 'flex', flexDirection: 'column', scrollMarginTop: 100,
            borderColor: o.lead ? 'rgba(0,232,123,.4)' : undefined,
            boxShadow: o.lead ? '0 0 60px rgba(0,232,123,.10)' : undefined,
          }}
        >
          {o.lead && <div className="gq-kicker" style={{ marginBottom: 10 }}>Lead offer</div>}
          <h3 className="serif" style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.15 }}>{o.name}</h3>
          <p style={{ fontSize: 13, color: 'rgba(205,218,255,.5)', marginTop: 6 }}>{o.audience}</p>
          <div style={{ marginTop: 22 }}>
            <div style={{ fontSize: 11, letterSpacing: '.2em', textTransform: 'uppercase', color: 'rgba(205,218,255,.45)', fontWeight: 700 }}>Starting at</div>
            <div style={{ fontSize: 30, fontWeight: 800, marginTop: 2 }}>{o.setup}</div>
            <div className="gradient-text" style={{ fontSize: 20, fontWeight: 800 }}>+ {o.monthly}</div>
          </div>
          <p style={{ fontSize: 15, color: 'rgba(205,218,255,.75)', marginTop: 18, lineHeight: 1.65 }}>{o.summary}</p>
          <ul style={{ listStyle: 'none', marginTop: 16, display: 'flex', flexDirection: 'column', gap: 9, flex: 1 }}>
            {o.includes.map((t) => (
              <li key={t} style={{ display: 'flex', gap: 10, fontSize: 14, color: 'rgba(205,218,255,.7)', lineHeight: 1.55 }}>
                <Check size={16} style={{ color: '#00e87b', flexShrink: 0, marginTop: 3 }} aria-hidden="true" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <Link href="/book" className={o.lead ? 'gq-btn' : 'gq-btn gq-btn-ghost'} style={{ marginTop: 24, justifyContent: 'center' }}>
            Book a call
          </Link>
        </article>
      ))}
      <style>{`@media(max-width:900px){.offer-grid{grid-template-columns:1fr !important}}`}</style>
    </div>
  )
}
