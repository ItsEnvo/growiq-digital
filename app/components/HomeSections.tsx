import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Phone, MessageSquare, CalendarCheck, ClipboardList } from 'lucide-react'
import Stop from './Stop'
import OfferCards from './OfferCards'
import FAQ from './FAQ'
import Words from './fx/Words'
import LeadMath from './home/LeadMath'
import Conversation from './home/Conversation'
import ChapterRail from './home/ChapterRail'
import { CLIENTS, OFFERS } from './offers'

const worker = OFFERS[0]
const team = OFFERS[1]
const website = OFFERS[2]

const CHAPTERS = ['Intro', 'The leak', 'AI Worker', 'What it does', 'AI Team', 'Websites', 'Offers', 'Work', 'Process', 'FAQ', 'Start']

function Price({ o }: { o: typeof worker }) {
  return (
    <div className="price" data-reveal>
      <span>Starting at</span>
      <strong>{o.setup}</strong>
      <em className="gradient-text">+ {o.monthly}</em>
    </div>
  )
}

export default function HomeSections() {
  return (
    <main className="home">
      <ChapterRail labels={CHAPTERS} />

      {/* 0 Hero: the AI core */}
      <Stop>
        <div className="gq-copy hero" data-reveal>
          <div className="gq-kicker">GrowIQ Digital · AI workers</div>
          <h1 className="gq-h"><Words text="An AI worker for the job you would otherwise hire for." accent={3} /></h1>
          <p className="gq-p lead">
            GrowIQ builds AI workers for small service businesses: the front desk, the follow-up, the admin, for a fraction of what it costs to hire a person.
          </p>
          <div className="cta-row">
            <Link href="/book" className="gq-btn">Book a call <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link href="/pricing" className="gq-btn gq-btn-ghost">See pricing</Link>
          </div>
          <div className="hint">
            <span className="hint-fine">Move your cursor. Click to send a pulse.</span>
            <span className="hint-touch">Tap anywhere to send a pulse.</span>
          </div>
        </div>
      </Stop>

      {/* 1 The leak: particles scatter, half of them go dark */}
      <Stop>
        <div className="split">
          <div className="gq-copy" data-reveal>
            <div className="gq-kicker">01 · The leak</div>
            <h2 className="gq-h2"><Words text="Every unanswered lead is a job someone else gets." accent={3} /></h2>
            <p className="gq-p">
              People do not leave a voicemail and wait. They call the next business on the list. The ones that go dark in the field behind this text are the leads nobody got back to.
            </p>
            <p className="gq-p muted">
              A receptionist to catch them costs $3,500 to $4,500 a month, works 40 hours a week, and eventually quits.
            </p>
          </div>
          <div data-reveal><LeadMath /></div>
        </div>
      </Stop>

      {/* 2 AI Worker: the ring catches everything */}
      <Stop>
        <div className="split">
          <div className="gq-copy" data-reveal>
            <div className="gq-kicker">02 · Offer one · AI Worker</div>
            <h2 className="gq-h2"><Words text="One custom AI. One real job. Nothing slips through." accent={3} /></h2>
            <p className="gq-p">
              For businesses with 1 to 20 employees. We build an AI that does the work you would otherwise hire someone for, designed around how your business actually runs. Your website and CRM come with it.
            </p>
            <p className="gq-p muted">It is a custom build, scoped with you on a call. Not a template.</p>
            <Price o={worker} />
          </div>
          <div className="ring-slot" data-reveal><Conversation /></div>
        </div>
      </Stop>

      {/* 3 What it handles: four channels around a hub */}
      <Stop>
        <div className="gq-copy wide-copy" data-reveal>
          <div className="gq-kicker">03 · What it takes off your plate</div>
          <h2 className="gq-h2"><Words text="The front desk, the follow-up, the admin." accent={2} /></h2>
          <div className="caps">
            {[
              [Phone, 'Answers inbound leads', 'Every person who reaches out gets a reply, at any hour.'],
              [MessageSquare, 'Follows up until they book or say no', 'No lead goes quiet because someone got busy.'],
              [CalendarCheck, 'Books appointments', 'Straight onto your calendar, confirmed with the customer.'],
              [ClipboardList, 'Handles intake and admin', 'Details captured and organized in your CRM.'],
            ].map(([Icon, t, d], i) => {
              const I = Icon as typeof Phone
              return (
                <div key={t as string} className="cap gq-spot gq-tilt" style={{ ['--i' as string]: i }}>
                  <I size={22} aria-hidden="true" />
                  <h3>{t as string}</h3>
                  <p>{d as string}</p>
                </div>
              )
            })}
          </div>
          <p className="gq-p small">
            Channels are a choice inside the build: phone, text, web chat, or Instagram and Facebook DMs, wherever your leads already arrive. It answers people who contact you. It never cold-messages strangers.
          </p>
        </div>
      </Stop>

      {/* 4 AI Team: nine agents wired together */}
      <Stop>
        <div className="gq-copy" data-reveal>
          <div className="gq-kicker">04 · Offer two · AI Team</div>
          <h2 className="gq-h2"><Words text="A whole department that hands work off." accent={3} /></h2>
          <p className="gq-p">
            For businesses with 20+ employees or several departments. Coordinated agents across intake, sales, ops and support, passing work to each other the way people do.
          </p>
          <div className="dept">
            {['Intake', 'Sales', 'Ops', 'Support'].map((d, i) => <span key={d} style={{ ['--i' as string]: i }}>{d}</span>)}
          </div>
          <p className="gq-p muted">
            GrowIQ itself runs on a team of AI agents that operate several businesses at once. That is the system we build inside your company.
          </p>
          <Price o={team} />
        </div>
      </Stop>

      {/* 5 Website: the frame assembles */}
      <Stop>
        <div className="gq-copy" data-reveal>
          <div className="gq-kicker">05 · Offer three · Website + Care Plan</div>
          <h2 className="gq-h2"><Words text="A site built to capture the lead." accent={3} /></h2>
          <p className="gq-p">
            A conversion-focused website with lead capture, hosting, a CRM, and ongoing maintenance and support. We build it, run it, and keep it current.
          </p>
          <p className="gq-p muted">
            Delivered work today. See how we rebuilt <Link href="/case-studies/vsny-van-lines" className="inline-link">VSNY Van Lines</Link>.
          </p>
          <Price o={website} />
        </div>
      </Stop>

      {/* 6 Offers */}
      <Stop id="offers" align="center">
        <div className="sec-head" data-reveal>
          <div className="gq-kicker">Three offers</div>
          <h2 className="gq-h2"><Words text="Pick the one that fits the job." accent={3} /></h2>
          <p className="gq-p">Starting prices. Final scope and price are set on a call.</p>
        </div>
        <div data-reveal><OfferCards /></div>
      </Stop>

      {/* 7 Work */}
      <Stop id="work">
        <div style={{ width: '100%' }}>
          <div className="sec-head left" data-reveal>
            <div className="gq-kicker">Delivered work</div>
            <h2 className="gq-h2"><Words text="Real businesses. Real sites we built." accent={3} /></h2>
          </div>
          <div className="work-list" data-reveal>
            {CLIENTS.map((c, i) => (
              <div key={c.name} className="work-row gq-spot" style={{ ['--i' as string]: i }}>
                <span className="work-n">{String(i + 1).padStart(2, '0')}</span>
                <div className="work-main">
                  <h3>{c.name}</h3>
                  <p>{c.built}</p>
                </div>
                <div className="work-links">
                  {c.study && <Link href={c.study}>Case study</Link>}
                  <a href={c.url} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${c.name}`}>
                    Visit <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Stop>

      {/* 8 Process */}
      <Stop>
        <div style={{ width: '100%' }}>
          <div className="sec-head left" data-reveal>
            <div className="gq-kicker">How it works</div>
            <h2 className="gq-h2"><Words text="From a call to a working build." accent={3} /></h2>
          </div>
          <ol className="steps" data-reveal>
            {[
              ['01', 'We scope it on a call', 'You tell us how your business runs and which job is eating your time. We agree what gets built and what it costs.'],
              ['02', 'We build it for your business', 'A custom build around your services, your leads and your tools, with the website and CRM included.'],
              ['03', 'We keep it running', 'Support and improvement after launch, so it keeps doing the job as your business changes.'],
            ].map(([n, t, d], i) => (
              <li key={n} className="gq-glass gq-spot gq-tilt" style={{ ['--i' as string]: i }}>
                <span className="step-n gradient-text">{n}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </Stop>

      {/* 9 FAQ */}
      <Stop id="faq" align="center">
        <div data-reveal style={{ width: '100%' }}><FAQ /></div>
      </Stop>

      {/* 10 Close: back to the core */}
      <Stop align="center">
        <div className="close" data-reveal>
          <div className="gq-kicker">Start here</div>
          <h2 className="gq-h close-h"><Words text="Tell us the job. We will scope the build." accent={3} /></h2>
          <p className="gq-p">
            A short call to look at how your business runs, what you would otherwise hire for, and whether GrowIQ is the right fit.
          </p>
          <Link href="/book" className="gq-btn gq-btn-xl">Book a call <ArrowRight size={20} aria-hidden="true" /></Link>
        </div>
      </Stop>
    </main>
  )
}
