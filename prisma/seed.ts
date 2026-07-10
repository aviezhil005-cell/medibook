import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const doctors = [
  {
    name: 'Arjun Sharma',
    specialty: 'Cardiology',
    bio: 'Board-certified cardiologist with 15 years of experience in interventional cardiology and heart failure management. Trained at AIIMS Delhi.',
    experience: 15,
    rating: 4.9,
    imageUrl: null,
  },
  {
    name: 'Priya Mehta',
    specialty: 'Neurology',
    bio: 'Specialist in epilepsy, migraine, and stroke management. Fellow of the Indian Academy of Neurology with over 12 years in clinical practice.',
    experience: 12,
    rating: 4.8,
    imageUrl: null,
  },
  {
    name: 'Rajesh Kumar',
    specialty: 'Orthopedics',
    bio: 'Expert in joint replacement surgeries and sports medicine. Has performed over 2,000 successful knee and hip replacements.',
    experience: 18,
    rating: 4.7,
    imageUrl: null,
  },
  {
    name: 'Sunita Rao',
    specialty: 'Dermatology',
    bio: 'Renowned dermatologist specializing in cosmetic and medical dermatology. Expert in laser treatments and skin rejuvenation procedures.',
    experience: 10,
    rating: 4.8,
    imageUrl: null,
  },
  {
    name: 'Vikram Nair',
    specialty: 'Ophthalmology',
    bio: 'Leading eye surgeon specializing in LASIK, cataract surgery, and retinal disorders. Performed over 5,000 successful eye surgeries.',
    experience: 14,
    rating: 4.9,
    imageUrl: null,
  },
  {
    name: 'Kavya Patel',
    specialty: 'Dentistry',
    bio: 'Experienced dentist specializing in cosmetic dentistry, orthodontics, and dental implants. Creates beautiful, healthy smiles every day.',
    experience: 8,
    rating: 4.6,
    imageUrl: null,
  },
  {
    name: 'Anil Verma',
    specialty: 'Cardiology',
    bio: 'Cardiologist with expertise in echocardiography and preventive cardiology. Passionate about patient education and lifestyle medicine.',
    experience: 11,
    rating: 4.7,
    imageUrl: null,
  },
  {
    name: 'Deepa Krishnan',
    specialty: 'Neurology',
    bio: 'Pediatric and adult neurologist specializing in movement disorders and multiple sclerosis. Research active with 40+ publications.',
    experience: 16,
    rating: 4.8,
    imageUrl: null,
  },
]

function generateSlots(doctorId: string, daysFromNow: number) {
  const slots: any[] = []
  const today = new Date()

  for (let d = 0; d <= daysFromNow; d++) {
    const date = new Date(today)
    date.setDate(today.getDate() + d)
    date.setHours(0, 0, 0, 0)

    // Skip Sundays
    if (date.getDay() === 0) continue

    // Morning slots: 9am - 12pm (30 min intervals)
    const morningTimes = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30']
    // Afternoon slots: 2pm - 5pm
    const afternoonTimes = ['14:00', '14:30', '15:00', '15:30', '16:00', '16:30']

    const times = [...morningTimes, ...afternoonTimes]

    for (const startTime of times) {
      const [h, m] = startTime.split(':').map(Number)
      const endH = m === 30 ? h + 1 : h
      const endM = m === 30 ? '00' : '30'
      const endTime = `${String(endH).padStart(2, '0')}:${endM}`

      slots.push({ doctorId, date, startTime, endTime })
    }
  }

  return slots
}

async function main() {
  console.log('🌱 Seeding MediBook database…')

  // Clean existing data
  await prisma.appointment.deleteMany()
  await prisma.availability.deleteMany()
  await prisma.doctor.deleteMany()
  await prisma.user.deleteMany()

  // Create admin user
  const adminHash = await bcrypt.hash('Admin@123', 12)
  const admin = await prisma.user.create({
    data: {
      name: 'Admin',
      email: 'admin@medibook.app',
      passwordHash: adminHash,
      role: 'ADMIN',
    },
  })
  console.log(`✅ Admin: ${admin.email}`)

  // Create test patient
  const patientHash = await bcrypt.hash('Patient@123', 12)
  const patient = await prisma.user.create({
    data: {
      name: 'Ravi Kumar',
      email: 'patient@medibook.app',
      passwordHash: patientHash,
      role: 'PATIENT',
    },
  })
  console.log(`✅ Patient: ${patient.email}`)

  // Create doctors with availability
  for (const docData of doctors) {
    const doctor = await prisma.doctor.create({ data: docData })
    console.log(`✅ Doctor: Dr. ${doctor.name} (${doctor.specialty})`)

    // Generate 14 days of slots
    const slots = generateSlots(doctor.id, 14)
    await prisma.availability.createMany({ data: slots })
    console.log(`   → ${slots.length} slots created`)
  }

  console.log('\n🎉 Seeding complete!')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('Test credentials:')
  console.log('  Admin:   admin@medibook.app / Admin@123')
  console.log('  Patient: patient@medibook.app / Patient@123')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
