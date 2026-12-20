import Link from 'next/link'
import PageShell from '../components/PageShell'
import OfferCards from '../components/OfferCards'
import CTA from '../components/CTA'

export const metadata = {
  title: 'Pricing | GrowIQ Digital',
  description:
    'Three offers, all starting prices. AI Worker from $2,500 setup + $997/mo. AI Team from $10,000 + $1,500/mo. Website + Care Plan from $1,500 + $197/mo. Scoped on a call.',
}

export default function PricingPage() {
  return (
    <PageShell>
      <main style={{ position: 'relative', zIndex: 2, padding: '140px 24px 40px' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto 48px' }}>
            <div className="gq-kicker">Pricing</div>
            <h1 className="gq-h">Priced against payroll, <span className="gradient-text">not software.</span></h1>
            <p className="gq-p" style={{ marginTop: 20 }}>
              A receptionist costs $3,500 to $4,500 a month, works 40 hours a week, and eventually quits. Every price below is a starting point. We set the final scope and price with you on a call.
            </p>
          </div>
          <OfferCards />
          <p style={{ textAlign: 'center', marginTop: 28, fontSize: 14, color: 'rgba(205,218,255,.5)' }}>
            Not sure which fits? <Link href="/book" style={{ color: '#00e87b', textDecoration: 'underline' }}>Book a call</Link> and we will tell you.
          </p>
        </div>
      </main>
      <CTA />
    </PageShell>
  )
}
