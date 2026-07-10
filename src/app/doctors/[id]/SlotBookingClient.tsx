'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { bookAppointment } from '@/app/actions/appointments'

type Slot = { id: string; startTime: string; endTime: string; date: Date }

export function SlotBookingClient({
  slotsByDate,
  doctorId,
  doctorName,
  isLoggedIn,
}: {
  slotsByDate: Record<string, Slot[]>
  doctorId: string
  doctorName: string
  isLoggedIn: boolean
}) {
  const router = useRouter()
  const [selectedDate, setSelectedDate] = useState(Object.keys(slotsByDate)[0])
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null)
  const [notes, setNotes] = useState('')
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')

  const dateKeys = Object.keys(slotsByDate)

  function formatDate(dateStr: string) {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-IN', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    })
  }

  function handleBook() {
    if (!isLoggedIn) {
      router.push('/login')
      return
    }
    if (!selectedSlot) return

    setError('')
    startTransition(async () => {
      try {
        await bookAppointment(selectedSlot.id, doctorId, notes || undefined)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Booking failed. Please try again.')
      }
    })
  }

  return (
    <div>
      {/* Date Tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 28 }}>
        {dateKeys.map((dateKey) => {
          const active = dateKey === selectedDate
          return (
            <button
              key={dateKey}
              onClick={() => { setSelectedDate(dateKey); setSelectedSlot(null) }}
              style={{
                padding: '10px 18px',
                borderRadius: 10,
                border: active ? '1px solid rgba(14,165,233,0.5)' : '1px solid #e2e8f0',
                background: active ? 'rgba(14,165,233,0.15)' : 'transparent',
                color: active ? 'var(--sky)' : 'var(--slate-400)',
                fontSize: 13,
                fontWeight: active ? 700 : 400,
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {formatDate(dateKey)}
              <span style={{
                marginLeft: 6,
                background: active ? 'rgba(14,165,233,0.2)' : 'rgba(51,65,85,0.5)',
                padding: '2px 7px',
                borderRadius: 10,
                fontSize: 11,
              }}>
                {slotsByDate[dateKey].length}
              </span>
            </button>
          )
        })}
      </div>

      {/* Time Slots */}
      <div className="glass" style={{ padding: 28, marginBottom: 28 }}>
        <h3 style={{ color: 'var(--sky-dark)', fontSize: 12, fontWeight: 700, letterSpacing: 1, marginBottom: 16 }}>
          AVAILABLE TIMES — {formatDate(selectedDate).toUpperCase()}
        </h3>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {(slotsByDate[selectedDate] || []).map((slot) => {
            const active = selectedSlot?.id === slot.id
            return (
              <button
                key={slot.id}
                onClick={() => setSelectedSlot(active ? null : slot)}
                style={{
                  padding: '10px 18px',
                  borderRadius: 8,
                  border: active ? '1px solid var(--sky)' : '1px solid #e2e8f0',
                  background: active
                    ? 'linear-gradient(135deg, rgba(14,165,233,0.2), rgba(99,102,241,0.2))'
                    : 'var(--slate-900)',
                  color: active ? 'white' : 'var(--slate-300)',
                  fontSize: 14,
                  fontWeight: active ? 700 : 400,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  boxShadow: active ? '0 0 0 2px rgba(14,165,233,0.3)' : 'none',
                }}
              >
                {slot.startTime}
              </button>
            )
          })}
        </div>
      </div>

      {/* Booking Panel */}
      {selectedSlot && (
        <div className="glass" style={{ padding: 32 }}>
          <h3 style={{ color: 'var(--sky-dark)', fontWeight: 700, fontSize: 18, marginBottom: 20 }}>
            Confirm Appointment
          </h3>
          <div style={{
            background: 'transparent',
            borderRadius: 12,
            padding: 20,
            marginBottom: 24,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 16,
          }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--sky-dark)', marginBottom: 4 }}>DOCTOR</div>
              <div style={{ fontWeight: 600, color: 'var(--sky-dark)' }}>Dr. {doctorName}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--sky-dark)', marginBottom: 4 }}>DATE</div>
              <div style={{ fontWeight: 600, color: 'var(--sky-dark)' }}>{formatDate(selectedDate)}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--sky-dark)', marginBottom: 4 }}>TIME</div>
              <div style={{ fontWeight: 600, color: 'var(--sky)' }}>
                {selectedSlot.startTime} – {selectedSlot.endTime}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--sky-dark)', marginBottom: 4 }}>STATUS</div>
              <div style={{ fontWeight: 600, color: 'var(--green)' }}>✓ Available</div>
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label className="label" htmlFor="notes">Notes for doctor (optional)</label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Describe your symptoms or reason for visit…"
              className="input"
              rows={3}
              style={{ resize: 'vertical', fontFamily: 'inherit' }}
            />
          </div>

          {error && (
            <div style={{
              background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 8,
              padding: '12px 16px',
              color: 'var(--red)',
              fontSize: 14,
              marginBottom: 20,
            }}>
              {error}
            </div>
          )}

          <button
            onClick={handleBook}
            disabled={isPending}
            className="btn-primary"
            style={{ fontSize: 15, padding: '14px 36px' }}
          >
            {isPending ? 'Booking…' : isLoggedIn ? '✅ Confirm Booking' : '🔐 Sign in to Book'}
          </button>
        </div>
      )}
    </div>
  )
}
