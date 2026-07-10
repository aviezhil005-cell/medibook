import { prisma } from '@/lib/prisma'
import Link from 'next/link'

export const metadata = {
  title: 'Find Doctors — MediBook',
  description: 'Browse verified specialists and book your appointment instantly.',
}

export default async function DoctorsPage({
  searchParams,
}: {
  searchParams: Promise<{ specialty?: string; q?: string }>
}) {
  const params = await searchParams
  const { specialty, q } = params

  const doctors = await prisma.doctor.findMany({
    where: {
      AND: [
        specialty ? { specialty: { equals: specialty, mode: 'insensitive' } } : {},
        q
          ? {
              OR: [
                { name: { contains: q, mode: 'insensitive' } },
                { specialty: { contains: q, mode: 'insensitive' } },
                { bio: { contains: q, mode: 'insensitive' } },
              ],
            }
          : {},
      ],
    },
    orderBy: { rating: 'desc' },
  })

  const specialties = await prisma.doctor.findMany({
    select: { specialty: true },
    distinct: ['specialty'],
    orderBy: { specialty: 'asc' },
  })

  return (
    <div style={{ minHeight: '100vh', padding: '40px 0 80px' }}>
      <div className="page-container">
        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: 'var(--sky-dark)', letterSpacing: '-1px', marginBottom: 8 }}>
            Find a <span className="gradient-text">Doctor</span>
          </h1>
          <p style={{ color: 'var(--sky-dark)', fontSize: 16 }}>
            {doctors.length} verified specialists available for booking
          </p>
        </div>

        {/* Filters */}
        <form method="GET" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 36 }}>
          <input
            name="q"
            defaultValue={q}
            placeholder="Search doctors, specialties…"
            className="input"
            style={{ flex: '1 1 260px', maxWidth: 380 }}
          />
          <select
            name="specialty"
            defaultValue={specialty || ''}
            className="input"
            style={{ flex: '0 0 200px', cursor: 'pointer', appearance: 'auto' }}
          >
            <option value="">All Specialties</option>
            {specialties.map((s) => (
              <option key={s.specialty} value={s.specialty}>
                {s.specialty}
              </option>
            ))}
          </select>
          <button type="submit" className="btn-primary" style={{ padding: '12px 24px' }}>
            Search
          </button>
          {(q || specialty) && (
            <Link href="/doctors" className="btn-ghost">
              Clear
            </Link>
          )}
        </form>

        {/* Specialty Pills */}
        {!specialty && !q && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 32 }}>
            {specialties.map((s) => (
              <Link
                key={s.specialty}
                href={`/doctors?specialty=${encodeURIComponent(s.specialty)}`}
                style={{
                  padding: '6px 16px',
                  background: 'rgba(14,165,233,0.1)',
                  border: '1px solid rgba(14,165,233,0.2)',
                  borderRadius: 20,
                  color: 'var(--sky)',
                  fontSize: 13,
                  fontWeight: 500,
                  textDecoration: 'none',
                  transition: 'all 0.2s',
                }}
              >
                {s.specialty}
              </Link>
            ))}
          </div>
        )}

        {/* Doctor Grid */}
        {doctors.length === 0 ? (
          <div className="glass" style={{ padding: 64, textAlign: 'center' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
            <h3 style={{ color: 'var(--sky-dark)', fontSize: 20, marginBottom: 8 }}>No doctors found</h3>
            <p style={{ color: 'var(--sky-dark)' }}>Try adjusting your search or browse all specialties</p>
            <Link href="/doctors" className="btn-primary" style={{ marginTop: 24, display: 'inline-flex' }}>
              Browse All
            </Link>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: 20,
          }}>
            {doctors.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function DoctorCard({ doctor }: {
  doctor: {
    id: string
    name: string
    specialty: string
    bio: string | null
    imageUrl: string | null
    experience: number
    rating: number
  }
}) {
  const stars = Math.round(doctor.rating)

  return (
    <div
      className="glass"
      style={{
        padding: 28,
        transition: 'all 0.25s ease',
        cursor: 'default',
      }}
    >
      {/* Avatar + Info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
        <div style={{
          width: 64, height: 64,
          background: doctor.imageUrl
            ? 'transparent'
            : 'linear-gradient(135deg, rgba(14,165,233,0.3), rgba(99,102,241,0.3))',
          borderRadius: 16,
          border: '1px solid rgba(14,165,233,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          overflow: 'hidden',
          fontSize: 28,
          flexShrink: 0,
        }}>
          {doctor.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={doctor.imageUrl} alt={doctor.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : '👨‍⚕️'}
        </div>
        <div>
          <h3 style={{ color: 'var(--sky-dark)', fontWeight: 700, fontSize: 17, marginBottom: 4 }}>
            Dr. {doctor.name}
          </h3>
          <span className="badge badge-sky" style={{ fontSize: 11 }}>{doctor.specialty}</span>
        </div>
      </div>

      {/* Bio */}
      {doctor.bio && (
        <p style={{
          color: 'var(--sky-dark)',
          fontSize: 13,
          lineHeight: 1.6,
          marginBottom: 20,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>
          {doctor.bio}
        </p>
      )}

      {/* Meta */}
      <div style={{ display: 'flex', gap: 20, marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 11, color: 'var(--sky-dark)', marginBottom: 2 }}>EXPERIENCE</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--sky-dark)' }}>{doctor.experience} yrs</div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: 'var(--sky-dark)', marginBottom: 2 }}>RATING</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--amber)' }}>
            {'★'.repeat(stars)}{'☆'.repeat(5 - stars)} {doctor.rating.toFixed(1)}
          </div>
        </div>
      </div>

      <Link
        href={`/doctors/${doctor.id}`}
        className="btn-primary"
        style={{ width: '100%', justifyContent: 'center', fontSize: 14 }}
      >
        Book Appointment
      </Link>
    </div>
  )
}
