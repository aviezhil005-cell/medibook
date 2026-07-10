import { NextRequest, NextResponse } from 'next/server'
import { decrypt } from '@/lib/session'

const protectedRoutes = ['/appointments', '/dashboard', '/admin']
const authRoutes = ['/login', '/register']
const adminRoutes = ['/admin']
const doctorRoutes = ['/dashboard']

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const sessionCookie = request.cookies.get('medibook_session')?.value
  const session = await decrypt(sessionCookie)

  const isProtected = protectedRoutes.some((r) => pathname.startsWith(r))
  const isAuthRoute = authRoutes.some((r) => pathname.startsWith(r))
  const isAdminRoute = adminRoutes.some((r) => pathname.startsWith(r))
  const isDoctorRoute = doctorRoutes.some((r) => pathname.startsWith(r))

  // Redirect logged-in users away from auth pages
  if (isAuthRoute && session) {
    const redirectTo =
      session.role === 'ADMIN' ? '/admin' :
      session.role === 'DOCTOR' ? '/dashboard' :
      '/doctors'
    return NextResponse.redirect(new URL(redirectTo, request.url))
  }

  // Redirect unauthenticated users from protected routes
  if (isProtected && !session) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Role-based access
  if (isAdminRoute && session?.role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/', request.url))
  }

  if (isDoctorRoute && session?.role !== 'DOCTOR') {
    return NextResponse.redirect(new URL('/', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|public).*)',
  ],
}
