import { prisma } from '@/lib/prisma'
import { sendAppointmentReminder } from '@/lib/mailer'
import { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  // Simple auth via secret header for cron security
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  tomorrow.setHours(0, 0, 0, 0)
  const dayAfter = new Date(tomorrow)
  dayAfter.setDate(dayAfter.getDate() + 1)

  const appointments = await prisma.appointment.findMany({
    where: {
      status: 'CONFIRMED',
      reminderSent: false,
      slot: { date: { gte: tomorrow, lt: dayAfter } },
    },
    include: {
      patient: true,
      doctor: true,
      slot: true,
    },
  })

  let sent = 0
  for (const appt of appointments) {
    try {
      const dateStr = new Date(appt.slot.date).toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })

      await sendAppointmentReminder({
        to: appt.patient.email,
        patientName: appt.patient.name,
        doctorName: appt.doctor.name,
        date: dateStr,
        startTime: appt.slot.startTime,
      })

      await prisma.appointment.update({
        where: { id: appt.id },
        data: { reminderSent: true },
      })

      sent++
    } catch (e) {
      console.error(`Reminder failed for appointment ${appt.id}:`, e)
    }
  }

  return Response.json({
    ok: true,
    checked: appointments.length,
    sent,
    timestamp: new Date().toISOString(),
  })
}
