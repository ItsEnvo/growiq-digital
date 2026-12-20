'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export const FAQS = [
  { q: 'Who is GrowIQ for?', a: 'Service businesses that get customers by phone or form and have the capacity to take more work. We work by business shape, not by industry. If the owner is still doing admin personally, or paying someone to, an AI worker is likely worth a conversation.' },
  { q: 'Is the AI worker a ready-made product?', a: 'No. Each AI worker is a custom build for your business, scoped with you on a call. We agree what job it does, where your leads arrive and how it hands off to your team before anything is built.' },
  { q: 'What does an AI worker do?', a: 'It takes on a job you would otherwise hire for: answering inbound leads, following up until they book or say no, booking appointments, and handling intake and admin. Your website and CRM are included in the delivery.' },
  { q: 'Which channels does it work on?', a: 'Phone, text, web chat, and Instagram and Facebook DMs. We choose the channels where your leads already show up. It only replies to people who contact you. It does not cold-message strangers.' },
  { q: 'What does it cost?', a: 'AI Worker starts at $2,500 setup plus $997 a month. AI Team starts at $10,000 for the build plus $1,500 a month. Website + Care Plan starts at $1,500 plus $197 a month. Final pricing is set after we scope the work on a call.' },
  { q: 'What is the difference between an AI Worker and an AI Team?', a: 'An AI Worker is one custom AI doing one job, built for businesses with 1 to 20 employees. An AI Team is a coordinated set of agents across intake, sales, ops and support that hand work to each other, built for larger businesses or several departments.' },
  { q: 'What does the Website + Care Plan include?', a: 'A conversion-focused website, lead capture wired into a CRM, hosting, maintenance and support. The care plan is included by default.' },
  { q: 'Do I have to be technical?', a: 'No. We design it, build it and hand it over working. You tell us how your business runs.' },
]

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: 36 }}>
        <div className="gq-kicker">FAQ</div>
        <h2 className="gq-h2">Common <span className="gradient-text">questions</span></h2>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {FAQS.map((f, i) => (
          <div key={f.q} className="gq-glass" style={{ overflow: 'hidden', borderRadius: 16 }}>
            <button
              onClick={() => setOpen(open === i ? null : i)}
              aria-expanded={open === i}
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '18px 22px', textAlign: 'left', color: '#fff', fontSize: 16, fontWeight: 600 }}
            >
              {f.q}
              <ChevronDown size={18} aria-hidden="true" style={{ flexShrink: 0, transition: 'transform .3s', transform: open === i ? 'rotate(180deg)' : 'none', color: 'rgba(0,232,123,.8)' }} />
            </button>
            {open === i && <p style={{ padding: '0 22px 20px', fontSize: 15, lineHeight: 1.75, color: 'rgba(205,218,255,.7)' }}>{f.a}</p>}
          </div>
        ))}
      </div>
    </div>
  )
}
