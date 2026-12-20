import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export default function CTA() {
  return (
    <section style={{ position: 'relative', zIndex: 2, padding: '120px 24px', textAlign: 'center' }}>
      <div className="gq-glass" style={{ maxWidth: 720, margin: '0 auto', padding: '48px 28px' }}>
        <h2 className="gq-h2">Tell us the job. <span className="gradient-text">We will scope the build.</span></h2>
        <p className="gq-p" style={{ margin: '18px auto 30px', maxWidth: 520 }}>
          A short call to look at how your business runs, what you would otherwise hire for, and whether GrowIQ is the right fit.
        </p>
        <Link href="/book" className="gq-btn">Book a call <ArrowRight size={18} aria-hidden="true" /></Link>
      </div>
    </section>
  )
}
