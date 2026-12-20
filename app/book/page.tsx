'use client';

import { useState } from 'react';
import PageShell from '../components/PageShell';

export default function BookPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [failed, setFailed] = useState(false);

  // Only iframe a real booking URL; otherwise fall through to the working form.
  const calendlyUrl = process.env.NEXT_PUBLIC_CALENDLY_URL || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFailed(false);

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          kind: 'booking',
        }),
      });

      if (response.ok) {
        setSubmitted(true);
        setFormData({ name: '', email: '', company: '', phone: '', message: '' });
      } else {
        setFailed(true);
      }
    } catch (error) {
      console.error('Contact form error:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const field = (name: keyof typeof formData, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={name} style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'rgba(205,218,255,.8)' }}>{label}</label>
      <input id={name} name={name} value={formData[name]} onChange={handleInputChange} className="gq-input" {...props} />
    </div>
  );

  return (
    <PageShell>
      <main style={{ position: 'relative', zIndex: 2, padding: '140px 24px 60px' }}>
        <div className="book-grid" style={{ maxWidth: 1000, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
          <section>
            <div className="gq-kicker">Book a call</div>
            <h1 className="gq-h" style={{ fontSize: 'clamp(34px, 5vw, 52px)' }}>Tell us the job. <span className="gradient-text">We will scope the build.</span></h1>
            <p className="gq-p" style={{ marginTop: 18 }}>
              A short call to look at how your business runs, which job is eating your time, and whether an AI worker, an AI team, or a new website is the right place to start.
            </p>
            <div style={{ marginTop: 28 }}>
              <div className="gq-kicker" style={{ marginBottom: 12 }}>On the call</div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10, fontSize: 15, color: 'rgba(205,218,255,.75)' }}>
                <li>We learn how your business runs today.</li>
                <li>We identify the job worth handing to an AI worker.</li>
                <li>We scope the build and agree what it costs.</li>
              </ul>
            </div>
          </section>

          <section className="gq-glass" style={{ padding: 28 }}>
            {calendlyUrl && calendlyUrl.includes('calendly.com') ? (
              <iframe src={calendlyUrl} width="100%" height="700" frameBorder="0" style={{ borderRadius: 12 }} title="Schedule a meeting" />
            ) : !submitted ? (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {field('name', 'Name *', { type: 'text', required: true })}
                {field('email', 'Email *', { type: 'email', required: true })}
                {field('company', 'Company', { type: 'text' })}
                {field('phone', 'Phone', { type: 'tel' })}
                <div>
                  <label htmlFor="message" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'rgba(205,218,255,.8)' }}>Tell us about your business</label>
                  <textarea id="message" name="message" rows={4} value={formData.message} onChange={handleInputChange}
                    placeholder="What job is eating your time?" className="gq-input" style={{ resize: 'vertical' }} />
                </div>
                <button type="submit" disabled={submitting} className="gq-btn" style={{ justifyContent: 'center' }}>
                  {submitting ? 'Sending...' : 'Request a call'}
                </button>
                {failed && <div style={{ fontSize: 14, color: '#fcd34d' }}>Something went wrong. Please try again.</div>}
              </form>
            ) : (
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <h2 className="gq-h2" style={{ fontSize: 28 }}>Request received</h2>
                <p className="gq-p" style={{ marginTop: 12 }}>We will reach out to schedule your call.</p>
                <button
                  onClick={() => { setSubmitted(false); setFormData({ name: '', email: '', company: '', phone: '', message: '' }); }}
                  className="gq-btn gq-btn-ghost" style={{ marginTop: 20 }}
                >
                  Send another
                </button>
              </div>
            )}
          </section>
        </div>
        <style>{`@media(max-width:820px){.book-grid{grid-template-columns:1fr !important}}`}</style>
      </main>
    </PageShell>
  );
}
