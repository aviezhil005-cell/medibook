import Link from 'next/link'
import { prisma } from '@/lib/prisma'

async function getStats() {
  try {
    const [doctors, appointments] = await Promise.all([
      prisma.doctor.count(),
      prisma.appointment.count({ where: { status: 'CONFIRMED' } }),
    ])
    return { doctors, appointments }
  } catch {
    return { doctors: 50, appointments: 1200 }
  }
}

const specialties = [
  { icon: '🫀', name: 'Cardiology', desc: 'Heart & vascular care' },
  { icon: '🧠', name: 'Neurology', desc: 'Brain & nervous system' },
  { icon: '🦴', name: 'Orthopedics', desc: 'Bones & joints' },
  { icon: '👁️', name: 'Ophthalmology', desc: 'Eye care & vision' },
  { icon: '🦷', name: 'Dentistry', desc: 'Dental & oral health' },
  { icon: '🧬', name: 'Dermatology', desc: 'Skin conditions' },
]

const features = [
  {
    icon: '🔍',
    title: 'Find Specialists',
    desc: 'Search through verified doctors by specialty, experience, and availability.',
  },
  {
    icon: '📅',
    title: 'Book Instantly',
    desc: 'Choose from real-time available slots and confirm your appointment in seconds.',
  },
  {
    icon: '🔔',
    title: 'Smart Reminders',
    desc: 'Get automated email confirmations and 24-hour reminders before your visit.',
  },
  {
    icon: '📋',
    title: 'Track History',
    desc: 'View all your appointments — past, upcoming, and cancelled — in one place.',
  },
]

export default async function HomePage() {
  const stats = await getStats()

  return (
    <div>
      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      <section
        style={{
          minHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '80px 24px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background blobs */}
        <div style={{
          position: 'absolute', top: '20%', left: '10%',
          width: 400, height: 400,
          background: 'radial-gradient(circle, rgba(14,165,233,0.15) 0%, transparent 70%)',
          borderRadius: '50%', filter: 'blur(40px)', pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: '20%', right: '10%',
          width: 350, height: 350,
          background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)',
          borderRadius: '50%', filter: 'blur(40px)', pointerEvents: 'none',
        }} />

        <div className="fade-in-up" style={{ maxWidth: 760, position: 'relative' }}>
          <span className="badge badge-sky" style={{ marginBottom: 24, fontSize: 13 }}>
            🏥 HealthTech · Doctor Appointment Platform
          </span>

          <h1 style={{
            fontSize: 'clamp(40px, 7vw, 76px)',
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: '-2px',
            color: 'var(--sky-dark)',
            marginBottom: 24,
          }}>
            Healthcare at Your{' '}
            <span className="gradient-text">Fingertips</span>
          </h1>

          <p style={{
            fontSize: 'clamp(16px, 2vw, 20px)',
            color: 'var(--sky-dark)',
            lineHeight: 1.7,
            maxWidth: 560,
            margin: '0 auto 40px',
          }}>
            Skip the queue. Book appointments with top specialists instantly,
            get real-time slot availability, and receive automated reminders.
          </p>

          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/doctors" className="btn-primary" style={{ fontSize: 16, padding: '14px 36px' }}>
              Find a Doctor →
            </Link>
            <Link href="/register" className="btn-ghost" style={{ fontSize: 16, padding: '14px 32px' }}>
              Create Free Account
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div
          className="fade-in-up fade-in-up-delay-2"
          style={{
            display: 'flex',
            gap: 48,
            marginTop: 72,
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}
        >
          {[
            { value: `${stats.doctors}+`, label: 'Verified Doctors' },
            { value: `${stats.appointments}+`, label: 'Appointments Booked' },
            { value: '15+', label: 'Specialties' },
            { value: '<2min', label: 'Avg Booking Time' },
          ].map((s) => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 36, fontWeight: 800, color: 'var(--sky-dark)', letterSpacing: '-1px' }}>
                {s.value}
              </div>
              <div style={{ fontSize: 13, color: 'var(--sky-dark)', marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Specialties Grid ──────────────────────────────────────────────────── */}
      <section className="section" style={{ background: 'transparent' }}>
        <div className="page-container">
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <h2 style={{ fontSize: 36, fontWeight: 800, color: 'var(--sky-dark)', letterSpacing: '-1px' }}>
              Browse by <span className="gradient-text">Specialty</span>
            </h2>
            <p style={{ color: 'var(--sky-dark)', marginTop: 12, fontSize: 16 }}>
              Find the right specialist for your healthcare needs
            </p>
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: 16,
          }}>
            {specialties.map((sp) => (
              <Link
                key={sp.name}
                href={`/doctors?specialty=${encodeURIComponent(sp.name)}`}
                style={{ textDecoration: 'none' }}
              >
                <div
                  className="glass hover-card"
                  style={{
                    padding: 28,
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: 36, marginBottom: 12 }}>{sp.icon}</div>
                  <div style={{ fontWeight: 700, color: 'var(--sky-dark)', fontSize: 15 }}>{sp.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--sky-dark)', marginTop: 4 }}>{sp.desc}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────────────────────────── */}
      <section className="section">
        <div className="page-container">
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <h2 style={{ fontSize: 36, fontWeight: 800, color: 'var(--sky-dark)', letterSpacing: '-1px' }}>
              How <span className="gradient-text">MediBook</span> Works
            </h2>
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
            gap: 24,
          }}>
            {features.map((f, i) => (
              <div key={f.title} className="glass" style={{ padding: 32 }}>
                <div style={{
                  width: 56, height: 56,
                  background: 'linear-gradient(135deg, rgba(14,165,233,0.2), rgba(99,102,241,0.2))',
                  border: '1px solid rgba(14,165,233,0.3)',
                  borderRadius: 14,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 24, marginBottom: 20,
                }}>
                  {f.icon}
                </div>
                <div style={{ fontSize: 11, color: 'var(--sky)', fontWeight: 700, letterSpacing: 1, marginBottom: 8 }}>
                  STEP {String(i + 1).padStart(2, '0')}
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--sky-dark)', marginBottom: 10 }}>{f.title}</h3>
                <p style={{ color: 'var(--sky-dark)', fontSize: 14, lineHeight: 1.7 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ───────────────────────────────────────────────────────── */}
      <section style={{ padding: '64px 24px' }}>
        <div className="page-container">
          <div style={{
            background: 'linear-gradient(135deg, rgba(14,165,233,0.15), rgba(99,102,241,0.15))',
            border: '1px solid rgba(14,165,233,0.2)',
            borderRadius: 24,
            padding: 'clamp(40px, 6vw, 72px)',
            textAlign: 'center',
          }}>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 800, color: 'var(--sky-dark)', letterSpacing: '-1px', marginBottom: 16 }}>
              Ready to book your appointment?
            </h2>
            <p style={{ color: 'var(--sky-dark)', fontSize: 17, marginBottom: 36 }}>
              Join thousands of patients who&apos;ve switched to smarter healthcare.
            </p>
            <Link href="/register" className="btn-primary" style={{ fontSize: 16, padding: '15px 44px' }}>
              Get Started — It&apos;s Free
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
