'use client'

import { useActionState } from 'react'
import { register } from '@/app/actions/auth'
import Link from 'next/link'

export default function RegisterPage() {
  const [state, action, pending] = useActionState(register, undefined)

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: '15%', right: '20%',
        width: 350, height: 350,
        background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)',
        borderRadius: '50%', filter: 'blur(40px)', pointerEvents: 'none',
      }} />

      <div className="glass fade-in-up" style={{ width: '100%', maxWidth: 460, padding: 'clamp(28px, 5vw, 48px)' }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            width: 56, height: 56,
            background: 'linear-gradient(135deg, #0ea5e9, #6366f1)',
            borderRadius: 16,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 26, margin: '0 auto 16px',
          }}>
            🏥
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: 'var(--sky-dark)', letterSpacing: '-0.5px' }}>
            Create your account
          </h1>
          <p style={{ color: 'var(--sky-dark)', marginTop: 8, fontSize: 15 }}>
            Start booking appointments in minutes
          </p>
        </div>

        <form action={action} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Name */}
          <div>
            <label htmlFor="name" className="label">Full Name</label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder="John Doe"
              className={`input ${state?.errors?.name ? 'error' : ''}`}
              autoComplete="name"
              required
            />
            {state?.errors?.name && (
              <p className="error-text">{state.errors.name[0]}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="label">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              className={`input ${state?.errors?.email ? 'error' : ''}`}
              autoComplete="email"
              required
            />
            {state?.errors?.email && (
              <p className="error-text">{state.errors.email[0]}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="label">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Min. 8 chars, 1 number, 1 uppercase"
              className={`input ${state?.errors?.password ? 'error' : ''}`}
              autoComplete="new-password"
              required
            />
            {state?.errors?.password && (
              <div>
                {state.errors.password.map((err) => (
                  <p key={err} className="error-text">{err}</p>
                ))}
              </div>
            )}
          </div>

          {state?.message && (
            <div style={{
              background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 8,
              padding: '12px 16px',
              color: 'var(--red)',
              fontSize: 14,
            }}>
              {state.message}
            </div>
          )}

          <button type="submit" disabled={pending} className="btn-primary" style={{ width: '100%', marginTop: 4 }}>
            {pending ? 'Creating account…' : 'Create Account →'}
          </button>
        </form>

        <p style={{ textAlign: 'center', color: 'var(--sky-dark)', fontSize: 14, marginTop: 28 }}>
          Already have an account?{' '}
          <Link href="/login" style={{ color: 'var(--sky)', fontWeight: 600, textDecoration: 'none' }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
