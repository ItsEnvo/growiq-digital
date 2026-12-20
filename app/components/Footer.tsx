import Link from 'next/link'

const cols = [
  {
    label: 'Offers',
    links: [
      { label: 'AI Worker', href: '/services#worker' },
      { label: 'AI Team', href: '/services#team' },
      { label: 'Website + Care Plan', href: '/services#website' },
      { label: 'Pricing', href: '/pricing' },
    ],
  },
  {
    label: 'Company',
    links: [
      { label: 'Our work', href: '/#work' },
      { label: 'VSNY case study', href: '/case-studies/vsny-van-lines' },
      { label: 'Book a call', href: '/book' },
      { label: 'Contact', href: '/contact' },
    ],
  },
]

export default function Footer() {
  return (
    <footer style={{ position: 'relative', zIndex: 2, padding: '60px 24px 32px', borderTop: '1px solid rgba(255,255,255,.05)', background: 'rgba(3,5,8,.9)' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div className="footer-grid" style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr', gap: 40, marginBottom: 40 }}>
          <div>
            <Link href="/" style={{ display: 'inline-block', marginBottom: 16, fontSize: 18, fontWeight: 800, color: '#fff' }}>
              Grow<span className="gradient-text">IQ</span>
            </Link>
            <p style={{ fontSize: 14, color: 'rgba(205,218,255,.55)', lineHeight: 1.75, maxWidth: 360 }}>
              GrowIQ builds AI workers for small service businesses: the front desk, the follow-up, the admin, for a fraction of what it costs to hire a person.
            </p>
          </div>
          {cols.map(col => (
            <div key={col.label}>
              <div style={{ fontSize: 11, fontWeight: 800, color: 'rgba(205,218,255,.4)', letterSpacing: '.18em', textTransform: 'uppercase', marginBottom: 14 }}>{col.label}</div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {col.links.map(l => (
                  <li key={l.label}><Link href={l.href} style={{ fontSize: 14, color: 'rgba(205,218,255,.65)' }}>{l.label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p style={{ paddingTop: 24, borderTop: '1px solid rgba(255,255,255,.05)', fontSize: 12, color: 'rgba(205,218,255,.35)' }}>
          © 2026 GrowIQ Digital. All rights reserved.
        </p>
      </div>
      <style>{`@media(max-width:768px){.footer-grid{grid-template-columns:1fr !important;gap:32px !important}}`}</style>
    </footer>
  )
}
