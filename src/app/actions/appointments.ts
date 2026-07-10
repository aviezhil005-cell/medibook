'use server'

import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { sendBookingConfirmation } from '@/lib/mailer'
import { redirect } from 'next/navigation'
import type { Prisma } from '@prisma/client'

export async function bookAppointment(slotId: string, doctorId: string, notes?: string) {
  const session = await getSession()
  if (!session) redirect('/login')

  // Use a transaction to atomically check + book the slot
  const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const slot = await tx.availability.findUnique({ where: { id: slotId } })
    if (!slot || slot.isBooked) {
      throw new Error('Slot is no longer available')
    }

    // Mark slot as booked
    await tx.availability.update({
      where: { id: slotId },
      data: { isBooked: true },
    })

    // Create appointment
    return tx.appointment.create({
      data: {
        patientId: session.userId,
        doctorId,
        slotId,
        notes,
        status: 'CONFIRMED',
      },
      include: {
        doctor: true,
        slot: true,
        patient: true,
      },
    })
  })

  // Send confirmation email (non-blocking)
  try {
    const dateStr = new Date(result.slot.date).toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
    await sendBookingConfirmation({
      to: result.patient.email,
      patientName: result.patient.name,
      doctorName: result.doctor.name,
      specialty: result.doctor.specialty,
      date: dateStr,
      startTime: result.slot.startTime,
      endTime: result.slot.endTime,
    })
  } catch (e) {
    console.error('Email send failed (non-critical):', e)
  }

  redirect('/appointments')
}

export async function cancelAppointment(appointmentId: string) {
  const session = await getSession()
  if (!session) redirect('/login')

  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
  })

  if (!appointment || appointment.patientId !== session.userId) {
    throw new Error('Unauthorized')
  }

  await prisma.$transaction([
    prisma.appointment.update({
      where: { id: appointmentId },
      data: { status: 'CANCELLED' },
    }),
    prisma.availability.update({
      where: { id: appointment.slotId },
      data: { isBooked: false },
    }),
  ])

  redirect('/appointments')
}
