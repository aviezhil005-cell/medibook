import type { Metadata } from 'next'
import './globals.css'
import { Navbar } from '@/components/Navbar'
import { getSession } from '@/lib/session'

export const metadata: Metadata = {
  title: 'MediBook — Doctor Appointment Booking',
  description:
    'Book doctor appointments online in seconds. Browse specialists, pick your slot, get instant confirmation. No more long clinic queues.',
  keywords: ['doctor appointment', 'book doctor', 'healthcare', 'medibook', 'online booking'],
  openGraph: {
    title: 'MediBook — Doctor Appointment Booking',
    description: 'Book doctor appointments online in seconds.',
    type: 'website',
  },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  const sessionUser = session ? { name: session.name, role: session.role } : null

  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Navbar session={sessionUser} />
        <main style={{ paddingTop: 68 }}>{children}</main>
      </body>
    </html>
  )
}
