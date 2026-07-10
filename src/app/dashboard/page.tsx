import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { redirect } from 'next/navigation'

export const metadata = {
  title: 'Doctor Dashboard — MediBook',
  description: "Manage your today's appointments.",
}

export default async function DoctorDashboardPage() {
  const session = await getSession()
  if (!session || session.role !== 'DOCTOR') redirect('/login')

  // Find doctor record by matching user email
  const doctor = await prisma.doctor.findFirst({
    where: { name: { contains: session.name, mode: 'insensitive' } },
  })

  if (!doctor) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="glass" style={{ padding: 48, textAlign: 'center', maxWidth: 400 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
          <h2 style={{ color: 'var(--sky-dark)', marginBottom: 8 }}>Doctor Profile Not Found</h2>
          <p style={{ color: 'var(--sky-dark)' }}>Please contact admin to link your doctor profile.</p>
        </div>
      </div>
    )
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const [todayAppts, upcomingAppts, totalAppts] = await Promise.all([
    prisma.appointment.findMany({
      where: {
        doctorId: doctor.id,
        status: 'CONFIRMED',
        slot: { date: { gte: today, lt: tomorrow } },
      },
      include: { patient: true, slot: true },
      orderBy: { slot: { startTime: 'asc' } },
    }),
    prisma.appointment.findMany({
      where: {
        doctorId: doctor.id,
        status: 'CONFIRMED',
        slot: { date: { gte: tomorrow } },
      },
      include: { patient: true, slot: true },
      orderBy: { slot: { date: 'asc' } },
      take: 10,
    }),
    prisma.appointment.count({ where: { doctorId: doctor.id } }),
  ])

  return (
    <div style={{ minHeight: '100vh', padding: '40px 0 80px' }}>
      <div className="page-container">
        <div style={{ marginBottom: 40 }}>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: 'var(--sky-dark)', letterSpacing: '-1px', marginBottom: 8 }}>
            Dr. <span className="gradient-text">{doctor.name}</span>
          </h1>
          <p style={{ color: 'var(--sky-dark)' }}>{doctor.specialty} · Dashboard</p>
        </div>

        {/* Stats Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16, marginBottom: 40 }}>
          {[
            { label: "Today's Appointments", value: todayAppts.length, icon: '📅', color: 'var(--sky)' },
            { label: 'Upcoming', value: upcomingAppts.length, icon: '⏳', color: 'var(--amber)' },
            { label: 'Total All Time', value: totalAppts, icon: '✅', color: 'var(--green)' },
            { label: 'Rating', value: `${doctor.rating.toFixed(1)} ★`, icon: '⭐', color: 'var(--indigo)' },
          ].map((stat) => (
            <div key={stat.label} className="glass" style={{ padding: 24 }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{stat.icon}</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: stat.color, letterSpacing: '-1px' }}>{stat.value}</div>
              <div style={{ fontSize: 12, color: 'var(--sky-dark)', marginTop: 4 }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Today's Appointments */}
        <section style={{ marginBottom: 48 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--sky-dark)', marginBottom: 20 }}>
            📋 Today&apos;s Schedule
          </h2>
          {todayAppts.length === 0 ? (
            <div className="glass" style={{ padding: 40, textAlign: 'center' }}>
              <p style={{ color: 'var(--sky-dark)' }}>No appointments scheduled for today.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {todayAppts.map((appt) => (
                <div key={appt.id} className="glass" style={{ padding: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                  <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                    <div style={{
                      width: 44, height: 44,
                      background: 'linear-gradient(135deg, rgba(14,165,233,0.2), rgba(99,102,241,0.2))',
                      borderRadius: 12,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 20,
                    }}>👤</div>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--sky-dark)' }}>{appt.patient.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--sky-dark)' }}>{appt.patient.email}</div>
                      {appt.notes && <div style={{ fontSize: 12, color: 'var(--sky-dark)', marginTop: 4 }}>💬 {appt.notes}</div>}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700, color: 'var(--sky)', fontSize: 18 }}>{appt.slot.startTime}</div>
                    <div style={{ fontSize: 12, color: 'var(--sky-dark)' }}>– {appt.slot.endTime}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Upcoming */}
        {upcomingAppts.length > 0 && (
          <section>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--sky-dark)', marginBottom: 20 }}>
              📆 Upcoming Appointments
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {upcomingAppts.map((appt) => {
                const dateStr = new Date(appt.slot.date).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })
                return (
                  <div key={appt.id} className="glass" style={{ padding: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                    <div style={{ fontWeight: 600, color: 'var(--sky-dark)' }}>{appt.patient.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--sky-dark)' }}>{dateStr} · {appt.slot.startTime}</div>
                    <span className="badge badge-green">Confirmed</span>
                  </div>
                )
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
