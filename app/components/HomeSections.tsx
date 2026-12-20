import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Phone, MessageSquare, CalendarCheck, ClipboardList } from 'lucide-react'
import Stop from './Stop'
import OfferCards from './OfferCards'
import FAQ from './FAQ'
import { CLIENTS, OFFERS } from './offers'

const worker = OFFERS[0]
const team = OFFERS[1]
const website = OFFERS[2]

export default function HomeSections() {
  return (
    <main>
      {/* 0 Hero */}
      <Stop>
        <div className="gq-copy gq-in">
          <div className="gq-kicker">GrowIQ Digital</div>
          <h1 className="gq-h">An AI worker for the job you would <span className="gradient-text">otherwise hire for.</span></h1>
          <p className="gq-p" style={{ marginTop: 22 }}>
            GrowIQ builds AI workers for small service businesses: the front desk, the follow-up, the admin, for a fraction of what it costs to hire a person.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 32 }}>
            <Link href="/book" className="gq-btn">Book a call <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link href="/pricing" className="gq-btn gq-btn-ghost">See pricing</Link>
          </div>
          <p style={{ marginTop: 40, fontSize: 12, letterSpacing: '.2em', textTransform: 'uppercase', color: 'rgba(205,218,255,.4)' }}>Scroll to fly through</p>
        </div>
      </Stop>

      {/* 1 Payroll */}
      <Stop>
        <div className="gq-copy">
          <div className="gq-kicker">The math</div>
          <h2 className="gq-h2">Priced against payroll, <span className="gradient-text">not software.</span></h2>
          <p className="gq-p" style={{ marginTop: 18 }}>
            A receptionist costs $3,500 to $4,500 a month. She works 40 hours a week, and eventually quits.
          </p>
          <p className="gq-p" style={{ marginTop: 14 }}>
            An AI worker is built to cover the same job, and it starts at {worker.setup.replace(' setup', '')} to build and {worker.monthly} to run.
          </p>
        </div>
      </Stop>

      {/* 2 AI Worker */}
      <Stop>
        <div className="gq-copy">
          <div className="gq-kicker">Offer 1 · AI Worker</div>
          <h2 className="gq-h2">One custom AI, <span className="gradient-text">one real job.</span></h2>
          <p className="gq-p" style={{ marginTop: 18 }}>
            For businesses with 1 to 20 employees. We build an AI that does the work you would otherwise hire someone for, designed around how your business actually runs. Your website and CRM come with it.
          </p>
          <p className="gq-p" style={{ marginTop: 14 }}>
            It is a custom build, scoped with you on a call. Not a template.
          </p>
          <div style={{ marginTop: 26 }}>
            <div style={{ fontSize: 11, letterSpacing: '.2em', textTransform: 'uppercase', color: 'rgba(205,218,255,.45)', fontWeight: 700 }}>Starting at</div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>{worker.setup} <span className="gradient-text">+ {worker.monthly}</span></div>
          </div>
        </div>
      </Stop>

      {/* 3 Jobs and channels */}
      <Stop>
        <div className="gq-copy">
          <div className="gq-kicker">What it takes off your plate</div>
          <h2 className="gq-h2">The front desk, the follow-up, <span className="gradient-text">the admin.</span></h2>
          <ul style={{ listStyle: 'none', marginTop: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              [Phone, 'Answers inbound leads', 'Every person who reaches out gets a reply.'],
              [MessageSquare, 'Follows up until they book or say no', 'No lead goes quiet because someone got busy.'],
              [CalendarCheck, 'Books appointments', 'Straight onto your calendar.'],
              [ClipboardList, 'Handles intake and admin', 'Details captured and organized in your CRM.'],
            ].map(([Icon, t, d]) => {
              const I = Icon as typeof Phone
              return (
                <li key={t as string} style={{ display: 'flex', gap: 14 }}>
                  <I size={20} aria-hidden="true" style={{ color: '#00e87b', flexShrink: 0, marginTop: 4 }} />
                  <div><div style={{ fontWeight: 700 }}>{t as string}</div><div style={{ fontSize: 14, color: 'rgba(205,218,255,.6)' }}>{d as string}</div></div>
                </li>
              )
            })}
          </ul>
          <p style={{ marginTop: 22, fontSize: 14, lineHeight: 1.7, color: 'rgba(205,218,255,.55)' }}>
            Channels are a choice inside the build: phone, text, web chat, or Instagram and Facebook DMs, wherever your leads already arrive. It answers people who contact you. It never cold-messages strangers.
          </p>
        </div>
      </Stop>

      {/* 4 AI Team */}
      <Stop>
        <div className="gq-copy">
          <div className="gq-kicker">Offer 2 · AI Team</div>
          <h2 className="gq-h2">A whole department <span className="gradient-text">that hands work off.</span></h2>
          <p className="gq-p" style={{ marginTop: 18 }}>
            For businesses with 20+ employees or several departments. Coordinated agents across intake, sales, ops and support, passing work to each other the way people do.
          </p>
          <p className="gq-p" style={{ marginTop: 14 }}>
            GrowIQ itself runs on a team of AI agents that operate several businesses at once. That is the system we build inside your company.
          </p>
          <div style={{ marginTop: 26 }}>
            <div style={{ fontSize: 11, letterSpacing: '.2em', textTransform: 'uppercase', color: 'rgba(205,218,255,.45)', fontWeight: 700 }}>Starting at</div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>{team.setup} <span className="gradient-text">+ {team.monthly}</span></div>
          </div>
        </div>
      </Stop>

      {/* 5 Website + Care Plan */}
      <Stop>
        <div className="gq-copy">
          <div className="gq-kicker">Offer 3 · Website + Care Plan</div>
          <h2 className="gq-h2">A site built to <span className="gradient-text">capture the lead.</span></h2>
          <p className="gq-p" style={{ marginTop: 18 }}>
            A conversion-focused website with lead capture, hosting, a CRM, and ongoing maintenance and support. We build it, run it, and keep it current.
          </p>
          <p className="gq-p" style={{ marginTop: 14 }}>
            This is delivered work today. See how we rebuilt <Link href="/case-studies/vsny-van-lines" style={{ color: '#00e87b', textDecoration: 'underline' }}>VSNY Van Lines</Link>.
          </p>
          <div style={{ marginTop: 26 }}>
            <div style={{ fontSize: 11, letterSpacing: '.2em', textTransform: 'uppercase', color: 'rgba(205,218,255,.45)', fontWeight: 700 }}>Starting at</div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>{website.setup} <span className="gradient-text">+ {website.monthly}</span></div>
          </div>
        </div>
      </Stop>

      {/* 6 Offers */}
      <Stop id="offers" align="center">
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div className="gq-kicker">Three offers</div>
          <h2 className="gq-h2">Pick the one that <span className="gradient-text">fits the job.</span></h2>
          <p className="gq-p" style={{ marginTop: 12 }}>Starting prices. Final scope and price are set on a call.</p>
        </div>
        <OfferCards />
      </Stop>

      {/* 7 Work */}
      <Stop id="work">
        <div style={{ width: '100%' }}>
          <div style={{ marginBottom: 28 }}>
            <div className="gq-kicker">Delivered work</div>
            <h2 className="gq-h2">Real businesses. <span className="gradient-text">Real sites we built.</span></h2>
          </div>
          <div className="work-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {CLIENTS.map((c) => (
              <article key={c.name} className="gq-glass" style={{ padding: 24, display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: 18, fontWeight: 700 }}>{c.name}</h3>
                <p style={{ fontSize: 14, color: 'rgba(205,218,255,.65)', marginTop: 8, lineHeight: 1.65, flex: 1 }}>{c.built}</p>
                <div style={{ display: 'flex', gap: 16, marginTop: 16, fontSize: 13, fontWeight: 600 }}>
                  <a href={c.url} target="_blank" rel="noopener noreferrer" style={{ color: '#00e87b', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    Visit site <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                  {c.study && <Link href={c.study} style={{ color: 'rgba(205,218,255,.7)' }}>Case study</Link>}
                </div>
              </article>
            ))}
          </div>
          <style>{`@media(max-width:900px){.work-grid{grid-template-columns:1fr !important}}`}</style>
        </div>
      </Stop>

      {/* 8 Process */}
      <Stop>
        <div className="gq-copy" style={{ maxWidth: 600 }}>
          <div className="gq-kicker">How it works</div>
          <h2 className="gq-h2">From a call to <span className="gradient-text">a working build.</span></h2>
          <ol style={{ listStyle: 'none', marginTop: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
            {[
              ['01', 'We scope it on a call', 'You tell us how your business runs and which job is eating your time. We agree what gets built and what it costs.'],
              ['02', 'We build it for your business', 'A custom build around your services, your leads and your tools, with the website and CRM included.'],
              ['03', 'We keep it running', 'Support and improvement after launch, so it keeps doing the job as your business changes.'],
            ].map(([n, t, d]) => (
              <li key={n} style={{ display: 'flex', gap: 18 }}>
                <span className="gradient-text" style={{ fontSize: 22, fontWeight: 800, fontFamily: 'Playfair Display, serif' }}>{n}</span>
                <div><div style={{ fontWeight: 700, fontSize: 17 }}>{t}</div><div style={{ fontSize: 14, color: 'rgba(205,218,255,.62)', lineHeight: 1.65 }}>{d}</div></div>
              </li>
            ))}
          </ol>
        </div>
      </Stop>

      {/* 9 FAQ */}
      <Stop id="faq" align="center">
        <FAQ />
      </Stop>

      {/* 10 Close */}
      <Stop align="center">
        <div className="gq-glass" style={{ maxWidth: 720, margin: '0 auto', padding: '48px 28px', textAlign: 'center' }}>
          <h2 className="gq-h2">Tell us the job. <span className="gradient-text">We will scope the build.</span></h2>
          <p className="gq-p" style={{ margin: '18px auto 30px', maxWidth: 520 }}>
            A short call to look at how your business runs, what you would otherwise hire for, and whether GrowIQ is the right fit.
          </p>
          <Link href="/book" className="gq-btn">Book a call <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </Stop>
    </main>
  )
}
