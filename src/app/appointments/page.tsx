import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import { cancelAppointment } from '@/app/actions/appointments'

export const metadata = {
  title: 'My Appointments — MediBook',
  description: 'View and manage all your doctor appointments.',
}

export default async function AppointmentsPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const appointments = await prisma.appointment.findMany({
    where: { patientId: session.userId },
    include: {
      doctor: true,
      slot: true,
    },
    orderBy: { createdAt: 'desc' },
  })

  const upcoming = appointments.filter((a) => a.status === 'CONFIRMED')
  const past = appointments.filter((a) => a.status !== 'CONFIRMED')

  return (
    <div style={{ minHeight: '100vh', padding: '40px 0 80px' }}>
      <div className="page-container">
        <div style={{ marginBottom: 40 }}>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: 'var(--sky-dark)', letterSpacing: '-1px', marginBottom: 8 }}>
            My <span className="gradient-text">Appointments</span>
          </h1>
          <p style={{ color: 'var(--sky-dark)', fontSize: 16 }}>
            {upcoming.length} upcoming · {past.length} past
          </p>
        </div>

        {appointments.length === 0 ? (
          <div className="glass" style={{ padding: 72, textAlign: 'center' }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>📅</div>
            <h3 style={{ color: 'var(--sky-dark)', fontSize: 22, marginBottom: 12 }}>No appointments yet</h3>
            <p style={{ color: 'var(--sky-dark)', marginBottom: 32 }}>
              Book your first appointment with one of our specialists.
            </p>
            <a href="/doctors" className="btn-primary" style={{ display: 'inline-flex' }}>
              Find a Doctor →
            </a>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
            {/* Upcoming */}
            {upcoming.length > 0 && (
              <section>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--slate-300)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ color: 'var(--green)' }}>●</span> Upcoming
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {upcoming.map((appt) => (
                    <AppointmentCard key={appt.id} appointment={appt} showCancel />
                  ))}
                </div>
              </section>
            )}

            {/* Past */}
            {past.length > 0 && (
              <section>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--slate-300)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ color: 'var(--sky-dark)' }}>●</span> Past & Cancelled
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {past.map((appt) => (
                    <AppointmentCard key={appt.id} appointment={appt} showCancel={false} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function AppointmentCard({
  appointment,
  showCancel,
}: {
  appointment: {
    id: string
    status: string
    notes: string | null
    reminderSent: boolean
    createdAt: Date
    doctor: { name: string; specialty: string }
    slot: { date: Date; startTime: string; endTime: string }
  }
  showCancel: boolean
}) {
  const dateStr = new Date(appointment.slot.date).toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const statusConfig: Record<string, { label: string; className: string }> = {
    CONFIRMED: { label: '✓ Confirmed', className: 'badge-green' },
    CANCELLED: { label: '✕ Cancelled', className: 'badge-red' },
    COMPLETED: { label: '✓ Completed', className: 'badge-indigo' },
  }
  const status = statusConfig[appointment.status] || statusConfig.CONFIRMED

  return (
    <div className="glass" style={{ padding: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
          {/* Doctor Avatar */}
          <div style={{
            width: 56, height: 56,
            background: 'linear-gradient(135deg, rgba(14,165,233,0.2), rgba(99,102,241,0.2))',
            borderRadius: 14,
            border: '1px solid rgba(14,165,233,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24, flexShrink: 0,
          }}>
            👨‍⚕️
          </div>
          <div>
            <h3 style={{ color: 'var(--sky-dark)', fontWeight: 700, fontSize: 17, marginBottom: 4 }}>
              Dr. {appointment.doctor.name}
            </h3>
            <span className="badge badge-sky" style={{ fontSize: 11, marginBottom: 12 }}>
              {appointment.doctor.specialty}
            </span>
            <div style={{ display: 'flex', gap: 24, marginTop: 12, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: 11, color: 'var(--sky-dark)' }}>DATE</div>
                <div style={{ fontSize: 14, color: 'var(--slate-200)', fontWeight: 500 }}>{dateStr}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--sky-dark)' }}>TIME</div>
                <div style={{ fontSize: 14, color: 'var(--sky)', fontWeight: 600 }}>
                  {appointment.slot.startTime} – {appointment.slot.endTime}
                </div>
              </div>
            </div>
            {appointment.notes && (
              <div style={{ marginTop: 12, fontSize: 13, color: 'var(--sky-dark)', fontStyle: 'italic' }}>
                💬 {appointment.notes}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12 }}>
          <span className={`badge ${status.className}`}>{status.label}</span>
          {appointment.reminderSent && (
            <span style={{ fontSize: 11, color: 'var(--sky-dark)' }}>🔔 Reminder sent</span>
          )}
          {showCancel && (
            <form action={cancelAppointment.bind(null, appointment.id)}>
              <button type="submit" className="btn-danger" style={{ fontSize: 12, padding: '6px 14px' }}>
                Cancel
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
