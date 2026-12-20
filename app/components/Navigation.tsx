'use client'

import { useState, useEffect } from 'react'
import { Menu, X } from 'lucide-react'
import Link from 'next/link'

const links = [
  { label: 'Services', href: '/services' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'Our work', href: '/#work' },
  { label: 'FAQ', href: '/#faq' },
]

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 50)
    h()
    window.addEventListener('scroll', h, { passive: true })
    return () => window.removeEventListener('scroll', h)
  }, [])

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, transition: 'background .3s',
      background: scrolled || open ? 'rgba(5,8,16,.88)' : 'transparent',
      backdropFilter: scrolled || open ? 'blur(18px)' : 'none',
      WebkitBackdropFilter: scrolled || open ? 'blur(18px)' : 'none',
      borderBottom: scrolled ? '1px solid rgba(255,255,255,.05)' : '1px solid transparent',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }} onClick={() => setOpen(false)}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'linear-gradient(135deg, rgba(0,232,123,.15), rgba(0,180,216,.15))',
            border: '1px solid rgba(0,232,123,.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 900,
          }}>
            <span className="gradient-text">G</span>
          </div>
          <span style={{ fontSize: 16, fontWeight: 800, color: '#fff' }}>Grow<span className="gradient-text">IQ</span></span>
        </Link>

        <div className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          {links.map(l => (
            <Link key={l.label} href={l.href} style={{ fontSize: 13, fontWeight: 600, color: 'rgba(205,218,255,.65)' }}>{l.label}</Link>
          ))}
          <Link href="/book" className="gq-btn" style={{ padding: '10px 22px', fontSize: 13, borderRadius: 10 }}>Book a call</Link>
        </div>

        <button aria-label="Menu" onClick={() => setOpen(!open)} className="mobile-toggle" style={{ display: 'none', padding: 8, color: '#fff' }}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {open && (
        <div style={{ padding: '4px 24px 24px' }}>
          {links.map(l => (
            <Link key={l.label} href={l.href} onClick={() => setOpen(false)} style={{ display: 'block', padding: '12px 0', fontSize: 15, fontWeight: 600, color: '#fff' }}>{l.label}</Link>
          ))}
          <Link href="/book" onClick={() => setOpen(false)} className="gq-btn" style={{ display: 'flex', justifyContent: 'center', marginTop: 12 }}>Book a call</Link>
        </div>
      )}

      <style>{`@media(max-width:768px){.desktop-nav{display:none !important}.mobile-toggle{display:block !important}}`}</style>
    </nav>
  )
}
