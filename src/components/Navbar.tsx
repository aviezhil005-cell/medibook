'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import { logout } from '@/app/actions/auth'

type SessionUser = {
  name: string
  role: string
} | null

export function Navbar({ session }: { session?: SessionUser }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  const navLinks = [
    { href: '/doctors', label: 'Find Doctors' },
    { href: '/appointments', label: 'My Appointments' },
  ]

  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        transition: 'all 0.3s ease',
        background: scrolled
          ? 'rgba(2, 6, 23, 0.92)'
          : 'transparent',
        backdropFilter: scrolled ? 'blur(16px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(51,65,85,0.5)' : '1px solid transparent',
      }}
    >
      <div className="page-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 68 }}>
        {/* Logo */}
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{
            width: 36, height: 36,
            background: 'linear-gradient(135deg, #0ea5e9, #6366f1)',
            borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18,
          }}>
            🏥
          </div>
          <span style={{ fontWeight: 800, fontSize: 20, color: 'var(--sky-dark)', letterSpacing: '-0.5px' }}>
            Medi<span className="gradient-text">Book</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} className="desktop-nav">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              style={{
                padding: '8px 16px',
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 500,
                textDecoration: 'none',
                color: pathname === link.href ? '#0ea5e9' : '#94a3b8',
                background: pathname === link.href ? 'rgba(14,165,233,0.1)' : 'transparent',
                transition: 'all 0.2s',
              }}
            >
              {link.label}
            </Link>
          ))}

          {session ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginLeft: 8 }}>
              {session.role === 'DOCTOR' && (
                <Link href="/dashboard" className="btn-ghost" style={{ fontSize: 13, padding: '8px 14px' }}>
                  Dashboard
                </Link>
              )}
              {session.role === 'ADMIN' && (
                <Link href="/admin" className="btn-ghost" style={{ fontSize: 13, padding: '8px 14px' }}>
                  Admin
                </Link>
              )}
              <div style={{
                width: 36, height: 36,
                background: 'linear-gradient(135deg, #0ea5e9, #6366f1)',
                borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--sky-dark)', fontWeight: 700, fontSize: 14,
              }}>
                {session.name.charAt(0).toUpperCase()}
              </div>
              <form action={logout}>
                <button type="submit" className="btn-ghost" style={{ fontSize: 13, padding: '8px 14px' }}>
                  Logout
                </button>
              </form>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8, marginLeft: 8 }}>
              <Link href="/login" className="btn-ghost" style={{ fontSize: 14, padding: '9px 18px' }}>
                Sign In
              </Link>
              <Link href="/register" className="btn-primary" style={{ fontSize: 14, padding: '9px 20px' }}>
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setOpen(!open)}
          style={{
            display: 'none',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--sky-dark)',
            fontSize: 22,
            padding: 8,
          }}
          className="mobile-menu-btn"
          aria-label="Toggle menu"
        >
          {open ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div style={{
          background: 'rgba(2, 6, 23, 0.98)',
          backdropFilter: 'blur(16px)',
          borderTop: '1px solid rgba(51,65,85,0.5)',
          padding: '16px 24px 24px',
        }}>
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              style={{
                display: 'block',
                padding: '12px 0',
                fontSize: 16,
                fontWeight: 500,
                color: pathname === link.href ? '#0ea5e9' : '#94a3b8',
                textDecoration: 'none',
                borderBottom: '1px solid rgba(51,65,85,0.3)',
              }}
            >
              {link.label}
            </Link>
          ))}
          {session ? (
            <form action={logout} style={{ marginTop: 16 }}>
              <button type="submit" className="btn-ghost" style={{ width: '100%' }}>
                Logout
              </button>
            </form>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
              <Link href="/login" className="btn-ghost" style={{ justifyContent: 'center' }} onClick={() => setOpen(false)}>
                Sign In
              </Link>
              <Link href="/register" className="btn-primary" style={{ justifyContent: 'center' }} onClick={() => setOpen(false)}>
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </nav>
  )
}
