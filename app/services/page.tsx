import Link from 'next/link'
import PageShell from '../components/PageShell'
import CTA from '../components/CTA'
import { OFFERS } from '../components/offers'

export const metadata = {
  title: 'Services | GrowIQ Digital',
  description:
    'AI Worker, AI Team, and Website + Care Plan. Custom AI built for small service businesses and larger teams, scoped on a call.',
}

const DETAIL: Record<string, { lead: string; points: string[] }> = {
  worker: {
    lead: 'An AI worker takes over a job you would otherwise hire for. We design it around how your business runs, then build it. It is a custom build scoped on a call, not an off-the-shelf product.',
    points: [
      'Answers inbound leads so nobody waits on a callback',
      'Follows up until each lead books or says no',
      'Books appointments onto your calendar',
      'Handles intake and admin, and keeps your CRM current',
      'Works where your leads arrive: phone, text, web chat, or Instagram and Facebook DMs, inbound only',
      'Your website and CRM are included in the build',
    ],
  },
  team: {
    lead: 'For larger businesses, one worker is not enough. An AI team is a set of agents across intake, sales, ops and support that hand work to each other. GrowIQ itself runs on a team of AI agents operating several businesses, which is the model we build inside your company.',
    points: [
      'Agents designed around your departments and your handoffs',
      'Work moves between agents the way it moves between people',
      'Built and scoped with your team on a call',
    ],
  },
  website: {
    lead: 'A conversion-focused website that captures every lead, with hosting, a CRM, maintenance and support handled for you. The care plan is included by default.',
    points: [
      'Conversion-focused design built for your offer',
      'Lead capture wired into a CRM your team works from',
      'Hosting, maintenance and support',
      'Delivered work today: see the VSNY Van Lines rebuild',
    ],
  },
}

export default function ServicesPage() {
  return (
    <PageShell>
      <main style={{ position: 'relative', zIndex: 2, padding: '140px 24px 40px' }}>
        <div style={{ maxWidth: 980, margin: '0 auto' }}>
          <div style={{ maxWidth: 680, marginBottom: 48 }}>
            <div className="gq-kicker">Services</div>
            <h1 className="gq-h">Three ways we <span className="gradient-text">take work off your plate.</span></h1>
            <p className="gq-p" style={{ marginTop: 20 }}>
              GrowIQ builds AI workers for small service businesses: the front desk, the follow-up, the admin, for a fraction of what it costs to hire a person.
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {OFFERS.map((o) => (
              <section key={o.id} id={o.id} className="gq-glass" style={{ padding: 32, scrollMarginTop: 100, borderColor: o.lead ? 'rgba(0,232,123,.4)' : undefined }}>
                <div className="svc-row" style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 32 }}>
                  <div>
                    {o.lead && <div className="gq-kicker" style={{ marginBottom: 10 }}>Lead offer</div>}
                    <h2 className="gq-h2" style={{ fontSize: 'clamp(26px, 3vw, 36px)' }}>{o.name}</h2>
                    <p style={{ fontSize: 13, color: 'rgba(205,218,255,.5)', marginTop: 6 }}>{o.audience}</p>
                    <p className="gq-p" style={{ marginTop: 16 }}>{DETAIL[o.id].lead}</p>
                    <div style={{ marginTop: 22 }}>
                      <div style={{ fontSize: 11, letterSpacing: '.2em', textTransform: 'uppercase', color: 'rgba(205,218,255,.45)', fontWeight: 700 }}>Starting at</div>
                      <div style={{ fontSize: 26, fontWeight: 800 }}>{o.setup} <span className="gradient-text">+ {o.monthly}</span></div>
                    </div>
                    <Link href="/book" className="gq-btn" style={{ marginTop: 22 }}>Book a call</Link>
                  </div>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {DETAIL[o.id].points.map((p) => (
                      <li key={p} style={{ fontSize: 15, color: 'rgba(205,218,255,.75)', paddingLeft: 18, position: 'relative', lineHeight: 1.6 }}>
                        <span style={{ position: 'absolute', left: 0, top: 10, width: 6, height: 6, borderRadius: 3, background: '#00e87b' }} />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            ))}
          </div>
        </div>
        <style>{`@media(max-width:820px){.svc-row{grid-template-columns:1fr !important;gap:20px !important}}`}</style>
      </main>
      <CTA />
    </PageShell>
  )
}
