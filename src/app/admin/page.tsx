import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { redirect } from 'next/navigation'

export const metadata = {
  title: 'Admin Dashboard — MediBook',
  description: 'Platform overview and appointment management.',
}

export default async function AdminDashboardPage() {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') redirect('/login')

  const [totalPatients, totalDoctors, totalAppts, confirmedAppts, cancelledAppts, recentAppts] =
    await Promise.all([
      prisma.user.count({ where: { role: 'PATIENT' } }),
      prisma.doctor.count(),
      prisma.appointment.count(),
      prisma.appointment.count({ where: { status: 'CONFIRMED' } }),
      prisma.appointment.count({ where: { status: 'CANCELLED' } }),
      prisma.appointment.findMany({
        orderBy: { createdAt: 'desc' },
        take: 15,
        include: { patient: { select: { name: true, email: true } }, doctor: { select: { name: true, specialty: true } }, slot: true },
      }),
    ])

  const stats = [
    { label: 'Total Patients', value: totalPatients, icon: '👥', color: 'var(--sky)' },
    { label: 'Doctors', value: totalDoctors, icon: '👨‍⚕️', color: 'var(--indigo)' },
    { label: 'Total Appointments', value: totalAppts, icon: '📋', color: 'var(--amber)' },
    { label: 'Confirmed', value: confirmedAppts, icon: '✅', color: 'var(--green)' },
    { label: 'Cancelled', value: cancelledAppts, icon: '❌', color: 'var(--red)' },
    { label: 'Success Rate', value: `${totalAppts ? Math.round((confirmedAppts / totalAppts) * 100) : 0}%`, icon: '📈', color: 'var(--green)' },
  ]

  const statusBadge: Record<string, { label: string; cls: string }> = {
    CONFIRMED: { label: 'Confirmed', cls: 'badge-green' },
    CANCELLED: { label: 'Cancelled', cls: 'badge-red' },
    COMPLETED: { label: 'Completed', cls: 'badge-indigo' },
  }

  return (
    <div style={{ minHeight: '100vh', padding: '40px 0 80px' }}>
      <div className="page-container">
        <div style={{ marginBottom: 40 }}>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: 'var(--sky-dark)', letterSpacing: '-1px', marginBottom: 8 }}>
            <span className="gradient-text">Admin</span> Dashboard
          </h1>
          <p style={{ color: 'var(--sky-dark)' }}>Platform overview · MediBook</p>
        </div>

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 16, marginBottom: 48 }}>
          {stats.map((s) => (
            <div key={s.label} className="glass" style={{ padding: 24 }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontSize: 32, fontWeight: 800, color: s.color, letterSpacing: '-1px', lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: 12, color: 'var(--sky-dark)', marginTop: 6 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Recent Appointments Table */}
        <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--sky-dark)', marginBottom: 20 }}>
          📋 Recent Appointments
        </h2>
        <div className="glass" style={{ overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 640 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                {['Patient', 'Doctor', 'Date', 'Time', 'Status'].map((h) => (
                  <th key={h} style={{
                    padding: '14px 20px',
                    textAlign: 'left',
                    fontSize: 11,
                    fontWeight: 700,
                    color: 'var(--sky-dark)',
                    letterSpacing: 1,
                    textTransform: 'uppercase',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentAppts.map((appt) => {
                const s = statusBadge[appt.status] || statusBadge.CONFIRMED
                const dateStr = new Date(appt.slot.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })
                return (
                  <tr key={appt.id} className="hover-row">
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--sky-dark)', fontSize: 14 }}>{appt.patient.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--sky-dark)' }}>{appt.patient.email}</div>
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--sky-dark)', fontSize: 14 }}>Dr. {appt.doctor.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--sky-dark)' }}>{appt.doctor.specialty}</div>
                    </td>
                    <td style={{ padding: '16px 20px', color: 'var(--slate-300)', fontSize: 14 }}>{dateStr}</td>
                    <td style={{ padding: '16px 20px', color: 'var(--sky)', fontWeight: 600, fontSize: 14 }}>
                      {appt.slot.startTime}
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <span className={`badge ${s.cls}`} style={{ fontSize: 11 }}>{s.label}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {recentAppts.length === 0 && (
            <div style={{ padding: 48, textAlign: 'center', color: 'var(--sky-dark)' }}>
              No appointments yet.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
