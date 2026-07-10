import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { notFound, redirect } from 'next/navigation'
import { SlotBookingClient } from './SlotBookingClient'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const doctor = await prisma.doctor.findUnique({ where: { id } })
  if (!doctor) return { title: 'Doctor Not Found — MediBook' }
  return {
    title: `Dr. ${doctor.name} — ${doctor.specialty} | MediBook`,
    description: doctor.bio || `Book an appointment with Dr. ${doctor.name}, ${doctor.specialty} specialist.`,
  }
}

export default async function DoctorProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getSession()

  const doctor = await prisma.doctor.findUnique({
    where: { id },
    include: {
      availability: {
        where: {
          isBooked: false,
          date: { gte: new Date() },
        },
        orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
        take: 100,
      },
    },
  })

  if (!doctor) notFound()

  // Group slots by date
  const slotsByDate: Record<string, typeof doctor.availability> = {}
  for (const slot of doctor.availability) {
    const dateKey = new Date(slot.date).toISOString().split('T')[0]
    if (!slotsByDate[dateKey]) slotsByDate[dateKey] = []
    slotsByDate[dateKey].push(slot)
  }

  const stars = Math.round(doctor.rating)

  return (
    <div style={{ minHeight: '100vh', padding: '40px 0 80px' }}>
      <div className="page-container">
        {/* Profile Header */}
        <div className="glass" style={{ padding: 40, marginBottom: 32, display: 'flex', gap: 32, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <div style={{
            width: 120, height: 120,
            background: doctor.imageUrl ? 'transparent' : 'linear-gradient(135deg, rgba(14,165,233,0.3), rgba(99,102,241,0.3))',
            borderRadius: 24,
            border: '2px solid rgba(14,165,233,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 56, overflow: 'hidden', flexShrink: 0,
          }}>
            {doctor.imageUrl
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={doctor.imageUrl} alt={doctor.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : '👨‍⚕️'
            }
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
              <h1 style={{ fontSize: 32, fontWeight: 800, color: 'var(--sky-dark)', letterSpacing: '-1px' }}>
                Dr. {doctor.name}
              </h1>
              <span className="badge badge-sky">{doctor.specialty}</span>
            </div>

            <div style={{ display: 'flex', gap: 32, marginBottom: 20, flexWrap: 'wrap' }}>
              <div>
                <span style={{ color: 'var(--amber)', fontSize: 16 }}>{'★'.repeat(stars)}{'☆'.repeat(5 - stars)}</span>
                <span style={{ color: 'var(--sky-dark)', fontSize: 14, marginLeft: 6 }}>{doctor.rating.toFixed(1)} rating</span>
              </div>
              <div style={{ color: 'var(--sky-dark)', fontSize: 14 }}>
                🎓 <strong style={{ color: 'var(--sky-dark)' }}>{doctor.experience}</strong> years experience
              </div>
              <div style={{ color: 'var(--sky-dark)', fontSize: 14 }}>
                📅 <strong style={{ color: 'var(--green)' }}>{doctor.availability.length}</strong> slots available
              </div>
            </div>

            {doctor.bio && (
              <p style={{ color: 'var(--slate-300)', fontSize: 15, lineHeight: 1.7, maxWidth: 640 }}>
                {doctor.bio}
              </p>
            )}
          </div>
        </div>

        {/* Slot Booking */}
        <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--sky-dark)', marginBottom: 24 }}>
          📅 Available Appointment Slots
        </h2>

        {Object.keys(slotsByDate).length === 0 ? (
          <div className="glass" style={{ padding: 48, textAlign: 'center' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>😔</div>
            <h3 style={{ color: 'var(--sky-dark)', marginBottom: 8 }}>No available slots</h3>
            <p style={{ color: 'var(--sky-dark)' }}>Check back later for new openings.</p>
          </div>
        ) : (
          <SlotBookingClient
            slotsByDate={slotsByDate as Record<string, { id: string; startTime: string; endTime: string; date: Date }[]>}
            doctorId={doctor.id}
            doctorName={doctor.name}
            isLoggedIn={!!session}
          />
        )}
      </div>
    </div>
  )
}
